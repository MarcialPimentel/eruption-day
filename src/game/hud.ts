import * as R from '../core/rules';
import { app, eruptNow, restart, save } from './app';
import * as F from './format';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
export const GOAL_NAMES = ['Over the treetops', 'Into the clouds', 'Edge of space', 'The Moon', 'Mars', 'Neptune'];
type Item = R.Kind | R.Upgrade | 'helper';
const ITEMS: [Item, string, string][] = [
  ['farm', '🌽', 'Corn farm'], ['coop', '🐔', 'Coop'], ['pasture', '🐄', 'Pasture'], ['goat', '🐐', 'Goat pen'], ['helper', '🗿', 'Ash villager'], ['magma', '🌋', 'Hotter magma'],
  ['heavy', '⚖️', 'Bigger harvest'], ['soil', '🌱', 'Richer soil'], ['room', '📦', 'Roomier plots'], ['hustle', '💨', 'Quicker helpers'], ['giants', '🦖', 'Giants'], ['reach', '🙌', 'Long arms'], ['core', '☄️', 'Magma core'],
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
    if (!R.canHire(g, T)) return { price: 'All here', can: false };
    const p = R.helperPrice(g, T); return { price: F.count(p), can: R.hasPlot(g) && g.ash >= p };
  }
  if (!R.isUnlocked(g, id)) return { price: `At ${F.height(R.goalHeight(T, (R.NEEDS[id] ?? 1) - 1))}`, can: false };
  if (isKind(id)) {
    const p = R.buildPrice(g, T, id);
    if (!g.plots.some((_, i) => R.canPlace(g, T, id, i))) return { price: 'No room', can: false };
    return { price: F.count(p), can: g.ash >= p };
  }
  if (R.isMaxed(g, T, id)) return { price: 'Done', can: false };
  const p = R.upgradePrice(g, T, id); return { price: F.count(p), can: R.hasPlot(g) && g.ash >= p };
}

/** An animal is ready, but there isn't enough corn for it. */
const starving = () => app.g.plots.some((p) => p && R.readySpots(p) > 0 && !R.isFull(app.g, app.T, p) && !R.canFeed(app.g, app.T, p.kind));

/** One short line, and only for something the player hasn't done yet. */
function hint(): string {
  const { g, T, done } = app;
  const has = (k: R.Kind) => g.plots.some((p) => p?.kind === k && R.readySpots(p) > 0 && !R.isFull(g, T, p) && R.canFeed(g, T, k));
  if (app.show || g.won) return '';
  if (app.picked) return !g.plots.some(Boolean) ? `${Tap} a patch to plant corn` : `${Tap} a lit patch to build`;
  if (R.freeHelpers(g) > 0 && !done.has('helper')) return 'Drag your ash villager onto a plot';
  if (g.drops.length && !done.has('drop')) return `Food is falling from orbit! ${Tap} it to feed your animals`;
  if (starving()) return 'Your animals are hungry: gather more corn';
  if (has('goat') && !done.has('goat')) return 'Drag the stray goats up into their pen';
  if (has('farm') && !done.has('farm')) return `${Swipe} the ripe corn`;
  if (has('coop') && !done.has('coop')) return `${Tap} the eggs to hatch them`;
  if (has('pasture') && !done.has('pasture')) return 'Drag feed to a hungry calf';
  if (!done.has('erupt')) return R.canErupt(g, T) && g.plots.some((p) => p && R.isFull(g, T, p)) || R.heightNow(g, T) >= T.goal1 && R.canErupt(g, T) ? 'Feed the volcano: press Erupt!' : '';
  if (!done.has('upgrade') && g.eruptions && offer('magma').can) return 'Spend Ash below to go higher';
  return '';
}

