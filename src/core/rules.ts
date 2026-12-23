/** The rules of the game. No graphics and no randomness, so the page, the tests and the simulator all play the same game. */
import type { Tuning } from './tuning';

export const KINDS = ['farm', 'coop', 'pasture'] as const;
export type Kind = (typeof KINDS)[number];
export const UPGRADES = ['magma', 'heavy', 'soil', 'room', 'hustle', 'core'] as const;
export type Upgrade = (typeof UPGRADES)[number];
export const PLOTS = 9;
export const GOALS = 4;
/** Goals that must be reached first. */
export const NEEDS: Partial<Record<Kind | Upgrade, number>> = { coop: 1, pasture: 2, core: 3 };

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
}

const noUpgrades = (): Record<Upgrade, number> => ({ magma: 0, heavy: 0, soil: 0, room: 0, hustle: 0, core: 0 });
export const newGame = (T: Tuning): Game => ({
  time: 0, ash: T.startAsh, best: 0, eruptions: 0, firstEruptionAt: 0, goals: 0, unlocked: 0, won: false,
  plots: Array.from({ length: PLOTS }, () => null), helpers: 0, helpersBought: 0, up: noUpgrades(),
});
export const newPlot = (T: Tuning, kind: Kind, helper = false): Plot =>
  ({ kind, spots: Array.from({ length: Math.round(T[`${kind}Slots`]) }, () => 0), pile: 0, helper, effort: 0 });

const power = (g: Game, T: Tuning, u: Upgrade) => T[`${u}Power`] ** g.up[u];
export const goalHeight = (T: Tuning, i: number): number => [T.goal1, T.goal2, T.goal3, T.goal4][i];
export const capacity = (g: Game, T: Tuning, kind: Kind): number => Math.floor(T[`${kind}Cap`] * power(g, T, 'room') + 1e-9);
export const thingSize = (g: Game, T: Tuning, kind: Kind): number => T[`${kind}Size`] * power(g, T, 'heavy');
export const multiplier = (g: Game, T: Tuning): number => power(g, T, 'magma') * power(g, T, 'core');
export const isFull = (g: Game, T: Tuning, p: Plot): boolean => p.pile >= capacity(g, T, p.kind);
export const readySpots = (p: Plot): number => p.spots.reduce((n, s) => n + (s >= 1 ? 1 : 0), 0);
export const freeHelpers = (g: Game): number => g.helpers - g.plots.filter((p) => p?.helper).length;
/** What a plot would send in now: the finished pile, plus anything ready that nobody has worked yet. */
export const goesIn = (T: Tuning, p: Plot): number => p.pile + (T.feedUngathered ? readySpots(p) : 0);
export const fedSize = (g: Game, T: Tuning): number => g.plots.reduce((n, p) => n + (p ? goesIn(T, p) * thingSize(g, T, p.kind) : 0), 0);
/** How full the island is, 0 to 1, counted by size: what would go in now against what its plots can hold. */
export function fullness(g: Game, T: Tuning): number {
  const room = g.plots.reduce((n, p) => n + (p ? capacity(g, T, p.kind) * thingSize(g, T, p.kind) : 0), 0);
  return room ? Math.min(1, fedSize(g, T) / room) : 0;
}
export const canErupt = (g: Game, T: Tuning): boolean => !g.won && fedSize(g, T) > 0 && (!T.needsFeeding || fullness(g, T) + 1e-9 >= T.feedingShare / 100);
/** How high an eruption would go right now. */
export const heightNow = (g: Game, T: Tuning): number => fedSize(g, T) * multiplier(g, T);
export const ashFor = (T: Tuning, height: number): number => (height > 0 ? Math.max(1, Math.round(T.ashScale * height ** T.ashPower)) : 0);
export const isUnlocked = (g: Game, what: Kind | Upgrade): boolean => g.unlocked >= (NEEDS[what] ?? 0);

