/**
 * What the ash loop has to do before Marz plays it. The simulator judges; loosen a band only with a reason in the Decision Log.
 * The big one: no order of buying may always win. If one does, the three choices are fake.
 */
import type { Numbers } from '../../src/next/ash/numbers';
import * as R from '../../src/next/ash/rules';
import { lucky, ORDERS, order, play, PLANS } from './player';

/** Minutes at which a thinking player should break each thing. */
export const WHEN: Record<string, [number, number]> = { treetops: [0.3, 0.8], kite: [1.8, 4], clouds: [4.5, 7.5], mountain: [7.5, 12], jet: [9.5, 17] };
export const HIRED: Record<string, [number, number]> = { helper: [2, 8], second: [4.5, 11] };
export const BANDS = { /** Seconds between one break and the next, so each new thing is played with. */ stay: [80, 260], rounds: [11, 20], pulls: [5, 30], /** One trunk alone, against the thinking player. */ alone: 1.35, /** The best fixed order must lose to the thinking player by at least this. */ order: 1.03, /** The best fixed order may not be far ahead of the next that starts with another trunk. */ lead: 1.06, /** Buying nothing must be much slower. */ nothing: 1.4, /** Heat for ash, against the thing before. */ better: 1.15, /** The lowest a later round may go, against the best so far. */ drop: 0.8 } as const;

export function miss(N: Numbers) {
  const notes: string[] = []; let total = 0;
  const say = (what: string, got: number, lo: number, hi: number, weight = 1) => { const off = got < lo ? (lo - got) / lo : got > hi ? (got - hi) / hi : 0; if (off > 1e-9) { total += off * weight; notes.push(`${what}: ${got.toFixed(2)}, wanted ${lo} to ${hi}`); } };
  const think = play(N, PLANS.thinking);
  for (const [id, [a, b]] of Object.entries(WHEN)) say(`${id} breaks at minute`, (think.broke[id] ?? 6000) / 60, a, b);
  const when = Object.values(think.broke); for (let i = 1; i < when.length; i++) say(`seconds with thing ${i}`, when[i] - when[i - 1], ...(BANDS.stay as unknown as [number, number]), 0.8);
  say('rounds', think.rounds.length, ...(BANDS.rounds as unknown as [number, number]));
  for (const r of think.rounds) say('throws in a round', r.pulls, ...(BANDS.pulls as unknown as [number, number]), 0.5);
  // A new thing is never a step back: more heat for the same ash, and no round after the first two much lower than the best before it.
  const T = Object.values(N.things), worth = T.map((t) => t.heat / t.ash);
  for (let i = 1; i < T.length; i++) say(`heat for ash, thing ${i + 1} against thing ${i}`, worth[i] / worth[i - 1], BANDS.better, 9, 2);
  let top = 0; think.rounds.forEach((r, i) => { if (i > 1) say(`round ${i + 1}, against the best before it`, r.height / top, BANDS.drop, 999, 0.6); top = Math.max(top, r.height); });
  // Helpers are the reason nobody makes chickens for ever, so a thinking player has to want them.
  for (const [id, [a, b]] of Object.entries(HIRED)) say(`${id} is bought at minute`, (think.bought.find((x) => x.what === id)?.at ?? 1500) / 60, a, b, 0.7);
  // The very first calm is already a choice: all ten thrown, two upgrades within reach.
  const g = R.newGame(N); while (R.make(g, N).length) { /* pull them all */ } g.inside.chickens = N.start.ash; R.erupt(g, N); say('upgrades to pick from in the first calm', R.trunksOf(N).filter((t) => R.canBuy(g, N, t)).length, 2, 3, 3);
  const time = (r: { won: boolean; seconds: number }) => (r.won ? r.seconds : 9000), best = Math.min(time(think), time(lucky(N, 60)));
  for (const t of ['only Fire', 'only Ash', 'only Village']) say(`${t}, times the best`, time(play(N, PLANS[t])) / best, 1, BANDS.alone, 2);
  // Fixed orders, bought as they can be afforded or saved up for, whichever is faster.
  const fixed = ORDERS.map((o) => ({ first: o[0], name: o.join(' > '), t: Math.min(time(play(N, order(o))), time(play(N, order(o, true)))) })).sort((a, b) => a.t - b.t);
  say(`the best fixed order (${fixed[0].name}), times the best`, fixed[0].t / best, BANDS.order, 9, 6);
  say('the best order starting with another trunk, times the best fixed order', fixed.find((f) => f.first !== fixed[0].first)!.t / fixed[0].t, 1, BANDS.lead, 3);
  say('thinking, times the best', time(think) / best, 1, 1.08, 3);
  say('buying nothing, times the best', time(play(N, PLANS['nothing at all'])) / best, BANDS.nothing, 99, 1);
  return { total, notes, fixed, best };
}
