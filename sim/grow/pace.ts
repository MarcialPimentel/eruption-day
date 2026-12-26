/**
 * Sets the pace. For a player who builds evenly and never leaves, each thing in the sky should break on schedule, every wait longer than the last.
 * One number moves for each: how hard a material is to dig or how much Heat it takes to forge. The body's shape is fixed by design, so what a thing takes is never moved here.
 */
import type { Numbers } from '../../src/next/grow/numbers';
import { play, start, PLANS, type Plan } from './player';

/** Minutes at the game when each thing should break, for the yardstick player. */
export const DUE = [1, 2.5, 5, 9, 14, 21, 32, 52, 72, 100];
type Knob = (N: Numbers, x: number) => void;
const two = (n: number) => Number(n.toPrecision(2));
const hard = (id: string): Knob => (N, x) => { N.materials.find((m) => m.id === id)!.hard = two(x); for (const m of N.materials) if (m.from === id) m.hard = two(x); };
const hot = (id: string, temp: number): Knob => (N, x) => { const m = N.materials.find((y) => y.id === id)!; m.heat = two(x); m.temp = two(x * temp); };
/** For each thing in the sky, what may move to bring it on time, and between which limits. */
export const KNOBS: ([Knob, number, number] | null)[] = [null, null, [hard('sand'), 0.2, 50], null, [hard('rock'), 0.5, 500], [hot('basalt', 5), 10, 1e7], null, [hard('iron'), 1, 1e5], [hot('steel', 5), 1e3, 1e12], [hard('comet'), 10, 1e8]];
export function pace(N: Numbers, plan: Plan = PLANS.builder, due = DUE, tries = 16): Numbers {
  KNOBS.forEach((k, j) => {
    if (!k) return; const [set, lo, hi] = k;
    const when = (x: number) => { set(N, Math.exp(x)); const p = play(start(N, plan), N, plan, (q) => q.g.broken > j, due[j] * 3 + 5); return p.g.broken > j ? p.run.broke[j] : Infinity; };
    let a = Math.log(lo), b = Math.log(hi);
    for (let i = 0; i < tries; i++) { const mid = (a + b) / 2; if (when(mid) > due[j]) b = mid; else a = mid; }
    set(N, Math.exp(a));
  });
  return N;
}
