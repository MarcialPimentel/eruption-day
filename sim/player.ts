/** Pretend players for the simulator. They use the real rules; only their hands and habits are made up. */
import * as R from '../src/core/rules';
import type { Tuning } from '../src/core/tuning';

export type Style = 'mix' | 'plots' | 'helpers' | 'upgrades' | 'magma only';
export const STYLES: Style[] = ['mix', 'plots', 'helpers', 'upgrades', 'magma only'];
/** Seconds of real hand time. "new" is a guess at a first-time player. */
export const HANDS = {
  quick: { farm: 0.12, coop: 0.3, pasture: 0.8, move: 0.4, buy: 0.6, start: 2, notice: 0.3 },
  new: { farm: 0.25, coop: 0.6, pasture: 1.5, move: 0.9, buy: 1.6, start: 6, notice: 1.2 },
};
export type Hand = keyof typeof HANDS;
export interface Result { style: Style; hand: Hand; won: boolean; real: number; first: number; goals: number[]; eruptions: number; heights: number[]; game: R.Game; busy: number }

type Buy = { price: number; group: 'plots' | 'helpers' | 'upgrades'; id: string; run: (g: R.Game) => boolean };
const copy = (g: R.Game): R.Game => structuredClone(g);

/** A rough guess of how high about 25 seconds of play would go, used to compare purchases. */
function outlook(g: R.Game, T: Tuning): number {
  let hands = 1, size = 0;
  const soil = T.soilPower ** g.up.soil, hustle = T.hustlePower ** g.up.hustle;
  const plots = g.plots.filter((p) => p !== null).sort((a, b) => T[`${b.kind}Size`] - T[`${a.kind}Size`]);
  for (const p of plots) {
    const grow = (p.spots.length * soil) / T[`${p.kind}Ripen`], byHelper = p.helper ? hustle / T[`${p.kind}HelperSeconds`] : 0;
    // Keeping one plot going alone takes about 40% of a player's time. A helper frees its part of that for other plots.
    const wanted = 0.4 * Math.max(0, 1 - byHelper / grow), share = Math.min(hands, wanted);
    hands -= share;
    const rate = Math.min(grow, byHelper + (wanted ? (share / wanted) * (grow - byHelper) : 0));
    size += Math.min(R.capacity(g, T, p.kind), rate * 22) * R.thingSize(g, T, p.kind);
  }
  return size * R.multiplier(g, T);
}
function bestPlot(g: R.Game, T: Tuning): number {
  let best = -1, value = 0;
  g.plots.forEach((p, i) => {
    if (!p || p.helper) return;
    const v = Math.min(p.spots.length / T[`${p.kind}Ripen`], 1 / T[`${p.kind}HelperSeconds`]) * T[`${p.kind}Size`];
    if (v > value) { value = v; best = i; }
  });
  return best;
}
function placeHelpers(g: R.Game, T: Tuning) {
  while (R.freeHelpers(g) > 0) { const i = bestPlot(g, T); if (i < 0 || !R.moveHelper(g, null, i)) break; }
}
function choices(g: R.Game, T: Tuning): Buy[] {
  const out: Buy[] = [];
  for (const k of R.KINDS) {
    if (!R.isUnlocked(g, k)) continue;
    let at = g.plots.findIndex((p) => !p);
    if (at < 0) at = R.KINDS.flatMap((low) => g.plots.findIndex((p) => p?.kind === low)).find((i) => i >= 0 && R.canPlace(g, k, i)) ?? -1;
    if (at >= 0) out.push({ price: R.buildPrice(g, T, k), group: 'plots', id: k, run: (x) => R.build(x, T, k, at) });
  }
  if (R.canHire(g) && g.helpers < g.plots.filter(Boolean).length) out.push({ price: R.helperPrice(g, T), group: 'helpers', id: 'helper', run: (x) => R.hire(x, T) });
  for (const u of R.UPGRADES) if (R.isUnlocked(g, u) && !R.isMaxed(g, T, u)) out.push({ price: R.upgradePrice(g, T, u), group: 'upgrades', id: u, run: (x) => R.buyUpgrade(x, T, u) });
  return out;
}
/** Buys the best value first, within the style's favorite kind of purchase. Returns how many things were bought. */
function shop(g: R.Game, T: Tuning, style: Style): number {
  let bought = 0;
  for (; bought < 40; bought++) {
    const now = outlook(g, T);
    const scored = choices(g, T).filter((b) => b.price <= g.ash && (style !== 'magma only' || ['magma', 'core', 'farm'].includes(b.id) && (b.id !== 'farm' || !g.plots.some(Boolean)))).map((b) => {
      const after = copy(g); b.run(after); placeHelpers(after, T);
      return { b, gain: Math.log(outlook(after, T) / Math.max(1, now)) / b.price };
    }).filter((x) => x.gain > 1e-9);
    const liked = scored.filter((x) => x.b.group === style);
    const pick = (liked.length ? liked : scored).sort((a, b) => b.gain - a.gain)[0];
    if (!pick) break;
    pick.b.run(g); placeHelpers(g, T);
  }
  return bought;
}

/** Plays one whole game. `fill` is how full the island gets before they erupt. */
export function play(T: Tuning, style: Style = 'mix', hand: Hand = 'new', fill = 0.8, limit = 1800, gathers = true): Result {
  const g = R.newGame(T), h = HANDS[hand], dt = 0.1;
  const goals: number[] = [], heights: number[] = [];
  let show = 0, busy = h.start, at = -1, cycle = 0, idle = 0, playing = 0;
  R.build(g, T, 'farm', 4);
  while (!g.won && g.time + show < limit) {
    R.tick(g, T, dt); cycle += dt; playing++;
    busy -= dt;
    if (busy > 0) continue;
    const cap = g.plots.reduce((n, p) => n + (p ? R.capacity(g, T, p.kind) * R.thingSize(g, T, p.kind) : 0), 0);
    const height = R.heightNow(g, T), next = R.goalHeight(T, g.goals);
    if (R.canErupt(g, T) && (height >= next || R.fedSize(g, T) >= cap * fill || cycle > 45)) {
      const r = R.erupt(g, T)!;
      heights.push(r.height);
      show += r.won ? T.moonSeconds : r.newGoals.length ? T.goalSeconds : T.showSeconds;
      for (const _ of r.newGoals) goals.push(g.time + show);
      if (!g.plots.some(Boolean)) R.build(g, T, 'farm', 4);
      placeHelpers(g, T);
      busy = h.notice + shop(g, T, style) * h.buy; at = -1; cycle = 0;
      continue;
    }
    let plot = -1, value = 0;
    g.plots.forEach((p, i) => {
      if (!p || R.isFull(g, T, p)) return;
      const v = R.readySpots(p) * T[`${p.kind}Size`] * (i === at ? 1.5 : 1) * (p.helper ? 0.7 : 1);
      if (v > value) { value = v; plot = i; }
    });
    if (plot < 0 || !gathers) { idle++; continue; }
    if (plot !== at) { at = plot; busy = h.move; continue; }
    const p = g.plots[plot]!;
    R.work(g, T, plot, p.spots.findIndex((s) => s >= 1));
    busy = h[p.kind];
  }
  return { style, hand, won: g.won, real: g.time + show, first: g.firstEruptionAt, goals, eruptions: g.eruptions, heights, game: g, busy: 1 - idle / playing };
}
