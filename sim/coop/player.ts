/** Pretend players for the coop loop. Each has a way to play: how long they hold, where their people work, and what they spend Magma on. They look twice a second. */
import type { Numbers } from '../../src/next/coop/numbers';
import * as R from '../../src/next/coop/rules';

export interface Player { name: string; /** The least seconds between eruptions, unless something breaks. */ hold: number; /** Shares of people herding, digging and stoking. */ work: [number, number, number]; /** Magma goes on these, in turn. */ gifts: R.Gift[]; /** How much height matters against Ash, from 0 to 1. */ high: number; never?: string[]; /** Only by the clock, even if something would break. */ clock?: boolean; /** Buys one coop and stops. */ stops?: boolean }
export interface Run { minutes: number; over: boolean; eruptions: number; broke: number[]; gap: number; bought: Record<string, number>; hold: number; log: string[] }
/** The three ways to play the game is built around. */
export const WAYS: Player[] = [
  { name: 'Often: erupts soon and herds', hold: 14, work: [0.65, 0.35, 0], gifts: ['startle', 'startle', 'embers'], high: 0.4 },
  { name: 'Hot: stokes the mountain', hold: 35, work: [0.25, 0.3, 0.45], gifts: ['embers', 'embers', 'startle'], high: 0.6 },
  { name: 'Patient: lets it build', hold: 90, work: [0.4, 0.4, 0.2], gifts: ['quiet'], high: 0.4 },
];
const W = WAYS;
export const OTHERS: Player[] = [
  { ...W[0], name: 'Buys one coop, then nothing', stops: true },
  { ...W[0], name: 'Erupts every 6 seconds', hold: 6, clock: true }, { ...W[2], name: 'Erupts every 4 minutes', hold: 240, clock: true },
  { ...W[1], name: 'Everyone herds', work: [1, 0, 0] }, { ...W[1], name: 'Everyone digs', work: [0, 1, 0] }, { ...W[1], name: 'Everyone stokes', work: [0, 0, 1] },
  { ...W[0], name: 'Mixes everything', hold: 30, work: [0.4, 0.35, 0.25], gifts: ['startle', 'embers', 'quiet'] },
];
export const THINGS = ['goats', 'cows', 'huts', 'feeder', 'bellows', 'sieve', 'startle', 'embers', 'quiet'];
export const GROUPS: Record<string, string[]> = { 'any machine (no Stone)': ['feeder', 'bellows', 'sieve'], 'any Magma gift': ['startle', 'embers', 'quiet'] };

