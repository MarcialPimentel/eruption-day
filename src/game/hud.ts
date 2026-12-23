import * as R from '../core/rules';
import { app, eruptNow, restart, save } from './app';
import * as F from './format';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
export const GOAL_NAMES = ['Over the treetops', 'Into the clouds', 'Edge of space', 'The Moon'];
type Item = R.Kind | R.Upgrade | 'helper';
const ITEMS: [Item, string, string][] = [
  ['farm', '🌽', 'Corn farm'], ['coop', '🐔', 'Coop'], ['pasture', '🐄', 'Pasture'], ['helper', '🗿', 'Ash villager'], ['magma', '🌋', 'Hotter magma'],
  ['heavy', '⚖️', 'Bigger harvest'], ['soil', '🌱', 'Richer soil'], ['room', '📦', 'Roomier plots'], ['hustle', '💨', 'Quicker helpers'], ['core', '☄️', 'Magma core'],
];
const isKind = (i: Item): i is R.Kind => (R.KINDS as readonly string[]).includes(i);
const buttons = new Map<Item, HTMLButtonElement>();
const touch = matchMedia('(pointer: coarse)').matches;
const Tap = touch ? 'Tap' : 'Click', Swipe = touch ? 'Swipe across' : 'Hold and sweep across';

function text(el: Element, value: string) { if (el.textContent !== value) el.textContent = value; }

export function setup() {
  for (const [id, icon, name] of ITEMS) {
    const b = document.createElement('button');
    b.dataset.item = id;
    b.innerHTML = `<span class="icon">${icon}</span><span class="name">${name}</span><span class="price"></span>`;
    b.onclick = () => {
      if (app.show || !offer(id).can) return; // the button may not have greyed out yet
      if (isKind(id)) app.picked = app.picked === id ? null : id;
      else if (id === 'helper') R.hire(app.g, app.T);
      else if (R.buyUpgrade(app.g, app.T, id)) app.done.add('upgrade');
      if (!isKind(id)) app.picked = null;
    };
    buttons.set(id, b); $('shop').append(b);
  }
  $('erupt').onclick = () => eruptNow();
  // After a mouse or finger press, let go of the button, so Space erupts instead of buying again. Tab and Enter still work.
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); eruptNow(); }
    if (e.code === 'Escape') app.picked = null;
  });
}

function offer(id: Item): { price: string; can: boolean } {
  const { g, T } = app;
  if (id === 'helper') {
    if (!g.eruptions) return { price: '1st eruption', can: false };
    if (!R.canHire(g)) return { price: 'All here', can: false };
    const p = R.helperPrice(g, T); return { price: F.count(p), can: R.hasPlot(g) && g.ash >= p };
  }
  if (!R.isUnlocked(g, id)) return { price: `At ${F.height(R.goalHeight(T, (R.NEEDS[id] ?? 1) - 1))}`, can: false };
  if (isKind(id)) {
    const p = R.buildPrice(g, T, id);
    if (!g.plots.some((_, i) => R.canPlace(g, id, i))) return { price: 'No room', can: false };
    return { price: F.count(p), can: g.ash >= p };
  }
  if (R.isMaxed(g, T, id)) return { price: 'Done', can: false };
  const p = R.upgradePrice(g, T, id); return { price: F.count(p), can: R.hasPlot(g) && g.ash >= p };
}

/** One short line, and only for something the player hasn't done yet. */
function hint(): string {
  const { g, T, done } = app;
  const has = (k: R.Kind) => g.plots.some((p) => p?.kind === k && R.readySpots(p) > 0 && !R.isFull(g, T, p));
  if (app.show || g.won) return '';
  if (app.picked) return !g.plots.some(Boolean) ? `${Tap} a patch to plant corn` : `${Tap} a lit patch to build`;
  if (R.freeHelpers(g) > 0 && !done.has('helper')) return 'Drag your ash villager onto a plot';
  if (has('farm') && !done.has('farm')) return `${Swipe} the ripe corn`;
  if (has('coop') && !done.has('coop')) return `${Tap} the eggs to hatch them`;
  if (has('pasture') && !done.has('pasture')) return 'Drag hay to a hungry calf';
  if (!done.has('erupt')) return R.canErupt(g, T) && g.plots.some((p) => p && R.isFull(g, T, p)) || R.heightNow(g, T) >= T.goal1 && R.canErupt(g, T) ? 'Feed the volcano: press Erupt!' : '';
  if (!done.has('upgrade') && g.eruptions && offer('magma').can) return 'Spend Ash below to go higher';
  return '';
}

