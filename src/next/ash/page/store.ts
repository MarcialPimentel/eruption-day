/** The ash loop's own saved game. The village version's save (eruption-day-new-1) and the first game's are never read or written here. */
import type { Numbers } from '../numbers';
import * as R from '../rules';

/** The Windows app keeps everything whose name starts with "eruption-day-new". */
export const GAME = 'eruption-day-new-ash-1', ASIDE = 'eruption-day-new-ash-aside', NUMBERS = 'eruption-day-new-ash-numbers';
export const VERSION = 1;
export interface Saved { g: R.Game; played: number; log: string[]; seen: string[] }
const amount = (x: unknown, or = 0) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : or), whole = (x: unknown) => Math.floor(amount(x));
const words = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
/** What's broken is saved by name, so adding something to the sky never changes what a player has broken. */
export const toText = (s: Saved, N: Numbers): string => JSON.stringify({ game: 'eruption-day-ash', version: VERSION, ...s, g: { ...s.g, broken: undefined, sky: N.sky.slice(0, s.g.broken).map((x) => x.id) } });
/** Reads a saved game. Null if it can't be one. */
export function read(text: string, N: Numbers): Saved | null {
  let f: { game?: unknown; version?: unknown; g?: Record<string, unknown>; played?: unknown; log?: unknown; seen?: unknown };
  try { f = JSON.parse(text); } catch { return null; }
  if (!f || f.game !== 'eruption-day-ash' || typeof f.version !== 'number' || f.version > VERSION || !f.g || typeof f.g.ash !== 'number') return null;
  const g = R.newGame(N), o = f.g, bag = (x: unknown) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, ids = N.sky.map((s) => s.id);
  g.ash = whole(o.ash); g.best = amount(o.best); g.eruptions = whole(o.eruptions); g.broken = 1 + Math.max(-1, ...words(o.sky).map((id) => ids.indexOf(id)));
  g.loose = words(o.loose).filter((t): t is R.Thing => t in N.things);
  for (const t of R.thingsOf(N)) g.inside[t] = whole(bag(o.inside)[t]);
  for (const t of R.trunksOf(N)) g.bought[t] = Math.min(N.trunks[t].steps.length, whole(bag(o.bought)[t]));
  const full = R.helped(g, N); for (const t of R.thingsOf(N)) g.baskets[t] = Math.min(full[t], whole(bag(o.baskets)[t]));
  // Never left with nothing to throw.
  if (!R.heat(g, N) && !g.loose.length) g.ash = Math.max(g.ash, Math.min(N.start.ash, R.least(g, N)));
  return { g, played: amount(f.played), log: words(f.log), seen: words(f.seen) };
}
export function load(N: Numbers): Saved | null {
  try {
    const text = localStorage.getItem(GAME); if (!text) return null;
    const s = read(text, N); if (!s) localStorage.setItem(ASIDE, text); // kept, never thrown away
    return s;
  } catch { return null; }
}
/** False if the browser won't store it: private browsing, or no room left. */
export const store = (s: Saved, N: Numbers): boolean => { try { localStorage.setItem(GAME, toText(s, N)); return true; } catch { return false; } };
