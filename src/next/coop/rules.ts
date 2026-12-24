/**
 * The coop loop: put your people to work while the pile grows, then choose: erupt soon for Ash to build with, or hold for a bigger one that breaks something new and brings up Magma.
 * Ash comes from how much goes up and buys homes. Stone comes from people who dig instead of herding and builds machines. Magma comes only from beating your best height and changes the mountain.
 * No graphics and no chance here, so the page, the tests and the simulator all play the same game. Every number is in numbers.json.
 */
import type { Numbers } from './numbers';

export type Animal = keyof Numbers['animals'];
export type Machine = keyof Numbers['machines'];
export type Gift = keyof Numbers['gifts'];
export type Job = keyof Numbers['jobs'];
export type Thing = Animal | Machine | Gift | 'huts';
export type Coin = 'ash' | 'stone' | 'magma';
export interface Game {
  ash: number; stone: number; magma: number;
  /** Coops, pens and barns, by what they make. */ homes: Record<Animal, number>; /** Waiting to go up. It never fills. */ pile: Record<Animal, number>;
  huts: number; machines: Record<Machine, number>; gifts: Record<Gift, number>;
  /** How many people are on each job. Everyone always has one. */ jobs: Record<Job, number>;
  /** Seconds of stoking stored up, one for each person. */ heat: number; /** Seconds since the last eruption. */ quiet: number;
  broken: number; best: number; eruptions: number;
}
export interface Report { height: number; before: number; back: number; prize: number; magma: number; broke: number[]; went: Record<Animal, number>; /** Land back in the pile, with Startle. */ again: Record<Animal, number> }

