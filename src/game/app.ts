import * as R from '../core/rules';
import { defaults, type Tuning } from '../core/tuning';
import * as Log from './run-log';

/** Everything the page shares: the game, the live numbers and what the player is doing. */
/** Things running in from one plot: `n` from its pile, and those still standing on their `spots`. */
export interface Runner { kind: R.Kind; plot: number; n: number; spots: number[] }
export interface Show { report: R.Report; at: number; seconds: number; from: Runner[] }
export interface App {
  g: R.Game;
  T: Tuning;
  show: Show | null;
  picked: R.Kind | null;
  /** What the pointer is carrying. `from` null means a waiting helper. */
  carry: { what: 'hay'; plot: number } | { what: 'goat'; plot: number; spot: number } | { what: 'helper'; from: number | null } | null;
  pointer: { x: number; z: number };
  /** Real seconds played, eruption shows included. */
  played: number;
  /** What happened in this run, and when (run-log.ts). */
  run: Log.Run;
  /** Things the player has done once, so their hint can go. */
  done: Set<string>;
  speed: number;
  paused: boolean;
}
export const app: App = { g: null as never, T: defaults(), show: null, picked: null, carry: null, pointer: { x: 0, z: 0 }, played: 0, run: Log.newRun(), done: new Set(), speed: 1, paused: false };

export function restart(g: R.Game = R.newGame(app.T), played = 0, run?: Log.Run) {
  if (app.g) Log.keepRun(app.run);
  app.run = run ?? Log.newRun(); app.run.played = played;
  app.g = R.mend(g, app.T); app.show = null; app.carry = null; app.played = played;
  app.picked = g.plots.some(Boolean) ? null : 'farm';
}
/** Did this eruption hit the Moon, or the last planet? */
export const isHit = (r: R.Report): boolean => r.won || r.newGoals.includes(R.MOON);
export function eruptNow(): boolean {
  if (app.show) return false;
  const from = app.g.plots.flatMap((p, plot) => (p && R.goesIn(app.T, p) ? [{ kind: p.kind, plot, n: p.pile, spots: app.T.feedUngathered ? p.spots.flatMap((s, i) => (s >= 1 ? [i] : [])) : [] }] : []));
  const full = R.fullness(app.g, app.T), report = R.erupt(app.g, app.T);
  if (!report) return false;
  Log.erupted(app.run, app.g, report, full); Log.keepRun(app.run);
  app.picked = null; app.carry = null; app.done.add('erupt');
  app.show = { report, from, at: 0, seconds: isHit(report) ? app.T.moonSeconds : report.newGoals.length ? app.T.goalSeconds : app.T.showSeconds };
  return true;
}

/** Moves the game on: either the island grows, or the eruption plays. */
export function step(seconds: number) {
  const s = app.show;
  if (s ? s.at < s.seconds : !app.g.won) app.run.played = app.played += seconds;
  if (!s) { Log.watch(app.run, app.g, app.T, seconds); R.tick(app.g, app.T, seconds); return; }
  s.at = Math.min(s.seconds, s.at + seconds);
  if (s.at >= s.seconds && !s.report.won) { app.show = null; save(); }
}

const KEY = 'eruption-day-sandbox-2';
/** Pays for something and writes it in the run log. */
export function buy(what: keyof typeof Log.NAMES, pay: () => boolean): boolean {
  const had = app.g.ash;
  if (!pay()) return false;
  Log.bought(app.run, app.g, what, had - app.g.ash);
  return true;
}
export function save() {
  Log.keepRun(app.run);
  try { localStorage.setItem(KEY, JSON.stringify({ g: app.g, played: app.played, run: app.run.started, done: [...app.done] })); } catch { /* private browsing: play on without saving */ }
}
export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '');
    if (s.g.plots.length !== R.PLOTS || typeof s.g.ash !== 'number' || s.g.won) throw new Error('start fresh');
    const run = Log.readRuns().find((r) => r.started === s.run);
    // A page closed during an eruption comes back from just before it, so the log does too.
    if (run) run.log = run.log.filter((e) => e.at <= s.played + 0.05);
    app.done = new Set(s.done); restart(s.g, s.played, run);
  } catch { restart(); }
}
