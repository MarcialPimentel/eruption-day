/**
 * The rules of the new game (GDD, systems 1 to 9), beside the first game's in src/core. Nothing the first game loads may import this.
 * So far: the Village and the Island, fourteen things to hit, roles, villagers who learn, the Big One, a 15-node tree and the beach.
 * No graphics and no randomness.
 */
import type { Numbers } from './numbers';

export type Thing = keyof Numbers['things'];
export type Family = 'quick' | 'many' | 'light' | 'heavy';
export type ShopItem = keyof Numbers['shop'];
export type Node = keyof Numbers['tree'];
export const FAMILIES: Family[] = ['quick', 'many', 'light', 'heavy'];

export interface Plot { thing: Thing; spots: number[]; pile: number; /** Index of the villager working here. */ villager: number | null; effort: number }
/** `skill` runs from 0 to 1 for the job they're on. `other` is a second job they remember, if the tree allows it. */
export interface Villager { job: Thing | null; skill: number; other: { job: Thing; skill: number } | null }
export interface Game {
  time: number; ash: number; magma: number;
  best: number; bestSince: number;
  eruptions: number; bigOnes: number;
  /** Things in the sky broken so far, in order, and hits on the next one. */
  broken: number; hits: number; brokenSince: number;
  /** Ordinary eruptions since the last Big One. */
  climbs: number;
  villagers: Villager[]; plots: (Plot | null)[];
  shop: Record<ShopItem, number>; tree: Node[];
  /** Light things still up there, and how many more eruptions each lot helps. */
  orbit: { size: number; left: number }[];
  /** What the last eruption threw back onto the beach. It waits there until the next one. */
  fallout: Fallout[];
}
/** `spot` is its place on the beach, so the rest stay put when one is picked up. */
export interface Fallout { spot: number; what: 'ash' | 'seed' | 'find'; ash: number }
export interface Report { size: number; height: number; ash: number; record: boolean; hit: number | null; broke: number | null; magma: number; /** How it was worked out, for the last eruption window. */ sum: Sum }
/** An eruption's score, step by step: everything thrown in, times what makes it hotter, then the Ash it paid. */
export interface Sum {
  /** Each kind thrown in: how many, and what they came to after the volcano's boredom. */
  things: { thing: Thing; n: number; size: number }[]; orbit: number; size: number;
  mountain: number; heat: number; tree: number; boost: number;
  /** How high it would have gone with nothing in the way. */
  free: number;
  /** Ash for the height, extra from the `many` family, and what each bonus multiplied it by. */
  climb: number; crowd: number; dust: number; hit: number; trophies: number;
}

export const thingsOf = (N: Numbers) => Object.keys(N.things) as Thing[];
export const itemsOf = (N: Numbers) => Object.keys(N.shop) as ShopItem[];
export const nodesOf = (N: Numbers) => Object.keys(N.tree) as Node[];
/** How many things must be broken before this one is, itself included. Nothing named: 0, open from the start. Not in this build's sky: never. */
export const nth = (N: Numbers, id: string): number => { if (!id) return 0; const i = N.sky.findIndex((s) => s.id === id); return i < 0 ? Infinity : i + 1; };
/** The scales in order, each a stretch of the sky. Add one by naming it on new things in the sky. */
export const scalesOf = (N: Numbers): string[] => [...new Set(N.sky.map((s) => s.scale))];
export const family = (N: Numbers, t: Thing) => N.things[t].family as Family;
const noShop = (N: Numbers) => Object.fromEntries(itemsOf(N).map((s) => [s, 0])) as Record<ShopItem, number>;

export const newGame = (N: Numbers): Game => ({
  time: 0, ash: N.start.ash, magma: 0, best: 0, bestSince: 0, eruptions: 0, bigOnes: 0, broken: 0, hits: 0, brokenSince: 0, climbs: 0,
  villagers: [], plots: Array.from({ length: N.start.plots }, () => null), shop: noShop(N), tree: [], orbit: [], fallout: [],
});
export const newPlot = (N: Numbers, thing: Thing, villager: number | null = null): Plot =>
  ({ thing, spots: Array.from({ length: N.things[thing].slots }, () => 0), pile: 0, villager, effort: 0 });

