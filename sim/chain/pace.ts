/**
 * Sets the pace, one row after the other, so that a player who never leaves gets each on schedule: every wait longer than the last by the same share.
 * How many of the row below a row costs says when it can first be had. How big a launch the thing in the sky takes says when that one breaks, part of the way to the next row.
 * A thing always takes some of its own row to break, and a row always weighs more than what it costs.
 */
import { type Numbers } from '../../src/next/chain/numbers';
import { clone, play, start, type Plan, type Player } from './player';

export const LONGER = 1.4;
export interface Shape { /** Minutes from the start to the first Coop, the second row. */ first: number; /** How many times more a row weighs than the rows it costs. */ gain: number; /** How far into the wait for the next row a thing breaks, 0 to 1. */ part: number }
const YARD: Plan[] = [{ day: 'straight', when: 'often', spend: 'mix' }, { day: 'straight', when: 'rarely', spend: 'mix' }];
const two = (n: number) => Number(n.toPrecision(2));
export function pace(N: Numbers, { first, gain, part }: Shape, tries = 14, longer = LONGER): Numbers {
  let at: Player[] = YARD.map((plan) => start(N, plan)), due = 0; const last = N.sky.length - 1;
  /** The biggest value that still comes by `want` minutes, on average over both yardsticks. */
  const find = (lo: number, hi: number, want: number, set: (x: number) => void, done: (p: Player) => boolean): Player[] => {
    const run = (x: number) => { set(Math.exp(x)); return at.map((p, i) => play(clone(p), N, YARD[i], (q) => done(q) || q.run.minutes > want * 2 + 1)); };
    let a = Math.log(lo), b = Math.log(hi), best = run(a);
    for (let i = 0; i < tries; i++) { const mid = (a + b) / 2, got = run(mid), mean = Math.exp(got.reduce((s, p) => s + Math.log(Math.max(0.05, p.run.minutes)), 0) / got.length); if (mean > want) b = mid; else { a = mid; best = got; } }
    set(Math.exp(a)); return best;
  };
  const far = (j: number, from: number) => N.sky.forEach((s, i) => { if (i >= j) s.pile = two(from * 1e9 ** (i - j + 1)); });
  for (let j = 0; j <= last; j++) {
    const row = N.rows[j], under = N.rows[j - 1], wait = first * longer ** j; // the wait for the row after this one
    if (j) at = find(2, 1e4, due, (x) => { row.below = x < 100 ? Math.round(x) : two(x); row.size = two(under.size * row.below * gain); far(j, row.size); }, (p) => p.g.reached > j);
    // The last thing has no row after it: it takes a whole wait of its own.
    at = find(j ? row.size : 10, (j ? row.size : 10) * 1e6, due + wait * (j === last ? 0.7 : j ? part : 0.6), (x) => { far(j + 1, x * 10); N.sky[j].pile = two(x); }, (p) => p.g.broken > j);
    due += wait;
  }
  return N;
}
