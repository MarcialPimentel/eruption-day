/** The test scene for Hotter: speed, time away, moments to jump to, every shape, an eruption to scrub, and every number live. */
import '../../../test-scene/panel.css';
import { app } from '../../page/app';
import * as F from '../../page/format';
import type { makeWorld } from '../../page/world';
import { settings, withChanges, type Numbers } from '../numbers';
import * as R from '../rules';
import { STEPS } from './first';
import { catchUp, erupt, logText, NUMBERS, play, restart, save, step, stoke, write } from './game';
import { count, DIGGER, FUEL, MATERIAL, SKY, TREE } from './words';

type Sketch = Partial<Omit<R.Game, 'fuel'>> & { fuel?: string };
/** A game from a few lines: whatever isn't named is as a new game has it. Lists are filled out with noughts. */
const make = (N: Numbers, s: Sketch) => {
  const g = R.newGame(N), fill = (into: number[], from?: number[]) => into.map((_, i) => from?.[i] ?? 0); Object.assign(g, s, { fuel: N.fuels.findIndex((f) => f.id === s.fuel), on: s.fuel ? s.on ?? 5 : 0, dig: fill(g.dig, s.dig), ore: fill(g.ore, s.ore), blocks: fill(g.blocks, s.blocks), old: fill(g.old, s.old) });
  for (let c = 0; c < g.courses; c++) g.used[R.materialOf(N, c).m] += N.body.course * N.body.grow ** R.materialOf(N, c).nth;
  g.eruptions = s.eruptions ?? g.broken; g.best = g.broken ? N.sky[g.broken - 1].height : 0; g.age = s.age ?? 300; g.heat = Math.min(g.heat, R.holds(g, N)); return g;
};
const need = (N: Numbers, id: string) => N.sky.find((x) => x.id === id)!.need;
/** Moments to jump to. A test opens every one. */
export const MOMENTS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N),
  'Before the first eruption': (N) => make(N, { courses: 9, fuel: 'barn', on: 2, heat: need(N, 'plane') * 1.05, ore: [4, 9] }),
  'After the first eruption': (N) => { const g = make(N, { courses: 9, fuel: 'barn', on: 2, heat: need(N, 'plane') * 1.05 }); R.erupt(g, N); return g; },
  // Hot enough to melt basalt, or to send a village: one or the other.
  'A forge choice': (N) => { const g = make(N, { broken: 1, dig: [1], tree: ['start'], courses: 9, fuel: 'barn', on: 3, ore: [20, 60], ash: 3 }), want = Math.max(N.materials[2].temp, N.fuels[3].heat) * 1.05; while (R.holds(g, N) < want && g.courses < 11) g.courses++; g.heat = Math.min(want, R.holds(g, N)); return g; },
  'Iron from the plane': (N) => make(N, { broken: 2, dig: [2, 1], tree: ['start', 'picks'], courses: 13, fuel: 'village', on: 6, heat: 6e4, ore: [20, 20, 0, 30], old: [0, 0, 0, 20] }),
  'Before the station': (N) => make(N, { broken: 3, dig: [4, 3, 1], tree: ['start', 'draft', 'picks', 'bellows'], courses: 19, fuel: 'town', on: 9, heat: need(N, 'station') * 1.05, ore: [9, 9, 0, 40] }),
  'After the station': (N) => { const g = make(N, { broken: 3, dig: [4, 3, 1], tree: ['start', 'draft', 'picks', 'bellows'], courses: 20, fuel: 'town', on: 9, heat: need(N, 'station') * 1.05 }); R.erupt(g, N); return g; },
  'Before the Moon': (N) => make(N, { broken: 4, dig: [8, 5, 2], tree: ['start', 'draft', 'picks', 'seams', 'bellows', 'mason', 'ashfall'], courses: 24, fuel: 'mountain', on: 8, heat: need(N, 'moon') * 1.05 }),
  'A late mountain': (N) => make(N, { broken: 6, dig: [16, 10, 5], tree: N.tree.filter((t) => t.id !== 'walls').map((t) => t.id), courses: 32, fuel: 'moon', on: 8, heat: 3e9, ore: [900, 900, 0, 900, 900, 400], old: [0, 0, 0, 0, 90, 60] }),
  'Before the last eruption': (N) => make(N, { broken: 7, dig: [22, 15, 9], tree: N.tree.map((t) => t.id), courses: R.mostCourses(N), fuel: 'mars', on: 9, heat: need(N, 'jupiter') * 1.02 }),
  'The end': (N) => make(N, { broken: N.sky.length, eruptions: 9, dig: [20, 10, 5], tree: N.tree.map((t) => t.id) }),
};
export function openPanel({ world, stand }: { world: ReturnType<typeof makeWorld>; stand: () => void }) {
  const known = settings(); let changes: Record<string, number> = {}; try { changes = JSON.parse(localStorage.getItem(NUMBERS) ?? '{}'); withChanges(changes); } catch { changes = {}; }
  const jumpTo = (name: string) => { play.shapes = false; restart(MOMENTS[name](play.N), 0, [], name === 'New game' ? [] : STEPS.map((s) => s.id)); if (name !== 'New game') write(`JUMPED in the test scene to: ${name}`); save(); };
  /** As if the page had been shut this long. */ const leave = (hours: number) => { play.wall -= hours * 3.6e6; catchUp(); };
  Object.assign(window, { __hotter: { play, app, R, world, MOMENTS, jumpTo, step, erupt, stoke, save, leave } });
  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; if (innerWidth < 760) key.style.top = '40%'; else { key.style.top = 'auto'; key.style.bottom = '8px'; } // on a phone the menu lies over the bottom
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true; const toggle = () => { panel.hidden = !panel.hidden; }; key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel); panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><p id="ts-read"></p><h3>Time</h3><div class="row"><button data-do="pause">Pause</button>${[1, 4, 20, 100].map((s) => `<button data-speed="${s}">×${s}</button>`).join('')}</div><div class="row"><button data-away="1">Away 1 hour</button><button data-away="8">Away 8 hours</button></div>
    <h3>Jump to</h3><div class="row">${Object.keys(MOMENTS).map((n) => `<button data-jump="${n}">${n}</button>`).join('')}</div><div class="row"><button data-do="heat">Fill with Heat</button><button data-do="ash">Ash ×10 +100</button><button data-do="ore">Ore ×10 +100</button><button data-do="magma">+10 Magma</button><button data-do="sky">Break the next thing</button><button data-do="night">Day / night</button><button data-do="log">Copy the run log</button></div>
    <h3>Look at</h3><div class="row"><button data-do="course">+1 course</button><button data-do="flat">Heap of sand</button><button data-do="shapes">Every model</button></div><label><span>eruption</span><input id="ts-scrub" type="range" tabindex="-1" min="0" max="0.99" step="0.005" value="0"></label>
    <h3>Drawing</h3><label><span>quality</span><input id="ts-quality" type="range" tabindex="-1" min="-1" max="${world.quality().levels - 1}" step="1" value="-1"></label><p id="ts-quality-read"></p>
    <h3>Numbers</h3><div class="row">${import.meta.env.DEV ? '<button data-do="save">Save to game</button>' : ''}<button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div><p id="ts-note" role="status"></p><textarea hidden readonly aria-label="Text to copy"></textarea><input id="ts-find" type="search" placeholder="Find a number, like: cow rate" aria-label="Find a number"><div id="ts-numbers"></div>`;
  const $ = <E extends HTMLElement>(id: string) => panel.querySelector(`#${id}`) as E, note = (t: string) => { $('ts-note').textContent = t; };
  const use = () => { play.N = withChanges(changes); stand(); try { localStorage.setItem(NUMBERS, JSON.stringify(changes)); } catch { /* play on */ } };
  const redraw: (() => void)[] = [], groups = new Map<string, HTMLDetailsElement>(), NAMES: Record<string, (id: string) => string | undefined> = { fuels: (b) => FUEL[b]?.one, diggers: (b) => DIGGER[b]?.one, materials: (b) => MATERIAL[b]?.name, sky: (b) => SKY[b] && cap(SKY[b].the), tree: (b) => TREE[b] && `Tree: ${TREE[b].name}` };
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
  $<HTMLInputElement>('ts-scrub').oninput = (e) => { if (!play.show) { if (!R.canErupt(play.g, play.N)) jumpTo('Before the first eruption'); erupt(); } play.paused = true; play.show!.at = Number((e.target as HTMLInputElement).value) * play.show!.seconds; note('Paused. Press Pause to let it run.'); };
  // Furthest left lets the drawing ease off by itself (world/pace.ts); any other place holds it at that step, 0 being the full look.
  $<HTMLInputElement>('ts-quality').oninput = (e) => { const v = Number((e.target as HTMLInputElement).value); world.hold(v < 0 ? null : v); };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { const a = panel.querySelector('textarea')!; a.hidden = false; a.value = t; a.select(); note('Copy the text below.'); } };
  let dark = false; const took = (what: string) => write(`TOOK ${what} in the test scene`), acts: Record<string, () => void | Promise<void>> = {
    close: toggle, pause: () => { play.paused = !play.paused; }, heat: () => { play.g.heat = R.holds(play.g, play.N); took('Heat, all the walls hold'); }, ash: () => { play.g.ash = play.g.ash * 10 + 100; took('Ash'); }, ore: () => { play.g.ore = play.g.ore.map((n) => n * 10 + 100); play.g.blocks = play.g.blocks.map((n) => n * 10 + 100); took('ore and blocks'); }, magma: () => { play.g.magma += 10; took('Magma'); },
    sky: () => { if (!R.isOver(play.g, play.N)) { play.g.broken++; took('the next thing in the sky'); } }, night: () => { dark = !dark; world.night(dark ? 1 : 0); },
    course: () => { if (play.g.courses < R.mostCourses(play.N)) play.g.courses++; took('a course'); }, flat: () => { play.g.courses = 0; took('the volcano away'); }, shapes: () => { play.shapes = !play.shapes; note(play.shapes ? 'Every model: a band of each material, every wreck, everything that walks, every seam, the diggers' : ''); },
    log: () => copy(`${logText()}\nChanged numbers: ${JSON.stringify(changes)}`), copy: () => copy(JSON.stringify(changes, null, 1)), reset: () => { changes = {}; use(); redraw.forEach((f) => f()); note('Back to the saved numbers'); },
    async save() {
      if (!Object.keys(changes).length) { note('Nothing has changed'); return; }
      const r = await fetch('/__hotter-numbers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(changes) }).catch(() => null);
      if (!r?.ok) { note(r && r.status !== 404 ? await r.text() : 'This copy can’t save into the game. Use Copy changes instead.'); return; }
      for (const [k, n] of Object.entries(changes)) known[k].value = n; changes = {}; try { localStorage.removeItem(NUMBERS); } catch { /* fine */ } redraw.forEach((f) => f()); note('Saved into src/next/hotter/numbers.json. Tell Claude to keep them.');
    },
  };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset ?? {}; if (d.do) void acts[d.do](); if (d.speed) { play.speed = Number(d.speed); note(`Speed ×${d.speed}`); } if (d.away) leave(Number(d.away)); if (d.jump) { jumpTo(d.jump); note(`Now at: ${d.jump}`); } });
  setInterval(() => { if (panel.hidden) return; const { g, N } = play; $('ts-read').textContent = `Played ${F.clock(play.played)} · ${g.eruptions} eruptions · ${g.broken} of ${N.sky.length} broken · ${g.courses} courses · heat ${count(g.heat)} of ${count(R.holds(g, N))}, next needs ${count(R.next(g, N)?.need ?? 0)}`;
    const q = world.quality(); $('ts-quality-read').textContent = `${q.held ? 'Held at' : 'By itself, now at'} step ${q.level} of ${q.levels - 1} · ${Math.round(q.sharp * 100)}% sharp · shadows ${q.shadow} · ${q.ms.toFixed(1)} ms a frame${q.held ? '' : ` · tries a step up after ${q.wait} s on time`}`; }, 250);
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
