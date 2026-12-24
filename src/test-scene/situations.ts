import * as R from '../core/rules';
import type { Tuning } from '../core/tuning';

const filled = (g: R.Game, T: Tuning, share = 1) => { for (const p of g.plots) if (p) { p.pile = Math.floor(R.capacity(g, T, p.kind) * share); p.spots.fill(1); } return g; };
function game(T: Tuning, goals: number, kinds: (R.Kind | null)[], helpers: number, ash: number, up: Partial<R.Game['up']> = {}): R.Game {
  const g = R.newGame(T);
  g.goals = g.unlocked = goals; g.eruptions = goals * 2; g.best = goals ? R.goalHeight(T, goals - 1) * 1.2 : 0; g.ash = ash; g.helpers = helpers; g.helpersBought = Math.max(0, helpers - 1);
  Object.assign(g.up, up);
  kinds.forEach((k, i) => { if (k) g.plots[i] = R.newPlot(T, k); });
  g.plots.forEach((p, i) => { if (p && R.freeHelpers(g) > 0) R.moveHelper(g, null, i); });
  return g;
}
const f = 'farm', c = 'coop', p = 'pasture', t = 'goat', o = null;
/** Moments to jump to. Built from the real rules, so they can't drift from the game. */
export const SITUATIONS: Record<string, (T: Tuning) => R.Game> = {
  'Empty island': (T) => R.newGame(T),
  'Ready for the first eruption': (T) => { const g = R.newGame(T); R.build(g, T, 'farm', 4); return filled(g, T); },
  'First ash villager waiting': (T) => { const g = game(T, 0, [o, o, o, f, f], 0, 50); g.eruptions = 1; g.helpers = 1; g.best = 25; return g; },
  'Coops just unlocked': (T) => game(T, 1, [o, o, o, f, f, c], 1, 150, { magma: 1 }),
  'Cows just unlocked': (T) => game(T, 2, [f, c, o, f, f, c], 3, 500, { magma: 3, heavy: 1 }),
  'Edge of space reached': (T) => game(T, 3, [p, c, c, p, p, c, f, f, f], 5, 3000, { magma: 6, heavy: 2, soil: 1, room: 1 }),
  'One eruption from the Moon': (T) => filled(game(T, 3, [f, c, f, c, p, c, p, c, c], 6, 90000, { magma: 13, heavy: 7, soil: 5, room: 3, hustle: 3, giants: 1 }), T),
  'Past the Moon': (T) => ({ ...game(T, 4, [f, c, f, c, p, c, p, c, c], 6, 150000, { magma: 11, heavy: 5, soil: 5, room: 3, hustle: 3, giants: 1 }), orbit: 8 }),
  'One eruption from Neptune': (T) => ({ ...filled(game(T, 5, [f, t, c, t, p, t, c, t, f], 6, 900000, { magma: 18, heavy: 8, soil: 6, room: 4, hustle: 5, giants: 2, reach: 1, core: 1 }), T), orbit: 30, drops: [0, 3, 6, 9] }),
  'Biggest crowd': (T) => ({ ...filled(game(T, 5, [p, p, c, c, t, t, f, f, f], 6, 9000, { magma: 6, room: T.roomMax, giants: 1 }), T), orbit: 30, drops: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }),
};
