/** The rules of the game. No graphics and no randomness, so the page, the tests and the simulator all play the same game. */
import type { Tuning } from './tuning';

export const KINDS = ['farm', 'coop', 'pasture', 'goat'] as const;
export type Kind = (typeof KINDS)[number];
export const UPGRADES = ['magma', 'heavy', 'soil', 'room', 'hustle', 'giants', 'reach', 'core'] as const;
export type Upgrade = (typeof UPGRADES)[number];
export const PLOTS = 9;
export const GOALS = 6;
/** Which goals are places you hit, so the eruption stops there. */
export const MOON = 3, PLANET = 5;
/** Goals that must be reached first. */
export const NEEDS: Partial<Record<Kind | Upgrade, number>> = { coop: 1, pasture: 2, giants: 3, goat: 4, reach: 4, core: 5 };
/** Places a thing falling from orbit can land. */
export const LANDINGS = 10;

export interface Plot {
  kind: Kind;
  /** How far each spot has grown, 0 to 1. At 1 it needs a hand. */
  spots: number[];
  /** Finished things, ready for the volcano. */
  pile: number;
  helper: boolean;
  /** Seconds the helper has put into its current job. */
  effort: number;
}
export interface Game {
  time: number;
  ash: number;
  best: number;
  eruptions: number;
  firstEruptionAt: number;
  /** Goals reached, in order. */
  goals: number;
  /** Goals whose unlocks are active now. */
  unlocked: number;
  won: boolean;
  plots: (Plot | null)[];
  helpers: number;
  helpersBought: number;
  up: Record<Upgrade, number>;
  /** Things circling overhead since the Moon was hit. They drop food. */
  orbit: number;
  /** Progress toward the next drop, 0 to 1. */
  falling: number;
  /** Landing places that hold a drop nobody has caught yet. */
  drops: number[];
  /** Drops so far, so each lands somewhere new without any randomness. */
  dropped: number;
  /** Corn caught from the sky. Animals eat it first, and what's left goes in the volcano. */
  larder: number;
}
export interface Report {
  fed: Record<Kind, number>;
  size: number;
  multiplier: number;
  height: number;
  ash: number;
  before: number;
  newGoals: number[];
  won: boolean;
  /** How many of the things fed were giants. */
  giants: number;
}

const noUpgrades = (): Record<Upgrade, number> => ({ magma: 0, heavy: 0, soil: 0, room: 0, hustle: 0, giants: 0, reach: 0, core: 0 });
export const newGame = (T: Tuning): Game => ({
  time: 0, ash: T.startAsh, best: 0, eruptions: 0, firstEruptionAt: 0, goals: 0, unlocked: 0, won: false,
  plots: Array.from({ length: PLOTS }, () => null), helpers: 0, helpersBought: 0, up: noUpgrades(),
  orbit: 0, falling: 0, drops: [], dropped: 0, larder: 0,
});
/** Fills in anything an older saved game doesn't have. */
export const mend = (g: Partial<Game>, T: Tuning): Game => ({ ...newGame(T), ...g, up: { ...noUpgrades(), ...g.up } });
export const newPlot = (T: Tuning, kind: Kind, helper = false): Plot =>
  ({ kind, spots: Array.from({ length: Math.round(T[`${kind}Slots`]) }, () => 0), pile: 0, helper, effort: 0 });

