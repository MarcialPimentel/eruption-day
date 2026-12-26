/** Everything the page shares: the game, the eruption being watched, time away, the run log and the save. The rules are in ../rules.ts. */
import * as F from '../../page/format';
import { NAME } from '../names';
import { numbers } from '../numbers';
import * as R from '../rules';
import { count, few, several, SKY } from './words';

/** The island's size, in plots: room for four heaps and the pile. */
export const LAND = 6;
/** Its own save. The other versions' saves are never read or written here. */
export const SAVE = 'eruption-day-new-chain-1', ASIDE = 'eruption-day-new-chain-aside', NUMBERS = 'eruption-day-new-chain-numbers';
/** Raise this if the save's shape changes, add an upgrade step to read(), and keep an old save in tests/saves/. New rows and things in the sky need no step: they are saved by name. */
export const VERSION = 1;
export interface Show { at: number; seconds: number; report: R.Report; /** How many things were broken before it, and the lowest row on the list then. */ broken: number; bottom: number }
export interface Away { seconds: number; heat: number; /** Rows that grew, highest first. */ rows: { k: number; n: number }[] }
export type Sound = 'buy' | 'new' | 'fast' | 'gift' | 'erupt';
export const play = {
  g: null as never as R.Game, N: numbers(), show: null as Show | null, /** What it grew by while the page was shut or hidden. */ back: null as Away | null, /** Things broken just now, by place in the sky. */ news: [] as number[],
  played: 0, log: [] as string[], speed: 1, paused: false, saved: true, /** The clock when time last passed, in milliseconds. */ wall: 0,
  /** Bought just now, so its heap can hop. */ fresh: { k: -1, at: 9 }, sounds: [] as Sound[], pops: [] as { k: number; words: string }[], /** Lines up every row's shape, from the test scene. */ shapes: false,
  /** What the player has done at least once, or skipped: the first steps (first.ts) go by this, and it is saved. */ did: [] as string[],
};
export const write = (words: string) => { play.log.push(`${F.clock(play.played).padStart(6)}  ${words}`); if (play.log.length > 800) play.log.shift(); };
export const logText = () => [`Eruption Day, the one chain. Played ${F.clock(play.played)}, ${play.g.eruptions} eruptions, ${play.g.broken} of ${play.N.sky.length} broken.`, now(), ...play.log].join('\n');
/** How things stand, for the top of the log: everything owned, and every gift. */
const now = () => { const { g, N } = play, gifts = N.rows.flatMap((r, k) => [g.breed[k] ? `${NAME[r.id].one} Breed ${g.breed[k]}` : '', g.keep[k] ? `${NAME[r.id].one} Keep ${g.keep[k]}` : '']).filter(Boolean); return `Now: ${count(g.heat)} heat, ${g.ash} ash, ${N.rows.map((_, k) => k).filter((k) => g.rows[k] >= 1).map((k) => several(N, k, g.rows[k])).join(', ') || 'nothing yet'}. Gifts: ${gifts.join(', ') || 'none'}.`; };
export function restart(g: R.Game = R.newGame(play.N), played = 0, log: string[] = [], did: string[] = []) { Object.assign(play, { g, played, log, did, show: null, back: null, news: [], wall: Date.now(), fresh: { k: -1, at: 9 }, sounds: [], pops: [] }); }

const byId = (N: typeof play.N, list: number[]) => Object.fromEntries(N.rows.map((r, k) => [r.id, list[k]]));
export function save() {
  const { g, N } = play;
  try {
    localStorage.setItem(SAVE, JSON.stringify({ game: 'eruption-day-chain', version: VERSION, at: play.wall, g: { heat: g.heat, ash: g.ash, rows: byId(N, g.rows), fast: byId(N, g.fast), breed: byId(N, g.breed), keep: byId(N, g.keep), sky: N.sky.slice(0, g.broken).map((s) => s.id), had: N.rows.slice(0, g.reached).map((r) => r.id), best: g.best, eruptions: g.eruptions, age: g.age }, played: play.played, log: play.log, did: play.did }));
    play.saved = true;
  } catch { play.saved = false; }
}
export const did = (...what: string[]) => { for (const w of what) if (!play.did.includes(w)) play.did.push(w); };
const amount = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0), whole = (x: unknown) => Math.floor(amount(x));
/** Reads a saved game. Null if it can't be one. */
export function read(text: string | null): { g: R.Game; at: number; played: number; log: string[]; did: string[] } | null {
  try {
    const f = JSON.parse(text ?? 'null'); if (f?.game !== 'eruption-day-chain' || f.version !== VERSION || typeof f.g?.heat !== 'number') return null;
    const { N } = play, g = R.newGame(N), upTo = (list: { id: string }[], x: unknown) => 1 + Math.max(-1, ...(Array.isArray(x) ? x : []).map((id) => list.findIndex((s) => s.id === id))), words = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
    g.heat = amount(f.g.heat); g.ash = whole(f.g.ash); g.best = amount(f.g.best); g.eruptions = whole(f.g.eruptions); g.age = amount(f.g.age); g.broken = upTo(N.sky, f.g.sky);
    N.rows.forEach((r, k) => { g.rows[k] = amount(f.g.rows?.[r.id]); g.fast[k] = whole(f.g.fast?.[r.id]); g.breed[k] = whole(f.g.breed?.[r.id]); g.keep[k] = whole(f.g.keep?.[r.id]); });
    g.reached = Math.min(R.open(g, N), upTo(N.rows, f.g.had));
    // Never left with no way on.
    if (!g.rows.some((n) => n >= 1)) { const b = R.bottom(g, N); if (g.eruptions) g.rows[b] = N.start.rows; else g.heat = Math.max(g.heat, N.start.heat); }
    return { g, at: amount(f.at), played: amount(f.played), log: words(f.log), did: words(f.did) };
  } catch { return null; }
}
export function load(now = Date.now()) {
  let s = null; try { const text = localStorage.getItem(SAVE); s = read(text); if (text && !s) localStorage.setItem(ASIDE, text); /* kept, never thrown away */ } catch { /* start fresh */ }
  if (!s) return restart(); restart(s.g, s.played, s.log, s.did); play.wall = s.at || now; catchUp(now);
}

