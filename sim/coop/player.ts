/** Pretend players for the coop loop. Each has a rule for what to buy and when to erupt, and looks twice a second. */
import type { Numbers } from '../../src/next/coop/numbers';
import * as R from '../../src/next/coop/rules';

export interface Player { name: string; may(t: R.Thing, g: R.Game): boolean; /** Seconds of growing before an eruption; 0 means "when it pays for something, or breaks the next thing". */ wait: number; /** Never erupts early to break something: only by the clock. */ clock?: boolean }
export interface Run { minutes: number; over: boolean; eruptions: number; broke: number[]; gap: number; bought: Record<string, number>; log: string[] }
const all = () => true;
export const PLAYERS: Player[] = [
  { name: 'Thinks about it', may: all, wait: 0 },
  { name: 'Buys one coop, then nothing', may: (t, g) => t === 'chickens' && g.homes.chickens < 1, wait: 0 },
  { name: 'Coops only, no machines', may: (t) => ['chickens', 'goats', 'cows'].includes(t), wait: 0 },
  { name: 'Chickens and machines', may: (t) => t !== 'goats' && t !== 'cows', wait: 0 },
  { name: 'No goats', may: (t) => t !== 'goats', wait: 0 }, { name: 'No cows', may: (t) => t !== 'cows', wait: 0 },
  { name: 'No feeder', may: (t) => t !== 'feeder', wait: 0 }, { name: 'No bellows', may: (t) => t !== 'bellows', wait: 0 }, { name: 'No sieve', may: (t) => t !== 'sieve', wait: 0 },
  ...[5, 20, 60, 180].map((wait) => ({ name: `Erupts every ${wait} s`, may: all, wait, clock: true })),
];
const income = (g: R.Game, N: Numbers) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].ash, 0) * N.machines.sieve.power ** g.machines.sieve;
const lift = (g: R.Game, N: Numbers) => R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].lift, 0) * (N.machines.bellows.power ** g.machines.bellows) ** (1 / N.height.power);
/** What is worth most for its price: faster ash, or a faster way to the next thing in the sky. */
export function pick(g: R.Game, N: Numbers, p: Player): R.Thing | null {
  let best: R.Thing | null = null, most = 0; const i0 = income(g, N), l0 = lift(g, N);
  for (const t of [...R.animalsOf(N), ...R.machinesOf(N)]) {
    if (R.needs(g, N, t) || !p.may(t, g)) continue;
    const h = structuredClone(g); if (R.isAnimal(N, t)) h.homes[t]++; else h.machines[t]++;
    const worth = ((i0 ? income(h, N) / i0 - 1 : 9) + (l0 ? lift(h, N) / l0 - 1 : 9)) / R.price(g, N, t);
    if (worth > most) { most = worth; best = t; }
  }
  return best;
}
export function playOut(N: Numbers, p: Player, most = 90): Run {
  const g = R.newGame(N), broke: number[] = [], bought: Record<string, number> = {}, log: string[] = [], dt = 0.5; let t = 0, since = 0, last = 0, gap = 0, show: { r: R.Report; left: number } | null = null, rests = 0;
  const news = () => { gap = Math.max(gap, t - last); last = t; };
  while (t < most * 60 && !(R.isOver(g, N) && !show)) {
    t += dt; since += dt; R.grow(g, N, dt);
    if (show && (show.left -= dt) <= 0) { R.collect(g, show.r); show = null; rests = 1; }
    if ((rests -= dt) > 0) continue; // a person takes a moment
    let want = pick(g, N, p);
    if (want && R.canBuy(g, N, want)) { if (!R.owned(g, N, want)) news(); R.buy(g, N, want); bought[want] = (bought[want] ?? 0) + 1; rests = 0.5; log.push(`${(t / 60).toFixed(1)} ${want}`); continue; }
    if (show || !R.canErupt(g, N)) continue;
    const aim = R.next(g, N)!, h = R.heightOf(g, N), worth = R.ashOf(g, N), l = lift(g, N), short = want ? R.price(g, N, want) - g.ash : Infinity;
    // Holds on for the next thing when it is less than a minute off.
    const need = (aim.height / N.height.scale / N.machines.bellows.power ** g.machines.bellows) ** (1 / N.height.power), have = R.animalsOf(N).reduce((n, a) => n + g.pile[a] * N.animals[a].lift, 0), per = R.animalsOf(N).reduce((n, a) => n + R.rate(g, N, a) * N.animals[a].lift, 0), off = l ? (need - have) / per : Infinity;
    if (p.clock ? since >= p.wait : h >= aim.height || (since >= 8 && worth >= short && off > 60)) {
      const r = R.erupt(g, N)!; show = { r, left: N.show.seconds + N.show.fall }; since = 0;
      if (r.broke.length) { for (const i of r.broke) { broke[i] = t / 60; log.push(`${(t / 60).toFixed(1)} BROKE ${N.sky[i].id}`); } news(); }
    }
  }
  return { minutes: t / 60, over: R.isOver(g, N), eruptions: g.eruptions, broke, gap: gap / 60, bought, log };
}