const node = (g: Game, N: Numbers, n: Node, without = 1) => (g.tree.includes(n) ? N.tree[n].power : without);
const item = (g: Game, N: Numbers, s: ShopItem) => N.shop[s].power ** g.shop[s];

// Growing
export const isOpen = (g: Game, N: Numbers, t: Thing) => g.broken >= nth(N, N.things[t].opens);
export const capacity = (g: Game, N: Numbers, t: Thing) => Math.floor(N.things[t].cap * item(g, N, 'room') * node(g, N, 'bigplots') + 1e-9);
export const growSpeed = (g: Game, N: Numbers) => item(g, N, 'soil') * node(g, N, 'deepsoil');
export const isFull = (g: Game, N: Numbers, p: Plot) => p.pile >= capacity(g, N, p.thing);
export const ready = (p: Plot) => p.spots.reduce((n, s) => n + (s >= 1 ? 1 : 0), 0);
/** Things one touch of the hand brings in. */
export const handful = (g: Game, N: Numbers) => node(g, N, 'swipe') * node(g, N, 'armful');
/** How fast a villager works a thing: slow when new, faster with practice. */
export const villagerSpeed = (g: Game, N: Numbers, v: Villager, t: Thing) => {
  const skill = v.job === t ? v.skill : v.other?.job === t ? v.other.skill : 0;
  return (N.villagers.newSpeed + (N.villagers.goodSpeed - N.villagers.newSpeed) * skill) * node(g, N, 'nimble');
};
export const learnSpeed = (g: Game, N: Numbers) => item(g, N, 'school') * node(g, N, 'learners');

function gather(g: Game, N: Numbers, p: Plot, most: number, first = 0): number {
  let n = 0;
  for (let k = 0; k < p.spots.length && n < most && !isFull(g, N, p); k++) { const i = (first + k) % p.spots.length; if (p.spots[i] >= 1) { p.spots[i] = 0; p.pile++; n++; } }
  return n;
}
export function tick(g: Game, N: Numbers, seconds: number): void {
  g.time += seconds;
  const speed = growSpeed(g, N);
  for (const p of g.plots) {
    if (!p || isFull(g, N, p)) continue;
    const t = N.things[p.thing], grown = (seconds * speed) / t.ripen;
    for (let i = 0; i < p.spots.length; i++) p.spots[i] = Math.min(1, p.spots[i] + grown);
    if (p.villager === null) continue;
    const v = g.villagers[p.villager];
    p.effort = Math.min(p.effort + seconds * villagerSpeed(g, N, v, p.thing), Math.max(t.villager, seconds * 4));
    while (p.effort >= t.villager && gather(g, N, p, 1)) {
      p.effort -= t.villager;
      // Learning goes by time on the job, not things brought in. Quick things teach fastest.
      v.skill = Math.min(1, v.skill + (learnSpeed(g, N) * t.villager * (family(N, p.thing) === 'quick' ? N.roles.quickLearn : 1)) / N.villagers.learnSeconds);
    }
  }
}
/** The hand job. `spot` is the one touched; a bigger handful takes the next ripe ones too. */
export function work(g: Game, N: Numbers, plot: number, spot = 0): boolean {
  const p = g.plots[plot];
  return !!p && gather(g, N, p, handful(g, N), spot) > 0;
}

