/**
 * The coop loop: ash buys coops, coops fill the pile by themselves, erupt whenever you like, and what comes back buys more coops or a machine.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export type Animal = keyof Numbers['animals'];
export type Machine = keyof Numbers['machines'];
export type Thing = Animal | Machine;
export interface Game { ash: number; /** Coops, pens and barns, by what they make. */ homes: Record<Animal, number>; /** Waiting to go up. It never fills. */ pile: Record<Animal, number>; machines: Record<Machine, number>; broken: number; best: number; eruptions: number }
export interface Report { height: number; before: number; back: number; prize: number; broke: number[]; went: Record<Animal, number> }

export const animalsOf = (N: Numbers) => Object.keys(N.animals) as Animal[];
export const machinesOf = (N: Numbers) => Object.keys(N.machines) as Machine[];
export const isAnimal = (N: Numbers, t: Thing): t is Animal => t in N.animals;
const zero = <K extends string>(keys: K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
export const newGame = (N: Numbers): Game => ({ ash: N.start.ash, homes: zero(animalsOf(N)), pile: zero(animalsOf(N)), machines: zero(machinesOf(N)), broken: 0, best: 0, eruptions: 0 });

const of = (N: Numbers, t: Thing) => (isAnimal(N, t) ? N.animals[t] : N.machines[t]);
/** What has to be broken first, or null if it's open. */
export const needs = (g: Game, N: Numbers, t: Thing): string | null => { const id = of(N, t).opens; return !id || N.sky.findIndex((s) => s.id === id) < g.broken ? null : id; };
export const owned = (g: Game, N: Numbers, t: Thing) => (isAnimal(N, t) ? g.homes[t] : g.machines[t]);
export const price = (g: Game, N: Numbers, t: Thing) => Math.round(of(N, t).price * of(N, t).grow ** owned(g, N, t));
export const canBuy = (g: Game, N: Numbers, t: Thing) => !needs(g, N, t) && g.ash >= price(g, N, t);
export function buy(g: Game, N: Numbers, t: Thing): boolean {
  if (!canBuy(g, N, t)) return false;
  g.ash -= price(g, N, t); if (isAnimal(N, t)) g.homes[t]++; else g.machines[t]++; return true;
}

const times = (g: Game, N: Numbers, m: Machine) => N.machines[m].power ** g.machines[m];
/** Animals a second. */
export const rate = (g: Game, N: Numbers, a: Animal) => g.homes[a] * N.animals[a].rate * times(g, N, 'feeder');
export function grow(g: Game, N: Numbers, dt: number) { for (const a of animalsOf(N)) g.pile[a] += rate(g, N, a) * dt; }
/** Only whole animals go up. */
export const ready = (g: Game, N: Numbers) => Object.fromEntries(animalsOf(N).map((a) => [a, Math.floor(g.pile[a] + 1e-6)])) as Record<Animal, number>;
export const heightOf = (g: Game, N: Numbers, pile = ready(g, N)) => N.height.scale * animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].lift, 0) ** N.height.power * times(g, N, 'bellows');
export const ashOf = (g: Game, N: Numbers, pile = ready(g, N)) => Math.round(animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].ash, 0) * times(g, N, 'sieve'));
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
export const canErupt = (g: Game, N: Numbers) => !isOver(g, N) && animalsOf(N).some((a) => g.pile[a] >= 1);

/** Everything in the pile goes up and breaks all it passes. The ash is paid by `collect`, once it has come down. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const went = ready(g, N), height = heightOf(g, N, went), back = ashOf(g, N, went), before = g.best, broke: number[] = []; let prize = 0;
  while (g.broken < N.sky.length && height >= N.sky[g.broken].height) { prize += N.sky[g.broken].prize; broke.push(g.broken++); }
  for (const a of animalsOf(N)) g.pile[a] = Math.max(0, g.pile[a] - went[a]);
  g.best = Math.max(g.best, height); g.eruptions++;
  return { height, before, back, prize, broke, went };
}
export const collect = (g: Game, r: Report) => { g.ash += r.back + r.prize; };
