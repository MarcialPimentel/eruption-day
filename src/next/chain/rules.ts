/**
 * The one chain: every row raises the row under it, all the way down to chickens, and chickens warm the mountain.
 * Heat is for spending in this run. An eruption launches everything, breaks the next thing in the sky, and pays Ash, which is kept and buys gifts.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export type Gift = 'breed' | 'keep';
export interface Game {
  heat: number; ash: number;
  /** How many of each row there are, lowest first. */ rows: number[]; /** Times each row was sped up in this run. */ fast: number[];
  /** Gifts bought for each row. They stay for good. */ breed: number[]; keep: number[];
  /** Things in the sky broken, lowest first. */ broken: number;
  /** The highest a launch ever went, in meters. */ best: number; eruptions: number; /** Seconds since the last eruption, time away included. */ age: number;
  /** The highest row ever bought, counted from 1. */ reached: number;
}
export interface Report { /** Meters. It stops at the thing it breaks. */ height: number; before: number; ash: number; broke: number | null; went: number[] }

export const size = (N: Numbers) => N.rows.length;
/** How many rows are open. Each thing broken opens one more. */
export const open = (g: Game, N: Numbers) => Math.min(size(N), N.window.first + g.broken);
/** The lowest row still on the list. Everything under it is packed away and runs by itself. */
export const bottom = (g: Game, N: Numbers) => Math.max(0, open(g, N) - N.window.rows);
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
/** The next thing up there to break. */
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;

const none = (N: Numbers) => N.rows.map(() => 0);
export const newGame = (N: Numbers): Game => ({ heat: N.start.heat, ash: 0, rows: none(N), fast: none(N), breed: none(N), keep: none(N), broken: 0, best: 0, eruptions: 0, age: 0, reached: 0 });

/** How many of the row under it one of this row makes in a second. For chickens, how much Heat. */
export const rate = (g: Game, N: Numbers, k: number) => N.rows[k].rate * N.fast.power ** g.fast[k] * N.gifts.breed.power ** g.breed[k];

/**
 * Lets any stretch of time pass, in one sum. While nothing is bought, each row is a polynomial in time (the row above makes it steadily, the one above that makes it faster and faster),
 * so a night away is worked out exactly, and one long wait always comes to the same as many short ones.
 */
export function pass(g: Game, N: Numbers, seconds: number) {
  if (!(seconds > 0)) return;
  const r = g.rows.map((_, k) => rate(g, N, k)); let n = size(N); while (n && !g.rows[n - 1]) n--;
  // j is what is being made: -1 is Heat, 0 is chickens. Every row above it adds its share: count x rates on the way down x t^d / d!
  for (let j = -1; j < n - 1; j++) {
    let add = 0, way = 1;
    for (let i = j + 1, d = 1; i < n; i++, d++) { way *= (r[i] * seconds) / d; add += g.rows[i] * way; }
    if (j < 0) g.heat += add; else g.rows[j] += add;
  }
  g.age += seconds;
}

/** What one of this row costs. The price never rises. */
export const price = (N: Numbers, k: number) => ({ heat: N.rows[k].heat, below: k ? N.rows[k].below : 0 });
/** On the list, so it can be bought. */
export const listed = (g: Game, N: Numbers, k: number) => k >= bottom(g, N) && k < open(g, N);
/** How many the Buy button would buy: all there is Heat and row below for. */
export function most(g: Game, N: Numbers, k: number): number {
  if (!listed(g, N, k) || isOver(g, N)) return 0;
  const p = price(N, k), n = Math.min(g.heat / p.heat, k ? g.rows[k - 1] / p.below : Infinity);
  return Math.floor(n * (1 + 1e-12) + 1e-9);
}
export function buy(g: Game, N: Numbers, k: number): number {
  const n = most(g, N, k), p = price(N, k); if (n < 1) return 0;
  g.heat = Math.max(0, g.heat - n * p.heat); if (k) g.rows[k - 1] = Math.max(0, g.rows[k - 1] - n * p.below);
  g.rows[k] += n; g.reached = Math.max(g.reached, k + 1); return n;
}
/** What it costs to make a row twice as fast until the next eruption. */
export const fastPrice = (g: Game, N: Numbers, k: number) => N.rows[k].heat * N.fast.price * N.fast.grow ** g.fast[k];
export const canSpeed = (g: Game, N: Numbers, k: number) => listed(g, N, k) && !isOver(g, N) && g.rows[k] >= 1 && g.heat >= fastPrice(g, N, k);
export function speed(g: Game, N: Numbers, k: number): boolean {
  if (!canSpeed(g, N, k)) return false;
  g.heat -= fastPrice(g, N, k); g.fast[k]++; return true;
}