// Villagers
/** Villagers who want to join and haven't been hired: one for every few things broken. A game from when they joined for free keeps everyone it has, and the next offer comes once it has broken enough for one more. */
export const offers = (g: Game, N: Numbers) => Math.max(0, Math.floor(g.broken / Math.max(1, N.villagers.every)) - g.villagers.length);
/** Things left to break before the next one offers. */
export const offerIn = (g: Game, N: Numbers) => Math.max(0, Math.max(1, N.villagers.every) * (g.villagers.length + 1) - g.broken);
export const hirePrice = (g: Game, N: Numbers) => Math.round(N.villagers.price * N.villagers.grow ** g.villagers.length);
export function hire(g: Game, N: Numbers): boolean {
  const price = hirePrice(g, N);
  if (!g.plots.some(Boolean) || !offers(g, N) || g.ash < price) return false;
  g.ash -= price; g.villagers.push({ job: null, skill: 0, other: null });
  return true;
}
export const waiting = (g: Game) => g.villagers.map((_, i) => i).filter((i) => !g.plots.some((p) => p?.villager === i));
/** Puts a villager on a plot, or back to waiting with null. A different kind of job starts from scratch. */
export function place(g: Game, villager: number, plot: number | null): boolean {
  const v = g.villagers[villager], to = plot === null ? null : g.plots[plot];
  if (!v || (plot !== null && !to)) return false;
  for (const p of g.plots) if (p?.villager === villager) { p.villager = null; p.effort = 0; }
  if (!to) return true;
  to.villager = villager; to.effort = 0;
  if (v.job === to.thing) return true;
  const old = v.job && { job: v.job, skill: v.skill }, back = v.other?.job === to.thing ? v.other.skill : 0;
  v.other = g.tree.includes('second') ? old : null; v.job = to.thing; v.skill = back;
  return true;
}

// Spending Ash
export const buildPrice = (g: Game, N: Numbers, t: Thing) => {
  const price = Math.round(N.things[t].price * N.things[t].grow ** g.plots.filter((p) => p?.thing === t).length);
  // With nothing growing, corn costs what the player has, so there's always a way on.
  return t === 'corn' && !g.plots.some(Boolean) ? Math.min(price, g.ash) : price;
};
/** Anything can replace anything else. The villager stays, and learns the new job. */
export function build(g: Game, N: Numbers, t: Thing, plot: number): boolean {
  const price = buildPrice(g, N, t), old = g.plots[plot];
  if (old === undefined || old?.thing === t || !isOpen(g, N, t) || g.ash < price) return false;
  const villager = old?.villager ?? null;
  g.ash -= price; g.plots[plot] = newPlot(N, t);
  if (villager !== null) place(g, villager, plot);
  return true;
}
export const landPrice = (g: Game, N: Numbers) => Math.round(N.land.price * N.land.grow ** (g.plots.length - N.start.plots) * node(g, N, 'deals'));
export function buyLand(g: Game, N: Numbers): boolean {
  const price = landPrice(g, N);
  if (!g.plots.some(Boolean) || g.plots.length >= N.start.mostPlots || g.ash < price) return false;
  g.ash -= price; g.plots.push(null);
  return true;
}
export const shopPrice = (g: Game, N: Numbers, s: ShopItem) => Math.round(N.shop[s].price * N.shop[s].grow ** g.shop[s]);
export const inShop = (g: Game, N: Numbers, s: ShopItem) => g.broken >= nth(N, N.shop[s].opens) && g.shop[s] < N.shop[s].most;
export function buyItem(g: Game, N: Numbers, s: ShopItem): boolean {
  const price = shopPrice(g, N, s);
  if (!g.plots.some(Boolean) || !inShop(g, N, s) || g.ash < price) return false;
  g.ash -= price; g.shop[s]++;
  return true;
}

// The eruption
const goesIn = (p: Plot) => p.pile + ready(p);
export const orbitSize = (g: Game) => g.orbit.reduce((n, o) => n + o.size, 0);
export const plotsOf = (g: Game, N: Numbers, f: Family) => g.plots.reduce((n, p) => n + (p && family(N, p.thing) === f ? 1 : 0), 0);
/** The volcano gets bored: the more plots grow one kind, the less each of them counts. It never matters which kinds are grown together. */
export const interest = (N: Numbers, plots: number) => 1 / (1 + N.roles.bored * Math.max(0, plots - 1));
export const sizeOf = (g: Game, N: Numbers, t: Thing) => N.things[t].size * interest(N, plotsOf(g, N, family(N, t)));
export const grownSize = (g: Game, N: Numbers, only?: Family) =>
  g.plots.reduce((n, p) => n + (p && (!only || family(N, p.thing) === only) ? goesIn(p) * sizeOf(g, N, p.thing) : 0), 0);
