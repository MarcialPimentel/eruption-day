/** Pretend players for the simulator. They use the real rules; only their hands and habits are made up. */
import * as R from '../src/core/rules';
import type { Tuning } from '../src/core/tuning';

export type Style = 'mix' | 'plots' | 'helpers' | 'upgrades' | 'magma only';
export const STYLES: Style[] = ['mix', 'plots', 'helpers', 'upgrades', 'magma only'];
/** Seconds of real hand time. "new" is a guess at a first-time player. */
export const HANDS = {
  quick: { farm: 0.12, coop: 0.3, pasture: 0.8, goat: 0.7, drop: 0.25, move: 0.4, buy: 0.6, start: 2, notice: 0.3 },
  new: { farm: 0.25, coop: 0.6, pasture: 1.5, goat: 1.3, drop: 0.5, move: 0.9, buy: 1.6, start: 6, notice: 1.2 },
};
export type Hand = keyof typeof HANDS;
/** Things people do that the usual pretend player doesn't. */
export interface Habits {
  /** Doesn't notice that an eruption would already reach the next goal. */ missesGlow?: boolean;
  /** Never gives up waiting for the island to fill. The usual player erupts after 45 seconds. */ patient?: boolean;
  /** Once cows unlock: two corn farms (or `farms`), the rest pastures. */ cows?: boolean; farms?: number;
  /** Once goats unlock: one corn farm, eight goat pens, nothing else. */ goats?: boolean;
  /** How many times longer every hand job takes, pauses included. The usual player never pauses. */ rests?: number;
  /** Seconds spent looking around after each eruption. */ looks?: number;
  /** Shops only after every second eruption. */ saves?: boolean;
}
/** One line per eruption, for comparing runs. `earned` is all the Ash so far. */
export interface Step { at: number; height: number; earned: number; wait: number; cornShort: number }
export interface Result { style: Style; hand: Hand; won: boolean; real: number; first: number; goals: number[]; eruptions: number; heights: number[]; game: R.Game; busy: number; steps: Step[] }

type Buy = { price: number; group: 'plots' | 'helpers' | 'upgrades'; id: string; run: (g: R.Game) => boolean };
const copy = (g: R.Game): R.Game => ({ ...g, up: { ...g.up }, drops: [...g.drops], plots: g.plots.map((p) => p && { ...p, spots: [...p.spots] }) });

/** The plot a player would work next: the most valuable thing that's ready and can be fed, or -1. */
function nextJob(g: R.Game, T: Tuning, at = -1): number {
  let plot = -1, value = 0;
  g.plots.forEach((p, i) => {
    if (!p || R.isFull(g, T, p) || !R.canFeed(g, T, p.kind)) return;
    const v = R.readySpots(p) * T[`${p.kind}Size`] * (i === at ? 1.5 : 1) * (p.helper ? 0.7 : 1);
    if (v > value) { value = v; plot = i; }
  });
  return plot;
}
/** How much an island would grow in `seconds` from empty, with helpers working and one pair of new player's hands. */
export function outlook(from: R.Game, T: Tuning, seconds = 26): number {
  const g = copy(from), h = HANDS.new; let busy = 0; g.won = false;
  g.plots = g.plots.map((p) => p && R.newPlot(T, p.kind, p.helper)); g.larder = 0; g.drops = [];
  for (let t = 0; t < seconds; t += 0.5) {
    R.tick(g, T, 0.5); busy -= 0.5;
    while (busy <= 0) {
      if (g.drops.length) { R.catchDrop(g, T, g.drops[0]); busy += h.drop; continue; }
      const i = nextJob(g, T); if (i < 0) break;
      R.work(g, T, i, g.plots[i]!.spots.findIndex((s) => s >= 1)); busy += h[g.plots[i]!.kind] * 1.3;
    }
  }
  return R.fedSize(g, T) * R.multiplier(g, T);
}
/** Puts each waiting helper where it adds the most. */
export function placeHelpers(g: R.Game, T: Tuning) {
  while (R.freeHelpers(g) > 0) {
    let best = -1, most = -1; const tried = new Set<string>();
    g.plots.forEach((p, i) => {
      if (!p || p.helper || (!g.up.reach && tried.has(p.kind))) return;
      tried.add(p.kind); p.helper = true; const v = outlook(g, T); p.helper = false;
      if (v > most) { most = v; best = i; }
    });
    if (best < 0 || !R.moveHelper(g, null, best)) break;
  }
}
function choices(g: R.Game, T: Tuning): Buy[] {
  const out: Buy[] = [];
  for (const k of R.KINDS) {
    if (!R.isUnlocked(g, k)) continue;
    const empty = g.plots.findIndex((p) => !p), seen = new Set<string>();
    const spots = empty >= 0 ? [empty] : g.plots.flatMap((p, i) => { const id = `${p!.kind}${p!.helper}`; if (seen.has(id) || !R.canPlace(g, T, k, i)) return []; seen.add(id); return [i]; });
    for (const at of spots) out.push({ price: R.buildPrice(g, T, k), group: 'plots', id: k, run: (x) => R.build(x, T, k, at) });
  }
  if (R.canHire(g, T) && g.helpers < g.plots.filter(Boolean).length) out.push({ price: R.helperPrice(g, T), group: 'helpers', id: 'helper', run: (x) => R.hire(x, T) });
  for (const u of R.UPGRADES) if (R.isUnlocked(g, u) && !R.isMaxed(g, T, u)) out.push({ price: R.upgradePrice(g, T, u), group: 'upgrades', id: u, run: (x) => R.buyUpgrade(x, T, u) });
  return out;
}
/** Buys the best value first, within the style's favorite kind of purchase. Returns how many things were bought. */
function shop(g: R.Game, T: Tuning, style: Style, { cows, goats, farms: corn = 2 }: Habits = {}): number {
  let bought = 0; const count = (k: R.Kind) => g.plots.filter((p) => p?.kind === k).length;
  const pens = goats && R.isUnlocked(g, 'goat'), herd = pens || (cows && R.isUnlocked(g, 'pasture')), animal = pens ? 'goat' : 'pasture', farms = pens ? 1 : corn;
  if (herd) for (let i = 0; i < R.PLOTS; i++) {
    const p = g.plots[i], k = p?.kind;
    if (k !== animal && (k !== 'farm' || count('farm') > farms) && (p || count('farm') >= farms) && R.build(g, T, animal, i)) bought++;
    else if (!p && count('farm') < farms && R.build(g, T, 'farm', i)) bought++;
  }
  for (; bought < 40; bought++) {
    const now = outlook(g, T);
    const scored = choices(g, T).filter((b) => b.price <= g.ash && !(herd && b.group === 'plots') && (style !== 'magma only' || ['magma', 'core', 'farm'].includes(b.id) && (b.id !== 'farm' || !g.plots.some(Boolean)))).map((b) => {
      const after = copy(g); b.run(after); placeHelpers(after, T);
      return { b, gain: Math.log(outlook(after, T) / Math.max(1, now)) / Math.max(1, b.price) };
    }).filter((x) => x.gain * Math.max(1, x.b.price) > 0.01);
    const liked = scored.filter((x) => x.b.group === style);
    const pick = (liked.length ? liked : scored).sort((a, b) => b.gain - a.gain)[0];
    if (!pick) break;
    pick.b.run(g); placeHelpers(g, T);
  }
  // With fewer helpers than plots, where they stand matters: rethink it after shopping.
  if (bought && g.helpers < g.plots.filter(Boolean).length) { for (const p of g.plots) if (p) p.helper = false; placeHelpers(g, T); }
  return bought;
}

