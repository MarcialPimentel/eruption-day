// Eruption Day's Windows app (Electron): one window showing the new game from inside the app, so it plays without internet.
// Only Feedback uses the internet. Everything a player keeps is in %APPDATA%\Eruption Day\save.json. See docs/desktop.md.
// Never signed, uploaded or published from here. The shape is Skitter's.
const { app, BrowserWindow, Menu, ipcMain, net, protocol, session, shell } = require('electron');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { gameFile, openSave, pick, readJson, writeJson } = require('./files.cjs');

/** A checking session's run: no window on screen, no sound, and it can never take the mouse. */
const HIDDEN = process.env.ERUPTION_HIDDEN === '1';
/** Where Feedback goes. A checking run has no server unless it names its own, so a test note can never reach the real inbox. */
const SERVER = (process.env.ERUPTION_SERVER || (HIDDEN ? '' : 'https://eruption.marz.gg')).replace(/\/+$/, '');
const GAME = app.isPackaged ? join(__dirname, 'game') : join(__dirname, '..', 'dist');
const ORIGIN = 'app://eruption';
const note = (what) => HIDDEN && console.log(what);

app.setName('Eruption Day');
// ERUPTION_DATA=<folder> keeps a test run's save apart from the real one.
app.setPath('userData', process.env.ERUPTION_DATA || join(app.getPath('appData'), 'Eruption Day'));
const SAVE = join(app.getPath('userData'), 'save.json'), WINDOW = join(app.getPath('userData'), 'window.json');
app.commandLine.appendSwitch('force_high_performance_gpu'); // a laptop uses its faster graphics chip
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null;
/** Fullscreen unless the player turned it off last time. */
let full = readJson(WINDOW)?.fullscreen !== false;
const fullIs = (on) => { full = on; win?.webContents.send('fullscreen', on); writeJson(WINDOW, { fullscreen: on }); };
// A hidden run has no window to fill the screen, so it only remembers the choice.
const setFull = (on) => { if (HIDDEN) fullIs(on); else win?.setFullScreen(on); };

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 900, minHeight: 600, fullscreen: full && !HIDDEN, show: false, autoHideMenuBar: true,
    title: 'Eruption Day', icon: join(__dirname, 'icon.png'),
    backgroundColor: '#8cc7e6', // the game's sky, so the window never flashes white
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true,
      offscreen: HIDDEN,
      // Minimised, the game rests and goes quiet like a hidden tab. A hidden check must keep drawing: otherwise it draws twice a second.
      backgroundThrottling: !HIDDEN,
    },
  });
  const page = win.webContents;
  if (HIDDEN) page.setAudioMuted(true); else win.once('ready-to-show', () => win.show());
  win.on('enter-full-screen', () => fullIs(true)); win.on('leave-full-screen', () => fullIs(false));
  // F11 and Alt+Enter switch between fullscreen and a window, like most PC games.
  page.on('before-input-event', (e, key) => {
    if (key.type !== 'keyDown' || !(key.key === 'F11' || (key.key === 'Enter' && key.alt))) return;
    e.preventDefault(); if (!key.isAutoRepeat) setFull(!full);
  });
  // A graphics crash starts the game again instead of leaving an empty window, but not over and over.
  let crashed = 0;
  page.on('render-process-gone', (_e, why) => { if (why.reason === 'clean-exit') return; console.error('The game stopped:', why.reason); if (Date.now() - crashed > 30000) page.reload(); crashed = Date.now(); });
  // Links open in the player's browser; this window never leaves the game.
  page.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) void shell.openExternal(url); return { action: 'deny' }; });
  page.on('will-navigate', (e, url) => { if (!url.startsWith(`${ORIGIN}/`)) e.preventDefault(); });
  win.on('closed', () => { win = null; note('window closed'); });
  void win.loadURL(`${ORIGIN}/`);
}

/** app://eruption/...: the game's own files, and a feedback note passed on to the server. Nothing else goes out. */
async function serve(req) {
  const { pathname } = new URL(req.url);
  if (pathname === '/api/feedback' && req.method === 'POST') {
    try {
      if (!SERVER) throw new Error('no server');
      return await net.fetch(`${SERVER}/api/feedback`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: await req.text() });
    } catch { return Response.json({ error: "Couldn't send it without internet. Your note is still here: try again when you're online." }, { status: 503 }); }
  }
  const file = gameFile(GAME, pathname);
  return file ? net.fetch(pathToFileURL(file).toString()) : new Response('Not found', { status: 404 });
}

// One copy at a time: a second launch brings the first window back instead, so two copies can't fight over one save.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { note('second copy'); if (!win || HIDDEN) return; if (win.isMinimized()) win.restore(); win.focus(); });
  // Windows can keep a closed app's process for many seconds. The save is already written by then, so let go of the
  // one-copy lock as it closes, and opening the game again works at once. The window's X ends in 'window-all-closed';
  // Quit calls app.quit(), which skips that and goes to 'before-quit' and 'will-quit'.
  app.on('window-all-closed', () => { app.releaseSingleInstanceLock(); app.quit(); });
  app.on('will-quit', () => { app.releaseSingleInstanceLock(); note('lock released'); });
  void app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', serve);
    // The page needs nothing from the PC, except to copy its run log when a player asks.
    session.defaultSession.setPermissionRequestHandler((_page, what, answer) => answer(what === 'clipboard-sanitized-write'));

    const first = openSave(SAVE); let last = JSON.stringify(first);
    const save = (data) => { const keep = pick(data), text = JSON.stringify(keep); if (text !== last && writeJson(SAVE, keep)) last = text; };
    // Asked again after a crash or reload, so it answers with the newest save.
    ipcMain.on('start', (e) => { e.returnValue = last === 'null' ? null : JSON.parse(last); });
    ipcMain.on('save', (_e, data) => save(data));
    ipcMain.on('save-now', (e, data) => { save(data); note('saved on closing'); e.returnValue = true; });
    ipcMain.on('fullscreen:set', (_e, on) => setFull(!!on));
    ipcMain.on('fullscreen:get', (e) => { e.returnValue = full; });
    ipcMain.on('quit', () => app.quit());
    createWindow();
  });
}