export const roomSize = (g: Game, N: Numbers) => g.plots.reduce((n, p) => n + (p ? capacity(g, N, p.thing) * sizeOf(g, N, p.thing) : 0), 0);
export const fullness = (g: Game, N: Numbers) => { const room = roomSize(g, N); return room ? Math.min(1, grownSize(g, N) / room) : 0; };
export const multiplier = (g: Game, N: Numbers) => N.bigOne.mountain ** g.bigOnes * item(g, N, 'heat') * node(g, N, 'hotter') * node(g, N, 'hottest');
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
/** How high the next thing hangs. It never moves (Marz, 2026-12-24). */
export const needs = (g: Game, N: Numbers) => N.sky[g.broken].height;
/** Things in the sky are solid until they break, so the eruption stops at the next one. */
export const stopsAt = (g: Game, N: Numbers, height: number) => (isOver(g, N) ? height : Math.min(height, needs(g, N)));
export const heightNow = (g: Game, N: Numbers) => stopsAt(g, N, (grownSize(g, N) + orbitSize(g)) * multiplier(g, N));
export const ashFor = (N: Numbers, height: number) => (height > 0 ? N.ash.scale * height ** N.ash.power : 0);

// The beach (the Island's own job)
export const beachOpen = (g: Game, N: Numbers) => g.broken >= nth(N, N.beach.opens);
/** What comes back down: mostly Ash, a seed or two, and now and then a find. */
function litter(g: Game, N: Numbers, earned: number): Fallout[] {
  if (!beachOpen(g, N)) return [];
  const find = g.eruptions % N.beach.findEvery === 0 ? 1 : 0, lumps = Math.max(1, N.beach.pieces - N.beach.seeds - find), each = Math.max(1, Math.round((earned * N.beach.ashShare) / lumps));
  return Array.from({ length: N.beach.pieces }, (_, spot) => (spot < find ? { spot, what: 'find' as const, ash: Math.max(1, Math.round(earned * N.beach.find)) }
    : spot < find + N.beach.seeds ? { spot, what: 'seed' as const, ash: 0 } : { spot, what: 'ash' as const, ash: each }));
}
/** Picks up what lies at a place on the beach. A seed ripens everything on the plot that's furthest behind. */
export function pickUp(g: Game, N: Numbers, spot: number): Fallout | null {
  const f = g.fallout.find((x) => x.spot === spot);
  if (!f) return null;
  g.fallout = g.fallout.filter((x) => x !== f); g.ash += f.ash;
  if (f.what === 'seed') {
    const behind = g.plots.filter((p) => p && !isFull(g, N, p)).sort((a, b) => ready(a!) / a!.spots.length - ready(b!) / b!.spots.length)[0];
    behind?.spots.fill(1);
  }
  return f;
}

