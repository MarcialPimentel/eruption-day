import numbers from './numbers.json';

export type Numbers = typeof numbers;
export type RunName = 'short' | 'full';
export const THINGS = ['corn', 'chicken', 'goat', 'cow', 'elephant'] as const;
export const BUILDINGS = ['farm', 'coop', 'goatPen', 'pasture', 'elephantYard', 'hut'] as const;
export const UPGRADES = ['crops', 'litters', 'size', 'multiplier', 'land', 'discount'] as const;
export type Thing = (typeof THINGS)[number];
export type Building = (typeof BUILDINGS)[number];
export type Upgrade = (typeof UPGRADES)[number];
/** One line of a shopping list: build it, knock one down (no refund), or buy an upgrade. */
export type Purchase = Building | `clear:${Building}` | Upgrade;

const T = THINGS.length;
const HUT = 5;
const CORN = 0, CHICKEN = 1, COW = 3;

/** Copy of the numbers with some changed, e.g. { 'things.chicken.breedRate': 0.5 } */
export function withChanges(changes: Record<string, unknown> = {}): Numbers {
  const n = structuredClone(numbers) as any;
  for (const [path, value] of Object.entries(changes)) {
    const keys = path.split('.');
    const last = keys.pop()!;
    let at = n;
    for (const k of keys) at = at?.[k];
    if (at?.[last] === undefined) throw new Error(`No such number: ${path}`);
    at[last] = value;
  }
  return n;
}

export interface Rules {
  n: Numbers; years: number; plotsPerEruption: number;
  allowed: boolean[]; size: number[]; unlockAt: number[]; breed: number[];
  cost: number[]; plots: number[]; perYear: number[]; houses: number[];
  staffOrder: number[];
  upCost: number[]; upEffect: number[]; upMax: number[];
}

export function makeRules(run: RunName, n: Numbers): Rules {
  const r = n.runs[run];
  const b = BUILDINGS.map((k) => n.buildings[k] as { cost: number; plots: number; perYear?: number; houses?: number });
  const size = THINGS.map((k) => n.things[k].size);
  const perYear = b.map((x) => x.perYear ?? 0);
  return {
    n, years: r.years, plotsPerEruption: r.plotsPerEruption,
    allowed: THINGS.map((k) => r.things.includes(k)),
    size, unlockAt: THINGS.map((k) => (k === 'cow' ? r.cowUnlockAt : n.things[k].unlockAt)),
    breed: THINGS.map((k) => n.things[k].breedRate),
    cost: b.map((x) => x.cost), plots: b.map((x) => x.plots), perYear, houses: b.map((x) => x.houses ?? 0),
    // villagers go to the building that makes the most size first
    staffOrder: [0, 1, 2, 3, 4].sort((x, y) => perYear[y] * size[y] - perYear[x] * size[x]),
    upCost: UPGRADES.map((k) => n.upgrades[k].cost),
    upEffect: UPGRADES.map((k) => n.upgrades[k].effect),
    upMax: UPGRADES.map((k) => (run === 'short' ? n.upgrades[k].maxShort : n.upgrades[k].maxFull)),
  };
}

export interface State {
  year: number; ash: number; land: number; used: number; record: number;
  have: number[]; built: number[]; up: number[]; heights: number[];
}

export function newGame(r: Rules): State {
  return { year: 0, ash: r.n.start.ash, land: r.n.start.plots, used: 0, record: 0,
    have: Array(T).fill(0), built: Array(6).fill(0), up: Array(6).fill(0), heights: [] };
}

export const unlocked = (r: Rules, s: State, thing: number) => r.allowed[thing] && s.record >= r.unlockAt[thing];

export function buildingCost(r: Rules, s: State, b: number): number {
  return Math.ceil(r.cost[b] * (1 - r.upEffect[5] * s.up[5]) * (1 + r.n.fixes.costGrowthPerOwned) ** s.built[b] - 1e-9);
}
export const upgradeCost = (r: Rules, s: State, u: number) => r.upCost[u] * r.n.upgrades.costGrowthPerLevel ** s.up[u];

/** 'skip' = can't be done at all right now (locked, no room, maxed); 'wait' = needs more Ash. */
export function buy(r: Rules, s: State, p: Purchase): 'done' | 'skip' | 'wait' {
  if (p.startsWith('clear:')) {
    const b = BUILDINGS.indexOf(p.slice(6) as Building);
    if (s.built[b] < 1) return 'skip';
    s.built[b]--; s.used -= r.plots[b];
    return 'done';
  }
  const b = BUILDINGS.indexOf(p as Building);
  if (b >= 0) {
    if (b !== HUT && !unlocked(r, s, b)) return 'skip';
    if (s.used + r.plots[b] > s.land) return 'skip';
    const cost = buildingCost(r, s, b);
    if (cost > s.ash) return 'wait';
    s.ash -= cost; s.built[b]++; s.used += r.plots[b];
    return 'done';
  }
  const u = UPGRADES.indexOf(p as Upgrade);
  if (u < 0) throw new Error(`Unknown purchase ${p}`);
  if (s.up[u] >= r.upMax[u]) return 'skip';
  const cost = upgradeCost(r, s, u);
  if (cost > s.ash) return 'wait';
  s.ash -= cost; s.up[u]++;
  if (u === 4) s.land += r.upEffect[4];
  return 'done';
}

