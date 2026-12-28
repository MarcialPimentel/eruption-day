/**
 * What the long walk is measured on, for docs/balance/walk-targets.json. The question the first slice has to answer:
 * does growth stay lively between one new kind and the next, without running too hot by minute 60?
 * Every measure is taken the same way on today's live game (live.ts), so the two can be set side by side.
 */
import type { Numbers } from '../../src/next/walk/numbers';
import { game, PLANS, type Plan, type Run } from './player';
import { live, LIVE, type Seen } from './live';

/** How the pretend players are timed. There is no chance in the game, so fresh "seeds" are fresh sets of timings: how fast they press, how much Heat the builder holds, how long the Marz-like player lets pass, and what counts as worth buying. Tuned on the first two; the others only check. */
export interface Timing { taps: number; hold: number; every: number; payback: number }
export const TIMINGS: Record<string, Timing> = {
  tuned: { taps: 2, hold: 0.5, every: 300, payback: 600 },
  second: { taps: 1.7, hold: 0.6, every: 240, payback: 450 },
  checked: { taps: 2.4, hold: 0.4, every: 400, payback: 900 },
  slow: { taps: 1.2, hold: 0.7, every: 360, payback: 300 },
  quick: { taps: 3, hold: 0.3, every: 200, payback: 1200 },
  // Added for the second slice, and never tuned on.
  late: { taps: 1.5, hold: 0.8, every: 450, payback: 400 },
  eager: { taps: 2.7, hold: 0.2, every: 150, payback: 750 },
  steady: { taps: 2, hold: 0.55, every: 330, payback: 520 },
};
export const timingFor = (firstSeed: number): Timing => (firstSeed >= 4001 ? TIMINGS.quick : firstSeed >= 3001 ? TIMINGS.slow : firstSeed >= 2001 ? TIMINGS.second : firstSeed >= 1001 ? TIMINGS.checked : TIMINGS.tuned);
export const timed = (id: string, t: Timing): Plan => ({ ...PLANS[id], taps: PLANS[id].taps === 2 ? t.taps : PLANS[id].taps, payback: t.payback, ...(PLANS[id].hold === 0.5 ? { hold: t.hold } : {}), ...(id === 'marz' ? { every: t.every } : {}) });
/** The live game's player of the same name, on the same timing, where there is one. */
export const liveTimed = (id: string, t: Timing) => ({ ...LIVE[id], taps: LIVE[id].taps === 2 ? t.taps : LIVE[id].taps, ...(id === 'builder' ? { hold: t.hold } : {}), ...(id === 'marz' ? { every: t.every } : {}) });

export const asSeen = (r: Run): Seen => ({ won: r.won, minutes: r.minutes, eruptions: r.eruptions, bigs: r.bigs, broke: r.broke, bigAt: r.bigAt, buys: r.buys, marks: r.marks, off: r.off });
const active = (s: Seen, a: number, b: number) => !s.off.some(([from, to]) => from < b && to > a);
/** Minutes of each window that were played. */
const playedIn = (s: Seen, a: number, b: number) => Math.max(0, Math.min(b, s.minutes) - a - s.off.reduce((n, [from, to]) => n + Math.max(0, Math.min(to, b) - Math.max(from, a)), 0));
/** For each 15 minutes at the game: purchases a minute, and the longest wait between two purchases, in minutes. Time with nobody playing is left out. */
export function windows(s: Seen, size = 15) {
  const out: { from: number; perMinute: number; wait: number }[] = [];
  for (let a = 0; a < s.minutes; a += size) {
    const b = Math.min(a + size, s.minutes), played = playedIn(s, a, b); if (played < 1) continue;
    // Edges of the window, of time off and of the game all end a wait, so only waits while playing count.
    const stops = [a, b, ...s.buys.filter((m) => m >= a && m <= b), ...s.off.flatMap(([f, t]) => [f, t]).filter((m) => m >= a && m <= b)].sort((x, y) => x - y);
    let wait = 0; for (let i = 1; i < stops.length; i++) if (active(s, stops[i - 1] + 1e-6, stops[i] - 1e-6)) wait = Math.max(wait, stops[i] - stops[i - 1]);
    out.push({ from: a, perMinute: s.buys.filter((m) => m >= a && m < b).length / played, wait });
  }
  return out;
}
/**
 * How lively growth is: over every 5 minutes of play on one mountain, how many times Heat a second went up. The smallest is the flattest stretch.
 * Windows with a Big One in them are left out (the lines start again), and so are ones with nobody playing. Counted from minute `from`.
 */