/** Plays one whole game. `fill` is how full the island gets before they erupt. */
export function play(...of: Parameters<typeof playOnce>): Result {
  const key = JSON.stringify([of[0], of[1] ?? 'mix', of[2] ?? 'new', of[3] ?? 0.8, of[4] ?? LIMIT, of[5] ?? true, of[6] ?? {}]);
  const known = played.get(key) ?? playOnce(...of); played.set(key, known);
  return known;
}
const played = new Map<string, Result>(), LIMIT = 1500;
function playOnce(T: Tuning, style: Style = 'mix', hand: Hand = 'new', fill = 0.8, limit = LIMIT, gathers = true, habits: Habits = {}): Result {
  const g = R.newGame(T), h = HANDS[hand], dt = 0.1;
  const goals: number[] = [], heights: number[] = [], steps: Step[] = [];
  let show = 0, busy = h.start, at = -1, cycle = 0, idle = 0, playing = 0, earned = T.startAsh, short = 0;
  R.build(g, T, 'farm', 4);
  while (!g.won && g.time + show < limit) {
    R.tick(g, T, dt); cycle += dt; playing++;
    if (g.plots.some((p) => p && R.readySpots(p) && !R.isFull(g, T, p) && !R.canFeed(g, T, p.kind))) short += dt;
    busy -= dt;
    if (busy > 0) continue;
    const cap = g.plots.reduce((n, p) => n + (p ? R.capacity(g, T, p.kind) * R.thingSize(g, T, p.kind) : 0), 0);
    const height = R.heightNow(g, T), next = R.goalHeight(T, g.goals);
    if (R.canErupt(g, T) && (height >= next && !habits.missesGlow && g.goals < R.goalCount(T) || R.fedSize(g, T) >= cap * fill || cycle > 45 && !habits.patient)) {
      const r = R.erupt(g, T)!;
      heights.push(r.height); earned += r.ash;
      show += r.won || r.newGoals.includes(R.MOON) ? T.moonSeconds : r.newGoals.length ? T.goalSeconds : T.showSeconds;
      for (const _ of r.newGoals) goals.push(g.time + show);
      steps.push({ at: g.time + show, height: r.height, earned, wait: cycle, cornShort: short }); short = 0;
      if (!g.plots.some(Boolean)) R.build(g, T, 'farm', 4);
      placeHelpers(g, T);
      busy = h.notice + (habits.looks ?? 0) + (habits.saves && g.eruptions % 2 === 0 ? 0 : shop(g, T, style, habits)) * h.buy; at = -1; cycle = 0;
      continue;
    }
    if (gathers && g.drops.length) { R.catchDrop(g, T, g.drops[0]); busy = h.drop; continue; }
    const plot = nextJob(g, T, at);
    if (plot < 0 || !gathers) { idle++; continue; }
    if (plot !== at) { at = plot; busy = h.move; continue; }
    const p = g.plots[plot]!;
    R.work(g, T, plot, p.spots.findIndex((s) => s >= 1));
    busy = h[p.kind] * (habits.rests ?? 1);
  }
  return { style, hand, won: g.won, real: g.time + show, first: g.firstEruptionAt, goals, eruptions: g.eruptions, heights, game: g, busy: 1 - idle / playing, steps };
}
