/** The test scene. Development builds only: main.ts loads it behind import.meta.env.DEV and tools/check-release.mjs proves it's gone. */
import * as R from '../core/rules';
import { defaults, entries, keys, problems, type Key } from '../core/tuning';
import { app, eruptNow, restart, save, step } from '../game/app';
import { climbHeight, climbY } from '../game/layout';
import { clock, height } from '../game/format';
import type { makeWorld } from '../game/world';
import * as Log from '../game/run-log';
import { SITUATIONS } from './situations';
import './panel.css';

const KEEP = 'eruption-day-tuning-2', MINE = 'eruption-day-situations';
const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? '{}'); } catch { return {}; } };
const base = defaults();
const changes = () => Object.fromEntries(keys.filter((k) => app.T[k] !== base[k]).map((k) => [k, app.T[k]]));

export async function open(world: ReturnType<typeof makeWorld>) {
  const kept = read(KEEP);
  if (!problems(kept).length) Object.assign(app.T, kept);
  Object.assign(window, { __game: { app, R, world, restart, SITUATIONS, eruptNow } });

  const key = document.createElement('button'); key.id = 'test-scene-key'; key.textContent = 'Test'; key.title = 'Test scene (` key)';
  const panel = document.createElement('aside'); panel.id = 'test-scene'; panel.hidden = true;
  const toggle = () => { panel.hidden = !panel.hidden; if (!panel.hidden) { listRuns(); readout(); } };
  key.onclick = toggle;
  addEventListener('keydown', (e) => { if (e.code === 'Backquote') { e.preventDefault(); toggle(); } });
  document.getElementById('view')!.append(key, panel);

  panel.innerHTML = `
    <h2>Test scene <button data-do="close" aria-label="Close">✕</button></h2>
    <p id="ts-read"></p>
    <h3>Run log</h3><div class="row"><select id="ts-run" aria-label="Run"></select><button data-do="log">Show</button><button data-do="copyLog">Copy</button></div><textarea id="ts-log" hidden readonly aria-label="Run log"></textarea>
    <h3>Jump to</h3><div class="row"><select id="ts-jump" aria-label="Situation"></select><button data-do="jump">Go</button></div>
    <div class="row"><button data-do="keep">Save this moment</button><button data-do="fill">Fill all plots</button><button data-do="ash">+1,000 Ash</button></div>
    <h3>Time</h3><div class="row"><button data-do="pause">Pause</button><button data-do="step">Step</button><select id="ts-speed" aria-label="Speed">${[0.25, 0.5, 1, 2, 4, 10].map((s) => `<option value="${s}"${s === 1 ? ' selected' : ''}>×${s}</option>`).join('')}</select></div>
    <h3>Watch an eruption</h3><div class="row"><input id="ts-high" type="range" min="0" max="1" step="0.01" value="0.4" aria-label="Eruption height"><output id="ts-high-out"></output><button data-do="watch">Play</button></div>
    <h3>Numbers</h3><div class="row"><button data-do="save">Save to game</button><button data-do="copy">Copy changes</button><button data-do="reset">Reset all</button></div>
    <p id="ts-note" role="status"></p><textarea id="ts-text" hidden readonly aria-label="Changed numbers"></textarea>
    <div id="ts-numbers"></div>`;
  const $ = <E extends HTMLElement>(id: string) => panel.querySelector(`#${id}`) as E;
  const note = (t: string) => { $('ts-note').textContent = t; };

  const jump = $<HTMLSelectElement>('ts-jump');
  const list = () => { jump.replaceChildren(...[...Object.keys(SITUATIONS), ...Object.keys(read(MINE))].map((n) => new Option(n, n))); };
  list();

  const which = $<HTMLSelectElement>('ts-run'), runs = () => [...Log.readRuns().filter((r) => r.started !== app.run.started), app.run].reverse();
  const listRuns = () => { const was = which.value; which.replaceChildren(...runs().map((r, i) => new Option(i ? `Earlier: ${r.started.slice(5, 16).replace('T', ' ')} UTC, ${clock(r.played)}` : 'This run', i ? r.started : ''))); which.value = was; if (which.selectedIndex < 0) which.value = ''; };
  const logText = () => { const c = changes(), t = Log.asText(runs().find((r) => r.started === which.value) ?? app.run); return Object.keys(c).length ? `${t}\nNumbers changed in the test scene now: ${JSON.stringify(c)}` : t; };
  which.onfocus = listRuns;
  const redraw: (() => void)[] = [];
  let group = '', box: HTMLElement = panel;
  for (const k of keys) {
    const e = entries[k];
    if (e.group !== group) { group = e.group; const d = document.createElement('details'); d.innerHTML = `<summary>${group}</summary>`; d.open = e.unit === 'switch' && k === 'keepBuildings'; $('ts-numbers').append(d); box = d; }
    const line = document.createElement('label'); line.title = e.note;
    const isSwitch = e.unit === 'switch';
    line.innerHTML = `<span>${e.label}<small>${e.note}</small></span>` + (isSwitch ? `<input type="checkbox" data-key="${k}">` : `<input type="range" tabindex="-1" min="${e.min}" max="${Math.min(e.max, Math.max(e.value * 4, e.min + e.step * 10))}" step="${e.step}"><input type="number" data-key="${k}" min="${e.min}" max="${e.max}" step="any"><i>${e.unit}</i>`) + '<button title="Back to the saved number">↺</button>';
    const [a, b] = [...line.querySelectorAll('input')];
    const show = () => { if (isSwitch) a.checked = !!app.T[k]; else { a.value = String(app.T[k]); if (document.activeElement !== b) b.value = String(app.T[k]); } line.classList.toggle('changed', app.T[k] !== base[k]); };
    const set = (n: number) => {
      const bad = problems({ [k]: n });
      if (bad.length) { note(bad[0].replace(k, e.label)); return; }
      note(''); app.T[k as Key] = n; localStorage.setItem(KEEP, JSON.stringify(changes())); show();
      if (k.endsWith('Slots')) for (const p of app.g.plots) if (p && `${p.kind}Slots` === k) p.spots = Array.from({ length: n }, (_, i) => p.spots[i] ?? 0);
    };
    a.oninput = () => set(isSwitch ? Number(a.checked) : Number(a.value));
    if (b) { b.oninput = () => b.value !== '' && set(Number(b.value)); b.onblur = show; }
    line.querySelector('button')!.onclick = (ev) => { ev.preventDefault(); set(base[k]); };
    redraw.push(show); show(); box.append(line);
  }

  const high = $<HTMLInputElement>('ts-high');
  const chosen = () => climbHeight(climbY(0) + (climbY(app.T.goal6) - climbY(0)) * Number(high.value));
  const label = () => { $('ts-high-out').textContent = height(chosen()); }; high.oninput = label; label();

  const acts: Record<string, () => void | Promise<void>> = {
    close: toggle,
    jump() { const n = jump.value, made = SITUATIONS[n]; restart(made ? made(app.T) : read(MINE)[n]); if (n !== 'Empty island') Log.jumped(app.run, n); app.done = new Set(n === 'Empty island' ? [] : ['build', 'farm', 'coop', 'pasture', 'helper', 'erupt', 'upgrade']); save(); note(`Now at: ${n}`); },
    keep() { const all = read(MINE), n = `Mine ${Object.keys(all).length + 1} (${height(app.g.best)})`; all[n] = app.g; localStorage.setItem(MINE, JSON.stringify(all)); list(); jump.value = n; note(`Saved as "${n}"`); },
    log() { listRuns(); const area = $<HTMLTextAreaElement>('ts-log'); area.hidden = false; area.value = logText(); },
    async copyLog() {
      listRuns(); const area = $<HTMLTextAreaElement>('ts-log'); area.hidden = false; area.value = logText();
      try { await navigator.clipboard.writeText(area.value); note('Run log copied. Paste it to Claude.'); } catch { area.select(); note('The log is selected: copy it and paste it to Claude.'); }
    },
    fill() { for (const p of app.g.plots) if (p) p.pile = R.capacity(app.g, app.T, p.kind); },
    ash() { app.g.ash += 1000; },
    pause() { app.paused = !app.paused; panel.querySelector('[data-do=pause]')!.textContent = app.paused ? 'Play' : 'Pause'; },
    step() { app.paused = true; panel.querySelector('[data-do=pause]')!.textContent = 'Play'; step(0.1); },
    watch() {
      if (app.show || app.g.won) { note('Wait for this eruption, or jump somewhere first'); return; }
      const h = chosen(), from = app.g.plots.flatMap((p, plot) => (p?.pile ? [{ kind: p.kind, plot, n: p.pile, spots: [] }] : []));
      const crowd = from.length ? from : [{ kind: 'farm' as const, plot: 4, n: 40, spots: [] }], fed = { farm: 0, coop: 0, pasture: 0, goat: 0 };
      for (const f of crowd) fed[f.kind] += f.n;
      // Only the show: the game's Ash, goals and plots don't change.
      app.show = { from: crowd, at: 0, seconds: app.T.showSeconds, report: { fed, size: h, multiplier: 1, height: h, ash: 0, before: app.g.best, newGoals: [], won: false, giants: 0 } };
    },
    async save() {
      const c = changes();
      if (!Object.keys(c).length) { note('Nothing has changed'); return; }
      try {
        const r = await fetch('/__tuning', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) });
        if (!r.ok) throw new Error(await r.text());
        Object.assign(base, c); localStorage.removeItem(KEEP); redraw.forEach((f) => f()); note('Saved into src/data/tuning.json. Tell Claude to keep them.');
      } catch (e) { note(e instanceof Error ? e.message : 'Could not save'); }
    },
    async copy() {
      const t = JSON.stringify(changes(), null, 1), area = $<HTMLTextAreaElement>('ts-text');
      try { await navigator.clipboard.writeText(t); note('Copied. Paste it to Claude.'); area.hidden = true; } catch { area.hidden = false; area.value = t; area.select(); note('Copy the text below and paste it to Claude.'); }
    },
    reset() { Object.assign(app.T, base); localStorage.removeItem(KEEP); redraw.forEach((f) => f()); note('Back to the saved numbers'); },
  };
  panel.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset?.do; if (d) void acts[d](); });
  $<HTMLSelectElement>('ts-speed').onchange = (e) => { app.speed = Number((e.target as HTMLSelectElement).value); };
  /** Filled as the panel opens, too, so its lines don't push the buttons down under a finger. */
  function readout() {
    if (panel.hidden) return;
    const { g, T } = app, needs = g.plots.filter((p) => p && !R.isFull(g, T, p) && R.readySpots(p) > 0).length;
    $('ts-read').textContent = `Played ${clock(app.played)} · ${g.eruptions} eruptions · first at ${g.firstEruptionAt ? clock(g.firstEruptionAt) : '–'} · ${needs} plots need you · ${R.freeHelpers(g)} helpers waiting · now ${height(R.heightNow(g, T))}`;
  }
  setInterval(readout, 250);
}