/** Everything grows. `luck` multiplies this year's harvest and arrivals (1 = normal). */
export function grow(r: Rules, s: State, luck = 1): void {
  const { rules, fixes, start, buildings } = r.n;
  const kept = s.have.slice();

  if (fixes.cornRot) s.have[CORN] = Math.floor(s.have[CORN] * (1 - fixes.cornRot));
  // Upkeep (a possible fix): kept animals eat first, smallest first; those that can't eat are lost.
  if (fixes.upkeepCornPerSize) {
    for (let t = 1; t < T; t++) {
      const each = r.size[t] * fixes.upkeepCornPerSize;
      const fed = Math.min(s.have[t], Math.floor(s.have[CORN] / each + 1e-9));
      s.have[t] = fed;
      s.have[CORN] = Math.floor(s.have[CORN] - fed * each + 1e-9);
      kept[t] = fed;
    }
  }
  // Kept animals breed if they have a home building and corn kept from last year.
  for (let t = 1; t < T; t++) {
    if (!r.breed[t] || !s.built[t] || !kept[t]) continue;
    const want = Math.floor(kept[t] * r.breed[t] * (1 + r.upEffect[1] * s.up[1]) + 1e-9);
    const each = r.size[t] * rules.cornPerSizeBorn;
    const born = each > 0 ? Math.min(want, Math.floor(s.have[CORN] / each + 1e-9)) : want;
    s.have[t] += born;
    s.have[CORN] = Math.floor(s.have[CORN] - born * each + 1e-9);
  }
  // Buildings add their yearly crop or arrivals; ones without a villager make less.
  let hands = start.villagers + s.built[HUT] * buildings.hut.villagers;
  for (const b of r.staffOrder) {
    const count = s.built[b];
    if (!count) continue;
    const tended = Math.min(hands, count);
    hands -= tended;
    let out = (tended + (count - tended) * rules.untendedOutput) * r.perYear[b];
    if (b === CORN) out *= (1 + r.upEffect[0] * s.up[0]) * (1 + Math.min(rules.cropBonusFromCowsMax, kept[COW] * rules.cropBonusPerKeptCow));
    if (b === CHICKEN) out *= 1 + (rules.coopBesideFarmBonus * Math.min(count, s.built[CORN])) / count;
    s.have[b] += Math.floor(out * luck + 1e-9);
  }
}

/** The most of a thing that can be kept for next year. Only limited when that fix is on. */
export function keepLimit(r: Rules, s: State, t: number): number {
  const { housing, cornStoreLimit } = r.n.fixes;
  if (t === CORN ? !cornStoreLimit : !housing) return Infinity;
  return s.built[t] * r.houses[t];
}

export interface Eruption { fedSize: number; hadSize: number; height: number; fed: number[] }

/** Feed a share (0–1) of each thing, erupt, collect Ash and land. What won't fit at home goes in too. */
export function erupt(r: Rules, s: State, share: ArrayLike<number>): Eruption {
  const fed: number[] = Array(T).fill(0);
  let fedSize = 0, hadSize = 0;
  for (let t = 0; t < T; t++) {
    const had = s.have[t];
    if (!had) continue;
    const keep = Math.min(Math.floor(had * (1 - share[t]) + 1e-9), keepLimit(r, s, t));
    fed[t] = had - keep;
    fedSize += fed[t] * r.size[t]; hadSize += had * r.size[t];
    s.have[t] = keep;
  }
  const height = fedSize * (1 + r.upEffect[2] * s.up[2]) * (r.n.heightMultiplier + r.upEffect[3] * s.up[3]);
  s.ash += Math.floor(height * r.n.ashPerMeter);
  const target = s.record * r.n.fixes.minHeightShareOfRecord;
  if (height >= target) s.land += r.plotsPerEruption;
  s.record = Math.max(s.record, height);
  s.heights.push(height);
  s.year++;
  return { fedSize, hadSize, height, fed };
}

export function finalScore(r: Rules, heights: number[]): number {
  const { score, bestYearsCounted } = r.n.fixes;
  if (score === 'best') return Math.max(...heights);
  if (score === 'total') return heights.reduce((a, b) => a + b, 0);
  if (score === 'bestYears') return heights.slice().sort((a, b) => b - a).slice(0, bestYearsCounted).reduce((a, b) => a + b, 0) / bestYearsCounted;
  throw new Error(`Unknown scoring ${score}`);
}

export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** share[year][thing] to feed, plus an ordered shopping list (saves up for the next line when short). */
export interface Plan { share: number[][]; list: Purchase[] }
export interface YearLog extends Eruption { bought: Purchase[]; ashAfter: number }

export function play(r: Rules, plan: Plan, seed = 0, log?: YearLog[]): { score: number; state: State } {
  const s = newGame(r);
  const luckRange = r.n.rules.harvestLuck;
  const rng = luckRange ? random(seed) : null;
  let next = 0;
  for (let y = 0; y < r.years; y++) {
    const bought: Purchase[] = [];
    while (next < plan.list.length) {
      const result = buy(r, s, plan.list[next]);
      if (result === 'wait') break;
      if (result === 'done' && log) bought.push(plan.list[next]);
      next++;
    }
    grow(r, s, rng ? 1 + luckRange * (2 * rng() - 1) : 1);
    const e = erupt(r, s, plan.share[y]);
    log?.push({ ...e, bought, ashAfter: s.ash });
  }
  return { score: finalScore(r, s.heights), state: s };
}
