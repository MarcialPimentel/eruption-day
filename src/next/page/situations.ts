/** Moments to jump to. They use the real rules for everything they plant, place and throw in. */
import * as R from '../rules';
import type { Numbers } from '../numbers';

const fill = (g: R.Game, N: Numbers) => { for (const p of g.plots) if (p) { p.pile = R.capacity(g, N, p.thing); p.spots.fill(1); } return g; };
/** `past` is the last thing broken, by its id. */
function game(N: Numbers, past: string, things: R.Thing[], o: { plots?: number; ash?: number; bigOnes?: number; magma?: number; tree?: R.Node[]; shop?: Partial<R.Game['shop']>; skill?: number } = {}): R.Game {
  const g = R.newGame(N), broken = R.nth(N, past);
  g.broken = broken; g.brokenSince = Math.min(1, broken); g.eruptions = broken * 3; g.best = g.bestSince = broken ? N.sky[broken - 1].height : 0; g.ash = o.ash ?? 100; g.bigOnes = o.bigOnes ?? 0; g.magma = o.magma ?? 0; g.tree = o.tree ?? []; Object.assign(g.shop, o.shop);
  // Everyone who has offered by now has been hired.
  while (R.offers(g, N)) g.villagers.push({ job: null, skill: 0, other: null });
  while (g.plots.length < (o.plots ?? N.start.plots)) g.plots.push(null);
  things.forEach((t, i) => { g.plots[i] = R.newPlot(N, t); });
  g.villagers.forEach((v, i) => { if (g.plots[i]) { R.place(g, i, i); v.skill = o.skill ?? 0.5; } });
  return g;
}
const later: R.Node[] = ['swipe', 'field', 'hotter', 'learners'];
export const SITUATIONS: Record<string, (N: Numbers) => R.Game> = {
  'New game': (N) => R.newGame(N),
  'Ready for the first eruption': (N) => { const g = R.newGame(N); R.build(g, N, 'corn', 0); return fill(g, N); },
  'A villager offers to join': (N) => { const g = game(N, 'kite', ['corn', 'corn', 'chickens'], { ash: 200, shop: { heat: 1 } }); g.villagers = []; for (const p of g.plots) if (p) p.villager = null; return g; },
  'First villager waiting': (N) => { const g = game(N, 'kite', ['corn', 'corn', 'chickens'], { ash: 200, shop: { heat: 1 } }); for (const p of g.plots) if (p) p.villager = null; for (const v of g.villagers) { v.job = null; v.skill = 0; } return g; },
  'First Big One ready': (N) => fill(game(N, 'clouds', ['corn', 'chickens', 'goats', 'cows', 'cows'], { plots: 6, ash: 900, shop: { heat: 6, soil: 1, room: 1 } }), N),
  'Falls just short': (N) => { const g = fill(game(N, 'clouds', ['corn', 'corn', 'corn', 'corn', 'corn', 'goats'], { plots: 7, ash: 900, shop: { heat: 1 } }), N), now = R.grownSize(g, N) * R.multiplier(g, N); g.orbit = [{ size: Math.max(1, (R.needs(g, N) * 0.8 - now) / R.multiplier(g, N)), left: 1 }]; return g; },
  'Just after a Big One': (N) => game(N, 'mountain', [], { bigOnes: 1, magma: 6, ash: N.start.ash }),
  'About to break the edge of space': (N) => { const g = fill(game(N, 'balloon', ['cows', 'goats', 'chickens', 'corn', 'cows', 'goats', 'chickens', 'corn', 'cows'], { plots: 9, ash: 9000, bigOnes: 2, magma: 3, tree: later, shop: { heat: 14, soil: 2, room: 3 } }), N); g.hits = N.sky[g.broken].hits - 1; return g; },
  'The Island opens': (N) => { const g = game(N, 'edge', ['haystacks', 'chairs', 'goats', 'cows', 'corn', 'chickens', 'goats', 'cows', 'corn'], { plots: 10, ash: 20000, bigOnes: 2, magma: 8, tree: later, shop: { heat: 12, soil: 2, room: 2 } }); g.eruptions = 23; fill(g, N); R.erupt(g, N); const p = g.plots.find((p) => p && p.villager !== null); if (p) { g.villagers[p.villager!] = { job: null, skill: 0, other: null }; p.villager = null; } return g; },
  'Biggest crowd': (N) => fill(game(N, 'glove', ['haystacks', 'chairs', 'balloons', 'barns', 'pianos', 'corn', 'chickens', 'goats', 'cows', 'haystacks', 'chairs', 'balloons', 'barns', 'pianos', 'chairs', 'haystacks'], { plots: 16, ash: 90000, bigOnes: 3, magma: 30, tree: [...later, 'bigplots'], shop: { heat: 4, soil: 4, room: 8 }, skill: 1 }), N),
  'One eruption from the end': (N) => fill(game(N, N.sky[N.sky.length - 2].id, ['haystacks', 'chairs', 'balloons', 'barns', 'pianos', 'haystacks', 'chairs', 'balloons', 'barns'], { plots: 12, ash: 90000, bigOnes: 4, magma: 10, tree: later, shop: { heat: 25, soil: 4, room: 5 } }), N),
};
