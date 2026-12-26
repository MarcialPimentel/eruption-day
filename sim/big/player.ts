/** Pretend players for the Big One. Each has a way to play: how long they hold, where their people work, and what they spend Magma on. They look twice a second. */
import type { Numbers } from '../../src/next/big/numbers';
import * as R from '../../src/next/big/rules';

export interface Player { name: string; /** The least seconds between eruptions, unless something breaks. */ hold: number; /** Shares of people herding, digging and stoking. */ work: [number, number, number]; /** Magma goes on these, in turn. */ gifts: R.Gift[]; /** How much height matters against Ash, from 0 to 1. */ high: number; never?: string[]; /** Only by the clock, even if something would break. */ clock?: boolean; /** Buys one coop and stops. */ stops?: boolean; /** Minutes with nothing new before a Big One, if it wouldn't break anything by itself. */ bored: number; /** Never presses the Big One. */ clings?: boolean }
/** One stretch between Big Ones. `back` is how many minutes it took to pass the old flag. */
export interface Stretch { from: number; minutes: number; back: number; high: number; big: number; magma: number; broke: number; firsts: string[] }
export interface Run { minutes: number; over: boolean; eruptions: number; broke: number[]; /** The longest stretch with nothing new: nothing broken, bought for the first time, or opened. */ gap: number; gapAt: number; bought: Record<string, number>; hold: number; log: string[]; runs: Stretch[]; /** Minutes into the first stretch when each height was first reached. */ first: [number, number][] }
const OFTEN: R.Gift[] = ['startle', 'cellar', 'vent', 'raising', 'embers', 'quiet', 'lake', 'breath'], HOT: R.Gift[] = ['embers', 'lake', 'cellar', 'raising', 'startle', 'vent', 'quiet', 'breath'], SLOW: R.Gift[] = ['quiet', 'breath', 'cellar', 'raising', 'embers', 'lake', 'startle', 'vent'];
/** The three ways to play the game is built around. */
export const WAYS: Player[] = [
  { name: 'Often: erupts soon and herds', hold: 14, work: [0.65, 0.35, 0], gifts: OFTEN, high: 0.4, bored: 2.5 },
  { name: 'Hot: stokes the mountain', hold: 35, work: [0.25, 0.3, 0.45], gifts: HOT, high: 0.6, bored: 2.5 },
  { name: 'Patient: lets it build', hold: 90, work: [0.4, 0.4, 0.2], gifts: SLOW, high: 0.4, bored: 2.5 },
];
const W = WAYS;
export const OTHERS: Player[] = [
  { ...W[0], name: 'Mixes everything', hold: 30, work: [0.4, 0.35, 0.25], gifts: ['startle', 'embers', 'cellar', 'quiet', 'raising', 'vent', 'lake', 'breath'] },
  { ...W[0], name: 'Buys one coop, then nothing', stops: true },
  { ...W[0], name: 'Never does a Big One', hold: 30, work: [0.4, 0.35, 0.25], clings: true },
  { ...W[0], name: 'Big One whenever it can', hold: 30, work: [0.4, 0.35, 0.25], bored: 0 },
  { ...W[0], name: 'Erupts every 6 seconds', hold: 6, clock: true }, { ...W[2], name: 'Erupts every 4 minutes', hold: 240, clock: true },
  { ...W[1], name: 'Everyone herds', work: [1, 0, 0] }, { ...W[1], name: 'Everyone digs', work: [0, 1, 0] }, { ...W[1], name: 'Everyone stokes', work: [0, 0, 1] },
];

