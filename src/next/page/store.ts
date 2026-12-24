/** Where saves live in the browser. A game this build can't read, or could only partly read, is kept beside the new one and never written over. */
import type { Numbers } from '../numbers';
import { readSave, SAVE_VERSION, Unreadable, type Opened } from '../save';

export const GAME = 'eruption-day-new-1', KEPT = 'eruption-day-new-kept.';
/** `unreadable` couldn't be opened, `parts` lost something, `over` was started over, `swapped` was left for an older one, `v1` is the last from before a change of format. */
export interface Kept { key: string; why: string; at: number; text: string }
export type Start = { kind: 'none' } | { kind: 'ok'; opened: Opened } | { kind: 'stuck'; why: Unreadable['why']; safe: boolean };

const get = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
/** False if the browser wouldn't store it: private browsing, or no room left. */
export const put = (key: string, text: string): boolean => { try { localStorage.setItem(key, text); return true; } catch { return false; } };
const drop = (key: string) => { try { localStorage.removeItem(key); } catch { /* it stays */ } };

/** What this tab last read or wrote. Anything else in the slot came from another tab. */
let last: string | null = null;
/** The game another tab has saved since this one last looked, if any. */
export const elsewhere = (): string | null => { const text = get(GAME); return text !== null && text !== last ? text : null; };
/** Saves the game, unless another tab has saved since. `over` writes anyway: the caller has kept the other one. */
export function putGame(text: string, over = false): 'saved' | 'refused' | 'elsewhere' {
  if (!over && elsewhere() !== null) return 'elsewhere';
  if (!put(GAME, text)) return 'refused';
  last = text; return 'saved';
}

export function kept(): Kept[] {
  const keys: string[] = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(KEPT)) keys.push(k); } } catch { /* none to show */ }
  return keys.flatMap((key) => { const [at, why] = key.slice(KEPT.length).split('.'), text = get(key); return text ? [{ key, why, at: Number(at), text }] : []; }).sort((a, b) => b.at - a.at);
}
/** Puts a game aside under its date. Ones the player left on purpose make way after three; the rest always stay. */
export function keep(text: string, why: string): boolean {
  const all = kept();
  if (all.some((k) => k.text === text && k.why === why)) return true;
  let at = Date.now(); while (all.some((k) => k.at === at)) at++;
  if (!put(`${KEPT}${at}.${why}`, text)) return false;
  if (why === 'over' || why === 'swapped') all.filter((k) => k.why === why).slice(2).forEach((k) => drop(k.key));
  return true;
}
export function open(N: Numbers): Start {
  const text = get(GAME); last = text;
  if (!text) return { kind: 'none' };
  try {
    const opened = readSave(text, N);
    if (opened.from < SAVE_VERSION) keep(text, `v${opened.from}`);
    if (opened.lost.length) keep(text, 'parts');
    return { kind: 'ok', opened };
  } catch (e) { return { kind: 'stuck', why: e instanceof Unreadable ? e.why : 'broken', safe: keep(text, 'unreadable') }; }
}
/** A game that couldn't be opened before and can be now, newest first. */
export function back(N: Numbers): { kept: Kept; opened: Opened } | null {
  for (const k of kept()) if (k.why === 'unreadable') try { return { kept: k, opened: readSave(k.text, N) }; } catch { /* not yet */ }
  return null;
}
/** The player has answered: don't offer it again, but keep it. */
export const settled = (k: Kept) => { if (put(k.key.replace(/unreadable$/, 'offered'), k.text)) drop(k.key); };
