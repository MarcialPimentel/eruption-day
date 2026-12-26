/**
 * What the pretend players show, as plain measures. The bands they are held to are in docs/balance/chain-targets.json, which `npm run balance` reads too.
 * The bands are proposals for Marz. Loosen one only with a reason in the Decision Log, never to make a run pass.
 */
import type { Numbers } from '../../src/next/chain/numbers';
import { game, type Day, type Plan, type Run, type Spend, type When } from './player';

export const WHENS: When[] = ['often', 'rarely'], SPENDS: Spend[] = ['breed', 'keep', 'mix'], REAL: Day[] = ['sits', 'visits'];
export type Runs = (day: Day, when: When, spend: Spend) => Run;
export function runs(N: Numbers): Runs {
  const kept = new Map<string, Run>();
  return (day, when, spend) => { const id = `${day} ${when} ${spend}`; if (!kept.has(id)) kept.set(id, game(N, { day, when, spend } satisfies Plan)); return kept.get(id)!; };
}
/** How quick a game was: the average minute at which a thing broke. Finer than the finish, which for someone who visits always falls on a visit. */
export const quick = (r: Run, things: number): number => (r.won ? r.broke.reduce((s, b) => s + b.at, 0) / things : 1e5);
/** Minutes between one new row and the next. Row two comes in the first run, so it starts from there. */
export const waits = (r: Run): number[] => r.rows.slice(2).map((m, i) => m.at - r.rows[i + 1].at);
/** By how much each wait is longer than the one before, over the whole chain: a straight line through the logs. */
export function longer(w: number[]): number {
  const y = w.map((x) => Math.log(Math.max(x, 0.05))), n = y.length, mx = (n - 1) / 2, my = y.reduce((a, b) => a + b, 0) / n;
  return Math.exp(y.reduce((s, v, i) => s + (i - mx) * (v - my), 0) / y.reduce((s, _, i) => s + (i - mx) ** 2, 0));
}
/** The most new rows inside any ten minutes at the game, after the first hour. */
export const rush = (r: Run): number => { const late = r.rows.map((m) => m.at).filter((t) => t > 60); return Math.max(0, ...late.map((t) => late.filter((x) => x >= t && x < t + 10).length)); };

export function measures(N: Numbers, R = runs(N)): Record<string, number> {
  const m: Record<string, number> = {}, things = N.sky.length, all = REAL.flatMap((d) => WHENS.flatMap((w) => SPENDS.map((s) => R(d, w, s))));
  const hour = SPENDS.map((s) => R('sits', 'often', s).firstHour); m['often.firstHour.least'] = Math.min(...hour); m['often.firstHour.most'] = Math.max(...hour);
  m['first.eruption'] = R('straight', 'often', 'mix').runs[0];
  for (const w of WHENS) { const g = waits(R('straight', w, 'mix')); m[`rows.longer.${w}`] = longer(g); m[`rows.shortest.${w}`] = Math.min(...g.slice(1).map((x, i) => x / g[i])); }
  m['rows.rush'] = Math.max(...all.map(rush));
  const nights = all.flatMap((r) => r.nights.filter((n) => n.had >= 7)); m['night.rows'] = nights.reduce((s, n) => s + n.more, 0) / (nights.length || 1);
  m['all.rows'] = Math.min(...all.map((r) => r.g.reached));
  // Things broken by a launch that had some of their own row in it. Under 1, a player can run on ahead of the chain.
  m['rows.needed'] = Math.min(...all.map((r) => r.broke.filter((b, j) => r.rows[j] && r.rows[j].at <= b.at).length / things));
  m['finished'] = all.filter((r) => r.won).length / all.length;
  m['straight.hours'] = R('straight', 'often', 'mix').minutes / 60;
  // For each kind of player, the best game each side of a choice can give. Under 1, the first side is quicker.
  const best = (d: Day, ws: When[], ss: Spend[]) => Math.min(...ws.flatMap((w) => ss.map((s) => quick(R(d, w, s), things))));
  const often = REAL.map((d) => best(d, ['often'], SPENDS) / best(d, ['rarely'], SPENDS)), breed = REAL.map((d) => best(d, WHENS, ['breed']) / best(d, WHENS, ['keep']));
  REAL.forEach((d, i) => { m[`often.against.rarely.${d}`] = often[i]; m[`breed.against.keep.${d}`] = breed[i]; });
  // One side has to win for one kind of player and the other side for the other: the smaller of the two leads. Below zero, one side wins for both.
  const split = (x: number[]) => Math.min(Math.max(...x) - 1, 1 - Math.min(...x));
  m['choice.when'] = split(often); m['choice.gift'] = split(breed); m['choice.worst'] = Math.max(...[...often, ...breed].map((x) => Math.max(x, 1 / x)));
  return m;
}
