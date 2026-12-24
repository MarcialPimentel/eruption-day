/** The coop loop's test scene: speed, moments to jump to, and every number live. */
import '../../../test-scene/panel.css';
import * as F from '../../page/format';
import type { makeWorld } from '../../page/world';
import { paths, withChanges, type Numbers } from '../numbers';
import * as R from '../rules';
import { erupt, logText, NUMBERS, play, restart, save, step } from './game';

const make = (N: Numbers, broken: number, ash: number, homes: Partial<R.Game['homes']>, machines: Partial<R.Game['machines']>, pile: Partial<R.Game['pile']> = {}) => { const g = R.newGame(N); Object.assign(g, { broken, ash, eruptions: broken * 3, best: broken ? N.sky[broken - 1].height : 0 }); Object.assign(g.homes, homes); Object.assign(g.machines, machines); Object.assign(g.pile, pile); return g; };
/** Moments to jump to. A test opens every one. */
export const MOMENTS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N), 'First machines': (N) => make(N, 1, 130, { chickens: 4 }, {}, { chickens: 40 }), 'Goats': (N) => make(N, 4, 2500, { chickens: 16 }, { feeder: 1, bellows: 2, sieve: 1 }, { chickens: 900 }),
  'Cows': (N) => make(N, 5, 20000, { chickens: 24, goats: 14 }, { feeder: 2, bellows: 3, sieve: 2 }, { chickens: 2500, goats: 300 }), 'Biggest piles': (N) => make(N, 6, 1e6, { chickens: 34, goats: 24, cows: 12 }, { feeder: 4, bellows: 4, sieve: 4 }, { chickens: 9e4, goats: 9000, cows: 3000 }),
  'Breaks many at once': (N) => make(N, 0, 0, { chickens: 3 }, {}, { chickens: 5000 }), 'The end': (N) => make(N, N.sky.length, 0, { chickens: 30, goats: 20, cows: 8 }, { feeder: 3, bellows: 4, sieve: 3 }),
};
export function openPanel({ world, stand }: { world: ReturnType<typeof makeWorld>; stand: () => void }) {
  let changes: Record<string, number> = {}; try { changes = JSON.parse(localStorage.getItem(NUMBERS) ?? '{}'); withChanges(changes); } catch { changes = {}; }
  const jumpTo = (name: string) => { restart(MOMENTS[name](play.N)); save(); }; Object.assign(window, { __coop: { play, R, world, MOMENTS, jumpTo, step, erupt } });
  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; key.style.top = 'auto'; key.style.bottom = '8px';
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true; const toggle = () => { panel.hidden = !panel.hidden; }; key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel); panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });
  const groups = new Map<string, string>(); for (const [path, value] of paths()) { const [a, b, c] = path.split('.'), group = c ? `${a}: ${b}` : a; groups.set(group, `${groups.get(group) ?? ''}<label><span>${c ?? b}</span><input type="range" tabindex="-1" data-path="${path}" min="0" max="${value * 4 || 10}" step="any"><input type="number" data-path="${path}" min="0" step="any"><i>${value}</i></label>`); }
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><h3>Time</h3><div class="row"><button data-do="pause">Pause</button>${[1, 2, 4, 8].map((s) => `<button data-speed="${s}">×${s}</button>`).join('')}</div><h3>Jump to</h3><div class="row">${Object.keys(MOMENTS).map((n) => `<button data-jump="${n}">${n}</button>`).join('')}</div>
    <div class="row"><button data-do="ash">Double my Ash</button><button data-do="night">Day / night</button><button data-do="log">Copy the run log</button></div><h3>Numbers</h3><div class="row"><button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div><p id="ts-note" role="status"></p><textarea hidden readonly aria-label="Text to copy"></textarea>${[...groups].map(([g, rows]) => `<details><summary>${g}</summary>${rows}</details>`).join('')}`;
  const note = (t: string) => { panel.querySelector('#ts-note')!.textContent = t; }, real = new Map(paths()), inputs = [...panel.querySelectorAll<HTMLInputElement>('input')];
  const show = () => { for (const i of inputs) { if (document.activeElement !== i) i.value = String(changes[i.dataset.path!] ?? real.get(i.dataset.path!)); i.parentElement!.classList.toggle('changed', i.dataset.path! in changes); } };
  const use = () => { play.N = withChanges(changes); stand(); try { localStorage.setItem(NUMBERS, JSON.stringify(changes)); } catch { /* play on */ } show(); };
  for (const i of inputs) i.oninput = () => { if (i.value === '') return; const was = changes; changes = { ...changes, [i.dataset.path!]: Number(Number(i.value).toPrecision(4)) }; if (changes[i.dataset.path!] === real.get(i.dataset.path!)) delete changes[i.dataset.path!]; try { use(); note(''); } catch (e) { changes = was; note((e as Error).message); } };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { const a = panel.querySelector('textarea')!; a.hidden = false; a.value = t; a.select(); note('Copy the text below.'); } };
  let dark = false; const acts: Record<string, () => void> = { close: toggle, pause: () => { play.paused = !play.paused; }, ash: () => { play.g.ash *= 2; play.log.push('        DOUBLED ash in the test scene'); }, night: () => { dark = !dark; world.night(dark ? 1 : 0); }, log: () => void copy(`${logText()}\nChanged numbers: ${JSON.stringify(changes)}`), copy: () => void copy(JSON.stringify(changes, null, 1)), reset: () => { changes = {}; use(); note('Back to the saved numbers'); } };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset ?? {}; if (d.do) acts[d.do](); if (d.speed) { play.speed = Number(d.speed); note(`Speed ×${F.count(play.speed)}`); } if (d.jump) { jumpTo(d.jump); note(`Now at: ${d.jump}`); } });
  show();
}
