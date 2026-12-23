/** Compares whole islands: which mix of plots grows the most? This is how we know one animal isn't always the answer. */
import * as R from '../src/core/rules';
import type { Tuning } from '../src/core/tuning';
import { outlook, placeHelpers } from './player';

export interface Stage { name: string; kinds: R.Kind[]; helpers: number; up: Partial<R.Game['up']>; orbit: number; seconds: number }
export const STAGES: Stage[] = [
  { name: 'Before space', kinds: ['farm', 'coop', 'pasture'], helpers: 4, up: { soil: 1, room: 1 }, orbit: 0, seconds: 30 },
  { name: 'Near the Moon', kinds: ['farm', 'coop', 'pasture'], helpers: 6, up: { soil: 3, room: 2, hustle: 2, giants: 1 }, orbit: 0, seconds: 35 },
  { name: 'Past the Moon', kinds: ['farm', 'coop', 'pasture', 'goat'], helpers: 6, up: { soil: 4, room: 3, hustle: 3, giants: 2, reach: 1 }, orbit: 15, seconds: 40 },
];
export type Mix = Record<R.Kind, number>;
export function islandSize(T: Tuning, s: Stage, mix: Mix): number {
  const g = R.newGame(T); g.eruptions = 9; g.helpers = Math.min(s.helpers, T.helperMost); g.orbit = s.orbit; Object.assign(g.up, s.up);
  // Farms take the corners first, so helpers in the middle can reach the animals.
  const list = R.KINDS.flatMap((k) => Array<R.Kind>(mix[k]).fill(k)); [0, 2, 6, 8, 1, 3, 5, 7, 4].forEach((at, i) => { g.plots[at] = R.newPlot(T, list[i]); });
  placeHelpers(g, T);
  return outlook(g, T, s.seconds);
}
/** Every mix of nine plots, best first. */
export function rankIslands(T: Tuning, s: Stage): { mix: Mix; size: number }[] {
  const out: { mix: Mix; size: number }[] = [];
  for (let farm = 0; farm <= 9; farm++) for (let coop = 0; coop + farm <= 9; coop++) for (let pasture = 0; pasture + coop + farm <= 9; pasture++) {
    const mix = { farm, coop, pasture, goat: 9 - farm - coop - pasture };
    if (mix.goat && !s.kinds.includes('goat')) continue;
    if (T.animalsEat && !farm) continue; // the last farm can't be replaced
    out.push({ mix, size: islandSize(T, s, mix) });
  }
  return out.sort((a, b) => b.size - a.size);
}
export const nearlyAll = (kind: R.Kind, T: Tuning): Mix => {
  const mix: Mix = { farm: T.animalsEat ? 1 : 0, coop: 0, pasture: 0, goat: 0 };
  mix[kind] = 0; mix[kind] = 9 - R.KINDS.reduce((n, k) => n + mix[k], 0);
  return mix;
}