const pay = (g: R.Game, N: Numbers) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].ash, 0) * N.machines.sieve.power ** g.machines.sieve * (1 + N.gifts.vent.power * g.gifts.vent);
const lift = (g: R.Game, N: Numbers, hold: number) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].lift, 0) ** N.height.power * N.machines.bellows.power ** g.machines.bellows * R.floatOf(g, N, Math.floor(R.rate(g, N, 'balloons') * hold));
const stone = (g: R.Game, N: Numbers) => R.stoneRate(g, N) + R.rate(g, N, 'pianos') * N.piano.stone;
/** What is worth most for its price, in Ash or in Stone; Magma follows the way they play. */
export function pick(g: R.Game, N: Numbers, p: Player, coin: R.Coin): R.Thing | null {
  if (p.stops && g.homes.chickens) return null;
  if (coin === 'magma') return p.gifts.find((t) => !p.never?.includes(t) && !g.gifts[t] && !R.needs(g, N, t)) ?? null;
  let best: R.Thing | null = null, most = 0; const hold = Math.max(p.hold, 30), i0 = pay(g, N), l0 = lift(g, N, hold), s0 = stone(g, N);
  for (const t of R.thingsOf(N)) {
    if (R.coinOf(N, t) !== coin || p.never?.includes(t) || R.needs(g, N, t)) continue;
    let di: number, dl: number, ds = 0;
    if (t === 'huts') di = dl = Math.log(1 + (N.jobs.herd.power * 1.4) / (1 + N.jobs.herd.power * g.jobs.herd)); // someone new is worth a bit more than herding
    else { R.add(g, N, t); di = i0 ? Math.log(pay(g, N) / i0) : 9; dl = l0 ? Math.log(lift(g, N, hold) / l0) : 9; ds = t === 'pianos' ? Math.log((stone(g, N) + 1) / (s0 + 1)) * 0.3 : 0; if (R.isAnimal(N, t)) g.homes[t]--; else g.machines[t as R.Machine]--; }
    const worth = (di * (1 - p.high) + dl * p.high + ds) / R.price(g, N, t); if (worth > most) { most = worth; best = t; }
  }
  return best;
}
/** Where this player's people work right now. */
export function work(g: R.Game, N: Numbers, p: Player): Record<R.Job, number> {
  const n = R.people(g, N), open = R.jobsOf(N).filter((j) => R.jobOpen(g, N, j)), share = R.jobsOf(N).map((j, i) => (open.includes(j) ? p.work[i] : 0)), sum = share.reduce((a, b) => a + b, 0) || 1, out = { herd: 0, dig: 0, stoke: 0 };
  const jobs = R.jobsOf(N); for (let k = 0; k < n; k++) { let at = 0, far = -Infinity; share.forEach((s, i) => { const d = (s / sum) * (k + 1) - out[jobs[i]]; if (d > far && open.includes(jobs[i])) { far = d; at = i; } }); out[jobs[at]]++; } return out;
}
export function playOut(N: Numbers, p: Player, most = 150, g = R.newGame(N)): Run {
  const broke: number[] = [], bought: Record<string, number> = {}, log: string[] = [], runs: Stretch[] = [], first: [number, number][] = [], dt = 0.5; let t = 0, since = 0, last = 0, gap = 0, gapAt = 0, show: { r: R.Report; left: number } | null = null, rests = 0, people = -1, open = -1, held = 0, now: Stretch = { from: 0, minutes: 0, back: 0, high: 0, big: 0, magma: 0, broke: 0, firsts: [] }, records = 0;
  const wants: Partial<Record<R.Coin, R.Thing | null>> = {}, clear = () => { for (const c of ['ash', 'stone', 'magma'] as const) delete wants[c]; }, news = () => { if (t - last > gap) { gap = t - last; gapAt = t; } last = t; }, say = (x: string) => log.push(`${(t / 60).toFixed(1)} ${x}`);
  while (t < most * 60 && !(R.isOver(g, N) && !show)) {
    t += dt; since += dt; R.grow(g, N, dt);
    if (show && (show.left -= dt) <= 0) { R.collect(g, show.r); show = null; rests = 1; }
    if ((rests -= dt) > 0) continue; // a person takes a moment
    if (people !== R.people(g, N) || open !== R.passed(g)) { people = R.people(g, N); open = R.passed(g); g.jobs = work(g, N, p); clear(); }
    let spent = false;
    for (const c of ['magma', 'ash', 'stone'] as const) {
      const want = c in wants ? wants[c]! : (wants[c] = pick(g, N, p, c));
      if (want && R.canBuy(g, N, want)) { if (!bought[want]) { news(); now.firsts.push(want); } R.buy(g, N, want); bought[want] = (bought[want] ?? 0) + 1; say(want); clear(); rests = 0.5; spent = true; break; }
    }
    if (spent || show) continue;
    const aim = R.next(g, N)!;
    if (!p.clings && R.canBig(g, N) && since > 5 && (t - last > p.bored * 60 || (R.bigHeight(g, N) >= aim.height && t - last > Math.min(p.bored, 1) * 60 && R.heightOf(g, N) < aim.height * 0.5))) {
      const r = R.bigOne(g, N)!; Object.assign(now, { minutes: t / 60 - now.from, high: r.before, big: r.height, magma: r.magma, broke: g.broken }); runs.push(now); now = { from: t / 60, minutes: 0, back: 0, high: 0, big: 0, magma: 0, broke: 0, firsts: [] }; records = Math.max(...first.map((x) => x[1]), 1);
      show = { r, left: N.show.big + N.show.fall }; since = 0; clear(); say(`BIG ONE ${r.height.toExponential(1)} for ${r.magma} Magma, broke ${r.broke.length}`); for (let i = g.broken - r.broke.filter((b) => b >= 0).length; i < g.broken; i++) broke[i] ??= t / 60; news(); continue;
    }
    if (!R.canErupt(g, N)) continue;
    const h = R.heightOf(g, N), want = wants.ash, short = want ? R.price(g, N, want) - g.ash : Infinity;
    if (p.clock ? since >= p.hold : h >= aim.height || (since >= p.hold && R.ashOf(g, N) >= short && h < aim.height * 0.6)) {
      const flags = g.flags, r = R.erupt(g, N)!; show = { r, left: N.show.seconds + N.show.fall }; held += since; since = 0;
      if (!runs.length && r.height > records) { records = r.height; first.push([t / 60, r.height]); }
      if (r.broke.length) { for (let i = 0; i < g.broken; i++) if (broke[i] === undefined) { broke[i] = t / 60; say(`BROKE ${N.sky[i].id}`); } if (g.flags > flags) { now.back = t / 60 - now.from; say('passed the old flag'); } news(); }
    }
  }
  Object.assign(now, { minutes: t / 60 - now.from, high: g.high, broke: g.broken }); runs.push(now);
  return { minutes: t / 60, over: R.isOver(g, N), eruptions: g.eruptions, broke, gap: gap / 60, gapAt: gapAt / 60, bought, hold: held / Math.max(1, g.eruptions), log, runs, first };
}
/** The quickest of the three ways without something: how much anyone would miss it. */
export const without = (N: Numbers, things: string[], most = 150) => Math.min(...WAYS.map((p) => { const r = playOut(N, { ...p, never: things }, most); return r.over ? r.minutes : most; }));
