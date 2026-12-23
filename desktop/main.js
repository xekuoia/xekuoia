/* xekuoia for the desktop: the same app/index.html, in its own window. No server, no account, nothing leaves the computer.
   It adds what a browser can't do: the output opens by itself on the projector, nothing slows down when a window is
   covered or minimised, and if the page crashes it comes back with the session and the output */
const { app, BrowserWindow, Menu, ipcMain, desktopCapturer, dialog, net, powerSaveBlocker, protocol, screen, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const HOME = 'app://xekuoia/index.html';
const PAGE = app.isPackaged ? path.join(__dirname, 'web', 'index.html') : path.join(__dirname, '..', 'app', 'index.html');
const ALLOWED = new Set(['media', 'midi', 'midiSysex', 'display-capture', 'fullscreen', 'window-management', 'fileSystem', 'clipboard-sanitized-write', 'speaker-selection']);
const isOurs = url => { try { const u = new URL(url); return u.protocol === 'app:' && u.host === 'xekuoia'; } catch (e) { return false; } };

let main = null, output = null, awake = -1, crashes = [], playing = false;

app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-component-update');
/* without a usable graphics card the image is drawn by the processor: slow, but not a black screen */
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
/* after the graphics card restarts, Chromium refuses WebGL to the page; here the page is ours and must come back */
app.disableDomainBlockingFor3DAPIs();
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (main) { if (main.isMinimized()) main.restore(); main.focus(); } });
  app.whenReady().then(start);
  app.on('window-all-closed', () => app.quit());
}

function start() {
  Menu.setApplicationMenu(null);
  protocol.handle('app', req => isOurs(req.url) && /^\/(index\.html)?$/.test(new URL(req.url).pathname)
    ? net.fetch(pathToFileURL(PAGE).toString()) : new Response('', { status: 404 }));
  const ses = session.defaultSession; ses.setSpellCheckerEnabled(false);
  ses.setPermissionRequestHandler((wc, what, done, info) => done(ALLOWED.has(what) && isOurs(info.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, what, origin) => ALLOWED.has(what) && isOurs(origin));
  /* "sound of the computer": on Windows it comes straight from the system, without choosing a screen */
  ses.setDisplayMediaRequestHandler((req, done) => {
    if (!isOurs(req.securityOrigin)) return done({});
    desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } })
      .then(s => done(s.length ? { video: s[0], ...(process.platform === 'win32' ? { audio: 'loopback' } : {}) } : {})).catch(() => done({}));
  });
  /* browsers refuse folders such as Documents or the desktop itself; here the page is ours and only writes the project folder it creates */
  ses.on('file-system-access-restricted', (e, d, done) => done(isOurs(d.origin) ? 'allow' : 'deny'));
  ipcMain.handle('pick-project', e => main && e.sender === main.webContents && e.senderFrame === main.webContents.mainFrame && isOurs(e.senderFrame.url) ? pickProject() : '');
  screen.on('display-added', () => setTimeout(placeOutput, 800));
  openMain();
}

const web = extra => ({ preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false, ...extra });

function openMain() {
  main = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, show: false, backgroundColor: '#0E0D12', title: 'xekuoia', webPreferences: web() });
  main.once('ready-to-show', () => { main.maximize(); main.show(); });
  guard(main);
  const wc = main.webContents;
  wc.setWindowOpenHandler(({ url }) => {
    if (isOurs(url) && new URL(url).hash === '#salida') return { action: 'allow', overrideBrowserWindowOptions: { ...outputBox(), backgroundColor: '#000000', title: 'xekuoia · salida', autoHideMenuBar: true, webPreferences: web() } };
    openOutside(url); return { action: 'deny' };
  });
  wc.on('did-create-window', win => {
    output = win; guard(win); win.on('page-title-updated', e => e.preventDefault()); win.setTitle('xekuoia · salida'); placeOutput();
    if (awake < 0) awake = powerSaveBlocker.start('prevent-display-sleep');
    win.on('closed', () => { if (output === win) { output = null; if (awake >= 0) { powerSaveBlocker.stop(awake); awake = -1; } } });
  });
  wc.on('will-prevent-unload', e => {
    const r = dialog.showMessageBoxSync(main, { type: 'question', buttons: ['Cerrar igual', 'Seguir en xekuoia'], defaultId: 1, cancelId: 1, noLink: true, message: 'Tenés cambios sin guardar o una grabación en curso.', detail: 'Si cerrás ahora, guardá antes el proyecto para no perderlos.' });
    if (r === 0) e.preventDefault();
  });
  wc.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit') recover(); });
  let asking = false;
  main.on('unresponsive', async () => {
    if (asking) return; asking = true;
    const r = await dialog.showMessageBox(main, { type: 'warning', buttons: ['Reiniciar xekuoia', 'Esperar'], defaultId: 0, cancelId: 1, noLink: true, message: 'xekuoia no responde.', detail: 'Si reiniciás, vuelve con lo último que se guardó solo y abre la salida de nuevo.' });
    asking = false; if (r.response === 0 && main) wc.forcefullyCrashRenderer();
  });
  main.on('closed', () => { main = null; if (output && !output.isDestroyed()) output.destroy(); });
  /* whether it was playing, to go on after a crash */
  const look = setInterval(() => { if (main && !wc.isCrashed() && !wc.isLoading()) wc.executeJavaScript('__bastidor.S.playing').then(v => { playing = v === true; }).catch(() => {}); }, 2000);
  main.on('closed', () => clearInterval(look));
  main.loadURL(HOME);
}

