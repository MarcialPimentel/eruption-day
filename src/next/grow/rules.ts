/**
 * Grow the volcano: you start with a sandcastle and build it up until it can shatter a planet.
 * Chains that feed, need and limit each other:
 *  - the living chain (every row makes the row under it, down to chickens) makes Heat, and chickens are what goes in;
 *  - the digging chain (bought with Ash) brings up sand, rock and ores, and so do your own hands;
 *  - the forge turns ore and Heat into blocks, and each kind only melts once the mountain is hot and strong enough;
 *  - the volcano's body is built in courses, and each one makes it both wider (it fits more) and taller (it holds more pressure);
 *  - an eruption burns the chickens that fit and the Heat the walls hold. The rest stays, and so does everything else;
 *  - the Big One throws in the lot, mountain included, for Magma, which buys lasting changes on the tree.
 * Heat is wanted in three places: spend it to grow, use it to forge, or hold it as pressure.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export interface Game {
  heat: number; ash: number; magma: number;
  /** The living chain, lowest first: how many of each, and how many were bought in this run (for prices that rise). */ rows: number[]; bought: number[];
  /** The digging chain, the same way. */ dig: number[]; dug: number[];
  /** For each material: what is dug up, and what is forged and ready to build with. */ ore: number[]; blocks: number[];
  /** The volcano's body: how many courses it has, kept as two halves for the picture (its foot and its height). Only their sum counts. */ wide: number; tall: number;
  /** Things in the sky broken, lowest first. */ broken: number; /** The highest an eruption ever went, in meters. */ best: number; eruptions: number;
  /** Seconds since the last eruption, time away included: the mountain gathers itself. */ age: number;
  /** Hot rocks lying about after an eruption, each worth this much Ash to whoever picks it up. */ bombs: number[];
  /** Big Ones set off, and the tree bought with their Magma, by id. */ bigs: number; tree: string[]; /** Seconds since the last Big One. */ run: number;
}
export interface Report { /** Meters. It stops at the thing it breaks. */ height: number; before: number; ash: number; broke: number | null; /** What went in. */ load: number; pressure: number; big: boolean; magma: number }

const zero = (list: unknown[]) => list.map(() => 0), log = Math.log10;
export const newGame = (N: Numbers): Game => ({ heat: 0, ash: 0, magma: 0, rows: zero(N.rows), bought: zero(N.rows), dig: zero(N.diggers), dug: zero(N.diggers), ore: zero(N.materials), blocks: zero(N.materials), wide: 0, tall: 0, broken: 0, best: 0, eruptions: 0, age: 1e6, bombs: [], bigs: 0, tree: [], run: 0 });
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
/** The next thing up there to break. */
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;
/** Whether the thing that opens this has been broken. Nothing shuts again, not even after a Big One. */
export const opened = (g: Game, N: Numbers, opens: string) => !opens || N.sky.findIndex((s) => s.id === opens) < g.broken;

/** What a branch of the tree is worth: its power once bought, and `or` until then. */
export const leaf = (g: Game, N: Numbers, id: string, or = 1) => (g.tree.includes(id) ? N.tree.find((t) => t.id === id)!.power : or);
/** How fast one of a living row makes the row under it. For chickens, Heat. */
export const rate = (g: Game, N: Numbers, k: number) => N.rows[k].rate * leaf(g, N, 'core') * (k ? leaf(g, N, 'hatch') : leaf(g, N, 'hens') * (1 + leaf(g, N, 'stoker', 0) * N.hand.stokeShare));
/** How fast one of a digging row makes the row under it. For diggers, ore. */
export const digRate = (g: Game, N: Numbers, k: number) => N.diggers[k].rate * (k ? 1 : leaf(g, N, 'seams') * (1 + leaf(g, N, 'sapper', 0) * N.hand.digShare));
/** Heat a second, and ore a second before a seam's hardness. */
/** The mountain's own warmth: a little Heat a second whatever happens, so nobody is ever left with nothing. */
const warm = (g: Game, N: Numbers) => N.hand.warm + leaf(g, N, 'stoker', 0) * N.hand.stoke * leaf(g, N, 'picks');
export const heatRate = (g: Game, N: Numbers) => g.rows[0] * rate(g, N, 0) + warm(g, N);
export const oreRate = (g: Game, N: Numbers) => g.dig[0] * digRate(g, N, 0) + (seams(g, N).length ? leaf(g, N, 'sapper', 0) * N.hand.dig * leaf(g, N, 'picks') : 0);
/** The seams that can be dug: every open material with ground of its own. */
export const seams = (g: Game, N: Numbers) => N.materials.map((_, m) => m).filter((m) => opened(g, N, N.materials[m].opens) && !N.materials[m].from);
/** The seam a material is made from: its own ground, or another material's. */
export const seamOf = (N: Numbers, m: number): number => (N.materials[m].from ? N.materials.findIndex((x) => x.id === N.materials[m].from) : m);