const power = (g: Game, T: Tuning, u: Upgrade) => T[`${u}Power`] ** g.up[u];
export const goalHeight = (T: Tuning, i: number): number => [T.goal1, T.goal2, T.goal3, T.goal4, T.goal5, T.goal6][i];
/** How many goals this version of the game has. */
export const goalCount = (T: Tuning): number => (T.moonEnds ? MOON + 1 : GOALS);
/** The next place an eruption would hit, or the last one. */
export const target = (g: Game, T: Tuning): number => (g.goals <= MOON || T.moonEnds ? MOON : PLANET);
export const capacity = (g: Game, T: Tuning, kind: Kind): number => Math.floor(T[`${kind}Cap`] * power(g, T, 'room') + 1e-9);
export const thingSize = (g: Game, T: Tuning, kind: Kind): number => T[`${kind}Size`] * power(g, T, 'heavy');
export const multiplier = (g: Game, T: Tuning): number => power(g, T, 'magma') * power(g, T, 'core');
export const isFull = (g: Game, T: Tuning, p: Plot): boolean => p.pile >= capacity(g, T, p.kind);
export const readySpots = (p: Plot): number => p.spots.reduce((n, s) => n + (s >= 1 ? 1 : 0), 0);
export const freeHelpers = (g: Game): number => g.helpers - g.plots.filter((p) => p?.helper).length;
/** What a plot would send in now: the finished pile, plus anything ready that nobody has worked yet. */
export const goesIn = (T: Tuning, p: Plot): number => p.pile + (T.feedUngathered ? readySpots(p) : 0);
/** With the giants upgrade, every tenth thing on a plot is a giant. */
export const giantsIn = (g: Game, T: Tuning, p: Plot): number => (g.up.giants ? Math.floor(goesIn(T, p) / T.giantEvery) : 0);
export const giantWorth = (g: Game, T: Tuning): number => Math.max(1, T.giantsPower * g.up.giants);
/** Everything a plot would add, giants included. */
export const plotSize = (g: Game, T: Tuning, p: Plot): number => (goesIn(T, p) + giantsIn(g, T, p) * (giantWorth(g, T) - 1)) * thingSize(g, T, p.kind);
export const fedSize = (g: Game, T: Tuning): number => g.plots.reduce((n, p) => n + (p ? plotSize(g, T, p) : 0), g.larder * thingSize(g, T, 'farm'));
/** How full the island is, 0 to 1, counted by size: what would go in now against what its plots can hold. */
export function fullness(g: Game, T: Tuning): number {
  const room = g.plots.reduce((n, p) => n + (p ? capacity(g, T, p.kind) * thingSize(g, T, p.kind) : 0), 0);
  const now = g.plots.reduce((n, p) => n + (p ? goesIn(T, p) * thingSize(g, T, p.kind) : 0), 0);
  return room ? Math.min(1, now / room) : 0;
}
export const canErupt = (g: Game, T: Tuning): boolean => !g.won && fedSize(g, T) > 0 && (!T.needsFeeding || fullness(g, T) + 1e-9 >= T.feedingShare / 100);
/** How high an eruption would go right now. */
export function heightNow(g: Game, T: Tuning): number {
  const height = fedSize(g, T) * multiplier(g, T), stop = target(g, T);
  // The Moon and the planet are solid: the eruption that hits one stops there.
  return g.goals <= stop ? Math.min(height, goalHeight(T, stop)) : height;
}
export const ashFor = (T: Tuning, height: number): number => (height > 0 ? Math.max(1, Math.round(T.ashScale * height ** T.ashPower)) : 0);
export const isUnlocked = (g: Game, what: Kind | Upgrade): boolean => g.unlocked >= (NEEDS[what] ?? 0);