export const income = (g: R.Game, N: Numbers) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].ash, 0) * N.machines.sieve.power ** g.machines.sieve;
const lift = (g: R.Game, N: Numbers) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].lift, 0) ** N.height.power * N.machines.bellows.power ** g.machines.bellows;
/** What is worth most for its price, in Ash or in Stone; Magma follows the way they play. */
export function pick(g: R.Game, N: Numbers, p: Player, coin: R.Coin): R.Thing | null {
  if (p.stops && g.homes.chickens) return null;
  if (coin === 'magma') { const list = p.gifts.filter((t) => !p.never?.includes(t) && !R.needs(g, N, t)); return list.length ? list[R.giftsOf(N).reduce((n, t) => n + g.gifts[t], 0) % list.length] : null; }
  let best: R.Thing | null = null, most = 0; const i0 = income(g, N), l0 = lift(g, N);
  for (const t of R.thingsOf(N)) {
    if (R.coinOf(N, t) !== coin || p.never?.includes(t) || R.needs(g, N, t)) continue;
    let di: number, dl: number;
    if (t === 'huts') di = dl = Math.log(1 + (N.jobs.herd.power * 1.4) / (1 + N.jobs.herd.power * g.jobs.herd)); // someone new is worth a bit more than herding
    else { R.add(g, N, t); di = i0 ? Math.log(income(g, N) / i0) : 9; dl = l0 ? Math.log(lift(g, N) / l0) : 9; if (R.isAnimal(N, t)) g.homes[t]--; else g.machines[t as R.Machine]--; }
    const worth = (di * (1 - p.high) + dl * p.high) / R.price(g, N, t); if (worth > most) { most = worth; best = t; }
  }
  return best;
}
/** Where this player's people work right now. */
export function work(g: R.Game, N: Numbers, p: Player): Record<R.Job, number> {
  const n = R.people(g, N), open = R.jobsOf(N).filter((j) => R.jobOpen(g, N, j)), share = R.jobsOf(N).map((j, i) => (open.includes(j) ? p.work[i] : 0)), sum = share.reduce((a, b) => a + b, 0) || 1, out = { herd: 0, dig: 0, stoke: 0 };
  const jobs = R.jobsOf(N); for (let k = 0; k < n; k++) { let at = 0, far = -Infinity; share.forEach((s, i) => { const d = (s / sum) * (k + 1) - out[jobs[i]]; if (d > far && open.includes(jobs[i])) { far = d; at = i; } }); out[jobs[at]]++; } return out;
}
export function playOut(N: Numbers, p: Player, most = 90): Run {
  const g = R.newGame(N), broke: number[] = [], bought: Record<string, number> = {}, log: string[] = [], dt = 0.5; let t = 0, since = 0, last = 0, gap = 0, show: { r: R.Report; left: number } | null = null, rests = 0, people = -1, open = -1, held = 0;
  const wants: Partial<Record<R.Coin, R.Thing | null>> = {}, news = () => { gap = Math.max(gap, t - last); last = t; };
  while (t < most * 60 && !(R.isOver(g, N) && !show)) {
    t += dt; since += dt; R.grow(g, N, dt);
    if (show && (show.left -= dt) <= 0) { R.collect(g, show.r); show = null; rests = 1; }
    if ((rests -= dt) > 0) continue; // a person takes a moment
    if (people !== R.people(g, N) || open !== g.broken) { people = R.people(g, N); open = g.broken; g.jobs = work(g, N, p); for (const c of ['ash', 'stone', 'magma'] as const) delete wants[c]; }
    let spent = false;
    for (const c of ['ash', 'stone', 'magma'] as const) {
      const want = c in wants ? wants[c]! : (wants[c] = pick(g, N, p, c));
      if (want && R.canBuy(g, N, want)) { if (!R.owned(g, N, want)) news(); R.buy(g, N, want); bought[want] = (bought[want] ?? 0) + 1; log.push(`${(t / 60).toFixed(1)} ${want}`); delete wants.ash; delete wants.stone; delete wants.magma; rests = 0.5; spent = true; break; }
    }
    if (spent || show || !R.canErupt(g, N)) continue;
    const aim = R.next(g, N)!, h = R.heightOf(g, N), want = wants.ash, short = want ? R.price(g, N, want) - g.ash : Infinity;
    if (p.clock ? since >= p.hold : h >= aim.height || (since >= p.hold && R.ashOf(g, N) >= short && h < aim.height * 0.6)) {
      const r = R.erupt(g, N)!; show = { r, left: N.show.seconds + N.show.fall }; held += since; since = 0;
      if (r.broke.length) { for (const i of r.broke) { broke[i] = t / 60; log.push(`${(t / 60).toFixed(1)} BROKE ${N.sky[i].id}`); } news(); }
    }
  }
  return { minutes: t / 60, over: R.isOver(g, N), eruptions: g.eruptions, broke, gap: gap / 60, bought, hold: held / Math.max(1, g.eruptions), log };
}
/** The quickest of the three ways without something: how much anyone would miss it. */
export const without = (N: Numbers, things: string[], most = 90) => Math.min(...WAYS.map((p) => { const r = playOut(N, { ...p, never: things }, most); return r.over ? r.minutes : most; }));
