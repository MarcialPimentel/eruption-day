/** Pretend players for the new game. They use the real rules; their hands, pauses and habits are made up. */
import * as R from '../../src/next/rules';
import type { Numbers } from '../../src/next/numbers';

/**
 * How fast someone plays. `marz` and `marzSlow` use the hands and pauses that make the live game's pretend player
 * take as long as Marz really did (see sim/next/match.ts): 48:07 with 20 eruptions, and 93:30 with 22.
 */
export const PACES = {
  fast: { rests: 1, looks: 0, fill: 0.8 },
  marz: { rests: 4, looks: 35, fill: 0.95 },
  marzSlow: { rests: 6, looks: 105, fill: 0.95 },
};
export type Pace = keyof typeof PACES;
/** Seconds for everything that isn't gathering, from the live game's "new" player. */
const HAND = { move: 0.9, buy: 1.6, start: 6, notice: 1.2 };
/** Someone presses the Big One when the next thing looks more than this many eruptions away. */
const STUCK = 2;
/** Which families to grow, as shares of the plots. Left out: whatever looks best at the time. */
export type Plan = Partial<Record<R.Family, number>>;

export interface Run {
  pace: Pace; finished: boolean; real: number; firstEruption: number; firstVillager: number;
  broke: number[]; bigOnes: number[]; eruptions: { at: number; height: number; /** Before anything solid stopped it. */ raw: number; full: number }[];
  /** Times when something new came: a thing broken, or a Big One with its new upgrades. */
  news: number[]; busy: number; longestWait: number; restarts: number[]; magma: number[]; game: R.Game;
}