/* "Open project": the system dialog shows the files, unlike the folder one. A page can't go from a file to its folder, so what was
   chosen is handed over as if it had been dropped on the window: the .zip itself, or the folder of the .json, which the page can then save to */
async function pickProject() {
  const es = /^es/i.test(app.getLocale());
  const r = await dialog.showOpenDialog(main, { title: es ? 'Abrir proyecto' : 'Open project', properties: ['openFile'], filters: [{ name: es ? 'Proyectos de xekuoia' : 'xekuoia projects', extensions: ['json', 'zip'] }] });
  if (r.canceled || !r.filePaths[0] || !main) return '';
  const file = r.filePaths[0], what = /\.zip$/i.test(file) ? file : path.dirname(file), dbg = main.webContents.debugger;
  try {
    dbg.attach('1.3');
    const data = { items: [], files: [what], dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop']) await dbg.sendCommand('Input.dispatchDragEvent', { type, x: 5, y: 5, data });
    return 'ok';
  } catch (e) { console.error('pick-project', String(e)); return 'no'; } finally { try { dbg.detach(); } catch (e) { /* it was not attached */ } }
}

/* the page died: it opens again by itself, with the session and, if it was open, the output. Three times in a minute means it can't */
function recover() {
  const now = Date.now(), hadOutput = !!output; crashes = crashes.filter(t => now - t < 60000); crashes.push(now);
  if (output && !output.isDestroyed()) output.destroy();
  if (!main) return;
  if (crashes.length > 3) { dialog.showErrorBox('xekuoia se cerró varias veces seguidas', 'Probá con menos videos o más livianos. Tu última sesión queda guardada.'); app.quit(); return; }
  const wasPlaying = playing, js = (wasPlaying ? "if(!__bastidor.S.playing)document.querySelector('#play').click();" : '') + (hadOutput ? "document.querySelector('#outBtn').click();document.querySelector('#openOut').click();document.querySelector('#outBtn').click();" : '') + '0';
  main.webContents.once('did-finish-load', () => setTimeout(() => main && main.webContents.executeJavaScript(js, true).catch(() => {}), 1500));
  main.loadURL(HOME + '?auto');
}

function projector() { const here = main ? screen.getDisplayMatching(main.getBounds()).id : 0; return screen.getAllDisplays().find(d => d.id !== here) || null; }
function outputBox() { const d = projector(); return d ? { ...d.bounds } : { width: 960, height: 540, center: true }; }
function placeOutput() {
  if (!output || output.isDestroyed() || output.isFullScreen()) return;
  const d = projector(); if (!d) return;
  output.setBounds(d.bounds); output.setFullScreen(true); if (main) main.focus();
}

function openOutside(url) { try { if (['https:', 'mailto:'].includes(new URL(url).protocol)) shell.openExternal(url); } catch (e) { /* not a link */ } }

/* our windows only show our page; F and F11 are full screen, Esc leaves it */
function guard(win) {
  const wc = win.webContents;
  wc.on('will-navigate', (e, url) => { if (!isOurs(url)) { e.preventDefault(); openOutside(url); } });
  wc.on('will-attach-webview', e => e.preventDefault());
  if (win !== main) wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown' || k.control || k.alt || k.meta) return;
    const out = win !== main;
    if (k.key === 'F11' || (out && k.key.toLowerCase() === 'f')) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (out && k.key === 'Escape' && win.isFullScreen()) { e.preventDefault(); win.setFullScreen(false); }
  });
}