/** One chain for a stretch of time, in one sum: each row is a polynomial in time, so a night away comes to the same as many short waits. Returns what the lowest row made. */
function grow(counts: number[], r: number[], seconds: number): number {
  let n = counts.length, made = 0; while (n && !counts[n - 1]) n--;
  for (let j = -1; j < n - 1; j++) {
    let add = 0, way = 1;
    for (let i = j + 1, d = 1; i < n; i++, d++) { way *= (r[i] * seconds) / d; add += counts[i] * way; }
    if (j < 0) made = add; else counts[j] += add;
  }
  return made;
}
/** Lets any stretch of time pass. `share` is how much of it the living chain and the diggers get; the mountain's rest between eruptions always passes in full. */
export function pass(g: Game, N: Numbers, seconds: number, share = 1) {
  if (!(seconds > 0)) return;
  const s = seconds * share;
  g.heat += grow(g.rows, g.rows.map((_, k) => rate(g, N, k)), s) + warm(g, N) * s;
  const open = seams(g, N), dug = grow(g.dig, g.dig.map((_, k) => digRate(g, N, k)), s) + (open.length ? leaf(g, N, 'sapper', 0) * N.hand.dig * leaf(g, N, 'picks') * s : 0);
  for (const m of open) g.ore[m] += dug / N.materials[m].hard;
  g.age += seconds; g.run += seconds;
}
/**
 * The share of a stretch with the page shut or hidden that counts for growing and digging. The first minute of an absence counts in full and the rest at the away rate,
 * so a longer time away never earns less than a shorter one (Marz, 2026-12-27: "slow growth while away, lightly").
 * `before` is how long this absence had already run: an absence that comes in pieces (a hidden page that wakes now and then) gets its full minute once, not once a piece.
 */
export function awayShare(N: Numbers, seconds: number, before = 0): number {
  if (!(seconds > 0)) return 1; const full = Math.min(seconds, Math.max(0, N.away.after - before));
  return (full + (seconds - full) * N.away.rate) / seconds;
}
/** Time with nobody there. */
export function away(g: Game, N: Numbers, seconds: number, before = 0) { pass(g, N, seconds, awayShare(N, seconds, before)); }

/** A press on the volcano: a little Heat, and more the more the chickens make. */
export const stokeFor = (g: Game, N: Numbers) => (N.hand.stoke + N.hand.stokeShare * g.rows[0] * rate(g, N, 0)) * leaf(g, N, 'picks');
export function stoke(g: Game, N: Numbers): number { const n = stokeFor(g, N); g.heat += n; return n; }
/** A press on a seam: a little of it, and more the more the diggers bring up. */
export const digFor = (g: Game, N: Numbers, m: number) => ((N.hand.dig + N.hand.digShare * g.dig[0] * digRate(g, N, 0)) * leaf(g, N, 'picks')) / N.materials[m].hard;
export function digUp(g: Game, N: Numbers, m: number): number { if (!seams(g, N).includes(m)) return 0; const n = digFor(g, N, m); g.ore[m] += n; return n; }

