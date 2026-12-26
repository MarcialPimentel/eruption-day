/** Plays whole games of the one chain with no screen. Pretend people: one way of erupting, one way of spending Ash, and one kind of day. */
import type { Numbers } from '../../src/next/chain/numbers';
import * as R from '../../src/next/chain/rules';

/** Often: as soon as it's worth it. Rarely: only to break the next thing. Whenever: at random, without looking. */
export type When = 'often' | 'rarely' | 'whenever';
export type Spend = 'breed' | 'keep' | 'mix' | 'any';
export type Day = 'straight' | 'sits' | 'visits';
/** Minutes at the game, then hours away. The first day, and every day after. */
export const DAYS: Record<Day, { first: [number, number][]; then: [number, number][] }> = {
  /** Never leaves. Nobody plays like this: it is the clean yardstick for how the chain itself is paced. */
  straight: { first: [[1e9, 0]], then: [[1e9, 0]] },
  sits: { first: [[90, 22.5]], then: [[60, 23]] },
  visits: { first: [[60, 4], [15, 5], [15, 14]], then: [[30, 5], [15, 5], [15, 14]] },
};
/** Seconds between looks at the list (longer apart the longer a run has gone on, up to `slow`), and how long an eruption takes to watch. Guesses, until a real run log. */
export const PACE = { look: 5, slow: 45, erupt: 8, /** Someone who erupts often: the shortest run, in seconds, how much bigger than the last launch it has to be, and how near the next thing has to be to wait for it. */ least: 90, push: 3, near: 0.92, /** The shortest run after the first hour, in seconds: long enough to have built something again. */ later: 600, /** Someone who doesn't look: the shortest and longest run, in seconds. */ careless: [120, 3600], /** How many times the Heat in hand a new row may cost and still be worth saving for. */ save: 10 };
export interface Plan { when: When; spend: Spend; day: Day; /** For the careless one: which careless person this is. */ seed?: number }
export interface Mark { /** Minutes at the game. */ at: number; /** Hours by the clock. */ clock: number; /** Away time since the last one, in hours. */ away: number }
export interface Run {
  won: boolean; minutes: number; hours: number; eruptions: number; firstHour: number; ash: number;
  /** When each row was first bought, and each thing broken. */ rows: Mark[]; broke: Mark[];
  /** Runs between eruptions, in minutes at the game. */ runs: number[]; /** When each eruption came, and whether it broke something or bought a gift. */ shows: { at: number; worth: boolean }[];
  /** For each night away: how many rows there were, and how many more fifteen minutes after coming back. */ nights: { had: number; more: number }[];
  g: R.Game;
}
export interface Player { g: R.Game; run: Run; last: number; /** Game minutes when this run of the chain began. */ began: number; day: number; slot: number; left: number; away: number; /** The night just slept through, still being counted. */ night: { until: number; had: number } | null; dice(): number; /** The careless one's next run, in seconds. */ whim: number }

export const start = (N: Numbers, plan: Plan): Player => {
  const g = R.newGame(N); let seed = 1 + (plan.seed ?? 0) * 7919; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647; dice();
  return { g, dice, whim: 300, last: 0, began: 0, day: 0, slot: 0, left: DAYS[plan.day].first[0][0] * 60, away: 0, night: null, run: { won: false, minutes: 0, hours: 0, eruptions: 0, firstHour: 0, ash: 0, rows: [], broke: [], runs: [], shows: [], nights: [], g } };
};
const mark = (p: Player): Mark => { const m = { at: p.run.minutes, clock: p.run.hours, away: p.away }; p.away = 0; return m; };