/** Corn that animals can eat: what the farms have gathered, and what was caught from the sky. */
export const corn = (g: Game): number => g.plots.reduce((n, p) => n + (p?.kind === 'farm' ? p.pile : 0), g.larder);
export const food = (T: Tuning, kind: Kind): number => (T.animalsEat && (kind === 'coop' || kind === 'pasture') ? T[`${kind}Food`] : 0);
export const canFeed = (g: Game, T: Tuning, kind: Kind): boolean => corn(g) >= food(T, kind);
/** The sky's corn goes first, then the fullest farm's. */
function eat(g: Game, n: number) {
  const sky = Math.min(g.larder, n); g.larder -= sky; n -= sky;
  while (n > 0) {
    const p = g.plots.reduce<Plot | null>((a, b) => (b?.kind === 'farm' && b.pile > (a?.pile ?? 0) ? b : a), null);
    if (!p) return;
    const bite = Math.min(n, Math.max(1, Math.ceil(p.pile / 2))); p.pile -= bite; n -= bite;
  }
}
export const neighbors = (i: number): number[] =>
  [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((n) => n >= 0 && n < PLOTS);
/** How fast a plot is worked with nobody's hands on it: 1 with its own helper, less when a neighbor's helper reaches over. */
export function helpAt(g: Game, T: Tuning, i: number): number {
  if (g.plots[i]?.helper) return 1;
  return g.up.reach ? Math.min(1, neighbors(i).filter((n) => g.plots[n]?.helper).length * T.reachPower) : 0;
}

/** Growing and helpers. Nothing grows on a full plot. */
export function tick(g: Game, T: Tuning, seconds: number): void {
  if (g.won) return;
  g.time += seconds;
  if (g.orbit > 0 && g.drops.length < LANDINGS) {
    g.falling += (seconds * g.orbit) / T.dropSeconds;
    while (g.falling >= 1 && g.drops.length < LANDINGS) {
      g.falling--;
      let at = (g.dropped++ * 7) % LANDINGS;
      while (g.drops.includes(at)) at = (at + 1) % LANDINGS;
      g.drops.push(at);
    }
    g.falling = Math.min(1, g.falling);
  }
  for (const [n, p] of g.plots.entries()) {
    if (!p) continue;
    if (isFull(g, T, p)) { p.effort = 0; continue; }
    const grown = (seconds * power(g, T, 'soil')) / T[`${p.kind}Ripen`];
    for (let i = 0; i < p.spots.length; i++) p.spots[i] = Math.min(1, p.spots[i] + grown);
    const help = helpAt(g, T, n);
    if (!help) { p.effort = 0; continue; }
    const each = T[`${p.kind}HelperSeconds`] / power(g, T, 'hustle');
    p.effort += seconds * help;
    while (p.effort >= each) {
      const i = p.spots.findIndex((s) => s >= 1);
      if (i < 0 || isFull(g, T, p) || !canFeed(g, T, p.kind)) { p.effort = each; break; }
      take(g, T, p, i);
      p.effort -= each;
    }
  }
}
function take(g: Game, T: Tuning, p: Plot, spot: number) { eat(g, food(T, p.kind)); p.spots[spot] = 0; p.pile++; }

/** Catches something that fell from orbit. */
export function catchDrop(g: Game, T: Tuning, at: number): boolean {
  if (g.won || !g.drops.includes(at)) return false;
  g.drops = g.drops.filter((d) => d !== at); g.larder += T.dropCorn;
  return true;
}
/** The hand job: gather a stalk, hatch an egg, feed a calf or bring a goat home. */
export function work(g: Game, T: Tuning, plot: number, spot: number): boolean {
  const p = g.plots[plot];
  if (!p || g.won || !(p.spots[spot] >= 1) || isFull(g, T, p) || !canFeed(g, T, p.kind)) return false;
  take(g, T, p, spot);
  return true;
}

export function buildPrice(g: Game, T: Tuning, kind: Kind): number {
  const price = Math.round(T[`${kind}Price`] * T[`${kind}Grow`] ** g.plots.filter((p) => p?.kind === kind).length);
  // With nothing growing, or no corn farm to feed the animals, a farm costs what the player has. So there's always a way on.
  return kind === 'farm' && (T.animalsEat ? !hasFarm(g) : !hasPlot(g)) ? Math.min(price, g.ash) : price;
}
const hasFarm = (g: Game): boolean => g.plots.some((p) => p?.kind === 'farm');
/** An empty plot, or one with something smaller on it. When animals eat, any swap is fine, but the last corn farm has to stay. */
export function canPlace(g: Game, T: Tuning, kind: Kind, plot: number): boolean {
  if (plot < 0 || plot >= PLOTS) return false;
  const p = g.plots[plot];
  if (T.animalsEat) return p?.kind !== kind && (kind === 'farm' || g.plots.some((x, i) => x?.kind === 'farm' && i !== plot));
  return !p || KINDS.indexOf(p.kind) < KINDS.indexOf(kind);
}
export function build(g: Game, T: Tuning, kind: Kind, plot: number): boolean {
  const price = buildPrice(g, T, kind);
  if (g.won || !isUnlocked(g, kind) || g.ash < price || !canPlace(g, T, kind, plot)) return false;
  g.ash -= price;
  g.plots[plot] = newPlot(T, kind, g.plots[plot]?.helper);
  return true;
}
/** The first Ash has to go on something that grows, or the game could get stuck. */
export const hasPlot = (g: Game): boolean => g.plots.some(Boolean);
export const helperPrice = (g: Game, T: Tuning): number =>
  Math.round(T.helperMultiplies ? T.helperPrice * T.helperGrow ** g.helpersBought : T.helperPrice + T.helperStep * g.helpersBought);
export const canHire = (g: Game, T: Tuning): boolean => g.eruptions > 0 && g.helpers < T.helperMost;
export function hire(g: Game, T: Tuning): boolean {
  const price = helperPrice(g, T);
  if (g.won || !hasPlot(g) || !canHire(g, T) || g.ash < price) return false;
  g.ash -= price; g.helpers++; g.helpersBought++;
  return true;
}
/** Moves a helper to a plot (or back to waiting, with `to` null). `from` null means one that is waiting. Two helpers swap. */
export function moveHelper(g: Game, from: number | null, to: number | null): boolean {
  const a = from === null ? null : g.plots[from], b = to === null ? null : g.plots[to];
  if (from === to || (from === null ? freeHelpers(g) < 1 : !a?.helper) || (to !== null && !b)) return false;
  if (a) { a.helper = !!b?.helper; a.effort = 0; }
  if (b) { b.helper = true; b.effort = 0; }
  return true;
}
export const upgradePrice = (g: Game, T: Tuning, u: Upgrade): number => Math.round(T[`${u}Price`] * T[`${u}Grow`] ** g.up[u]);
export const isMaxed = (g: Game, T: Tuning, u: Upgrade): boolean => g.up[u] >= T[`${u}Max`];
export function buyUpgrade(g: Game, T: Tuning, u: Upgrade): boolean {
  const price = upgradePrice(g, T, u);
  if (g.won || !hasPlot(g) || !isUnlocked(g, u) || isMaxed(g, T, u) || g.ash < price) return false;
  g.ash -= price; g.up[u]++;
  return true;
}

/** Everything grown goes in. Pays Ash, checks goals, then resets what the switches say. Null when there is nothing to feed, or not enough. */
export function erupt(g: Game, T: Tuning): Report | null {
  if (!canErupt(g, T)) return null;
  const size = fedSize(g, T);
  const fed: Record<Kind, number> = { farm: g.larder, coop: 0, pasture: 0, goat: 0 };
  let giants = 0;
  for (const p of g.plots) if (p) { fed[p.kind] += goesIn(T, p); giants += giantsIn(g, T, p); }
  const mult = multiplier(g, T), height = heightNow(g, T), ash = ashFor(T, height), before = g.best;
  if (!g.eruptions) { g.firstEruptionAt = g.time; g.helpers += T.helperFree; }
  g.eruptions++; g.ash += ash; g.best = Math.max(g.best, height);

  if (!T.keepBuildings) g.plots = g.plots.map(() => null);
  if (!T.keepHelpers) { g.helpers = 0; g.helpersBought = 0; }
  if (!T.keepUpgrades) g.up = noUpgrades();
  g.plots = g.plots.map((p) => p && newPlot(T, p.kind, p.helper && !!T.keepHelpers));
  if (!T.keepUnlocks) g.unlocked = 0;
  const newGoals: number[] = [];
  while (g.goals < goalCount(T) && height >= goalHeight(T, g.goals)) newGoals.push(g.goals++);
  // With "unlocks stay" off, an eruption unlocks only what its own height reached.
  g.unlocked = T.keepUnlocks ? g.goals : Array.from({ length: goalCount(T) }, (_, i) => i).filter((i) => height >= goalHeight(T, i)).length;
  g.won = g.goals >= goalCount(T);
  g.larder = 0; g.drops = []; g.falling = 0;
  // Past the Moon, some of what goes up stays up there.
  if (g.goals > MOON) g.orbit = Math.min(T.orbitMost, g.orbit + Math.max(1, Math.floor(KINDS.reduce((n, k) => n + fed[k], 0) / T.orbitPer)));
  return { fed, size, multiplier: mult, height, ash, before, newGoals, won: g.won, giants };
}
