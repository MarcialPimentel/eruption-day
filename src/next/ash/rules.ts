/**
 * The ash loop, the front page's rules: shape a thing from ash, throw it in, erupt, get ash back, buy one more step, go again.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export type Thing = keyof Numbers['things'];
export type Trunk = keyof Numbers['trunks'];
export interface Game {
  ash: number;
  /** Lying on the beach: made and paid for, but not in yet. */
  loose: Thing[];
  /** What has gone in since the last eruption. */
  inside: Record<Thing, number>;
  /** What each helper still has to throw in this round, by thing. */
  baskets: Record<Thing, number>;
  broken: number; best: number; eruptions: number;
  bought: Record<Trunk, number>;
}
export interface Report { height: number; before: number; /** Ash for what went in. */ back: number; /** Ash for what broke. */ prize: number; broke: number[]; went: Record<Thing, number> }

export const thingsOf = (N: Numbers) => Object.keys(N.things) as Thing[];
export const trunksOf = (N: Numbers) => Object.keys(N.trunks) as Trunk[];
const none = (N: Numbers) => Object.fromEntries(thingsOf(N).map((t) => [t, 0])) as Record<Thing, number>;

/** How many things must be broken for this to be open. Nothing named means from the start. */
export const opensAt = (N: Numbers, id: string): number => (id ? N.sky.findIndex((s) => s.id === id) + 1 || Infinity : 0);
/** The newest thing: the only one made by hand. */
export const newest = (g: Game, N: Numbers): Thing => thingsOf(N).filter((t) => g.broken >= opensAt(N, N.things[t].opens)).at(-1)!;
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;

const steps = (N: Numbers, trunk: Trunk) => N.trunks[trunk].steps;
const has = (g: Game, N: Numbers, id: string) => { const i = steps(N, 'village').findIndex((s) => s.id === id); return i >= 0 && g.bought.village > i; };
const power = (g: Game, N: Numbers, trunk: Trunk) => steps(N, trunk).slice(0, g.bought[trunk]).reduce((a, s) => a * s.power, 1);

/** How many come out of the pile in one pull. */
export const armful = (g: Game, N: Numbers): number => (N.things[newest(g, N)].sling ? (has(g, N, 'pull') ? N.hand.pull : 1) : has(g, N, 'armful') ? N.hand.armful : 1);
/** Older things that a helper makes, and how many each round. */
export function helped(g: Game, N: Numbers): Record<Thing, number> {
  const out = none(N), helpers = Number(has(g, N, 'helper')) + Number(has(g, N, 'second')), now = newest(g, N);
  for (const t of thingsOf(N).slice(0, helpers)) if (t !== now) out[t] = Math.round(N.things[t].basket * (has(g, N, 'baskets') ? N.hand.baskets : 1));
  return out;
}

export function newGame(N: Numbers): Game {
  return { ash: N.start.ash, loose: [], inside: none(N), baskets: none(N), broken: 0, best: 0, eruptions: 0, bought: { fire: 0, ash: 0, village: 0 } };
}

/** Shapes the newest thing out of the pile: as many as one pull holds, or as many as the ash allows. */
export function make(g: Game, N: Numbers): Thing[] {
  const t = newest(g, N), n = Math.min(armful(g, N), Math.floor(g.ash / N.things[t].ash));
  if (n < 1 || isOver(g, N)) return [];
  g.ash -= n * N.things[t].ash; return Array.from({ length: n }, () => t);
}
/** Never thrown: it crumbles back into the pile, and costs nothing. */
export const unmake = (g: Game, N: Numbers, t: Thing) => { g.ash += N.things[t].ash; };
export const enter = (g: Game, t: Thing) => { g.inside[t]++; };
/** A helper throws one in. False if that basket is empty. */
export function tip(g: Game, t: Thing): boolean { if (g.baskets[t] < 1) return false; g.baskets[t]--; g.inside[t]++; return true; }

export const heat = (g: Game, N: Numbers): number => thingsOf(N).reduce((n, t) => n + g.inside[t] * N.things[t].heat, 0);
/** How high this much heat goes with the fire as hot as it is. */
export const heightOf = (g: Game, N: Numbers, h: number): number => N.height.scale * h ** N.height.power * power(g, N, 'fire');
export const heightNow = (g: Game, N: Numbers) => heightOf(g, N, heat(g, N));
export const canErupt = (g: Game, N: Numbers) => heat(g, N) > 0 && !isOver(g, N);
/** The next thing up there to break. */
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;

/** Everything in the mountain goes up, breaks all it passes, and comes back as ash. What's still in a basket goes in first. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  for (const t of thingsOf(N)) while (tip(g, t));
  const height = heightNow(g, N), before = g.best, went = { ...g.inside }, broke: number[] = [];
  const back = Math.round(thingsOf(N).reduce((n, t) => n + went[t] * N.things[t].ash, 0) * N.back.share * power(g, N, 'ash'));
  let prize = 0;
  while (g.broken < N.sky.length && height >= N.sky[g.broken].height) { prize += N.sky[g.broken].prize; broke.push(g.broken++); }
  g.ash += back + prize; g.best = Math.max(before, height); g.eruptions++; g.inside = none(N);
  // There is always enough for a short round, whatever just changed.
  g.ash = Math.max(g.ash, least(g, N)); g.baskets = helped(g, N);
  return { height, before, back, prize, broke, went };
}
/** The pile never goes below a few throws of the newest thing. */
export const least = (g: Game, N: Numbers) => N.start.keep * N.things[newest(g, N)].ash;

/** The next step of a trunk, or null when it's finished. */
export function step(g: Game, N: Numbers, trunk: Trunk) {
  const s = steps(N, trunk)[g.bought[trunk]]; if (!s) return null;
  return { id: s.id, price: s.price, power: s.power, /** What has to be broken first, or null. */ needs: g.broken >= opensAt(N, s.opens) ? null : s.opens, /** Buying it would leave too little to throw. */ short: g.ash - s.price < least(g, N) };
}
/** Between rounds, when nothing has gone in yet. */
export const calm = (g: Game, N: Numbers) => heat(g, N) === 0 && !isOver(g, N);
export const canBuy = (g: Game, N: Numbers, trunk: Trunk): boolean => { const s = step(g, N, trunk); return !!s && calm(g, N) && !s.needs && !s.short; };
export function buy(g: Game, N: Numbers, trunk: Trunk): boolean {
  if (!canBuy(g, N, trunk)) return false;
  g.ash -= step(g, N, trunk)!.price; g.bought[trunk]++; g.baskets = helped(g, N); return true;
}