/** The same "random" numbers for the same seed. */
export function dice(seed: number) {
  let a = (seed * 0x9e3779b9) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const copy = (g: R.Game): R.Game => ({
  ...g, villagers: g.villagers.map((v) => ({ ...v, other: v.other && { ...v.other } })), shop: { ...g.shop }, tree: [...g.tree], orbit: g.orbit.map((o) => ({ ...o })), fallout: [...g.fallout],
  plots: g.plots.map((p) => p && { ...p, spots: [...p.spots] }),
});
/** Quicker, for trying a purchase out: the growing itself is left behind, since only what's planted matters. */
const sketch = (g: R.Game): R.Game => ({ ...g, villagers: g.villagers.map((v) => ({ ...v })), shop: { ...g.shop }, plots: g.plots.map((p) => p && { ...p }) });
const handTime = (N: Numbers, t: R.Thing) => N.things[t].hand;

/** What an island would send up after `seconds`, worked out on paper: villagers first, then hands on whatever is worth most. */
export function outlook(g: R.Game, N: Numbers, rests: number, seconds = 75): { height: number; ash: number } {
  let hands = seconds, size = 0, many = 0, light = 0;
  const grow = R.growSpeed(g, N), grab = R.handful(g, N);
  const jobs = g.plots.flatMap((p) => {
    if (!p) return [];
    const t = N.things[p.thing], made = Math.min(R.capacity(g, N, p.thing), Math.floor((seconds * grow) / t.ripen) * t.slots);
    const helped = p.villager === null ? 0 : Math.min(made, (seconds * R.villagerSpeed(g, N, g.villagers[p.villager], p.thing)) / t.villager);
    return [{ t: { ...t, size: R.sizeOf(g, N, p.thing) }, made: made - helped, helped }];
  }).sort((a, b) => b.t.size / b.t.hand - a.t.size / a.t.hand);
  for (const { t, made, helped } of jobs) {
    const each = (t.hand * rests) / grab, mine = Math.min(made, hands / each); hands -= mine * each;
    // Ripe things nobody reached still go in, up to one lot.
    const all = (helped + mine + Math.min(made - mine, t.slots)) * t.size;
    size += all; if (t.family === 'many') many += all; if (t.family === 'light') light += all;
  }
  const m = R.multiplier(g, N), stay = N.roles.orbitStay + (g.tree.includes('longer') ? N.tree.longer.power : 0);
  const height = (size + light * N.roles.orbitShare * stay) * m;
  return { height, ash: R.ashFor(N, height) + N.roles.manyAsh * R.ashFor(N, many * m) };
}
const worth = (g: R.Game, N: Numbers, rests: number) => { const o = outlook(g, N, rests); return Math.log(o.height + 1) + 0.6 * Math.log(o.ash + 1); };

/** Puts waiting villagers where they add most, and prefers the job they know. */
function settle(g: R.Game, N: Numbers, rests: number) {
  for (const v of R.waiting(g)) {
    let best = -1, most = -Infinity; const seen = new Set<string>();
    g.plots.forEach((p, i) => {
      if (!p || p.villager !== null || seen.has(p.thing)) return;
      seen.add(p.thing);
      const x = sketch(g); R.place(x, v, i);
      const w = worth(x, N, rests) + (g.villagers[v].job === p.thing ? 0.05 : 0);
      if (w > most) { most = w; best = i; }
    });
    if (best < 0) return;
    R.place(g, v, best);
  }
}
/** The best open thing in a family. */
const bestOf = (g: R.Game, N: Numbers, f: R.Family) => R.thingsOf(N).filter((t) => R.family(N, t) === f && R.isOpen(g, N, t)).pop();
/** The family furthest behind its share. If it isn't open yet, corn stands in. */
function wanted(g: R.Game, N: Numbers, plan: Plan, except = -1): R.Thing {
  const has = (f: R.Family) => g.plots.filter((p, i) => p && i !== except && R.family(N, p.thing) === f).length;
  const f = (Object.keys(plan) as R.Family[]).filter((x) => bestOf(g, N, x)).sort((a, b) => has(a) / plan[a]! - has(b) / plan[b]!)[0];
  return (f && bestOf(g, N, f)) ?? bestOf(g, N, 'quick')!;
}
type Buy = { price: number; run: (g: R.Game) => boolean };
function choices(g: R.Game, N: Numbers, plan?: Plan): Buy[] {
  const out: Buy[] = [], empty = g.plots.findIndex((p) => !p);
  const add = (t: R.Thing, at: number) => out.push({ price: R.buildPrice(g, N, t), run: (x) => R.build(x, N, t, at) });
  if (empty >= 0) { for (const t of plan ? [wanted(g, N, plan)] : R.thingsOf(N).filter((x) => R.isOpen(g, N, x))) add(t, empty); }
  else {
    const seen = new Set<string>();
    g.plots.forEach((p, i) => {
      const id = `${p!.thing}${p!.villager !== null}`; if (seen.has(id)) return; seen.add(id);
      for (const t of plan ? [wanted(g, N, plan, i)] : R.thingsOf(N).filter((x) => R.isOpen(g, N, x))) if (t !== p!.thing) add(t, i);
    });
    const landed = (x: R.Game) => R.buyLand(x, N) && R.build(x, N, plan ? wanted(x, N, plan) : cheapGood(x, N), x.plots.length - 1);
    if (g.plots.length < N.start.mostPlots) out.push({ price: R.landPrice(g, N) + R.buildPrice(g, N, plan ? wanted(g, N, plan) : cheapGood(g, N)), run: landed });
  }
  if (R.offers(g, N) && g.plots.some(Boolean)) out.push({ price: R.hirePrice(g, N), run: (x) => R.hire(x, N) });
  for (const s of R.itemsOf(N)) if (R.inShop(g, N, s)) out.push({ price: R.shopPrice(g, N, s), run: (x) => R.buyItem(x, N, s) });
  return out;
}
/** For new land: the biggest thing whose price isn't out of line with the land itself. */
const cheapGood = (g: R.Game, N: Numbers): R.Thing => R.thingsOf(N).filter((t) => R.isOpen(g, N, t) && R.buildPrice(g, N, t) <= Math.max(g.ash * 0.6, N.things.corn.price)).sort((a, b) => N.things[b].size * N.things[b].cap - N.things[a].size * N.things[a].cap)[0] ?? 'corn';

function shop(g: R.Game, N: Numbers, rests: number, plan?: Plan): number {
  let bought = 0;
  for (; bought < 40; bought++) {
    const now = worth(g, N, rests);
    const pick = choices(g, N, plan).filter((b) => b.price <= g.ash).map((b) => {
      const x = sketch(g); b.run(x); settle(x, N, rests);
      return { b, gain: worth(x, N, rests) - now };
    }).filter((x) => x.gain > 0.01).sort((a, b) => b.gain / Math.max(1, b.b.price) - a.gain / Math.max(1, a.b.price))[0];
    if (!pick || !pick.b.run(g)) break;
    settle(g, N, rests);
  }
  return bought;
}
/** Learning isn't in `worth`, so spare Ash goes on the school when it's small change. */
const schooling = (g: R.Game, N: Numbers) => { while (g.villagers.length && R.inShop(g, N, 'school') && R.shopPrice(g, N, 'school') < g.ash * 0.3) R.buyItem(g, N, 'school'); };
/** The cheapest open upgrades first. */
function learn(g: R.Game, N: Numbers): number {
  let n = 0;
  for (;;) {
    const next = R.nodesOf(N).filter((x) => R.canLearn(g, N, x)).sort((a, b) => N.tree[a].price - N.tree[b].price)[0];
    if (!next || !R.buyNode(g, N, next)) return n;
    n++;
  }
}

export interface Options { pace?: Pace; seed?: number; plan?: Plan; from?: R.Game; /** Stop after this many seconds of growing. */ limit?: number; bigOnes?: boolean; until?: number }
export function play(N: Numbers, { pace = 'marz', seed = 1, plan, from, limit = 5 * 3600, bigOnes = true, until = N.sky.length }: Options = {}): Run {
  const P = PACES[pace], roll = dice(seed), wobble = (share: number) => 1 + share * (2 * roll() - 1);
  const g = from ? copy(from) : R.newGame(N), dt = 0.25, began = g.time;
  const run: Run = { pace, finished: false, real: 0, firstEruption: 0, firstVillager: 0, broke: [], bigOnes: [], eruptions: [], news: [0], busy: 0, longestWait: 0, restarts: [], magma: [], game: g };
  let show = 0, busy = from ? 0 : HAND.start, at = -1, idle = 0, wait = 0, growing = 0, sinceNews = 0, fill = P.fill * wobble(0.05), cycle = 0, lastRaw = Infinity;
  let cycleStart = 0, record = { height: 0, took: 0 }, before: typeof record | null = null;
  const now = () => g.time - began + show;
  const shopping = () => { const n = shop(g, N, P.rests, plan); schooling(g, N); settle(g, N, P.rests); return n; };
  if (from) shopping(); else R.build(g, N, 'corn', 0);

  while (g.broken < until && g.time - began < limit) {
    R.tick(g, N, dt); growing += dt; cycle += dt; busy -= dt;
    if (busy > 0) { wait = 0; continue; }
    const next = R.isOver(g, N) ? Infinity : R.needs(g, N), full = R.fullness(g, N);
    if (R.canErupt(g, N) && (R.heightNow(g, N) >= next || full >= fill || cycle > (pace === 'fast' ? 60 : 240))) {
      const raw = (R.grownSize(g, N) + R.orbitSize(g)) * R.multiplier(g, N), climb = Math.max(1.02, raw / lastRaw);
      // Slowing down: an eruption has gone by with nothing new, and at this rate the next thing is a long way off.
      const big = bigOnes && R.canBigOne(g, N) && sinceNews >= 1 && raw < next && Math.log(next / raw) / Math.log(climb) > STUCK;
      lastRaw = big ? Infinity : raw;
      const height = R.heightNow(g, N), r = big ? R.bigOne(g, N)! : R.erupt(g, N)!;
      show += big ? N.show.bigOne : r.hit !== null ? N.show.hit : N.show.usual;
      const t = now();
      if (!run.firstEruption) run.firstEruption = t;
      if (r.height > record.height) record = { height: r.height, took: t - cycleStart };
      if (before && r.height >= before.height) { run.restarts.push((t - cycleStart) / before.took); before = null; }
      sinceNews++;
      if (r.broke !== null) { run.broke.push(t); run.news.push(t); sinceNews = 0; }
      let bought = 0;
      if (big) {
        run.bigOnes.push(t); run.news.push(t); run.magma.push(r.magma); sinceNews = 0; bought += learn(g, N);
        if (before) run.restarts.push(1); before = record; record = { height: 0, took: 0 }; cycleStart = t;
        R.build(g, N, 'corn', 0); settle(g, N, P.rests);
      } else run.eruptions.push({ at: t, height, raw, full });
      // Everything on the beach is picked up before shopping, one walk along it.
      const litter = g.fallout.length;
      for (const f of [...g.fallout]) R.pickUp(g, N, f.spot);
      bought += shopping();
      if (!run.firstVillager && g.villagers.length) run.firstVillager = t;
      // Looking around and shopping are things to do, but the island keeps growing meanwhile.
      busy = HAND.notice + P.looks * wobble(0.5) + bought * HAND.buy + (litter ? HAND.move + litter * N.beach.hand * P.rests : 0); at = -1; cycle = 0; wait = 0; fill = Math.min(0.99, P.fill * wobble(0.05));
      continue;
    }
    let plot = -1, value = 0;
    g.plots.forEach((p, i) => {
      if (!p || R.isFull(g, N, p)) return;
      const v = R.ready(p) * N.things[p.thing].size * (i === at ? 1.5 : 1) * (p.villager !== null ? 0.6 : 1);
      if (v > value) { value = v; plot = i; }
    });
    if (plot < 0) { idle += dt; wait += dt; run.longestWait = Math.max(run.longestWait, wait); continue; }
    wait = 0;
    if (plot !== at) { at = plot; busy += HAND.move; continue; }
    // A quick swipe takes less than one step, so catch up on several at once.
    while (busy <= 0 && R.work(g, N, plot)) busy += handTime(N, g.plots[plot]!.thing) * P.rests * wobble(0.3);
  }
  run.real = now(); run.finished = g.broken >= until; run.busy = 1 - idle / Math.max(dt, growing);
  return run;
}