/** One look at the list: from the top down, buy a new row as soon as it can be had, and more of the rest once it makes a difference. Then speed up whatever is cheap. */
function shop(p: Player, N: Numbers) {
  const { g } = p, lo = R.bottom(g, N), hi = R.open(g, N);
  // The next row to get in this run. If Heat is all that's missing and it's within reach, save for it instead of buying more of what's below.
  const up = N.rows.findIndex((_, k) => k > lo && k < hi && g.rows[k] < 1), p1 = up > 0 ? R.price(N, up) : null, save = p1 && g.rows[up - 1] >= p1.below && g.heat < p1.heat && g.heat * PACE.save >= p1.heat ? up : 0;
  // What was just bought may pay for the row above it, so go round again until nothing new can be had.
  for (let again = true, i = 0; again && i < 6; i++) {
    again = false;
    for (let k = hi - 1; k >= lo; k--) {
      const n = R.most(g, N, k); if (n < 1 || (k < save && g.rows[k] >= 1)) continue;
      // A quarter as many again is worth a press. Any less, let it grow.
      if (n >= 0.25 * g.rows[k]) { const fresh = g.reached < k + 1; R.buy(g, N, k); again = true; if (fresh) p.run.rows[k] = mark(p); }
    }
  }
  for (let k = hi - 1; k >= lo; k--) if (R.canSpeed(g, N, k) && R.fastPrice(g, N, k) <= 0.5 * g.heat) R.speed(g, N, k);
}
/** Gifts: always the cheapest on the list. The careless one takes any it can pay for. Says whether anything was bought. */
function spend(p: Player, N: Numbers, how: Spend): boolean {
  const { g } = p, had = g.ash;
  if (how === 'any') { for (let i = 0; i < 500; i++) { const can = N.rows.map((_, k) => k).filter((k) => R.canGive(g, N, k)); if (!can.length) break; R.give(g, N, can[Math.floor(p.dice() * can.length)], p.dice() < 0.5 ? 'breed' : 'keep'); } return g.ash < had; }
  for (let i = 0; i < 500; i++) {
    let at = -1, best = Infinity;
    for (let k = R.bottom(g, N); k < g.reached; k++) { const c = R.giftPrice(g, N, k); if (c < best) { best = c; at = k; } }
    if (at < 0) return g.ash < had;
    const gift: R.Gift = how === 'mix' ? (g.breed[at] > g.keep[at] ? 'keep' : 'breed') : how;
    if (!R.give(g, N, at, gift)) return g.ash < had;
  }
  return g.ash < had;
}
const cheapest = (g: R.Game, N: Numbers) => { let c = Infinity; for (let k = R.bottom(g, N); k < g.reached; k++) c = Math.min(c, R.giftPrice(g, N, k)); return c; };
function wants(p: Player, N: Numbers, when: When, home: boolean): boolean {
  const { g } = p, run = p.run.minutes * 60 - p.began; if (!R.canErupt(g, N)) return false; if (when === 'whenever') return !home && run >= p.whim;
  if (R.reaches(g, N)) return true;
  if (when === 'rarely' || home) return false;
  const now = R.pile(g, N);
  // Often, after the first hour: as soon as the Ash would buy another gift, unless the next thing is nearly there.
  if (p.run.minutes > 60) return run >= PACE.later && R.along(g, N) < PACE.near && g.ash + R.ashFor(N, now) >= cheapest(g, N);
  // In the first hour: as soon as this launch is clearly bigger than the last one.
  return R.ashFor(N, now) >= 1 && p.run.minutes * 60 - p.began >= PACE.least && now >= p.last * PACE.push && R.along(g, N) < PACE.near;
}
function erupt(p: Player, N: Numbers, plan: Plan) {
  const { g, run } = p, was = R.pile(g, N), r = R.erupt(g, N)!; p.last = r.broke === null ? was : N.sky[r.broke].pile; run.eruptions++; run.ash += r.ash; if (run.minutes <= 60) run.firstHour++;
  run.runs.push(run.minutes - p.began / 60); if (r.broke !== null) run.broke.push(mark2(p));
  run.shows.push({ at: run.minutes, worth: spend(p, N, plan.spend) || r.broke !== null }); p.whim = PACE.careless[0] * (PACE.careless[1] / PACE.careless[0]) ** p.dice(); tick(p, N, PACE.erupt); p.began = run.minutes * 60;
}
const mark2 = (p: Player): Mark => ({ at: p.run.minutes, clock: p.run.hours, away: 0 });
const tick = (p: Player, N: Numbers, s: number) => { R.pass(p.g, N, s); p.run.minutes += s / 60; p.run.hours += s / 3600; p.left -= s; };

/** Plays on until `done` says so, or the game is finished, or a month has gone. */
export function play(p: Player, N: Numbers, plan: Plan, done: (p: Player) => boolean = () => false): Player {
  const { g, run } = p;
  for (let i = 0; i < 60000 && !R.isOver(g, N) && !done(p) && run.hours < 24 * 60; i++) {
    shop(p, N);
    if (wants(p, N, plan.when, false)) { erupt(p, N, plan); continue; }
    if (p.left <= 0) {
      const slots = DAYS[plan.day][p.day ? 'then' : 'first'], h = slots[p.slot][1];
      R.pass(g, N, h * 3600); run.hours += h; p.away += h; if (h >= 8) p.night = { until: run.minutes + 15, had: g.reached };
      if (++p.slot >= slots.length) { p.slot = 0; p.day++; } p.left = DAYS[plan.day].then[p.slot]?.[0] * 60; continue;
    }
    tick(p, N, Math.min(PACE.slow, Math.max(PACE.look, (run.minutes * 60 - p.began) * 0.02)));
    if (p.night && run.minutes >= p.night.until - 0.1) { run.nights.push({ had: p.night.had, more: g.reached - p.night.had }); p.night = null; }
  }
  run.won = R.isOver(g, N); return p;
}
export const game = (N: Numbers, plan: Plan): Run => play(start(N, plan), N, plan).run;
export const clone = (p: Player): Player => structuredClone(p);