function blow(g: Game, N: Numbers, boost: number): Report {
  const size = grownSize(g, N) + orbitSize(g), free = size * multiplier(g, N) * boost, height = stopsAt(g, N, free);
  const things = thingsOf(N).flatMap((t) => { const n = g.plots.reduce((n, p) => n + (p?.thing === t ? goesIn(p) : 0), 0); return n ? [{ thing: t, n, size: n * sizeOf(g, N, t) }] : []; });
  const sum: Sum = { things, orbit: orbitSize(g), size, mountain: N.bigOne.mountain ** g.bigOnes, heat: item(g, N, 'heat'), tree: node(g, N, 'hotter') * node(g, N, 'hottest'), boost, free, climb: 0, crowd: 0, dust: 1, hit: 1, trophies: 1 };
  const crowd = stopsAt(g, N, grownSize(g, N, 'many') * multiplier(g, N) * boost);
  const next = isOver(g, N) ? null : g.broken, hit = next !== null && height >= needs(g, N) ? next : null;
  let broke: number | null = null;
  if (hit !== null) {
    g.hits += node(g, N, 'double');
    if (g.hits >= N.sky[hit].hits) {
      broke = hit; g.broken++; g.brokenSince++; g.hits = 0;
    }
  }
  Object.assign(sum, { climb: ashFor(N, height), crowd: N.roles.manyAsh * ashFor(N, crowd), dust: node(g, N, 'dust'), hit: hit !== null ? N.ash.hitBonus : 1, trophies: broke !== null ? node(g, N, 'trophies') : 1 });
  const ash = Math.max(1, Math.round((sum.climb + sum.crowd) * sum.dust * sum.hit * sum.trophies));
  const record = height > g.best;
  g.best = Math.max(g.best, height); g.bestSince = Math.max(g.bestSince, height);
  return { size, height, ash, record, hit, broke, magma: 0, sum };
}
export const canErupt = (g: Game, N: Numbers) => grownSize(g, N) > 0;
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const light = grownSize(g, N, 'light') * N.roles.orbitShare, r = blow(g, N, 1);
  g.eruptions++; g.climbs++; g.ash += r.ash; g.fallout = litter(g, N, r.ash);
  g.orbit = g.orbit.map((o) => ({ ...o, left: o.left - 1 })).filter((o) => o.left > 0);
  if (light) g.orbit.push({ size: light, left: N.roles.orbitStay + node(g, N, 'longer', 0) });
  g.plots = g.plots.map((p) => p && newPlot(N, p.thing, p.villager));
  return r;
}

// The Big One
/** Eruptions until the Big One can be pressed again. Breaking something new opens it at once; the count is so that nobody can get stuck. */
export const bigOneIn = (g: Game, N: Numbers) => (g.brokenSince > 0 ? 0 : Math.max(0, N.bigOne.after - g.climbs));
export const canBigOne = (g: Game, N: Numbers) => g.broken >= nth(N, N.bigOne.opens) && !bigOneIn(g, N) && canErupt(g, N);
export const magmaFor = (N: Numbers, height: number) => Math.floor(N.bigOne.magmaScale * height ** N.bigOne.magmaPower);
/** The whole village goes in. The mountain grows, Magma is paid, and only villagers, the tree and what's been opened stay. */
export function bigOne(g: Game, N: Numbers): Report | null {
  if (!canBigOne(g, N)) return null;
  const r = blow(g, N, N.bigOne.boost);
  r.ash = 0; r.magma = magmaFor(N, g.bestSince);
  g.magma += r.magma; g.bigOnes++; g.bestSince = 0; g.brokenSince = 0; g.climbs = 0;
  g.plots = Array.from({ length: N.start.plots }, () => null); g.shop = noShop(N); g.orbit = []; g.fallout = []; g.ash = startAsh(g, N);
  return r;
}
const startAsh = (g: Game, N: Numbers) => N.start.ash + node(g, N, 'field', 0);
export const canLearn = (g: Game, N: Numbers, n: Node) => !g.tree.includes(n) && g.broken >= nth(N, N.tree[n].opens) && (!N.tree[n].needs || g.tree.includes(N.tree[n].needs as Node));
/** What the player can see of the tree: the next two in each branch, and all they have. Anything further is only a dark shape. */
export const canSee = (g: Game, N: Numbers, n: Node) => g.tree.includes(n) || canLearn(g, N, n) || nodesOf(N).filter((x) => N.tree[x].branch === N.tree[n].branch && !g.tree.includes(x)).indexOf(n) < 2;
export function buyNode(g: Game, N: Numbers, n: Node): boolean {
  if (!canLearn(g, N, n) || g.magma < N.tree[n].price) return false;
  g.magma -= N.tree[n].price; g.tree.push(n);
  // Bought right after a Big One, it helps this climb too.
  if (n === 'field') g.ash += N.tree.field.power;
  return true;
}