/** What the Erupt button says once an eruption would get there. */
const READY = ['Ready to top the trees!', 'Ready to hit the clouds!', 'Ready to reach space!', 'Ready to hit the Moon!', 'Ready to reach Mars!', 'Ready to hit Neptune!'];
export function draw() {
  const { g, T, show } = app;
  // While the show runs, the Ash it pays is still in the air.
  text($('ash-count'), F.count(show && show.at < show.seconds * 0.8 ? g.ash - show.report.ash : g.ash));
  const eaters = !!T.animalsEat && g.plots.some((p) => p && R.food(T, p.kind) > 0);
  $('corn').hidden = !eaters;
  if (eaters) { text($('corn-count'), F.count(R.corn(g))); $('corn').classList.toggle('low', !show && starving()); }
  const next = Math.min(show ? g.goals - show.report.newGoals.length : g.goals, R.goalCount(T) - 1), top = Math.log10(1 + R.goalHeight(T, R.goalCount(T) - 1));
  const best = show && !(show.report.won && show.at >= show.seconds * 0.7) ? show.report.before : g.best, share = (m: number) => `${Math.min(100, (100 * Math.log10(1 + m)) / top)}%`;
  const label = `Next: ${GOAL_NAMES[next]}|${F.height(R.goalHeight(T, next))}|${share(best)}`;
  if ($('goal').dataset.now !== label) {
    $('goal').dataset.now = label;
    $('goal-text').innerHTML = `<b><i>Next: </i>${GOAL_NAMES[next]}</b><span>${F.height(R.goalHeight(T, next))}</span>`;
    $('track-fill').style.width = share(best);
    $('ticks').innerHTML = Array.from({ length: R.goalCount(T) }, (_, i) => i).map((i) => `<i style="left:${share(R.goalHeight(T, i))}"></i>`).join('');
  }
  if (app.picked && !offer(app.picked).can) app.picked = null; // never stay in build mode with nothing to build
  for (const [id, b] of buttons) {
    const o = offer(id), lvl = !isKind(id) && id !== 'helper' && g.up[id] ? ` ${g.up[id]}` : '';
    text(b.querySelector('.price')!, o.price);
    text(b.querySelector('.name')!, ITEMS.find((i) => i[0] === id)![2] + lvl);
    // Only the next new thing shows before it's unlocked, so there's always something to discover.
    b.hidden = id !== 'helper' && (R.NEEDS[id] ?? 0) > (T.moonEnds ? Math.min(g.unlocked + 1, R.MOON) : g.unlocked + 1);
    b.disabled = !o.can || !!show;
    b.classList.toggle('picked', app.picked === id);
  }
  const h = R.heightNow(g, T), erupt = $<HTMLButtonElement>('erupt');
  erupt.disabled = !!show || !R.canErupt(g, T);
  const full = Math.floor(R.fullness(g, T) * 100 + 1e-6);
  // The button heats up and gets heavier as the volcano fills.
  erupt.style.setProperty('--full', show ? '0' : String(Math.round(R.fullness(g, T) * 50) / 50));
  // The furthest new goal this eruption would reach, or -1.
  const reach = erupt.disabled ? -1 : READY.reduce((far, _, i) => (i >= g.goals && i < R.goalCount(T) && h >= R.goalHeight(T, i) ? i : far), -1);
  erupt.classList.toggle('ready', reach >= 0);
  text($('erupt-note'), show ? '' : reach >= 0 ? READY[reach] : h > 0 && erupt.disabled && !g.won ? `still hungry: ${full}% full, needs ${T.feedingShare}%` : h > 0 ? `reaches about ${F.height(h)}` : 'grow something first');
  erupt.classList.toggle('now', h >= R.goalHeight(T, next) || (g.plots.some(Boolean) && g.plots.every((p) => !p || R.isFull(g, T, p))));
  text($('hint'), hint());
  // The hint sits along the bottom, clear of the crater, unless something to touch is down there.
  $('hint').classList.toggle('up', g.drops.length > 0 || R.freeHelpers(g) > 0);
}

const NAMES: Record<R.Kind, string> = { farm: '🌽 Corn', coop: '🐔 Chickens', pasture: '🐄 Cows', goat: '🐐 Goats' };
/** Counts spin up while everything pours in; `share` runs 0 to 1. */
export function counts(share: number | null) {
  const el = $('counts'); el.hidden = share === null || !app.show;
  if (el.hidden || share === null) return;
  const r = app.show!.report, line = (a: string, b: string) => `<span>${a}</span><b>${b}</b>`;
  el.innerHTML = R.KINDS.filter((k) => r.fed[k]).map((k) => line(NAMES[k], F.count(r.fed[k] * share))).join('')
    + (r.giants ? line('🦖 Giants', F.count(r.giants * share)) : '') + line('Size', F.count(r.size * share)) + (r.multiplier > 1 ? line('Heat', `×${F.count(r.multiplier)}`) : '');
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
  el.innerHTML = `<h1>You hit ${app.T.moonEnds ? 'the Moon' : GOAL_NAMES[R.PLANET]}!</h1><p>${F.clock(app.played)} · ${app.g.eruptions} eruptions</p><button>Play again</button>`;
  el.querySelector('button')!.onclick = () => { restart(); save(); };
}
