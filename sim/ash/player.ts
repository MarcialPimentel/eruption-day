/** Plays whole games of the ash loop with no screen: throws the whole pile each round, then buys by a plan. */
import * as R from '../../src/next/ash/rules';
import type { Numbers } from '../../src/next/ash/numbers';

/** What to do with the ash after each eruption. */
export type Plan = (g: R.Game, N: Numbers) => R.Trunk | null;
/** Seconds each part takes a person: a guess to be replaced by the first run log. */
export const PACE = { pull: 2, sling: 3.2, erupt: 7.5, fall: 3, look: 6, buy: 5 };
export interface Run { seconds: number; rounds: { at: number; pulls: number; height: number; ash: number }[]; broke: Record<string, number>; bought: { at: number; what: string }[]; won: boolean }

export function play(N: Numbers, plan: Plan, most = 60): Run {
  const g = R.newGame(N), run: Run = { seconds: 0, rounds: [], broke: {}, bought: [], won: false };
  while (!R.isOver(g, N) && run.rounds.length < most) {
    const { seconds, pulls, report: r } = round(g, N); run.seconds += seconds;
    for (const i of r.broke) run.broke[N.sky[i].id] = run.seconds;
    run.rounds.push({ at: run.seconds, pulls, height: r.height, ash: g.ash }); run.seconds += PACE.fall + PACE.look;
    for (let t = plan(g, N); t; t = plan(g, N)) { const id = R.step(g, N, t)!.id; if (!R.buy(g, N, t)) break; run.bought.push({ at: run.seconds, what: id }); run.seconds += PACE.buy; }
  }
  run.won = R.isOver(g, N); return run;
}

/** Always the first of these trunks that can be paid for. `wait` saves up for the first one that isn't finished instead. */
export const order = (trunks: R.Trunk[], wait = false): Plan => (g, N) => {
  for (const t of trunks) { if (R.canBuy(g, N, t)) return t; const s = R.step(g, N, t); if (wait && s && !s.needs) return null; }
  return null;
};
export const cheapest: Plan = (g, N) => R.trunksOf(N).filter((t) => R.canBuy(g, N, t)).sort((a, b) => R.step(g, N, a)!.price - R.step(g, N, b)!.price)[0] ?? null;
const copy = (g: R.Game): R.Game => ({ ...g, loose: [...g.loose], inside: { ...g.inside }, baskets: { ...g.baskets }, bought: { ...g.bought } });
/** Throws the whole pile and erupts. Gives back the seconds it takes. */
function round(g: R.Game, N: Numbers): { seconds: number; pulls: number; report: R.Report } {
  const t = R.newest(g, N), n = Math.floor(g.ash / N.things[t].ash), pulls = Math.ceil(n / R.armful(g, N)); g.ash -= n * N.things[t].ash; g.inside[t] += n;
  return { seconds: pulls * (N.things[t].sling ? PACE.sling : PACE.pull) + PACE.erupt, pulls, report: R.erupt(g, N)! };
}
/** Someone who thinks before buying: of the things they can pay for, or nothing, whichever breaks the next target soonest. If it makes no odds, whichever leaves more ash after. */
export const thinking: Plan = (g, N) => {
  const to = (o: R.Game) => { const c = copy(o), was = c.broken; let s = 0, i = 0; while (c.broken === was && i++ < 9) s += round(c, N).seconds + PACE.fall + PACE.look; return s - Math.min(PACE.pull * 2, c.ash / N.things[R.newest(c, N)].ash / 10); };
  let best: R.Trunk | null = null, soonest = to(g);
  for (const t of R.trunksOf(N)) if (R.canBuy(g, N, t)) { const c = copy(g); R.buy(c, N, t); const s = to(c) + PACE.buy * 0.2; if (s < soonest) { soonest = s; best = t; } }
  return best;
};
const T = ['fire', 'ash', 'village'] as const;
export const ORDERS = T.flatMap((a) => T.filter((b) => b !== a).map((b) => [a, b, T.find((c) => c !== a && c !== b)!]));
export const PLANS: Record<string, Plan> = {
  'only Fire': order(['fire']), 'only Ash': order(['ash']), 'only Village': order(['village']), 'nothing at all': () => null, cheapest, thinking,
  ...Object.fromEntries(ORDERS.flatMap((o) => [[`${o.join(' > ')}`, order(o)], [`${o.join(' > ')}, saving up`, order(o, true)]])),
};
/** The fastest of many games that buy at random: a stand-in for perfect play. Seeded, so it says the same every time. */
export function lucky(N: Numbers, tries = 400): Run {
  let best: Run | null = null, seed = 7; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < tries; i++) { const lean = T.map(() => dice()), run = play(N, (g, n) => { const can = T.filter((t) => R.canBuy(g, n, t) && dice() < lean[T.indexOf(t)]); return can[Math.floor(dice() * can.length)] ?? null; }); if (run.won && (!best || run.seconds < best.seconds)) best = run; }
  return best ?? play(N, thinking);
}
