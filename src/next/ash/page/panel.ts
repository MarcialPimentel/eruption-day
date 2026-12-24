/** The ash loop's test scene: every number live, moments to jump to, time control, things to look at. Only in Marz's own copies. */
import '../../../test-scene/panel.css';
import * as F from '../../page/format';
import { engine, heard } from '../../page/sound';
import { SKY } from '../../page/words';
import type { makeWorld } from '../../page/world';
import * as R from '../rules';
import { settings, withChanges, type Numbers } from '../numbers';
import { empty, erupt, fling, logText, play, pull, PILE, restart, save, step, write } from './game';
import type { Eye } from './scene';
import { NUMBERS } from './store';

const make = (N: Numbers, broken: number, ash: number, bought: Partial<R.Game['bought']> = {}) => { const g = R.newGame(N); Object.assign(g, { broken, ash, eruptions: broken ? broken * 3 : 0, best: broken ? N.sky[broken - 1].height : 0 }); Object.assign(g.bought, bought); g.baskets = R.helped(g, N); return g; };
/** Moments to jump to. A test opens every one. */
export const MOMENTS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N),
  'First calm': (N) => { const g = R.newGame(N); g.inside.chickens = 10; g.ash = 0; R.erupt(g, N); return g; },
  'Goats': (N) => make(N, 2, 62, { fire: 1, ash: 1, village: 1 }),
  'First helper': (N) => make(N, 2, 75, { fire: 1, ash: 1, village: 2 }),
  'Cows, and two helpers': (N) => make(N, 3, 160, { fire: 2, ash: 2, village: 4 }),
  'The slingshot': (N) => make(N, 4, 273, { fire: 2, ash: 2, village: 4 }),
  'Three pianos at once': (N) => make(N, 4, 600, { fire: 2, ash: 2, village: 5 }),
  'About to break the jet': (N) => { const g = make(N, 4, 40, { fire: 4, ash: 2, village: 5 }); g.inside.pianos = 22; return g; },
  'Breaks four at once': (N) => { const g = R.newGame(N); g.bought.fire = 4; g.inside.pianos = 7; return g; },
  'Biggest crowd': (N) => { const g = make(N, 4, 4000, { fire: 1, ash: 4, village: 5 }); Object.assign(g.inside, { chickens: 500, goats: 500, cows: 400, pianos: 300 }); return g; },
  'The end': (N) => make(N, N.sky.length, 500, { fire: 4, ash: 4, village: 5 }),
};
export function openPanel({ world, eye, stand }: { world: ReturnType<typeof makeWorld>; eye: Eye; stand: () => void }) {
  const known = settings(); let changes: Record<string, number> = {};
  try { changes = JSON.parse(localStorage.getItem(NUMBERS) ?? '{}'); withChanges(changes); } catch { changes = {}; }
  const jumpTo = (name: string) => { restart(MOMENTS[name](play.N), 0, [], name === 'New game' ? [] : ['throw', 'erupt', 'buy']); if (name !== 'New game') write(`JUMPED in the test scene to: ${name}`); save(); };
  Object.assign(window, { __ash: { play, R, world, eye, MOMENTS, jumpTo, step, erupt, pull, fling, PILE, empty, engine, heard } });
  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; key.style.top = 'auto'; key.style.bottom = '8px';
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true;
  const toggle = () => { panel.hidden = !panel.hidden; }; key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel);
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><p id="ts-read"></p>
    <h3>Run log</h3><div class="row"><button data-do="copyLog">Copy</button></div>
    <h3>Jump to</h3><div class="row"><select id="ts-jump" aria-label="Moment">${Object.keys(MOMENTS).map((n) => `<option>${n}</option>`).join('')}</select><button data-do="jump">Go</button></div>
    <div class="row"><button data-do="ash">+100 ash</button><button data-do="in">Throw 10 in</button><button data-do="miss">Miss one</button><button data-do="night">Day / night</button><button data-do="glow">Glow on/off</button></div>
    <h3>Time</h3><div class="row"><button data-do="pause">Pause</button><button data-do="step">Step</button><select id="ts-speed" aria-label="Speed">${[0.25, 0.5, 1, 2, 4, 8].map((s) => `<option value="${s}"${s === 1 ? ' selected' : ''}>×${s}</option>`).join('')}</select></div>
    <h3>Numbers</h3><div class="row"><button data-do="save">Save to game</button><button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div>
    <p id="ts-note" role="status"></p><textarea id="ts-text" hidden readonly aria-label="Changed numbers"></textarea><input id="ts-find" type="search" placeholder="Find a number, like: goats heat" aria-label="Find a number"><div id="ts-numbers"></div>`;
  const $ = <E extends HTMLElement>(id: string) => panel.querySelector(`#${id}`) as E, note = (t: string) => { $('ts-note').textContent = t; };
  panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });
  const use = () => { play.N = withChanges(changes); stand(); try { localStorage.setItem(NUMBERS, JSON.stringify(changes)); } catch { /* play on */ } };
  const redraw: (() => void)[] = [], groups = new Map<string, HTMLDetailsElement>();
  for (const [path, s] of Object.entries(known)) {
    const [a, b, , d, ...rest] = path.split('.'), group = a === 'sky' ? 'sky' : a === 'things' ? `things: ${b}` : a === 'trunks' ? `upgrades: ${b}` : a, label = a === 'sky' ? `${SKY[b].the} ${path.split('.')[2]}` : a === 'things' ? path.split('.')[2] : a === 'trunks' ? `${d} ${rest.join(' ')}` : b;
    if (!groups.has(group)) { const el = document.createElement('details'); el.innerHTML = `<summary>${group}</summary>`; $('ts-numbers').append(el); groups.set(group, el); }
    const line = document.createElement('label'); line.dataset.path = `${group} ${label}`.toLowerCase();
    line.innerHTML = `<span>${label}</span><input type="range" tabindex="-1" min="${s.min}" max="${Math.min(s.max, s.value * 4 || s.max)}" step="${s.step}"><input type="number" data-key="${path}" min="${s.min}" max="${s.max}" step="any"><i></i><button type="button" title="Back to the saved number">↺</button>`;
    const [x, y] = [...line.querySelectorAll('input')], show = () => { const now = String(changes[path] ?? s.value); x.value = now; if (document.activeElement !== y) y.value = now; line.classList.toggle('changed', path in changes); };
    const set = (n: number) => { const next = { ...changes, [path]: n }; if (n === s.value) delete next[path]; try { withChanges(next); } catch (e) { note((e as Error).message); return; } note(''); changes = next; use(); show(); };
    x.oninput = () => set(Number(x.value)); y.oninput = () => { if (y.value !== '') set(Number(y.value)); }; y.onblur = show; line.querySelector('button')!.onclick = (e) => { e.preventDefault(); set(s.value); };
    redraw.push(show); show(); groups.get(group)!.append(line);
  }
  $<HTMLInputElement>('ts-find').oninput = (e) => { const words = (e.target as HTMLInputElement).value.toLowerCase().split(/\s+/).filter(Boolean); for (const d of groups.values()) { let any = false; for (const l of d.querySelectorAll<HTMLElement>('label')) { l.hidden = !words.every((w) => l.dataset.path!.includes(w)); any ||= !l.hidden; } d.hidden = !any; d.open = any && words.length > 0; } };
  let dark = false;
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { const area = $<HTMLTextAreaElement>('ts-text'); area.hidden = false; area.value = t; area.select(); note('Copy the text below and paste it to Claude.'); } };
  const acts: Record<string, () => void | Promise<void>> = {
    close: toggle, jump: () => { const n = $<HTMLSelectElement>('ts-jump').value; jumpTo(n); note(`Now at: ${n}`); },
    copyLog: () => copy(Object.keys(changes).length ? `${logText()}\nNumbers changed in the test scene: ${JSON.stringify(changes)}` : logText()),
    ash: () => { play.g.ash += 100; write('TOOK ash in the test scene'); }, in: () => { play.g.inside[R.newest(play.g, play.N)] += 10; write('THREW 10 in with the test scene'); }, miss: () => { if (pull({ ...PILE })) fling(3, 1); },
    night: () => { dark = !dark; world.night(dark ? 1 : 0); }, glow: () => { world.glow(); },
    pause() { play.paused = !play.paused; panel.querySelector('[data-do=pause]')!.textContent = play.paused ? 'Play' : 'Pause'; }, step() { play.paused = true; panel.querySelector('[data-do=pause]')!.textContent = 'Play'; step(0.05); },
    async save() {
      if (!Object.keys(changes).length) { note('Nothing has changed'); return; }
      const r = await fetch('/__ash-numbers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(changes) }).catch(() => null);
      if (!r?.ok) { note(r && r.status !== 404 ? await r.text() : 'This copy can’t save into the game. Use Copy changes instead.'); return; }
      for (const [k, n] of Object.entries(changes)) known[k].value = n; changes = {}; try { localStorage.removeItem(NUMBERS); } catch { /* fine */ } redraw.forEach((f) => f()); note('Saved into src/next/ash/numbers.json. Tell Claude to keep them.');
    },
    copy: () => copy(JSON.stringify(changes, null, 1)), reset() { changes = {}; use(); redraw.forEach((f) => f()); note('Back to the saved numbers'); },
  };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset?.do; if (d) void acts[d](); });
  $<HTMLSelectElement>('ts-speed').onchange = (e) => { play.speed = Number((e.target as HTMLSelectElement).value); };
  setInterval(() => { if (!panel.hidden) { const { g, N } = play; $('ts-read').textContent = `Played ${F.clock(play.played)} · ${g.eruptions} eruptions · ${g.broken} of ${N.sky.length} broken · heat ${F.count(R.heat(g, N))} goes ${F.height(R.heightNow(g, N))} · ${play.round.pulls} throws, ${play.round.missed} missed`; } }, 250);
}
