/**
 * The Big One: put your people to work while the pile grows, erupt for Ash to build with, and when it is time throw in everything you own and start again on a bigger mountain.
 * Ash comes from every eruption and buys homes. Stone comes from digging, and from pianos, and builds machines. Magma comes only from Big Ones, more the higher they go, and changes the mountain for good.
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
  /** Standing now. They go in at a Big One. */ huts: number; /** Everyone a hut ever brought. They stay for good. */ guests: number; machines: Record<Machine, number>; gifts: Record<Gift, number>;
  /** How many people are on each job. Everyone always has one. */ jobs: Record<Job, number>;
  /** Seconds of stoking stored up, one for each person. */ heat: number; /** Seconds since the last eruption. */ quiet: number;
  broken: number; /** The highest ever, Big Ones too. */ best: number; /** The highest ordinary eruption since the last Big One. */ high: number; eruptions: number;
  bigs: number;
  /** What the last Big One left hanging in the sky, lowest first, below everything still unbroken: `down` of them have been knocked down since. `under` is how much of the sky was broken then. */
  left: Left[]; down: number; under: number; /** Knocked down their own old flag at least once. */ flags: number;
}
/** Something of your own that a Big One left in the sky: how high, and how many come back when it is knocked down. */
export interface Left { id: keyof Numbers['left']; height: number; back: number }
export interface Goal { id: string; height: number; prize: number; left?: Left }
export interface Report { /** Everything went in. */ big: boolean; /** What stood on the island before a Big One. */ had?: { homes: Record<Animal, number>; huts: number; machines: Record<Machine, number>; ash: number; stone: number }; stone: number; height: number; before: number; back: number; prize: number; magma: number; /** By place in `goals`. */ broke: number[]; went: Record<Animal, number>; /** Land back in the pile, with Startle. */ again: Record<Animal, number> }