export function lively(s: Seen, from = 5, span = 5) {
  let least = Infinity, at = -1; const all: number[] = [];
  for (let a = from; a + span <= s.minutes; a++) {
    const x = s.marks[a], y = s.marks[a + span]; if (!x || !y || !(x.full > 0) || !active(s, a, a + span) || s.bigAt.some((m) => m > a - 1 && m <= a + span)) continue;
    const up = y.full / x.full; all.push(up); if (up < least) { least = up; at = a; }
  }
  const sorted = [...all].sort((p, q) => p - q);
  return { least, at, median: sorted.length ? sorted[Math.floor(sorted.length / 2)] : NaN, flat: all.filter((u) => u < 1.2).length / (all.length || 1), n: all.length };
}
/**
 * The longest flat stretch, in minutes: the longest time at play on one mountain in which Heat a second (the best so far on that mountain) rose by less than a fifth.
 * A Big One or a stretch with nobody playing ends a stretch. Counted from minute `from`, where the first kinds have arrived.
 */
export function flatStretch(s: Seen, from = 3, by = 1.2) {
  let longest = 0, at = -1; const end = Math.floor(s.minutes);
  for (let a = from; a < end; a++) {
    if (!s.marks[a]) continue; const since = Math.max(0, ...s.bigAt.filter((m) => m <= a)); let peak = 0; for (let m = Math.ceil(since); m <= a; m++) peak = Math.max(peak, s.marks[m]?.full ?? 0);
    let top = peak, b = a; while (b + 1 <= end && s.marks[b + 1] && active(s, a, b + 1) && !s.bigAt.some((m) => m > a && m <= b + 1) && Math.max(top, s.marks[b + 1].full) < by * peak) { b++; top = Math.max(top, s.marks[b].full); }
    if (b - a > longest) { longest = b - a; at = a; }
  }
  return { longest, at };
}
/** The most Heat a second there has been by a minute of the game. A Big One drops Heat a second to nothing for a while, so one moment alone says little. */
export const heatAt = (s: Seen, m: number) => { let top = 0; for (let i = 1; i <= Math.min(m, Math.floor(s.minutes)); i++) top = Math.max(top, s.marks[i]?.full ?? 0); return top; };
/** Heat a second at that very minute. */
export const heatNow = (s: Seen, m: number) => (s.marks[Math.min(m, Math.floor(s.minutes))] ?? s.marks.at(-1))?.full ?? NaN;
export const brokenAt = (s: Seen, m: number) => s.broke.filter((x) => x <= m).length;
export const MARKS = [5, 10, 15, 30, 45, 60, 90, 120];