/** Lets the time since the last look at the clock pass, all at once and exactly. A clock set back counts as no time. */
export function catchUp(now = Date.now()) {
  const { g, N } = play, seconds = (now - play.wall) / 1000; play.wall = now; if (!(seconds > 0) || R.isOver(g, N)) return;
  const rows = [...g.rows], heat = g.heat; R.pass(g, N, seconds);
  if (seconds < 60) return; const grew = N.rows.map((_, k) => ({ k, n: Math.floor(g.rows[k]) - Math.floor(rows[k]) })).filter((x) => x.n > 0).reverse(); if (g.heat - heat < 1) return;
  // Two looks away in a row are told as one.
  const was = play.back; play.back = { seconds: seconds + (was?.seconds ?? 0), heat: g.heat - heat + (was?.heat ?? 0), rows: grew.map((x) => ({ k: x.k, n: x.n + (was?.rows.find((y) => y.k === x.k)?.n ?? 0) })) };
  write(`AWAY ${F.clock(seconds)}: +${count(g.heat - heat)} heat${grew.length ? `, +${grew.map((x) => several(N, x.k, x.n)).join(', +')}` : ''}`); save();
}

export function buy(k: number): boolean {
  const { g, N } = play, was = g.reached, n = R.buy(g, N, k); if (!n) return false;
  const fresh = g.reached > was; did(k ? 'row' : play.did.includes('chicken') ? 'more' : 'chicken'); play.back = null;
  play.fresh = { k, at: 0 }; play.sounds.push(fresh ? 'new' : 'buy'); play.pops.push({ k, words: `+${count(n)}` });
  write(`bought ${several(N, k, n)}${fresh ? ', the first' : ''}, ${count(g.heat)} heat left`); save(); return true;
}
export function speed(k: number): boolean { const { g, N } = play; if (!R.speed(g, N, k)) return false; did('fast'); play.fresh = { k, at: 0 }; play.sounds.push('fast'); play.pops.push({ k, words: '×2' }); write(`sped up ${NAME[N.rows[k].id].many.toLowerCase()} to ×${2 ** g.fast[k]}`); save(); return true; }
export function give(k: number, gift: R.Gift): boolean { const { g, N } = play, cost = R.giftPrice(g, N, k); if (!R.give(g, N, k, gift)) return false; did('gift'); play.fresh = { k, at: 0 }; play.sounds.push('gift'); write(`gave ${gift} ${g[gift][k]} to ${NAME[N.rows[k].id].many.toLowerCase()} for ${cost} ash, ${g.ash} left`); save(); return true; }
export function erupt(): boolean {
  const { g, N } = play; if (play.show) return false;
  const broken = g.broken, bottom = R.bottom(g, N), age = g.age, r = R.erupt(g, N); if (!r) return false;
  play.show = { at: 0, seconds: N.show.seconds, report: r, broken, bottom }; play.news = []; play.back = null; play.sounds.push('erupt');
  if (play.did.includes('gift')) did('choose'); did('erupt');
  write(`ERUPTED ${F.height(r.height)} after ${F.clock(age)} with ${r.went.map((n, k) => ({ n, k })).filter((x) => x.n >= 1).slice(-3).map((x) => several(N, x.k, x.n)).join(', ')}. +${r.ash} ash`);
  if (r.broke !== null) write(`BROKE ${SKY[N.sky[r.broke].id].the}`); save(); return true;
}
/** How long after Erupt a press does nothing, in seconds: the second half of a double tap lands on the volcano. */
const GRACE = 0.6;
/** A press on the volcano hurries an eruption to its end, but never one that breaks something: that always plays out. The Ash was paid when it began. */
export function hurry() { const s = play.show, end = s ? s.seconds * 0.8 : 0; if (s && s.report.broke === null && s.at >= GRACE && s.at < end) s.at = end; }
/** Lets a moment pass on the page. The chain never stops, not even for an eruption. */
export function step(dt: number) {
  const { g, N, show } = play; play.fresh.at += dt; if (!R.isOver(g, N)) { play.played += dt; R.pass(g, N, dt); }
  if (show && (show.at += dt) >= show.seconds) { play.show = null; if (show.report.broke !== null) play.news = [show.report.broke]; save(); }
}
/** For the run log and the inbox. */
export const have = () => play.N.rows.map((_, k) => k).filter((k) => play.g.rows[k] >= 1).map((k) => several(play.N, k, play.g.rows[k])).slice(-5).join(', ') + `; ${count(play.g.heat)} heat, +${few(play.g.rows[0] * R.rate(play.g, play.N, 0))} a second`;
