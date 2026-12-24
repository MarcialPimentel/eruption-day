/** The new game's test scene: every number live, moments to jump to, time control and shows to watch. Only in Marz's own copies: the public one leaves it out. */
import '../../test-scene/panel.css';
import * as R from '../rules';
import { settings, withChanges } from '../numbers';
import * as F from './format';
import { app, blow, cut, KEYS, logText, restart, save, sound, step, write } from './app';
import { hush } from './hud';
import * as Lay from './layout';
import { SITUATIONS } from './situations';
import { engine, heard } from './sound';
import { SKY } from './words';
import type { makeWorld } from './world';

const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? '{}'); } catch { return {}; } };
const keep = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* play on */ } };

export function openPanel(world: ReturnType<typeof makeWorld>) {
  const known = settings();
  let changes: Record<string, number> = read(KEYS.numbers);
  try { withChanges(changes); } catch { changes = {}; }
  Object.assign(window, { __new: { app, R, world, restart, SITUATIONS, blow, step, Lay, engine, heard } });

  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)'; key.style.top = 'auto'; key.style.bottom = '8px';
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true;
  const toggle = () => { panel.hidden = !panel.hidden; readout(); };
  key.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel);
  panel.innerHTML = `<h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2><p id="ts-read"></p>
    <h3>Run log</h3><div class="row"><button data-do="log">Show</button><button data-do="copyLog">Copy</button></div><textarea id="ts-log" hidden readonly aria-label="Run log"></textarea>
    <h3>Jump to</h3><div class="row"><select id="ts-jump" aria-label="Moment"></select><button data-do="jump">Go</button></div>
    <div class="row"><button data-do="keep">Save this moment</button><button data-do="fill">Fill all plots</button><button data-do="ash">10× Ash</button><button data-do="magma">+10 Magma</button><button data-do="glow">Glow on/off</button></div>
    <h3>Time</h3><div class="row"><button data-do="pause">Pause</button><button data-do="step">Step</button><select id="ts-speed" aria-label="Speed">${[0.25, 0.5, 1, 2, 4, 10].map((s) => `<option value="${s}"${s === 1 ? ' selected' : ''}>×${s}</option>`).join('')}</select></div>
    <h3>Watch a show</h3><div class="row"><select id="ts-sky" aria-label="What it hits"><option value="">Hits nothing</option>${app.N.sky.map((s, i) => `<option value="${i}">Breaks ${SKY[s.id].the}</option>`).join('')}</select><button data-do="watch">Eruption</button><button data-do="watchBig">Big One</button></div>
    <h3>Numbers</h3><div class="row"><button data-do="save">Save to game</button><button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div>
    <p id="ts-note" role="status"></p><textarea id="ts-text" hidden readonly aria-label="Changed numbers"></textarea><input id="ts-find" type="search" placeholder="Find a number, like: corn size" aria-label="Find a number"><div id="ts-numbers"></div>`;
  const $ = <E extends HTMLElement>(id: string) => panel.querySelector(`#${id}`) as E, note = (t: string) => { $('ts-note').textContent = t; };
  panel.addEventListener('keydown', (e) => { if (e.code !== 'Backquote') e.stopPropagation(); });

  const jump = $<HTMLSelectElement>('ts-jump'), list = () => jump.replaceChildren(...[...Object.keys(SITUATIONS), ...Object.keys(read(KEYS.moments))].map((n) => new Option(n, n))); list();
  const use = () => {
    app.N = cut(withChanges(changes)); keep(KEYS.numbers, changes);
    // A plot whose number of places changed keeps what it has.
    for (const p of app.g.plots) if (p && p.spots.length !== app.N.things[p.thing].slots) p.spots = Array.from({ length: app.N.things[p.thing].slots }, (_, i) => p.spots[i] ?? 0);
  };
  const redraw: (() => void)[] = [], groups = new Map<string, HTMLElement>();
  const word = (path: string) => { const [a, b, ...rest] = path.split('.'); return a === 'sky' ? { group: 'Sky', label: `${SKY[b]?.the} ${rest.join(' ')}` } : rest.length ? { group: `${a}: ${b}`, label: rest.join(' ') } : { group: a, label: b ?? a }; };
  for (const [path, s] of Object.entries(known)) {
    if (path.startsWith('sky.') && R.nth(app.N, path.split('.')[1]) === Infinity) continue;
    const w = word(path);
    if (!groups.has(w.group)) { const d = document.createElement('details'); d.innerHTML = `<summary>${w.group}</summary>`; $('ts-numbers').append(d); groups.set(w.group, d); }
    const line = document.createElement('label'); line.dataset.path = `${w.group} ${w.label}`.toLowerCase();
    line.innerHTML = `<span>${w.label}</span><input type="range" tabindex="-1" min="${s.min}" max="${Math.min(s.max, s.value * 4 || s.max)}" step="${s.step}"><input type="number" data-key="${path}" min="${s.min}" max="${s.max}" step="any"><i></i><button type="button" title="Back to the saved number">↺</button>`;
    const [a, b] = [...line.querySelectorAll('input')];
    const show = () => { const now = String(changes[path] ?? s.value); a.value = now; if (document.activeElement !== b) b.value = now; line.classList.toggle('changed', path in changes); };
    const set = (n: number) => { const next = { ...changes, [path]: n }; if (n === s.value) delete next[path]; try { withChanges(next); } catch (e) { note((e as Error).message); return; } note(''); changes = next; use(); show(); };
    a.oninput = () => set(Number(a.value)); b.oninput = () => { if (b.value !== '') set(Number(b.value)); }; b.onblur = show;
    line.querySelector('button')!.onclick = (e) => { e.preventDefault(); set(s.value); };
    redraw.push(show); show(); groups.get(w.group)!.append(line);
  }
  $<HTMLInputElement>('ts-find').oninput = (e) => { const words = (e.target as HTMLInputElement).value.toLowerCase().split(/\s+/).filter(Boolean); for (const d of groups.values()) { let any = false; for (const l of d.querySelectorAll<HTMLElement>('label')) { l.hidden = !words.every((w) => l.dataset.path!.includes(w)); any ||= !l.hidden; } d.hidden = !any; (d as HTMLDetailsElement).open = any && words.length > 0; } };

  const watch = (big: boolean) => {
    if (app.show) { note('Wait for this eruption first'); return; }
    const pick = $<HTMLSelectElement>('ts-sky').value, i = pick === '' ? null : Number(pick), { N, g } = app, from = g.plots.flatMap((p, plot) => (p?.pile ? [{ thing: p.thing, plot, n: p.pile, spots: [] }] : []));
    // Only the show: the game's Ash, sky and plots don't change.
    app.show = { big, pretend: true, before: g.best, at: 0, plots: g.plots.length, hits: i === null ? 0 : N.sky[i].hits, seconds: big ? N.show.bigOne : i !== null ? N.show.hit : N.show.usual, from: from.length ? from : [{ thing: 'corn', plot: 0, n: 40, spots: [] }], report: { size: 0, height: i === null ? (N.sky[Math.min(g.broken, N.sky.length - 1)].height * 0.5) : N.sky[i].height, ash: 0, record: false, hit: i, broke: i, magma: 0, sum: null as never /* only a real eruption is worked out */ } };
  };
  const acts: Record<string, () => void | Promise<void>> = {
    close: toggle,
    jump() { const n = jump.value, made = SITUATIONS[n], g = made ? made(app.N) : read(KEYS.moments)[n]; if (!sound(g, app.N)) { note('That moment no longer fits these numbers'); return; } hush(); restart(g, 0, [], n === 'New game' ? [] : ['build', 'quick', 'many', 'light', 'heavy', 'erupt', 'shop', 'land']); if (n !== 'New game') write(`JUMPED in the test scene to: ${n}`); save(); note(`Now at: ${n}`); },
    keep() { const mine = read(KEYS.moments), n = `Mine ${Object.keys(mine).length + 1} (${F.height(app.g.best)})`; mine[n] = structuredClone(app.g); keep(KEYS.moments, mine); list(); jump.value = n; note(`Saved as "${n}"`); },
    log() { const area = $<HTMLTextAreaElement>('ts-log'); area.hidden = false; area.value = report(); },
    async copyLog() { try { await navigator.clipboard.writeText(report()); note('Run log copied. Paste it to Claude.'); } catch { acts.log(); $<HTMLTextAreaElement>('ts-log').select(); note('The log is selected: copy it and paste it to Claude.'); } },
    fill() { for (const p of app.g.plots) if (p) { p.pile = R.capacity(app.g, app.N, p.thing); p.spots.fill(1); } write('FILLED all plots in the test scene'); },
    ash() { app.g.ash = Math.max(1000, app.g.ash * 10); write('TOOK Ash in the test scene'); }, magma() { app.g.magma += 10; app.g.bigOnes ||= 1; write('TOOK Magma in the test scene'); },
    glow() { note(world.glow() ? 'Glow is on.' : 'Glow is off.'); },
    pause() { app.paused = !app.paused; panel.querySelector('[data-do=pause]')!.textContent = app.paused ? 'Play' : 'Pause'; },
    step() { app.paused = true; panel.querySelector('[data-do=pause]')!.textContent = 'Play'; step(0.1); },
    watch: () => watch(false), watchBig: () => watch(true),
    async save() {
      if (!Object.keys(changes).length) { note('Nothing has changed'); return; }
      const r = await fetch('/__new-numbers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(changes) }).catch(() => null);
      if (!r?.ok) { note(r && r.status !== 404 ? await r.text() : 'This copy can’t save into the game. Use Copy changes instead.'); return; }
      for (const [k, n] of Object.entries(changes)) known[k].value = n;
      changes = {}; keep(KEYS.numbers, changes); redraw.forEach((f) => f());
      note('Saved into src/next/numbers.json. Tell Claude to keep them.');
    },
    async copy() { const t = JSON.stringify(changes, null, 1), area = $<HTMLTextAreaElement>('ts-text'); area.hidden = false; area.value = t; try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); } catch { area.select(); note('Copy the text below and paste it to Claude.'); } },
    reset() { changes = {}; use(); redraw.forEach((f) => f()); note('Back to the saved numbers'); },
  };
  const report = () => (Object.keys(changes).length ? `${logText()}\nNumbers changed in the test scene now: ${JSON.stringify(changes)}` : logText());
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset?.do; if (d) void acts[d](); });
  $<HTMLSelectElement>('ts-speed').onchange = (e) => { app.speed = Number((e.target as HTMLSelectElement).value); };
  function readout() {
    if (panel.hidden) return;
    const { g, N } = app;
    $('ts-read').textContent = `Played ${F.clock(app.played)} · ${g.eruptions} eruptions · ${g.bigOnes} Big Ones · ${g.broken} of ${N.sky.length} broken · ${g.villagers.length} villagers · height ×${F.count(R.multiplier(g, N))} · ${Math.round(R.fullness(g, N) * 100)}% full`;
  }
  setInterval(readout, 250);
}
