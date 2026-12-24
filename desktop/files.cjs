// The app's file work, kept free of Electron so tests/desktop.test.ts can run it.
const { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } = require('node:fs');
const { dirname, extname, normalize, join, sep } = require('node:path');

/** What belongs in the save file: everything the new game stores, all of it under this name (the game, games kept aside, settings). */
const KEEP = /^eruption-day-new/;
function pick(data) {
  const out = {};
  if (data && typeof data === 'object') for (const [k, v] of Object.entries(data)) if (typeof v === 'string' && KEEP.test(k)) out[k] = v;
  return out;
}
/** The object in a JSON file, or null: a first launch, or a broken file. */
function readJson(file) {
  try { const data = JSON.parse(readFileSync(file, 'utf8')); return data && typeof data === 'object' && !Array.isArray(data) ? data : null; } catch { return null; }
}
/** Writes a copy first, then swaps it in, so a crash half way never loses the save. */
function writeJson(file, data) {
  try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2)); renameSync(`${file}.tmp`, file); return true; } catch (err) { console.error('Could not save:', err); return false; }
}
/** The save, or null. A file that's there but can't be read is put aside, never written over. */
function openSave(file, now = Date.now()) {
  const data = readJson(file);
  if (data) return pick(data);
  if (existsSync(file)) try { renameSync(file, file.replace(/\.json$/, `.broken-${now}.json`)); } catch (err) { console.error('Could not put the broken save aside:', err); }
  return null;
}
/** The game file for an address inside the app, or null if there's no such file in the game's folder. */
function gameFile(root, pathname) {
  let path;
  try { path = decodeURIComponent(pathname); } catch { return null; }
  const file = normalize(join(root, path === '/' ? 'index.html' : path));
  return file.startsWith(root + sep) && extname(file) && existsSync(file) ? file : null;
}
module.exports = { pick, readJson, writeJson, openSave, gameFile };
