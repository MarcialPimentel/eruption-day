/** The player's own settings, remembered in this browser and kept apart from the saved game, and the window to change them. */
import { numbers } from '../numbers';
import { app } from './app';
import { engine } from './sound';

export const PREFS = 'eruption-day-new-settings';
export type Size = 'usual' | 'big' | 'bigger';
export interface Prefs { effects: number; ambience: number; mute: boolean; /** null: whatever suits this screen. */ glow: boolean | null; /** Less shaking and flashing. */ calm: boolean; text: Size }
const less = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh = (): Prefs => { const s = numbers().settings; return { effects: s.effects, ambience: s.ambience, mute: false, glow: null, calm: less(), text: 'usual' }; };
/** Reads what was kept. Anything missing or odd falls back to the usual setting. */
export function readPrefs(text: string | null): Prefs {
  const p = fresh(); let k: Partial<Record<keyof Prefs, unknown>> = {};
  try { k = JSON.parse(text ?? '{}') ?? {}; } catch { /* the usual ones */ }
  for (const s of ['effects', 'ambience'] as const) { const v = k[s]; if (typeof v === 'number' && v >= 0 && v <= 1) p[s] = v; }
  for (const s of ['mute', 'calm'] as const) { const v = k[s]; if (typeof v === 'boolean') p[s] = v; }
  if (typeof k.glow === 'boolean') p.glow = k.glow;
  if (k.text === 'big' || k.text === 'bigger') p.text = k.text;
  return p;
}
const stored = () => { try { return localStorage.getItem(PREFS); } catch { return null; } };
/** Read this anywhere; it can change while the game runs. */
export const prefs: Prefs = readPrefs(stored());

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="7" r="3.2"/><circle cx="8" cy="17" r="3.2"/></svg>';

export function setupSettings(glow: (on: boolean) => void): void {
  const box = document.createElement('dialog'), key = document.getElementById('settings-key')!; box.id = 'settings'; box.setAttribute('aria-label', 'Settings'); document.body.append(box);
  key.innerHTML = `${ICON}<span>Settings</span>`;
  const glows = () => prefs.glow ?? innerWidth >= 760;
  const use = () => {
    engine.volume(prefs.mute ? 0 : prefs.effects, prefs.mute ? 0 : prefs.ambience);
    const s = app.N.settings; document.documentElement.style.setProperty('--text', String(prefs.text === 'usual' ? 1 : s[prefs.text])); document.documentElement.classList.toggle('calm', prefs.calm); document.documentElement.dataset.text = prefs.text;
    if (prefs.glow !== null) glow(prefs.glow);
  };
  const keep = () => { use(); try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch { /* until the page closes */ } };
  box.innerHTML = `<h2>Settings</h2>
    <label class="slide"><span>Effects</span><input type="range" name="effects" min="0" max="100" step="5"><b></b></label>
    <label class="slide"><span>Island sounds</span><input type="range" name="ambience" min="0" max="100" step="5"><b></b></label>
    <label class="tick"><input type="checkbox" name="mute"><span>Mute everything</span></label>
    <label class="tick"><input type="checkbox" name="glow"><span>Fire glow <small>Off is easier on phones and older computers</small></span></label>
    <label class="tick"><input type="checkbox" name="calm"><span>Less shaking and flashing</span></label>
    <div class="sizes" role="group" aria-label="Text size"><span>Text size</span><button type="button" data-size="usual">Usual</button><button type="button" data-size="big">Big</button><button type="button" data-size="bigger">Bigger</button></div>
    <div class="row"><button type="button" class="close">Done</button></div>`;
  const field = (n: string) => box.querySelector<HTMLInputElement>(`[name=${n}]`)!, sizes = [...box.querySelectorAll<HTMLButtonElement>('[data-size]')];
  const draw = () => {
    for (const s of ['effects', 'ambience'] as const) { field(s).value = String(Math.round(prefs[s] * 100)); field(s).parentElement!.querySelector('b')!.textContent = `${Math.round(prefs[s] * 100)}`; field(s).disabled = prefs.mute; }
    field('mute').checked = prefs.mute; field('glow').checked = glows(); field('calm').checked = prefs.calm; for (const b of sizes) b.setAttribute('aria-pressed', String(b.dataset.size === prefs.text));
  };
  for (const s of ['effects', 'ambience'] as const) field(s).oninput = () => { prefs[s] = Number(field(s).value) / 100; keep(); draw(); };
  field('effects').onchange = () => { app.cues.push({ what: 'buy' }); }; // hear how loud it is now
  field('mute').onchange = () => { prefs.mute = field('mute').checked; keep(); draw(); };
  field('glow').onchange = () => { prefs.glow = field('glow').checked; keep(); };
  field('calm').onchange = () => { prefs.calm = field('calm').checked; keep(); };
  for (const b of sizes) b.onclick = () => { prefs.text = b.dataset.size as Size; keep(); draw(); };
  box.querySelector<HTMLButtonElement>('.close')!.onclick = () => box.close();
  const open = () => { if (box.open) return; draw(); box.showModal(); };
  key.onclick = open; document.addEventListener('open-settings', open);
  use();
}
/** For windows that cover the button. */
export const openSettings = () => { document.dispatchEvent(new Event('open-settings')); };