type Line = 'rows' | 'dig';
/** A price rises with each one bought and still there. Ones that are used up, or go in, bring it back down. */
const used = (bought: number[], own: number[], k: number) => { bought[k] = Math.min(bought[k], Math.floor(own[k])); };
const lineOf = (N: Numbers, line: Line) => (line === 'rows' ? N.rows : N.diggers);
/** What the next one of a row costs: Heat for the living, Ash for the diggers, and some of the row under it. */
export function price(g: Game, N: Numbers, line: Line, k: number) {
  const r = lineOf(N, line)[k], n = (line === 'rows' ? g.bought : g.dug)[k];
  return { coin: ('heat' in r ? r.heat : r.ash) * N.rise ** n, below: k ? r.below : 0 };
}
/** How many the Buy button would buy: all there is Heat (or Ash) and row below for. */
export function most(g: Game, N: Numbers, line: Line, k: number): number {
  if (!opened(g, N, lineOf(N, line)[k].opens) || isOver(g, N)) return 0;
  const p = price(g, N, line, k), have = line === 'rows' ? g.heat : g.ash, own = line === 'rows' ? g.rows : g.dig;
  const byCoin = N.rise > 1 ? Math.log(1 + (have * (N.rise - 1)) / p.coin) / Math.log(N.rise) : have / p.coin;
  return Math.floor(Math.min(byCoin, k ? own[k - 1] / p.below : Infinity) * (1 + 1e-12) + 1e-9);
}
export function buy(g: Game, N: Numbers, line: Line, k: number, only = Infinity): number {
  const n = Math.min(only, most(g, N, line, k)), p = price(g, N, line, k); if (n < 1) return 0;
  const cost = N.rise > 1 ? (p.coin * (N.rise ** n - 1)) / (N.rise - 1) : n * p.coin, own = line === 'rows' ? g.rows : g.dig;
  if (line === 'rows') { g.heat = Math.max(0, g.heat - cost); g.bought[k] += n; } else { g.ash = Math.max(0, g.ash - cost); g.dug[k] += n; }
  if (k) { own[k - 1] = Math.max(0, own[k - 1] - n * p.below); used(line === 'rows' ? g.bought : g.dug, own, k - 1); } own[k] += n; return n;
}

/** How much the crater fits, in chickens, and how much Heat the walls hold as pressure. Every course multiplies both, so two courses double each (Marz, 2026-12-27: one Build button, no wide or tall). */
export const sizeOf = (g: Game, N: Numbers) => N.body.size * N.body.wide ** (courses(g) / 2) * leaf(g, N, 'bedrock') * leaf(g, N, 'crater');
export const strength = (g: Game, N: Numbers) => N.body.strength * N.body.tall ** (courses(g) / 2) * leaf(g, N, 'bedrock') * leaf(g, N, 'walls');
export const courses = (g: Game) => g.wide + g.tall;
/** The volcano is built one course on another, so many of each material: sand first, then rock, and so on up. This is the material the next course takes, or -1 when it is finished. */
export const nextMaterial = (g: Game, N: Numbers) => { const m = Math.floor(courses(g) / N.body.each); return m < N.materials.length ? m : -1; };
/** The material the top course is made of. -1 for the bare sandcastle. */
export const tier = (g: Game, N: Numbers) => (courses(g) ? Math.min(N.materials.length - 1, Math.floor((courses(g) - 1) / N.body.each)) : -1);
/** Forged materials are built from blocks. Sand and rock go on as they come out of the ground. */
export const forged = (N: Numbers, m: number) => N.materials[m].heat > 0;
export const stock = (g: Game, N: Numbers, m: number) => (forged(N, m) ? g.blocks[m] : g.ore[m]);
/** What the next course costs, in blocks of its material. It rises with every course of that material. */
export const coursePrice = (g: Game, N: Numbers) => (N.body.course * N.body.grow ** (courses(g) % N.body.each)) / leaf(g, N, 'mason');
export const canBuild = (g: Game, N: Numbers) => { const m = nextMaterial(g, N); return m >= 0 && opened(g, N, N.materials[m].opens) && !isOver(g, N) && stock(g, N, m) >= coursePrice(g, N); };
/** Builds the next course: it fits more in and holds more pressure. The foot and the height grow by turns. */
export function build(g: Game, N: Numbers): boolean {
  if (!canBuild(g, N)) return false;
  const m = nextMaterial(g, N), c = coursePrice(g, N); if (forged(N, m)) g.blocks[m] -= c; else g.ore[m] -= c; g[g.wide <= g.tall ? 'wide' : 'tall']++; return true;
}

