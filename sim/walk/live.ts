/**
 * Today's live game (grow the volcano, src/next/grow) played by its own pretend players (sim/grow/player.ts), watched from outside so nothing of it is changed.
 * It gives the long walk something to be measured against: when each thing breaks, Heat a second, and how often there is something to buy.
 */
import { numbers } from '../../src/next/grow/numbers';
import * as G from '../../src/next/grow/rules';
import { play, PLANS, start, type Plan } from '../grow/player';

/** What both games are compared on. */
export interface Seen {
  won: boolean; minutes: number; eruptions: number; bigs: number; broke: number[]; bigAt: number[];
  /** Minutes at the game of every purchase. */ buys: number[];
  /** Once a minute at the game: Heat a second (for the long walk, with the fire fully lit) and things broken. */ marks: { full: number; broken: number }[];
  /** Stretches at the page with nobody playing. */ off: [number, number][];
}
export const LIVE = PLANS;
/** One whole live game, a step at a time. A purchase is a step in which a row, a digging row, the courses, a material's blocks or the tree went up. */
export function live(plan: Plan, most = 12 * 60): Seen {
  const N = numbers(), p = start(N, plan), { g, run } = p, seen: Seen = { won: false, minutes: 0, eruptions: 0, bigs: 0, broke: run.broke, bigAt: run.bigAt, buys: [], marks: [], off: [] };
  const shot = () => [...g.bought, ...g.dug, G.courses(g), ...g.blocks, g.tree.length];
  let was = shot(), minute = 0;
  for (let i = 0; i < 400000 && !G.isOver(g, N) && run.minutes < most && run.hours < 24 * 30; i++) {
    let one = 0; const before = run.minutes; play(p, N, plan, () => one++ > 0, most);
    const now = shot(); now.forEach((n, j) => { if (n > was[j]) seen.buys.push(run.minutes); }); was = now;
    if (run.minutes - before > 5) seen.off.push([before, run.minutes]);
    for (; minute + 1 <= run.minutes + 1e-9; minute++) seen.marks[minute + 1] = { full: G.heatRate(g, N), broken: g.broken };
  }
  return Object.assign(seen, { won: G.isOver(g, N), minutes: run.minutes, eruptions: run.eruptions, bigs: run.bigs });
}
