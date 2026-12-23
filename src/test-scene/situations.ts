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
const f = 'farm', c = 'coop', p = 'pasture', o = null;
/** Moments to jump to. Built from the real rules, so they can't drift from the game. */
export const SITUATIONS: Record<string, (T: Tuning) => R.Game> = {
  'Empty island': (T) => R.newGame(T),
  'Ready for the first eruption': (T) => { const g = R.newGame(T); R.build(g, T, 'farm', 4); return filled(g, T); },
  'First ash villager waiting': (T) => { const g = game(T, 0, [o, o, o, f, f], 0, 50); g.eruptions = 1; g.helpers = 1; g.best = 25; return g; },
  'Coops just unlocked': (T) => game(T, 1, [o, o, o, f, f, c], 1, 150, { magma: 1 }),
  'Cows just unlocked': (T) => game(T, 2, [f, c, o, f, f, c], 3, 500, { magma: 3, heavy: 1 }),
  'Edge of space reached': (T) => game(T, 3, [p, c, c, p, p, c, f, f, f], 5, 3000, { magma: 6, heavy: 2, soil: 1, room: 1 }),
  'One eruption from the Moon': (T) => filled(game(T, 3, Array(9).fill(p), 8, 9000, { magma: 13, heavy: 7, soil: 3, room: 2, hustle: 2, core: 1 }), T),
  'Biggest crowd': (T) => filled(game(T, 3, [p, p, c, c, c, c, f, f, f], 9, 9000, { magma: 6, room: T.roomMax }), T),
};