export function draw() {
  const { g, T, show } = app;
  // While the show runs, the Ash it pays is still in the air.
  text($('ash-count'), F.count(show && show.at < show.seconds * 0.8 ? g.ash - show.report.ash : g.ash));
  const next = Math.min(show ? g.goals - show.report.newGoals.length : g.goals, R.GOALS - 1), top = Math.log10(1 + R.goalHeight(T, R.GOALS - 1));
  const best = show && !(show.report.won && show.at >= show.seconds * 0.7) ? show.report.before : g.best, share = (m: number) => `${Math.min(100, (100 * Math.log10(1 + m)) / top)}%`;
  const label = `Next: ${GOAL_NAMES[next]}|${F.height(R.goalHeight(T, next))}|${share(best)}`;
  if ($('goal').dataset.now !== label) {
    $('goal').dataset.now = label;
    $('goal-text').innerHTML = `<b>Next: ${GOAL_NAMES[next]}</b><span>${F.height(R.goalHeight(T, next))}</span>`;
    $('track-fill').style.width = share(best);
    $('ticks').innerHTML = [0, 1, 2, 3].map((i) => `<i style="left:${share(R.goalHeight(T, i))}"></i>`).join('');
  }
  if (app.picked && !offer(app.picked).can) app.picked = null; // never stay in build mode with nothing to build
  for (const [id, b] of buttons) {
    const o = offer(id), lvl = !isKind(id) && id !== 'helper' && g.up[id] ? ` ${g.up[id]}` : '';
    text(b.querySelector('.price')!, o.price);
    text(b.querySelector('.name')!, ITEMS.find((i) => i[0] === id)![2] + lvl);
    b.disabled = !o.can || !!show;
    b.classList.toggle('picked', app.picked === id);
  }
  const h = R.heightNow(g, T), erupt = $<HTMLButtonElement>('erupt');
  erupt.disabled = !!show || !R.canErupt(g, T);
  const full = Math.floor(R.fullness(g, T) * 100 + 1e-6);
  text($('erupt-note'), show ? '' : h > 0 && erupt.disabled && !g.won ? `still hungry: ${full}% full, needs ${T.feedingShare}%` : h > 0 ? `reaches about ${F.height(h)}` : 'grow something first');
  erupt.classList.toggle('now', h >= R.goalHeight(T, next) || (g.plots.some(Boolean) && g.plots.every((p) => !p || R.isFull(g, T, p))));
  text($('hint'), hint());
}

const NAMES: Record<R.Kind, string> = { farm: '🌽 Corn', coop: '🐔 Chickens', pasture: '🐄 Cows' };
/** Counts spin up while everything pours in; `share` runs 0 to 1. */
export function counts(share: number | null) {
  const el = $('counts'); el.hidden = share === null || !app.show;
  if (el.hidden || share === null) return;
  const r = app.show!.report, line = (a: string, b: string) => `<span>${a}</span><b>${b}</b>`;
  el.innerHTML = R.KINDS.filter((k) => r.fed[k]).map((k) => line(NAMES[k], F.count(r.fed[k] * share))).join('')
    + line('Size', F.count(r.size * share)) + (r.multiplier > 1 ? line('Heat', `×${F.count(r.multiplier)}`) : '');
}
export function climb(meters: number | null, note = '') {
  $('climb').hidden = meters === null;
  if (meters !== null) { text($('climb-height'), F.height(meters)); text($('climb-note'), note); }
}
export function ending(on: boolean) {
  const el = $('ending');
  if (el.hidden === !on) return;
  el.hidden = !on;
  if (!on) return;
  el.innerHTML = `<h1>You hit the Moon!</h1><p>${F.clock(app.played)} · ${app.g.eruptions} eruptions</p><button>Play again</button>`;
  el.querySelector('button')!.onclick = () => { restart(); save(); };
}
