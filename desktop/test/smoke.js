/* opens the built app and checks what matters live: it draws, the output copies the monitor, and it comes back after a crash.
   node test/smoke.js [path to the executable]   (without a path it uses Electron and the source) */
const { _electron } = require('playwright-core');
const assert = require('node:assert'), os = require('node:os'), path = require('node:path'), fs = require('node:fs');
const exe = process.argv[2], wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const args = ['--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'xk-')), ...(process.platform === 'linux' ? ['--no-sandbox'] : []), ...(exe ? [] : [path.join(__dirname, '..')])];
  const app = await _electron.launch({ args, ...(exe ? { executablePath: exe } : {}) });
  const page = await app.firstWindow(); await wait(4000);
  const info = await page.evaluate(() => ({ url: location.href, secure: isSecureContext, node: typeof require, encoder: 'VideoEncoder' in window, layers: __bastidor.S.layers.length }));
  console.log(info); assert.equal(info.url, 'app://xekuoia/index.html'); assert(info.secure && info.encoder && info.node === 'undefined');
  /* the first time it welcomes; the picture goes to the log, like those of the installer */
  const hola = () => page.evaluate(() => document.querySelector('#hola').classList.contains('open'));
  assert(await hola(), 'there is no welcome the first time');
  const pic = (await page.screenshot({ type: 'jpeg', quality: 80, scale: 'css' })).toString('base64'); for (let i = 0; i < pic.length; i += 3000) console.log('SHOT bienvenida ' + pic.slice(i, i + 3000));
  await page.click('#holaNew'); await wait(500); assert(!await hola(), 'the welcome does not close');
  const ink = p => p.evaluate(() => { const c = document.querySelector('#mirror:not([hidden])') || document.querySelector('#out'), d = document.createElement('canvas'); d.width = d.height = 64; const g = d.getContext('2d'); g.drawImage(c, 0, 0, 64, 64); return g.getImageData(0, 0, 64, 64).data.filter((v, i) => i % 4 < 3 && v > 12).length; });
  /* half quality: the machines that run this have no graphics card */
  await page.evaluate(() => document.querySelector('#vivoQ [data-q=".5"]').click());
  await page.evaluate(() => { if (!__bastidor.S.playing) document.querySelector('#play').click(); }); await wait(1500);
  assert(await ink(page) > 50, 'the monitor is black');
  /* a project with its files: the .zip that the workflow then unzips with Windows itself, and opened again */
  const zip = path.join(os.tmpdir(), 'xekuoia-prueba.xekuoia.zip'); fs.rmSync(zip, { force: true });
  await app.evaluate(({ session }, to) => session.defaultSession.on('will-download', (e, item) => item.setSavePath(to)), zip);
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c8ff2e'; g.fillRect(0, 0, 64, 64); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await (await page.$('#fileIn')).setInputFiles({ name: 'ñandú: prueba?.png', mimeType: 'image/png', buffer: png }); await wait(1000);
  /* the desktop saves a folder with every file, without asking again the second time (a private folder of the page stands in for the disk) */
  const saved = await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory(), real = window.showDirectoryPicker, sleep = ms => new Promise(r => setTimeout(r, ms)); let asked = 0;
    window.showDirectoryPicker = async () => { asked++; return root; };
    for (let i = 0; i < 2; i++) { document.querySelector('#saveProj').click(); await sleep(2000); }
    const files = []; for await (const d of root.values()) for await (const h of d.values()) if (h.kind === 'file') files.push(h.name); else for await (const f of h.values()) files.push(h.name + '/' + f.name);
    const copy = {}; for await (const d of root.values()) for await (const h of d.values()) if (h.name === 'project.json') copy.json = await (await h.getFile()).text();
    window.showDirectoryPicker = undefined; document.querySelector('#saveProj').click(); await sleep(2000); window.showDirectoryPicker = real;
    return { asked, files: files.sort(), json: copy.json };
  });
  const json = saved.json; delete saved.json; console.log(saved); assert.deepEqual(saved, { asked: 1, files: ['LEEME.txt', 'media/nandu- prueba.png', 'project.json'] });
  await wait(1000); assert(fs.statSync(zip).size > png.length, 'the project was not saved');
  await (await page.$('#openIn')).setInputFiles(zip); await wait(2500);
  assert.equal(await page.evaluate(() => document.querySelectorAll('#bin .clip').length + (document.querySelector('#relink').classList.contains('open') ? 100 : 0)), 1, 'the project opened without its file');
  /* "Open project" with the .json: it brings its media folder, and saving goes back to that same folder */
  const docs = path.join(os.homedir(), 'Documents'), show = fs.mkdtempSync(path.join(fs.existsSync(docs) ? docs : os.tmpdir(), 'mi show ')), pj = path.join(show, 'project.json'); fs.mkdirSync(path.join(show, 'media'));
  fs.writeFileSync(path.join(show, 'media', 'nandu- prueba.png'), png); fs.writeFileSync(pj, json.replace(/"name":"Proyecto sin nombre"/, '"name":"Desde la carpeta"')); const before = fs.statSync(pj).mtimeMs;
  await app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); }, pj);
  app.process().stderr.on('data', d => /pick-project/.test(String(d)) && console.log(String(d)));
  await page.evaluate(() => { window.LOG = []; for (const t of ['dragenter', 'dragover', 'drop']) document.addEventListener(t, e => LOG.push('late ' + t), true); addEventListener('drop', e => { const i = e.dataTransfer.items[0]; LOG.push('drop ' + e.dataTransfer.files.length); i?.getAsFileSystemHandle().then(h => LOG.push(h.kind + ' ' + h.name), x => LOG.push(String(x))); }, true); });
  await page.evaluate(() => document.querySelector('#openDir').click()); await wait(4000);
  console.log(await page.evaluate(() => ({ log: LOG, toast: document.querySelector('#toast').textContent, unsaved: document.querySelector('#unsaved').classList.contains('open') })));
  const opened = await page.evaluate(() => ({ name: document.querySelector('#projName').textContent, clips: document.querySelectorAll('#bin .clip').length, missing: document.querySelector('#relink').classList.contains('open') }));
  console.log(opened); assert.deepEqual(opened, { name: 'Desde la carpeta', clips: 1, missing: false });
  await page.evaluate(() => document.querySelector('#saveProj').click()); await wait(2000); assert(fs.statSync(pj).mtimeMs > before, 'it did not save in the folder it was opened from');
  await page.evaluate(() => { for (const b of document.querySelectorAll('.eye[aria-pressed=false]')) b.click(); if (!__bastidor.S.playing) document.querySelector('#play').click(); });
  await page.click('#outBtn'); const [out] = await Promise.all([app.waitForEvent('window'), page.click('#openOut')]); await wait(4000);
  assert(await out.evaluate(() => !!document.querySelector('#mirror:not([hidden])')), 'the output does not copy the monitor'); assert(await ink(out) > 50, 'the output is black');
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find(w => !/#salida/.test(w.webContents.getURL())).minimize()); await wait(1500);
  const t = () => page.evaluate(() => __bastidor.S.t), a = await t(); await wait(400); assert.notEqual(a, await t(), 'it stops when minimised');
  assert(await out.evaluate(() => !!document.querySelector('#mirror:not([hidden])')), 'minimised, the output stops copying');
  await wait(5000);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find(w => !/#salida/.test(w.webContents.getURL())).webContents.forcefullyCrashRenderer()); await wait(9000);
  const back = await app.evaluate(async ({ BrowserWindow }) => { const r = {}; for (const w of BrowserWindow.getAllWindows()) r[/#salida/.test(w.webContents.getURL()) ? 'out' : 'main'] = await w.webContents.executeJavaScript("({playing:__bastidor.S.playing,mirror:!!document.querySelector('#mirror:not([hidden])'),hola:document.querySelector('#hola').classList.contains('open')})"); return r; });
  console.log(back); assert(back.main?.playing && back.out?.mirror, 'it does not come back after a crash'); assert(!back.main.hola, 'the welcome came back');
  console.log('OK'); await app.evaluate(({ app }) => app.exit(0)).catch(() => {}); process.exit(0);
})().catch(e => { console.error(String(e).slice(0, 1500)); process.exit(1); });