/** Players who play on purpose and never leave for long: none of them may be left long with nothing to buy, build or forge. */
export const BUSY = ['builder', 'marz', 'idle', 'careless', 'waiter', 'noGate'];
/** The live game for each timing is the same whatever the long walk's numbers are, so it is played once. */
const liveCache = new Map<string, Seen>();
export function liveSeen(id: string, t: Timing): Seen { const key = `${id} ${JSON.stringify(t)}`; if (!liveCache.has(key)) liveCache.set(key, live(liveTimed(id, t))); return liveCache.get(key)!; }
const ALL = ['builder', 'marz', 'idle', 'careless', 'spammer', 'noBig', 'waiter', 'noGate', 'noForge', 'needOnly'];
/** The share of the minutes of a game, from minute 5, at which something held. */
const share = (r: Run, when: (m: Run['marks'][number]) => boolean) => { const all = r.marks.slice(5).filter(Boolean); return all.filter(when).length / (all.length || 1); };
const feltShare = (r: Run) => (r.felt.length ? r.felt.filter((x) => x >= 0.02).length / r.felt.length : NaN);
export interface Measured { flat: Record<string, number>; runs: Record<string, Run>; live: Record<string, Seen> }
/** Every measure, by name, as the balance loop wants them. */
export function measures(N: Numbers, t: Timing = TIMINGS.tuned, most = 8 * 60): Measured {
  const runs: Record<string, Run> = {}; for (const id of ALL) runs[id] = game(N, timed(id, t), most);
  const L = { builder: liveSeen('builder', t), marz: liveSeen('marz', t) }, B = asSeen(runs.builder), M = asSeen(runs.marz);
  const took = (r: Run) => (r.won ? r.minutes : most), wB = windows(B), wM = windows(M), lB = lively(B), lM = lively(M);
  const decades = (a: number, b: number) => Math.abs(Math.log10(a / b));
  const flat: Record<string, number> = {
    'marz.minutes': runs.marz.won ? runs.marz.minutes : NaN, 'builder.hours': runs.builder.won ? runs.builder.minutes / 60 : NaN, 'marz.eruptions': runs.marz.eruptions, 'marz.bigs': runs.marz.bigs,
    'all.gap': Math.max(...BUSY.map((x) => runs[x].gap)),
    'builder.lively': lB.least, 'marz.lively': lM.least, 'builder.flat': lB.flat, 'marz.flat': lM.flat, 'builder.stretch': flatStretch(B).longest, 'marz.stretch': flatStretch(M).longest,
    'builder.wait': Math.max(...wB.map((w) => w.wait)), 'marz.wait': Math.max(...wM.map((w) => w.wait)),
    'builder.buys': Math.min(...wB.map((w) => w.perMinute)), 'marz.buys': Math.min(...wM.map((w) => w.perMinute)),
    'builder.broken60': brokenAt(B, 60) - brokenAt(L.builder, 60), 'builder.broken90': brokenAt(B, 90) - brokenAt(L.builder, 90),
    'marz.broken60': brokenAt(M, 60) - brokenAt(L.marz, 60), 'marz.broken90': brokenAt(M, 90) - brokenAt(L.marz, 90),
    'builder.heat60': decades(heatAt(B, 60), heatAt(L.builder, 60)), 'builder.heat90': decades(heatAt(B, 90), heatAt(L.builder, 90)),
    'marz.heat60': decades(heatAt(M, 60), heatAt(L.marz, 60)), 'marz.heat90': decades(heatAt(M, 90), heatAt(L.marz, 90)),
    'forge.worth': took(runs.noForge) / took(runs.builder), 'courses.worth': took(runs.needOnly) / took(runs.builder), 'waiting.worth': took(runs.spammer) / took(runs.builder), 'gate.worth': took(runs.noGate) / took(runs.builder),
    // Slice 2. Felt: of the times a line was lengthened, the share that raised Heat a second (fire fully lit) by at least 2%. Lead: the share of minutes, from minute 5, in which the crater burns all that arrives and what the lines send fills under nine tenths of it.
    'builder.felt': feltShare(runs.builder), 'marz.felt': feltShare(runs.marz), 'builder.lead': share(runs.builder, (x) => x.fits >= 0.999 && x.used < 0.9), 'marz.lead': share(runs.marz, (x) => x.fits >= 0.999 && x.used < 0.9),
    // Not bands: what the lines themselves are doing.
    'builder.bound': share(runs.builder, (x) => x.fits < 0.999), 'marz.bound': share(runs.marz, (x) => x.fits < 0.999), 'builder.lineWait': Math.max(...windows({ ...B, buys: runs.builder.lineBuys }, 1e4).map((w) => w.wait)), 'marz.lineWait': Math.max(...windows({ ...M, buys: runs.marz.lineBuys }, 1e4).map((w) => w.wait)), 'builder.lineBuys': runs.builder.lineBuys.length / runs.builder.buys.length,
    'spammer.slower': took(runs.spammer) / took(runs.builder), 'noBig.won': runs.noBig.won ? 1 : 0, 'idle.slower': took(runs.idle) / took(runs.builder),
  };
  return { flat, runs, live: L };
}
