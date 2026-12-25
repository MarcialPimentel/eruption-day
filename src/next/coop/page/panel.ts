/** The coop loop's test scene: speed, moments to jump to, and every number live. */
import '../../../test-scene/panel.css';
import * as F from '../../page/format';
import type { makeWorld } from '../../page/world';
import { paths, withChanges, type Numbers } from '../numbers';
import * as R from '../rules';
import { erupt, logText, NUMBERS, play, restart, save, step } from './game';

const make = (N: Numbers, broken: number, have: Partial<R.Game>, homes: Partial<R.Game['homes']>, machines: Partial<R.Game['machines']> = {}, gifts: Partial<R.Game['gifts']> = {}, pile: Partial<R.Game['pile']> = {}, jobs: Partial<R.Game['jobs']> = {}) => {
  const g = R.newGame(N); Object.assign(g, { broken, eruptions: broken * 3, best: broken ? N.sky[broken - 1].height : 0 }, have); Object.assign(g.homes, homes); Object.assign(g.machines, machines); Object.assign(g.gifts, gifts); Object.assign(g.pile, pile); Object.assign(g.jobs, jobs); R.settle(g, N); return g;
};
/** Moments to jump to. A test opens every one. */
export const MOMENTS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N), 'First people': (N) => make(N, 1, { ash: 40 }, { chickens: 4 }, {}, {}, { chickens: 20 }), 'First Magma': (N) => make(N, 2, { ash: 300, stone: 400, magma: 1, best: 600 }, { chickens: 12 }, { feeder: 1, bellows: 1 }, {}, { chickens: 300 }, { dig: 2, herd: 2 }),
  'Cows': (N) => make(N, 4, { ash: 9000, stone: 900, magma: 2, huts: 2, heat: 300 }, { chickens: 22, goats: 9 }, { feeder: 2, bellows: 3, sieve: 2 }, { startle: 1, embers: 1 }, { chickens: 2500, goats: 90 }, { dig: 4, herd: 4, stoke: 2 }),
  'Biggest piles': (N) => make(N, 9, { ash: 2e6, stone: 9000, magma: 3, huts: 9, heat: 3000 }, { chickens: 50, goats: 36, cows: 45 }, { feeder: 6, bellows: 6, sieve: 6 }, { startle: 3, embers: 2, quiet: 2 }, { chickens: 3e4, goats: 4000, cows: 9000 }, { dig: 9, herd: 9, stoke: 9 }),
  'Breaks many at once': (N) => make(N, 0, {}, { chickens: 3 }, {}, {}, { chickens: 5000 }), 'The end': (N) => make(N, N.sky.length, {}, { chickens: 50, goats: 36, cows: 45 }, { feeder: 6, bellows: 6, sieve: 6 }),
};
export function openPanel({ world, stand }: { world: ReturnType<typeof makeWorld>; stand: () => void }) {
  let changes: Record<string, number> = {}; try { changes = JSON.parse(localStorage.getItem(NUMBERS) ?? '{}'); withChanges(changes); } catch { changes = {}; }
  const jumpTo = (name: string) => { restart(MOMENTS[name](play.N)); save(); }; Object.assign(window, { __coop: { play, R, world, MOMENTS, jumpTo, step, erupt } });
  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; key.style.top = 'auto'; key.style.bottom = '8px';
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true; const toggle = () => { panel.hidden = !panel.hidden; }; key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel); panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });
  const groups = new Map<string, string>(); for (const [path, value] of paths()) { const [a, b, c] = path.split('.'), group = c ? `${a}: ${b}` : a; groups.set(group, `${groups.get(group) ?? ''}<label><span>${c ?? b}</span><input type="range" tabindex="-1" data-path="${path}" min="0" max="${value * 4 || 10}" step="any"><input type="number" data-path="${path}" min="0" step="any"><i>${value}</i></label>`); }
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><h3>Time</h3><div class="row"><button data-do="pause">Pause</button>${[1, 2, 4, 8].map((s) => `<button data-speed="${s}">×${s}</button>`).join('')}</div><h3>Jump to</h3><div class="row">${Object.keys(MOMENTS).map((n) => `<button data-jump="${n}">${n}</button>`).join('')}</div>
    <div class="row"><button data-do="ash">Double Ash and Stone, +1 Magma</button><button data-do="night">Day / night</button><button data-do="log">Copy the run log</button></div><h3>Numbers</h3><div class="row"><button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div><p id="ts-note" role="status"></p><textarea hidden readonly aria-label="Text to copy"></textarea>${[...groups].map(([g, rows]) => `<details><summary>${g}</summary>${rows}</details>`).join('')}`;
  const note = (t: string) => { panel.querySelector('#ts-note')!.textContent = t; }, real = new Map(paths()), inputs = [...panel.querySelectorAll<HTMLInputElement>('input')];
  const show = () => { for (const i of inputs) { if (document.activeElement !== i) i.value = String(changes[i.dataset.path!] ?? real.get(i.dataset.path!)); i.parentElement!.classList.toggle('changed', i.dataset.path! in changes); } };
  const use = () => { play.N = withChanges(changes); stand(); try { localStorage.setItem(NUMBERS, JSON.stringify(changes)); } catch { /* play on */ } show(); };
  for (const i of inputs) i.oninput = () => { if (i.value === '') return; const was = changes; changes = { ...changes, [i.dataset.path!]: Number(Number(i.value).toPrecision(4)) }; if (changes[i.dataset.path!] === real.get(i.dataset.path!)) delete changes[i.dataset.path!]; try { use(); note(''); } catch (e) { changes = was; note((e as Error).message); } };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { const a = panel.querySelector('textarea')!; a.hidden = false; a.value = t; a.select(); note('Copy the text below.'); } };
  let dark = false; const acts: Record<string, () => void> = { close: toggle, pause: () => { play.paused = !play.paused; }, ash: () => { play.g.ash *= 2; play.g.stone *= 2; play.g.magma += 1; play.log.push('        TOOK more of everything in the test scene'); }, night: () => { dark = !dark; world.night(dark ? 1 : 0); }, log: () => void copy(`${logText()}\nChanged numbers: ${JSON.stringify(changes)}`), copy: () => void copy(JSON.stringify(changes, null, 1)), reset: () => { changes = {}; use(); note('Back to the saved numbers'); } };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset ?? {}; if (d.do) acts[d.do](); if (d.speed) { play.speed = Number(d.speed); note(`Speed ×${F.count(play.speed)}`); } if (d.jump) { jumpTo(d.jump); note(`Now at: ${d.jump}`); } });
  show();
}