export const animalsOf = (N: Numbers) => Object.keys(N.animals) as Animal[];
export const machinesOf = (N: Numbers) => Object.keys(N.machines) as Machine[];
export const giftsOf = (N: Numbers) => Object.keys(N.gifts) as Gift[];
export const jobsOf = (N: Numbers) => Object.keys(N.jobs) as Job[];
export const thingsOf = (N: Numbers): Thing[] => [...animalsOf(N), 'huts', ...machinesOf(N), ...giftsOf(N)];
export const isAnimal = (N: Numbers, t: Thing): t is Animal => t in N.animals;
const isMachine = (N: Numbers, t: Thing): t is Machine => t in N.machines, isGift = (N: Numbers, t: Thing): t is Gift => t in N.gifts;
export const coinOf = (N: Numbers, t: Thing): Coin => (isGift(N, t) ? 'magma' : isMachine(N, t) ? 'stone' : 'ash');
const zero = <K extends string>(keys: K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
export const newGame = (N: Numbers): Game => ({ ash: N.start.ash, stone: 0, magma: 0, homes: zero(animalsOf(N)), pile: zero(animalsOf(N)), huts: 0, machines: zero(machinesOf(N)), gifts: zero(giftsOf(N)), jobs: zero(jobsOf(N)), heat: 0, quiet: 0, broken: 0, best: 0, eruptions: 0 });

const opened = (g: Game, N: Numbers, id: string) => !id || N.sky.findIndex((s) => s.id === id) < g.broken;
export const opensAt = (N: Numbers, t: Thing) => (t === 'huts' ? N.huts : isAnimal(N, t) ? N.animals[t] : isMachine(N, t) ? N.machines[t] : N.gifts[t]).opens;
/** What has to be broken first, or null if it's open. */
export const needs = (g: Game, N: Numbers, t: Thing): string | null => { const id = opensAt(N, t); return opened(g, N, id) ? null : id; };
export const jobOpen = (g: Game, N: Numbers, j: Job) => opened(g, N, N.jobs[j].opens);
export const owned = (g: Game, N: Numbers, t: Thing) => (t === 'huts' ? g.huts : isAnimal(N, t) ? g.homes[t] : isMachine(N, t) ? g.machines[t] : g.gifts[t]);
export function price(g: Game, N: Numbers, t: Thing) {
  const n = owned(g, N, t); if (isGift(N, t)) return N.gifts[t].price + N.gifts[t].step * n;
  const of = t === 'huts' ? N.huts : isAnimal(N, t) ? N.animals[t] : N.machines[t as Machine]; return Math.round(of.price * of.grow ** n);
}
export const canBuy = (g: Game, N: Numbers, t: Thing) => !needs(g, N, t) && g[coinOf(N, t)] >= price(g, N, t);
/** Adds one without paying. */
export function add(g: Game, N: Numbers, t: Thing) { if (t === 'huts') { g.huts++; settle(g, N); } else if (isAnimal(N, t)) g.homes[t]++; else if (isMachine(N, t)) g.machines[t]++; else g.gifts[t]++; }
export function buy(g: Game, N: Numbers, t: Thing): boolean { if (!canBuy(g, N, t)) return false; g[coinOf(N, t)] -= price(g, N, t); add(g, N, t); return true; }

/** Two join with every new thing broken, and one more with every hut. */
export const people = (g: Game, N: Numbers) => g.broken * N.joins.people + g.huts;
/** Someone new starts out herding. */
export function settle(g: Game, N: Numbers) { const at = jobsOf(N).reduce((n, j) => n + g.jobs[j], 0); g.jobs.herd = Math.max(0, g.jobs.herd + people(g, N) - at); }
/** Moves one person to a job, or away from it. It is free, and as often as you like. */
export function move(g: Game, N: Numbers, to: Job, by: 1 | -1): boolean {
  if (!jobOpen(g, N, to)) return false; const others = jobsOf(N).filter((j) => j !== to && jobOpen(g, N, j));
  if (by < 0) { if (!g.jobs[to] || !others.length) return false; g.jobs[to]--; g.jobs[others[0]]++; return true; }
  const from = others.filter((j) => g.jobs[j]).sort((a, b) => g.jobs[b] - g.jobs[a])[0]; if (!from) return false; g.jobs[from]--; g.jobs[to]++; return true;
}

const times = (g: Game, N: Numbers, m: Machine) => N.machines[m].power ** g.machines[m];
/** Animals a second. */
export const rate = (g: Game, N: Numbers, a: Animal) => g.homes[a] * N.animals[a].rate * times(g, N, 'feeder') * (1 + N.jobs.herd.power * g.jobs.herd);
export const stoneRate = (g: Game, N: Numbers) => g.jobs.dig * N.jobs.dig.power;
/** How many times higher stoking sends the next eruption. */
export const heatOf = (g: Game, N: Numbers) => (1 + g.heat / N.jobs.stoke.seconds) ** N.jobs.stoke.power;
/** How much of the stoking is still there after an eruption, with Embers. */
export const kept = (g: Game, N: Numbers) => 1 - (1 - N.gifts.embers.power) ** g.gifts.embers;
/** How many times more Ash a long quiet gives, with Deep Sleep. */
export const quietOf = (g: Game, N: Numbers) => 1 + (N.gifts.quiet.power * g.gifts.quiet * g.quiet) / 30;
export function grow(g: Game, N: Numbers, dt: number) { for (const a of animalsOf(N)) g.pile[a] += rate(g, N, a) * dt; g.stone += stoneRate(g, N) * dt; g.heat += g.jobs.stoke * dt; g.quiet += dt; }
/** Only whole animals go up. */
export const ready = (g: Game, N: Numbers) => Object.fromEntries(animalsOf(N).map((a) => [a, Math.floor(g.pile[a] + 1e-6)])) as Record<Animal, number>;
export const heightOf = (g: Game, N: Numbers, pile = ready(g, N)) => N.height.scale * animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].lift, 0) ** N.height.power * times(g, N, 'bellows') * heatOf(g, N);
export const ashOf = (g: Game, N: Numbers, pile = ready(g, N)) => Math.round(animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].ash, 0) * times(g, N, 'sieve') * quietOf(g, N));
const doublings = (N: Numbers, best: number) => Math.max(0, Math.floor(Math.log2(Math.max(1, best) / N.magma.from) + 1e-9));
/** One Magma for every time an eruption doubles the best height so far. */
export const magmaOf = (g: Game, N: Numbers, height = heightOf(g, N)) => Math.max(0, doublings(N, height) - doublings(N, g.best));
/** How high the next Magma is. */
export const nextMagma = (g: Game, N: Numbers) => N.magma.from * 2 ** (doublings(N, g.best) + 1);
export const next = (g: Game, N: Numbers) => N.sky[g.broken] as Numbers['sky'][number] | undefined;
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
export const canErupt = (g: Game, N: Numbers) => !isOver(g, N) && animalsOf(N).some((a) => g.pile[a] >= 1);

/** Everything in the pile goes up and breaks all it passes. What it earned is paid by `collect`, once it has come down. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const went = ready(g, N), height = heightOf(g, N, went), back = ashOf(g, N, went), magma = magmaOf(g, N, height), before = g.best, broke: number[] = [], again = zero(animalsOf(N)); let prize = 0;
  while (g.broken < N.sky.length && height >= N.sky[g.broken].height) { prize += N.sky[g.broken].prize; broke.push(g.broken++); }
  for (const a of animalsOf(N)) { g.pile[a] = Math.max(0, g.pile[a] - went[a]); again[a] = Math.floor(Math.min(went[a] / 2, rate(g, N, a) * N.gifts.startle.power * g.gifts.startle)); }
  g.heat *= kept(g, N); g.quiet = 0; g.best = Math.max(g.best, height); g.eruptions++; settle(g, N);
  return { height, before, back, prize, magma, broke, went, again };
}
export function collect(g: Game, r: Report) { g.ash += r.back + r.prize; g.magma += r.magma; for (const [a, n] of Object.entries(r.again)) g.pile[a as Animal] += n; }