/** The pressure the mountain has now: the Heat held, as far as the walls can take it. */
export const pressure = (g: Game, N: Numbers) => Math.min(g.heat, strength(g, N));
/** What one block costs to forge. */
export const recipe = (g: Game, N: Numbers, m: number) => ({ ore: N.materials[m].ore, heat: N.materials[m].heat / leaf(g, N, 'bellows'), ash: N.materials[m].ash, temp: N.materials[m].temp });
/** The forge only works on a material while the mountain holds enough Heat to melt it. */
export const cold = (g: Game, N: Numbers, m: number) => g.heat < N.materials[m].temp;
/** How many blocks the forge would make: all there is ore, Heat and Ash for, once the mountain is hot enough. */
export function mostForge(g: Game, N: Numbers, m: number): number {
  if (!forged(N, m) || !opened(g, N, N.materials[m].opens) || isOver(g, N) || cold(g, N, m)) return 0;
  const r = recipe(g, N, m); return Math.floor(Math.min(g.ore[seamOf(N, m)] / r.ore, g.heat / r.heat, r.ash ? g.ash / r.ash : Infinity) * (1 + 1e-12) + 1e-9);
}
export function forge(g: Game, N: Numbers, m: number, only = Infinity): number {
  const n = Math.min(only, mostForge(g, N, m)), r = recipe(g, N, m); if (n < 1) return 0;
  g.ore[seamOf(N, m)] = Math.max(0, g.ore[seamOf(N, m)] - n * r.ore); g.heat = Math.max(0, g.heat - n * r.heat); g.ash = Math.max(0, g.ash - n * r.ash); g.blocks[m] += n; return n;
}

/** What an eruption would take: the chickens that fit, and the Heat the walls hold. */
export const load = (g: Game, N: Numbers) => Math.min(Math.floor(g.rows[0]), sizeOf(g, N));
/** How hard it would go up with one more course on, from what there is now to put in. */
export const reachAfter = (g: Game, N: Numbers) => Math.min(Math.floor(g.rows[0]), sizeOf(g, N) * N.body.wide ** 0.5) * Math.min(g.heat, strength(g, N) * N.body.tall ** 0.5);
/** How hard it goes up: what went in, times the pressure behind it. */
export const reach = (g: Game, N: Numbers) => load(g, N) * pressure(g, N);
/** How high that is, in meters: read off the sky, where each thing has what it takes and the height it hangs at. */
export function heightOf(N: Numbers, r: number): number {
  if (r <= 0) return 0;
  const S = N.sky, i = S.findIndex((s) => r < s.need);
  if (i === 0) return S[0].height * (r / S[0].need);
  const [a, b] = i < 0 ? [S.at(-2)!, S.at(-1)!] : [S[i - 1], S[i]];
  return a.height * (b.height / a.height) ** (log(r / a.need) / log(b.need / a.need));
}
export const reaches = (g: Game, N: Numbers) => { const t = next(g, N); return !!t && reach(g, N) >= t.need; };
/** How far along the way to the next thing, 0 to 1, counted in powers of ten. */
export function along(g: Game, N: Numbers): number { const t = next(g, N), r = reach(g, N); return !t ? 1 : r <= 1 ? 0 : Math.min(1, log(r) / log(t.need)); }
/** What holds the next eruption back from the next thing: too few chickens, too little Heat, or the mountain itself. '' when it would get there. */
export function held(g: Game, N: Numbers): '' | 'chickens' | 'heat' | 'body' {
  const t = next(g, N); if (!t || reach(g, N) >= t.need) return '';
  const S = sizeOf(g, N), P = strength(g, N), c = g.rows[0] / S, h = g.heat / P;
  // The mountain itself is too small. Said only when a course would help: when there is already more than it takes of one or the other.
  if (S * P < t.need && (c >= 1 || h >= 1)) return 'body';
  return c <= h ? 'chickens' : 'heat';
}
/** How long the mountain takes to gather itself after an eruption, in seconds. A bigger one takes longer. */
export const settle = (g: Game, N: Numbers) => N.ash.settle * N.ash.slower ** Math.max(0, tier(g, N));
/** How ready it is, 0 to 1. An eruption straight after another pays almost no Ash. */
export const ready = (g: Game, N: Numbers) => Math.min(1, g.age / settle(g, N)) ** 2;
/** Ash for an eruption: more the harder it goes, so both what went in and the pressure behind it count. Less if the mountain had no time to gather itself. */
export const ashFor = (g: Game, N: Numbers, hard = reach(g, N)) => Math.floor(N.ash.per * hard ** N.ash.power * ready(g, N) * leaf(g, N, 'ashfall'));
export const canErupt = (g: Game, N: Numbers) => load(g, N) >= 1 && pressure(g, N) >= 1 && !isOver(g, N);