export const animalsOf = (N: Numbers) => Object.keys(N.animals) as Animal[];
export const machinesOf = (N: Numbers) => Object.keys(N.machines) as Machine[];
export const giftsOf = (N: Numbers) => Object.keys(N.gifts) as Gift[];
export const jobsOf = (N: Numbers) => Object.keys(N.jobs) as Job[];
export const thingsOf = (N: Numbers): Thing[] => [...animalsOf(N), 'huts', ...machinesOf(N), ...giftsOf(N)];
export const isAnimal = (N: Numbers, t: Thing): t is Animal => t in N.animals;
const isMachine = (N: Numbers, t: Thing): t is Machine => t in N.machines, isGift = (N: Numbers, t: Thing): t is Gift => t in N.gifts;
export const coinOf = (N: Numbers, t: Thing): Coin => (isGift(N, t) ? 'magma' : isMachine(N, t) ? 'stone' : 'ash');
const zero = <K extends string>(keys: K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
export const newGame = (N: Numbers): Game => ({ ash: N.start.ash, stone: 0, magma: 0, homes: zero(animalsOf(N)), pile: zero(animalsOf(N)), huts: 0, guests: 0, machines: zero(machinesOf(N)), gifts: zero(giftsOf(N)), jobs: zero(jobsOf(N)), heat: 0, quiet: 0, broken: 0, best: 0, high: 0, eruptions: 0, bigs: 0, left: [], down: 0, under: 0, flags: 0 });

/** Everything to break, lowest first: the sky, with your own old things hanging in the middle of it after a Big One. */
export const goals = (g: Game, N: Numbers): Goal[] => [...N.sky.slice(0, g.under), ...g.left.map((left) => ({ id: left.id, height: left.height, prize: 0, left })), ...N.sky.slice(g.under)];
/** How many of `goals` are behind you. */
export const passed = (g: Game) => g.broken + g.down;
/** What a thing waits for is something in the sky, the first Big One ('big'), the first Magma ('magma'), your own old flag ('flag') or a gift. */
const opened = (g: Game, N: Numbers, id: string) => !id || (id === 'big' ? g.bigs > 0 : /* a player who came over from the version before may have Magma already */ id === 'magma' ? g.bigs > 0 || g.magma > 0 || giftsOf(N).some((x) => g.gifts[x] > 0) : id === 'flag' ? g.flags > 0 : id in N.gifts ? g.gifts[id as Gift] > 0 : N.sky.findIndex((s) => s.id === id) < g.broken);
export const opensAt = (N: Numbers, t: Thing) => (t === 'huts' ? N.huts : isAnimal(N, t) ? N.animals[t] : isMachine(N, t) ? N.machines[t] : N.gifts[t]).opens;
/** What has to be broken first, or null if it's open. */
export const needs = (g: Game, N: Numbers, t: Thing): string | null => { const id = opensAt(N, t); return opened(g, N, id) ? null : id; };
export const jobOpen = (g: Game, N: Numbers, j: Job) => opened(g, N, N.jobs[j].opens);
export const owned = (g: Game, N: Numbers, t: Thing) => (t === 'huts' ? g.huts : isAnimal(N, t) ? g.homes[t] : isMachine(N, t) ? g.machines[t] : g.gifts[t]);
export function price(g: Game, N: Numbers, t: Thing) {
  const n = owned(g, N, t); if (isGift(N, t)) return N.gifts[t].price;
  const of = t === 'huts' ? N.huts : isAnimal(N, t) ? N.animals[t] : N.machines[t as Machine]; return Math.round(of.price * of.grow ** n);
}
/** The mountain takes each gift once. */
export const taken = (g: Game, N: Numbers, t: Thing) => isGift(N, t) && g.gifts[t] > 0;
export const canBuy = (g: Game, N: Numbers, t: Thing) => !needs(g, N, t) && !taken(g, N, t) && g[coinOf(N, t)] >= price(g, N, t);
/** Adds one without paying. */
export function add(g: Game, N: Numbers, t: Thing) { if (t === 'huts') { g.huts++; g.guests++; settle(g, N); } else if (isAnimal(N, t)) g.homes[t]++; else if (isMachine(N, t)) g.machines[t]++; else g.gifts[t]++; }
export function buy(g: Game, N: Numbers, t: Thing): boolean { if (!canBuy(g, N, t)) return false; g[coinOf(N, t)] -= price(g, N, t); add(g, N, t); return true; }

/** Two join with every new thing broken, and one more with every hut ever built. Nobody is ever thrown in. */
export const people = (g: Game, N: Numbers) => g.broken * N.joins.people + g.guests;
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
export const kept = (g: Game, N: Numbers) => (g.gifts.embers ? N.gifts.embers.power : 0);
/** How many times more Ash a long quiet gives, with Deep sleep. */
export const quietOf = (g: Game, N: Numbers) => 1 + (N.gifts.quiet.power * g.gifts.quiet * g.quiet) / 30;
/** How many times higher a long quiet goes, with Long breath. */
export const breathOf = (g: Game, N: Numbers) => 1 + (N.gifts.breath.power * g.gifts.breath * g.quiet) / 30;
/** How many times higher the Stone you hold sends every eruption, with Lava lake. It isn't used up. */
export const lakeOf = (g: Game, N: Numbers, stone = g.stone) => 1 + N.gifts.lake.power * g.gifts.lake * Math.log10(1 + stone / 50);
/** How many times higher the balloons in the pile lift everything else. */
export const floatOf = (g: Game, N: Numbers, n = Math.floor(g.pile.balloons + 1e-6)) => (1 + n) ** N.balloon.power;
/** Ash a second from the Side vent, on top of eruptions. It takes nothing from the pile. */
export const trickle = (g: Game, N: Numbers) => N.gifts.vent.power * g.gifts.vent * animalsOf(N).reduce((n, a) => n + rate(g, N, a) * N.animals[a].ash, 0) * times(g, N, 'sieve');
export function grow(g: Game, N: Numbers, dt: number) { for (const a of animalsOf(N)) g.pile[a] += rate(g, N, a) * dt; g.stone += stoneRate(g, N) * dt; g.ash += trickle(g, N) * dt; g.heat += g.jobs.stoke * dt; g.quiet += dt; }
/** Only whole animals go up. */
export const ready = (g: Game, N: Numbers) => Object.fromEntries(animalsOf(N).map((a) => [a, Math.floor(g.pile[a] + 1e-6)])) as Record<Animal, number>;
const lift = (N: Numbers, pile: Record<Animal, number>) => animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].lift, 0);
const higher = (g: Game, N: Numbers, up: number, balloons: number) => N.height.scale * up ** N.height.power * times(g, N, 'bellows') * heatOf(g, N) * breathOf(g, N) * lakeOf(g, N) * floatOf(g, N, balloons);
export const heightOf = (g: Game, N: Numbers, pile = ready(g, N)) => higher(g, N, lift(N, pile), pile.balloons);
export const ashOf = (g: Game, N: Numbers, pile = ready(g, N)) => Math.round(animalsOf(N).reduce((n, a) => n + pile[a] * N.animals[a].ash, 0) * times(g, N, 'sieve') * quietOf(g, N));
export const stoneOf = (g: Game, N: Numbers, pile = ready(g, N)) => Math.round(pile.pianos * N.piano.stone);