/** How much there is to launch: every row, the higher ones counting for more. */
export const pile = (g: Game, N: Numbers) => g.rows.reduce((s, n, k) => s + n * N.rows[k].size, 0);
const log = Math.log10;
/** How high a pile goes, in meters: read off the sky, where each thing has the pile it takes and the height it hangs at. */
export function heightOf(N: Numbers, p: number): number {
  if (p <= 0) return 0;
  const S = N.sky, i = S.findIndex((s) => p < s.pile);
  if (i === 0) return S[0].height * (p / S[0].pile);
  const [a, b] = i < 0 ? [S.at(-2)!, S.at(-1)!] : [S[i - 1], S[i]];
  return a.height * (b.height / a.height) ** (log(p / a.pile) / log(b.pile / a.pile));
}
/** Enough to break the next thing. */
export const reaches = (g: Game, N: Numbers) => { const t = next(g, N); return !!t && pile(g, N) >= t.pile; };
/** How far along the way to the next thing, 0 to 1. Counted in powers of ten, as the pile grows that way. */
export function along(g: Game, N: Numbers): number { const t = next(g, N), p = pile(g, N); return !t ? 1 : p <= 1 ? 0 : Math.min(1, log(p) / log(t.pile)); }
/** Ash for a launch: so much for every power of ten in the pile, past the first few. Strength past what it breaks still counts. */
export const ashFor = (N: Numbers, p: number) => Math.max(0, Math.floor((log(Math.max(1, p)) - N.ash.floor) * N.ash.per));
export const canErupt = (g: Game, N: Numbers) => pile(g, N) >= 1 && !isOver(g, N);

/** The most of a row that Keep can save: more with every level. */
export const room = (g: Game, N: Numbers, k: number) => (g.keep[k] ? N.start.rows * N.gifts.keep.room ** g.keep[k] : 0);
/** How many of a row survive an eruption: a share of them, and no more than there is room for. So one huge night can't be carried from run to run. */
export const kept = (g: Game, N: Numbers, k: number) => Math.floor(Math.min(room(g, N, k), g.rows[k] * N.gifts.keep.share));
/** Launches everything. It breaks the next thing if it gets there, and stops there. Then a new run from the bottom of the list. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const p = pile(g, N), t = next(g, N)!, hit = p >= t.pile, height = hit ? t.height : heightOf(N, p), before = g.best, ash = ashFor(N, p), went = [...g.rows], broke = hit ? g.broken : null;
  g.ash += ash; if (hit) g.broken++; g.best = Math.max(before, height); g.eruptions++;
  restart(g, N); return { height, before, ash, broke, went };
}
/** The new run: what Keep saved, a few of the lowest row on the list, and Heat for the first ones above it. */
function restart(g: Game, N: Numbers) {
  const b = bottom(g, N);
  g.rows = g.rows.map((_, k) => kept(g, N, k));
  g.rows[b] = Math.max(g.rows[b], N.start.rows); g.fast = none(N); g.age = 0;
  g.heat = N.start.heats * N.rows[Math.min(b + 1, size(N) - 1)].heat;
}

/** What the next gift for a row costs. Both kinds share one price, so each is always a pick of two. */
export const giftPrice = (g: Game, N: Numbers, k: number) => Math.round(N.gifts.price * (1 + k * N.gifts.byRow) * N.gifts.grow ** (g.breed[k] + g.keep[k]));
export const canGive = (g: Game, N: Numbers, k: number) => listed(g, N, k) && k < g.reached && g.eruptions > 0 && !isOver(g, N) && g.ash >= giftPrice(g, N, k);
export function give(g: Game, N: Numbers, k: number, gift: Gift): boolean {
  if (!canGive(g, N, k)) return false;
  g.ash -= giftPrice(g, N, k); g[gift][k]++; return true;
}
