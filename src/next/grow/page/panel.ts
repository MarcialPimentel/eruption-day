/** The test scene for growing the volcano: speed, time away, moments to jump to, every shape, an eruption to scrub, and every number live. */
import '../../../test-scene/panel.css';
import { app } from '../../page/app';
import * as F from '../../page/format';
import type { makeWorld } from '../../page/world';
import { settings, withChanges, type Numbers } from '../numbers';
import * as R from '../rules';
import { STEPS } from './first';
import { bigOne, catchUp, erupt, logText, NUMBERS, play, restart, save, step, stoke, write } from './game';
import { count, DIGGER, MATERIAL, ROW, SKY, TREE } from './words';

type Sketch = Partial<Pick<R.Game, 'broken' | 'wide' | 'tall' | 'heat' | 'ash' | 'magma' | 'bigs' | 'tree' | 'rows' | 'dig' | 'ore' | 'blocks' | 'bombs' | 'age'>>;
/** A game from a few lines: whatever isn't named is as a new game has it. Lists are filled out with noughts. */
const make = (N: Numbers, s: Sketch) => {
  const g = R.newGame(N), fill = (into: number[], from?: number[]) => into.map((_, i) => from?.[i] ?? 0); Object.assign(g, s, { rows: fill(g.rows, s.rows), dig: fill(g.dig, s.dig), ore: fill(g.ore, s.ore), blocks: fill(g.blocks, s.blocks) });
  g.bought = g.rows.map((n) => Math.min(30, Math.floor(n))); g.dug = g.dig.map((n) => Math.min(30, Math.floor(n))); g.eruptions = Math.round((s.broken ?? 0) * 3 + (s.bigs ?? 0) * 8); g.best = g.broken ? N.sky[g.broken - 1].height : 0; g.age = s.age ?? 300; return g;
};
/** Moments to jump to. A test opens every one. */
export const MOMENTS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N),
  'Ready to erupt': (N) => make(N, { rows: [12], heat: 40 }),
  'First coop': (N) => make(N, { broken: 1, rows: [8], heat: N.rows[1].heat * 1.3, ash: 1 }),
  'Sand to dig': (N) => make(N, { broken: 2, rows: [30, 4], heat: 400, ash: 12, ore: [N.body.course * 1.5], bombs: [2, 2, 2] }),
  'Rock pile': (N) => make(N, { broken: 4, wide: 6, tall: 6, rows: [900, 60, 5], dig: [12, 1], heat: 3e4, ash: 90, ore: [40, 30] }),
  'The forge': (N) => make(N, { broken: 5, wide: 10, tall: 10, rows: [4e4, 900, 40, 3], dig: [20, 3], heat: N.materials[2].temp * 1.4, ash: 400, ore: [80, 900] }),
  'Big One ready': (N) => make(N, { broken: 6, wide: 12, tall: 12, rows: [6e5, 9000, 300, 20], dig: [25, 5], heat: N.materials[2].temp * 2, ash: 900, ore: [200, 400], blocks: [0, 0, 60] }),
  'After a Big One': (N) => make(N, { broken: 6, bigs: 1, magma: 12, rows: [0], dig: [25, 5], heat: 0, ash: 0 }),
  'The Moon': (N) => make(N, { broken: 7, bigs: 2, magma: 3, tree: ['hens', 'picks', 'bellows'], wide: 13, tall: 14, rows: [9e6, 8e4, 2000, 60, 3], dig: [28, 8, 2], heat: 6e8, ash: 9000, ore: [600, 600, 0, 200] }),
  'Iron peak': (N) => make(N, { broken: 8, bigs: 3, magma: 5, tree: ['hens', 'picks', 'bellows', 'ashfall', 'mason'], wide: 17, tall: 17, rows: [4e7, 3e5, 8000, 300, 12], dig: [30, 12, 3], heat: 4e9, ash: 6e4, ore: [900, 900, 0, 300] }),
  'Steel mountain': (N) => make(N, { broken: 8, bigs: 4, magma: 8, tree: ['hens', 'hatch', 'picks', 'seams', 'bellows', 'mason', 'ashfall'], wide: 22, tall: 22, rows: [6e9, 4e7, 6e5, 9000, 200, 6], dig: [34, 16, 6, 1], heat: 4e11, ash: 6e5, ore: [2000, 2000, 0, 900], blocks: [0, 0, 0, 0, 40] }),
  'Biggest volcano': (N) => make(N, { broken: 9, bigs: 6, magma: 40, tree: N.tree.map((t) => t.id), wide: 30, tall: 30, rows: [8e12, 6e9, 5e7, 4e5, 6000, 90], dig: [40, 20, 9, 4], heat: 3e15, ash: 4e7, ore: [1e4, 1e4, 0, 1e4, 0, 1e4], bombs: [900, 900, 900, 900, 900, 900] }),
  'The end': (N) => make(N, { broken: N.sky.length, bigs: 6, tree: N.tree.map((t) => t.id), wide: 30, tall: 30, rows: [100, 50, 20, 9, 4, 2], dig: [40, 20, 9, 4] }),
};
export function openPanel({ world, stand }: { world: ReturnType<typeof makeWorld>; stand: () => void }) {
  const known = settings(); let changes: Record<string, number> = {}; try { changes = JSON.parse(localStorage.getItem(NUMBERS) ?? '{}'); withChanges(changes); } catch { changes = {}; }
  const jumpTo = (name: string) => { play.shapes = false; restart(MOMENTS[name](play.N), 0, [], name === 'New game' ? [] : STEPS.map((s) => s.id)); if (name !== 'New game') write(`JUMPED in the test scene to: ${name}`); save(); };
  /** As if the page had been shut this long. */ const leave = (hours: number) => { play.wall -= hours * 3.6e6; catchUp(); };
  Object.assign(window, { __grow: { play, app, R, world, MOMENTS, jumpTo, step, erupt, bigOne, stoke, save, leave } });
  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; if (innerWidth < 760) key.style.top = '40%'; else { key.style.top = 'auto'; key.style.bottom = '8px'; } // on a phone the menu lies over the bottom
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true; const toggle = () => { panel.hidden = !panel.hidden; }; key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel); panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><p id="ts-read"></p><h3>Time</h3><div class="row"><button data-do="pause">Pause</button>${[1, 4, 20, 100].map((s) => `<button data-speed="${s}">×${s}</button>`).join('')}</div><div class="row"><button data-away="1">Away 1 hour</button><button data-away="8">Away 8 hours</button></div>
    <h3>Jump to</h3><div class="row">${Object.keys(MOMENTS).map((n) => `<button data-jump="${n}">${n}</button>`).join('')}</div><div class="row"><button data-do="heat">Heat ×100</button><button data-do="ash">Ash ×10 +100</button><button data-do="ore">Ore ×10 +100</button><button data-do="magma">+10 Magma</button><button data-do="sky">Break the next thing</button><button data-do="night">Day / night</button><button data-do="log">Copy the run log</button></div>
    <h3>Look at</h3><div class="row"><button data-do="wide">+1 wide</button><button data-do="tall">+1 tall</button><button data-do="flat">Sandcastle</button><button data-do="rocks">Hot rocks</button><button data-do="shapes">Every model</button></div><label><span>eruption</span><input id="ts-scrub" type="range" tabindex="-1" min="0" max="0.99" step="0.005" value="0"></label>
    <h3>Drawing</h3><label><span>quality</span><input id="ts-quality" type="range" tabindex="-1" min="-1" max="${world.quality().levels - 1}" step="1" value="-1"></label><p id="ts-quality-read"></p>
    <h3>Numbers</h3><div class="row">${import.meta.env.DEV ? '<button data-do="save">Save to game</button>' : ''}<button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div><p id="ts-note" role="status"></p><textarea hidden readonly aria-label="Text to copy"></textarea><input id="ts-find" type="search" placeholder="Find a number, like: farm heat" aria-label="Find a number"><div id="ts-numbers"></div>`;
  const $ = <E extends HTMLElement>(id: string) => panel.querySelector(`#${id}`) as E, note = (t: string) => { $('ts-note').textContent = t; };
  const use = () => { play.N = withChanges(changes); stand(); try { localStorage.setItem(NUMBERS, JSON.stringify(changes)); } catch { /* play on */ } };
  const redraw: (() => void)[] = [], groups = new Map<string, HTMLDetailsElement>(), NAMES: Record<string, (id: string) => string | undefined> = { rows: (b) => ROW[b]?.one, diggers: (b) => DIGGER[b]?.one, materials: (b) => MATERIAL[b]?.name, sky: (b) => SKY[b] && cap(SKY[b].the), tree: (b) => TREE[b] && `Tree: ${TREE[b].name}` };
  for (const [path, s] of Object.entries(known)) {
    const [a, b, c] = path.split('.'), group = c ? NAMES[a]?.(b) ?? `${a}: ${b}` : a, label = c ?? b;
    if (!groups.has(group)) { const el = document.createElement('details'); el.innerHTML = `<summary>${group}</summary>`; $('ts-numbers').append(el); groups.set(group, el); }
    // Numbers here run from a thousandth to more than a million million million, so a slider goes from a tenth to ten times the saved one.
    const line = document.createElement('label'), lo = Math.max(s.min, s.value / 10), hi = Math.min(s.max, s.value * 10 || s.max); line.dataset.path = `${group} ${path}`.toLowerCase();
    line.innerHTML = `<span>${label}</span><input type="range" tabindex="-1" min="0" max="1" step="0.001"><input type="number" data-key="${path}" min="${s.min}" max="${s.max}" step="any"><i></i><button type="button" title="Back to the saved number">↺</button>`;
    const [x, y] = [...line.querySelectorAll('input')], even = lo > 0, at = (k: number) => (even ? lo * (hi / lo) ** k : lo + (hi - lo) * k), show = () => { const now = changes[path] ?? s.value; if (document.activeElement !== x) x.value = String(even ? Math.log(now / lo) / Math.log(hi / lo) : (now - lo) / (hi - lo)); if (document.activeElement !== y) y.value = String(now); line.classList.toggle('changed', path in changes); };
    const set = (n: number) => { const next = { ...changes, [path]: s.step >= 1 && s.max <= 100 ? Math.round(n) : n }; if (n === s.value) delete next[path]; try { withChanges(next); } catch (e) { note((e as Error).message); return; } note(''); changes = next; use(); show(); };
    x.oninput = () => set(Number(at(Number(x.value)).toPrecision(3))); y.oninput = () => { if (y.value !== '') set(Number(y.value)); }; y.onblur = show; line.querySelector('button')!.onclick = (e) => { e.preventDefault(); set(s.value); }; redraw.push(show); show(); groups.get(group)!.append(line);
  }
  $<HTMLInputElement>('ts-find').oninput = (e) => { const words = (e.target as HTMLInputElement).value.toLowerCase().split(/\s+/).filter(Boolean); for (const d of groups.values()) { let any = false; for (const l of d.querySelectorAll<HTMLElement>('label')) { l.hidden = !words.every((w) => l.dataset.path!.includes(w)); any ||= !l.hidden; } d.hidden = !any; d.open = any && words.length > 0; } };
  $<HTMLInputElement>('ts-scrub').oninput = (e) => { if (!play.show) { if (!R.canErupt(play.g, play.N)) jumpTo('Rock pile'); erupt(); } play.paused = true; play.show!.at = Number((e.target as HTMLInputElement).value) * play.show!.seconds; note('Paused. Press Pause to let it run.'); };
  // Furthest left lets the drawing ease off by itself (world/pace.ts); any other place holds it at that step, 0 being the full look.
  $<HTMLInputElement>('ts-quality').oninput = (e) => { const v = Number((e.target as HTMLInputElement).value); world.hold(v < 0 ? null : v); };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { const a = panel.querySelector('textarea')!; a.hidden = false; a.value = t; a.select(); note('Copy the text below.'); } };
  let dark = false; const took = (what: string) => write(`TOOK ${what} in the test scene`), acts: Record<string, () => void | Promise<void>> = {
    close: toggle, pause: () => { play.paused = !play.paused; }, heat: () => { play.g.heat = play.g.heat * 100 + 100; took('Heat'); }, ash: () => { play.g.ash = play.g.ash * 10 + 100; took('Ash'); }, ore: () => { play.g.ore = play.g.ore.map((n) => n * 10 + 100); play.g.blocks = play.g.blocks.map((n) => n * 10 + 100); took('ore and blocks'); }, magma: () => { play.g.magma += 10; took('Magma'); },
    sky: () => { if (!R.isOver(play.g, play.N)) { play.news = [play.g.broken]; play.g.broken++; took('the next thing in the sky'); } }, night: () => { dark = !dark; world.night(dark ? 1 : 0); },
    wide: () => { play.g.wide++; took('a wide course'); }, tall: () => { play.g.tall++; took('a tall course'); }, flat: () => { play.g.wide = play.g.tall = 0; took('the volcano away'); }, shapes: () => { play.shapes = !play.shapes; note(play.shapes ? 'Every model: a band of each material, every heap, every seam, the diggers' : ''); }, rocks: () => { play.g.bombs = Array.from({ length: play.N.bombs.most }, () => 5); },
    log: () => copy(`${logText()}\nChanged numbers: ${JSON.stringify(changes)}`), copy: () => copy(JSON.stringify(changes, null, 1)), reset: () => { changes = {}; use(); redraw.forEach((f) => f()); note('Back to the saved numbers'); },
    async save() {
      if (!Object.keys(changes).length) { note('Nothing has changed'); return; }
      const r = await fetch('/__grow-numbers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(changes) }).catch(() => null);
      if (!r?.ok) { note(r && r.status !== 404 ? await r.text() : 'This copy can’t save into the game. Use Copy changes instead.'); return; }
      for (const [k, n] of Object.entries(changes)) known[k].value = n; changes = {}; try { localStorage.removeItem(NUMBERS); } catch { /* fine */ } redraw.forEach((f) => f()); note('Saved into src/next/grow/numbers.json. Tell Claude to keep them.');
    },
  };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset ?? {}; if (d.do) void acts[d.do](); if (d.speed) { play.speed = Number(d.speed); note(`Speed ×${d.speed}`); } if (d.away) leave(Number(d.away)); if (d.jump) { jumpTo(d.jump); note(`Now at: ${d.jump}`); } });
  setInterval(() => { if (panel.hidden) return; const { g, N } = play; $('ts-read').textContent = `Played ${F.clock(play.played)} · ${g.eruptions} eruptions · ${g.bigs} Big Ones · ${g.broken} of ${N.sky.length} broken · ${g.wide} wide, ${g.tall} tall · reach ${count(R.reach(g, N))} of ${count(R.next(g, N)?.need ?? 0)}`;
    const q = world.quality(); $('ts-quality-read').textContent = `${q.held ? 'Held at' : 'By itself, now at'} step ${q.level} of ${q.levels - 1} · ${Math.round(q.sharp * 100)}% sharp · shadows ${q.shadow} · ${q.ms.toFixed(1)} ms a frame${q.held ? '' : ` · tries a step up after ${q.wait} s on time`}`; }, 250);
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