/** Once the first one has opened it, a Big One waits until you are back above your own old flag. */
export const bigOpen = (g: Game, N: Numbers) => opened(g, N, N.big.opens);
export const canBig = (g: Game, N: Numbers) => !isOver(g, N) && bigOpen(g, N) && g.down >= g.left.length && animalsOf(N).some((a) => g.homes[a] > 0);
/** The whole island goes in: the pile, every home as if it had made animals for a while, and the Ash and Stone you hold. */
export function bigHeight(g: Game, N: Numbers) {
  const pile = ready(g, N), homes = animalsOf(N).reduce((n, a) => n + rate(g, N, a) * N.animals[a].lift, 0) * N.big.homes;
  return N.big.boost * higher(g, N, lift(N, pile) + homes + g.ash * N.big.ash + g.stone * N.big.stone, pile.balloons);
}
/** Magma from a Big One this high. */
export const magmaOf = (N: Numbers, height: number) => Math.max(1, Math.floor(N.magma.each * Math.max(0, Math.log10(Math.max(1, height)) - N.magma.from) ** N.magma.power));
export const next = (g: Game, N: Numbers) => goals(g, N)[passed(g)] as Goal | undefined;
export const isOver = (g: Game, N: Numbers) => g.broken >= N.sky.length;
export const canErupt = (g: Game, N: Numbers) => !isOver(g, N) && animalsOf(N).some((a) => g.pile[a] >= 1);

/** Everything a height passes is broken. Your own old things give back some of what went up with them, and somebody was still in the old hut. */
function breakAll(g: Game, N: Numbers, height: number) {
  const all = goals(g, N), broke: number[] = []; let prize = 0;
  for (let i = passed(g); i < all.length && height >= all[i].height; i++) {
    const { left } = all[i]; prize += all[i].prize; broke.push(i); if (!left) { g.broken++; continue; }
    g.down++; const of = N.left[left.id].of as Animal | Machine | 'huts' | '';
    if (!of) g.flags++; else if (of === 'huts') g.guests += left.back; else if (isAnimal(N, of)) g.homes[of] += left.back; else g.machines[of] += left.back;
  }
  return { broke, prize };
}
/** Everything in the pile goes up and breaks all it passes. What it earned is paid by `collect`, once it has come down. */
export function erupt(g: Game, N: Numbers): Report | null {
  if (!canErupt(g, N)) return null;
  const went = ready(g, N), height = heightOf(g, N, went), back = ashOf(g, N, went), stone = stoneOf(g, N, went), before = g.best, again = zero(animalsOf(N));
  for (const a of animalsOf(N)) { g.pile[a] = Math.max(0, g.pile[a] - went[a]); again[a] = Math.floor(Math.min(went[a] / 2, rate(g, N, a) * N.gifts.startle.power * g.gifts.startle)); }
  g.heat *= kept(g, N); g.quiet = 0; g.best = Math.max(g.best, height); g.high = Math.max(g.high, height); g.eruptions++; const { broke, prize } = breakAll(g, N, height); settle(g, N);
  return { big: false, height, before, back, stone, prize, magma: 0, broke, went, again };
}
/** The Big One: animals, homes, huts, machines, Ash and Stone all go in. People, gifts and the broken sky stay, and some of what went up is left hanging there. */
export function bigOne(g: Game, N: Numbers): Report | null {
  if (!canBig(g, N)) return null;
  const went = ready(g, N), height = bigHeight(g, N), magma = magmaOf(N, height), before = g.best, had = { homes: { ...g.homes }, huts: g.huts, machines: { ...g.machines }, ash: g.ash, stone: g.stone };
  const flag = Math.max(g.high, N.big.lowest);
  const { broke } = breakAll(g, N, height), fresh = newGame(N), now = { ...fresh, ash: 0, magma: g.magma, guests: g.guests, gifts: g.gifts, jobs: g.jobs, broken: g.broken, best: Math.max(g.best, height), eruptions: g.eruptions + 1, bigs: g.bigs + 1, flags: g.flags, under: g.broken };
  now.homes.chickens = N.big.coops; if (g.gifts.cellar) for (const m of machinesOf(N)) now.machines[m] = Math.ceil(had.machines[m] * N.gifts.cellar.power);
  // What hangs up there afterwards: a few of your own things, evenly spaced on the way to your old flag.
  const of = (id: Left['id']) => { const x = N.left[id].of; return !x ? 0 : x === 'huts' ? had.huts : x in had.homes ? had.homes[x as Animal] : had.machines[x as Machine]; };
  now.left = (Object.keys(N.left) as Left['id'][]).filter((id) => !N.left[id].of || of(id) > 0).map((id) => ({ id, height: Math.round(flag ** N.left[id].at), back: N.left[id].of === 'huts' ? 1 : N.left[id].of ? Math.max(1, Math.round(of(id) * N.left[id].back)) : 0 }));
  Object.assign(g, now); settle(g, N);
  return { big: true, had, height, before, back: 0, stone: 0, prize: 0, magma, broke, went, again: zero(animalsOf(N)) };
}
export function collect(g: Game, r: Report) { g.ash += r.back + r.prize; g.stone += r.stone; g.magma += r.magma; for (const [a, n] of Object.entries(r.again)) g.pile[a as Animal] += n; }