/** Growing and helpers. Nothing grows on a full plot. */
export function tick(g: Game, T: Tuning, seconds: number): void {
  if (g.won) return;
  g.time += seconds;
  for (const p of g.plots) {
    if (!p) continue;
    if (isFull(g, T, p)) { p.effort = 0; continue; }
    const grown = (seconds * power(g, T, 'soil')) / T[`${p.kind}Ripen`];
    for (let i = 0; i < p.spots.length; i++) p.spots[i] = Math.min(1, p.spots[i] + grown);
    if (!p.helper) continue;
    const each = T[`${p.kind}HelperSeconds`] / power(g, T, 'hustle');
    p.effort += seconds;
    while (p.effort >= each) {
      const i = p.spots.findIndex((s) => s >= 1);
      if (i < 0 || isFull(g, T, p)) { p.effort = each; break; }
      take(p, i);
      p.effort -= each;
    }
  }
}
function take(p: Plot, spot: number) { p.spots[spot] = 0; p.pile++; }

/** The hand job: gather a stalk, hatch an egg or feed a calf. */
export function work(g: Game, T: Tuning, plot: number, spot: number): boolean {
  const p = g.plots[plot];
  if (!p || g.won || !(p.spots[spot] >= 1) || isFull(g, T, p)) return false;
  take(p, spot);
  return true;
}

export function buildPrice(g: Game, T: Tuning, kind: Kind): number {
  const price = Math.round(T[`${kind}Price`] * T[`${kind}Grow`] ** g.plots.filter((p) => p?.kind === kind).length);
  // On an empty island the first farm costs what the player has, so there's always a way to plant.
  return kind === 'farm' && !hasPlot(g) ? Math.min(price, g.ash) : price;
}
/** An empty plot, or one with something smaller on it. */
export function canPlace(g: Game, kind: Kind, plot: number): boolean {
  if (plot < 0 || plot >= PLOTS) return false;
  const p = g.plots[plot];
  return !p || KINDS.indexOf(p.kind) < KINDS.indexOf(kind);
}
export function build(g: Game, T: Tuning, kind: Kind, plot: number): boolean {
  const price = buildPrice(g, T, kind);
  if (g.won || !isUnlocked(g, kind) || g.ash < price || !canPlace(g, kind, plot)) return false;
  g.ash -= price;
  g.plots[plot] = newPlot(T, kind, g.plots[plot]?.helper);
  return true;
}
/** The first Ash has to go on something that grows, or the game could get stuck. */
export const hasPlot = (g: Game): boolean => g.plots.some(Boolean);
export const helperPrice = (g: Game, T: Tuning): number =>
  Math.round(T.helperMultiplies ? T.helperPrice * T.helperGrow ** g.helpersBought : T.helperPrice + T.helperStep * g.helpersBought);
export const canHire = (g: Game): boolean => g.eruptions > 0 && g.helpers < PLOTS;
export function hire(g: Game, T: Tuning): boolean {
  const price = helperPrice(g, T);
  if (g.won || !hasPlot(g) || !canHire(g) || g.ash < price) return false;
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
  const fed: Record<Kind, number> = { farm: 0, coop: 0, pasture: 0 };
  for (const p of g.plots) if (p) fed[p.kind] += goesIn(T, p);
  const mult = multiplier(g, T), height = size * mult, ash = ashFor(T, height), before = g.best;
  if (!g.eruptions) { g.firstEruptionAt = g.time; g.helpers += T.helperFree; }
  g.eruptions++; g.ash += ash; g.best = Math.max(g.best, height);

  if (!T.keepBuildings) g.plots = g.plots.map(() => null);
  if (!T.keepHelpers) { g.helpers = 0; g.helpersBought = 0; }
  if (!T.keepUpgrades) g.up = noUpgrades();
  g.plots = g.plots.map((p) => p && newPlot(T, p.kind, p.helper && !!T.keepHelpers));
  if (!T.keepUnlocks) g.unlocked = 0;
  const newGoals: number[] = [];
  while (g.goals < GOALS && height >= goalHeight(T, g.goals)) newGoals.push(g.goals++);
  // With "unlocks stay" off, an eruption unlocks only what its own height reached.
  g.unlocked = T.keepUnlocks ? g.goals : [0, 1, 2, 3].filter((i) => height >= goalHeight(T, i)).length;
  g.won = g.goals >= GOALS;
  return { fed, size, multiplier: mult, height, ash, before, newGoals, won: g.won };
}
