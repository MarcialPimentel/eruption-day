// What the Windows app gives the game's page (window.eruptionDesktop, typed in src/next/page/settings.ts). The page gets nothing else.
// The game saves to localStorage as it does in a browser; this fills that from the save file at the start, and copies it back.
const { contextBridge, ipcRenderer } = require('electron');

const mine = (k) => k.startsWith('eruption-day-new'), keys = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(mine);
const all = () => Object.fromEntries(keys().map((k) => [k, localStorage.getItem(k)]));
const saved = ipcRenderer.sendSync('start');
// The file wins. With no file, or a broken one, the page's own copy from last time is used.
if (saved) try { for (const k of keys()) if (!(k in saved)) localStorage.removeItem(k); for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v); } catch (err) { console.error('Could not read the save:', err); }
setInterval(() => ipcRenderer.send('save', all()), 2000);
// The game saves once more as it closes. This listens after the game does, so it copies that last save too.
window.addEventListener('load', () => window.addEventListener('pagehide', () => ipcRenderer.sendSync('save-now', all())));

contextBridge.exposeInMainWorld('eruptionDesktop', {
  isFull: () => ipcRenderer.sendSync('fullscreen:get'),
  full: (on) => ipcRenderer.send('fullscreen:set', !!on),
  onFull: (then) => { ipcRenderer.on('fullscreen', (_e, on) => then(!!on)); },
  quit: () => ipcRenderer.send('quit'),
});
