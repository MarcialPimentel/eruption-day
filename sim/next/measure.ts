/** Turns pretend games into the flat measures that docs/balance/targets.json scores. */
import type { Numbers } from '../../src/next/numbers';
import { scalesOf } from '../../src/next/rules';
import { pureWins, rank, runnerUp, type Ranked } from './islands';
import { play, type Pace, type Run } from './player';

/** The middle value, so one odd game doesn't move it. */
export const middle = (v: number[]) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

/** One game's numbers. Anything it never reached is missing, which counts as a miss. */
export function describe(r: Run, N: Numbers): Record<string, number> {
  /** When each scale began and ended, however many there are. */
  const scales = scalesOf(N).map((id) => ({ id, from: N.sky.findIndex((s) => s.scale === id), to: N.sky.map((s) => s.scale).lastIndexOf(id) }))
    .map(({ id, from, to }) => ({ id, from: from ? r.broke[from - 1] ?? NaN : 0, to: r.broke[to] ?? NaN }));
  const gaps = r.news.slice(1).map((t, i) => t - r.news[i]);
  if (!r.finished) gaps.push(r.real - r.news[r.news.length - 1]);
  const events = [...r.eruptions.map((e) => e.at), ...r.bigOnes].sort((a, b) => a - b);
  return {
    firstEruption: r.firstEruption, firstVillager: r.firstVillager / 60 || NaN, firstBigOne: (r.bigOnes[0] ?? NaN) / 60,
    ...Object.fromEntries(scales.map((s) => [`time.${s.id}`, (s.to - s.from) / 60])), total: scales[scales.length - 1].to / 60,
    cycle: mean(events.slice(1).map((t, i) => t - events[i])) / 60, bigOneGap: mean(r.bigOnes.slice(1).map((t, i) => t - r.bigOnes[i])) / 60,
    longestGap: Math.max(...gaps) / 60, busy: r.busy, longestWait: r.longestWait, restart: mean(r.restarts),
    eruptions: r.eruptions.length + r.bigOnes.length, ...Object.fromEntries(scales.map((s) => [`bigOnes.${s.id}`, r.bigOnes.filter((t) => t > s.from && !(t > s.to)).length])),
  };
}
export function people(N: Numbers, pace: Pace, seeds: number[]): Record<string, number> {
  const all = seeds.map((seed) => describe(play(N, { pace, seed, limit: 3 * 3600 }), N));
  return Object.fromEntries(Object.keys(all[0]).map((k) => [k, all.some((a) => Number.isNaN(a[k])) ? NaN : middle(all.map((a) => a[k]))]));
}
export const seedsFrom = (first: number, n: number) => Array.from({ length: n }, (_, i) => first + i);
export function measures(N: Numbers, seeds: number[]): { flat: Record<string, number>; islands: Ranked[] } {
  const islands = rank(N, seeds.slice(0, 4)), flat: Record<string, number> = { 'islands.pureWins': pureWins(islands), 'islands.runnerUp': runnerUp(islands) };
  for (const [k, v] of Object.entries(people(N, 'marz', seeds))) flat[`marz.${k}`] = v;
  return { flat, islands };
}