/** Burns the chickens that fit and the Heat the walls hold. It breaks the next thing if it gets there, and stops there. Everything else stays. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const L = load(g, N), P = pressure(g, N), r = L * P, t = next(g, N)!, hit = r >= t.need, height = hit ? t.height : heightOf(N, r), before = g.best, all = ashFor(g, N, r);
  const lying = Math.floor(all * N.bombs.share), ash = all - lying * N.bombs.n, broke = hit ? g.broken : null;
  g.rows[0] -= L; used(g.bought, g.rows, 0); g.heat -= P; g.ash += ash; if (hit) g.broken++; g.best = Math.max(before, height); g.eruptions++; g.age = 0;
  if (lying > 0) g.bombs = [...g.bombs, ...Array.from({ length: N.bombs.n }, () => lying)].slice(-N.bombs.most);
  return { height, before, ash, broke, load: L, pressure: P, big: false, magma: 0 };
}
/** Picks up one hot rock. */
export function pick(g: Game, i = 0): number { const [n] = g.bombs.splice(i, 1); if (n) g.ash += n; return n ?? 0; }

/** Everything the Big One throws in, counted in chickens: every living row at its weight. */
export const everything = (g: Game, N: Numbers) => g.rows.reduce((s, n, k) => s + n * N.rows[k].weight, 0);
/** How hard the Big One goes. The mountain goes in too, so it throws several times what its crater fits and its walls hold. */
export const bigLoad = (g: Game, N: Numbers) => Math.min(everything(g, N), sizeOf(g, N) * N.big.more);
export const bigPressure = (g: Game, N: Numbers) => Math.min(g.heat, strength(g, N) * N.big.more);
export const bigReach = (g: Game, N: Numbers) => bigLoad(g, N) * bigPressure(g, N);
/** Magma for a Big One: the mountain itself melts down, so it goes by how many courses were built. Every course past the first few is worth more than the last. */
export const magmaFor = (g: Game, N: Numbers) => Math.floor(N.big.per * Math.max(0, courses(g) - N.big.floor) ** N.big.power);
export const canBig = (g: Game, N: Numbers) => opened(g, N, N.big.opens) && !isOver(g, N) && magmaFor(g, N) >= 1;
/** The Big One: everything alive goes in, and the mountain too, with what was dug and forged for it. Magma, the tree, the diggers and everything broken stay. */
export function bigOne(g: Game, N: Numbers): Report | null {
  if (!canBig(g, N)) return null;
  const r = bigReach(g, N), t = next(g, N)!, hit = r >= t.need, height = hit ? t.height : heightOf(N, r), before = g.best, magma = magmaFor(g, N), L = bigLoad(g, N), P = bigPressure(g, N);
  const fresh = newGame(N);
  Object.assign(g, fresh, { magma: g.magma + magma, tree: g.tree, dig: g.dig, dug: g.dug, broken: g.broken + (hit ? 1 : 0), best: Math.max(before, height), eruptions: g.eruptions + 1, bigs: g.bigs + 1, age: 0 });
  const nest = leaf(g, N, 'nest', 0); N.rows.forEach((x, k) => { if (opened(g, N, x.opens)) g.rows[k] = nest; });
  return { height, before, ash: 0, broke: hit ? g.broken - 1 : null, load: L, pressure: P, big: true, magma };
}
export const canGrow = (g: Game, N: Numbers, id: string) => { const t = N.tree.find((x) => x.id === id); return !!t && !g.tree.includes(id) && (!t.needs || g.tree.includes(t.needs)) && g.magma >= t.magma; };
/** Buys a branch of the tree. It stays for good. */
export function growTree(g: Game, N: Numbers, id: string): boolean { if (!canGrow(g, N, id)) return false; g.magma -= N.tree.find((x) => x.id === id)!.magma; g.tree.push(id); return true; }
