/* after a crash the page opens with ?auto: this makes the app recover the session by itself, without asking */
try {
  if (location.protocol === 'app:' && /[?&]auto\b/.test(location.search)) {
    sessionStorage.setItem('xekuoia-auto', '1');
    history.replaceState(null, '', location.pathname);
  }
} catch (e) { /* the app then asks, as it does in the browser */ }

/* the only thing the page can ask the computer for: the dialog to choose a project */
const { contextBridge, ipcRenderer } = require('electron');
if (location.protocol === 'app:') contextBridge.exposeInMainWorld('xekuoiaPC', { pickProject: () => ipcRenderer.invoke('pick-project') });
