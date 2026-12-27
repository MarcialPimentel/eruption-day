/** Everything the page shares: the game, the eruption being watched, time away, the run log and the save. The rules are in ../rules.ts. */
import * as F from '../../page/format';
import { numbers } from '../numbers';
import * as R from '../rules';
import { count, few, MATERIAL, nameOf, several, SKY, TREE, type Line } from './words';

/** Its own save. No other version's save is read or written here. */
export const SAVE = 'eruption-day-new-grow-1', ASIDE = 'eruption-day-new-grow-aside', NUMBERS = 'eruption-day-new-grow-numbers';
/** Raise this if the save's shape changes, add an upgrade step to read(), and keep an old save in tests/saves/. New rows, materials, branches and things in the sky need no step: they are saved by name. */
export const VERSION = 1;
/** The eruption being watched: how the mountain stood before it, so the picture can show what went in. */
export interface Show { at: number; seconds: number; report: R.Report; broken: number; wide: number; tall: number; /** The living rows as they stood. */ rows: number[] }
export interface Away { seconds: number; /** The share of that time that counted for growing and digging. */ share: number; heat: number; /** Rows that grew, highest first, and what was dug. */ rows: { k: number; n: number }[]; ore: { m: number; n: number }[] }
export type Sound = 'buy' | 'new' | 'dig' | 'stoke' | 'pick' | 'build' | 'forge' | 'erupt' | 'big' | 'tree';
export const play = {
  g: null as never as R.Game, N: numbers(), show: null as Show | null, /** What it grew by while the page was shut or hidden. */ back: null as Away | null, /** Things broken just now, by place in the sky. */ news: [] as number[],
  played: 0, log: [] as string[], speed: 1, paused: false, saved: true, /** The clock when time last passed, in milliseconds. */ wall: 0,
  /** What changed just now, so its picture can hop: 'rows.2', 'dig.0', 'body', 'seam.1'. */ fresh: { what: '', at: 9 }, sounds: [] as Sound[], pops: [] as { at: string; words: string }[],
  /** What the player has done at least once, or skipped: the first steps (first.ts) go by this, and it is saved. */ did: [] as string[],
  /** Presses not yet written into the log. */ taps: { stoke: 0, dig: 0 }, /** How far the Big One's button has been held, 0 to 1. */ hold: 0, /** The test scene is showing every shape. */ shapes: false, /** How far in the picture can be brought. */ zoomMost: 3,
};
const LOG = 2000;
const line = (words: string) => { play.log.push(`${F.clock(play.played).padStart(6)}  ${words}`); if (play.log.length > LOG) play.log.shift(); };
/** Presses are written as one line, when the next thing happens. */
export const write = (words: string) => { const { stoke, dig } = play.taps; if (stoke + dig > 0) { line(`pressed the volcano ${stoke} times and dug ${dig} times`); play.taps = { stoke: 0, dig: 0 }; } line(words); };
export const logText = () => { const { g, N } = play; return [`Eruption Day, grow the volcano. Played ${F.clock(play.played)}, ${g.eruptions} eruptions, ${g.bigs} Big Ones, ${g.broken} of ${N.sky.length} broken.`, now(), ...play.log].join('\n'); };
/** How things stand, for the top of the log. */
export const now = () => { const { g, N } = play; return `Now: ${count(g.heat)} heat (+${few(R.heatRate(g, N))}/s), ${count(g.ash)} ash, ${g.magma} magma. ${have()}. Volcano: ${R.courses(g)} courses, fits ${count(R.sizeOf(g, N))}, holds ${count(R.strength(g, N))}. Diggers: ${N.diggers.map((_, k) => k).filter((k) => g.dig[k] >= 1).map((k) => several(N, 'dig', k, g.dig[k])).join(', ') || 'none'}. Tree: ${g.tree.map((id) => TREE[id].name).join(', ') || 'none'}.`; };
export const have = () => play.N.rows.map((_, k) => k).filter((k) => play.g.rows[k] >= 1).map((k) => several(play.N, 'rows', k, play.g.rows[k])).join(', ') || 'nothing alive yet';
export function restart(g: R.Game = R.newGame(play.N), played = 0, log: string[] = [], did: string[] = []) { Object.assign(play, { g, played, log, did, show: null, back: null, news: [], wall: Date.now(), fresh: { what: '', at: 9 }, sounds: [], pops: [], taps: { stoke: 0, dig: 0 } }); }

const byId = (list: { id: string }[], n: number[]) => Object.fromEntries(list.map((r, k) => [r.id, n[k]]));
export function save() {
  const { g, N } = play;
  try {
    localStorage.setItem(SAVE, JSON.stringify({ game: 'eruption-day-grow', version: VERSION, at: play.wall, played: play.played, log: play.log, did: play.did,
      g: { heat: g.heat, ash: g.ash, magma: g.magma, rows: byId(N.rows, g.rows), bought: byId(N.rows, g.bought), dig: byId(N.diggers, g.dig), dug: byId(N.diggers, g.dug), ore: byId(N.materials, g.ore), blocks: byId(N.materials, g.blocks), wide: g.wide, tall: g.tall, sky: N.sky.slice(0, g.broken).map((s) => s.id), best: g.best, eruptions: g.eruptions, age: g.age, bombs: g.bombs, bigs: g.bigs, tree: g.tree, run: g.run } }));
    play.saved = true;
  } catch { play.saved = false; }
}
export const did = (...what: string[]) => { for (const w of what) if (!play.did.includes(w)) play.did.push(w); };
const amount = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0), whole = (x: unknown) => Math.floor(amount(x));
/** Reads a saved game. Null if it can't be one. */
export function read(text: string | null): { g: R.Game; at: number; played: number; log: string[]; did: string[] } | null {
  try {
    const f = JSON.parse(text ?? 'null'); if (f?.game !== 'eruption-day-grow' || f.version !== VERSION || typeof f.g?.heat !== 'number') return null;
    const { N } = play, g = R.newGame(N), words = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []), each = (list: { id: string }[], from: unknown, into: number[], fix = amount) => list.forEach((r, k) => { into[k] = fix((from as Record<string, unknown> | undefined)?.[r.id]); });
    g.heat = amount(f.g.heat); g.ash = amount(f.g.ash); g.magma = whole(f.g.magma); g.best = amount(f.g.best); g.eruptions = whole(f.g.eruptions); g.age = amount(f.g.age); g.bigs = whole(f.g.bigs); g.run = amount(f.g.run);
    g.broken = 1 + Math.max(-1, ...words(f.g.sky).map((id) => N.sky.findIndex((s) => s.id === id)));
    each(N.rows, f.g.rows, g.rows); each(N.rows, f.g.bought, g.bought, whole); each(N.diggers, f.g.dig, g.dig); each(N.diggers, f.g.dug, g.dug, whole); each(N.materials, f.g.ore, g.ore); each(N.materials, f.g.blocks, g.blocks);
    const most = N.body.each * N.materials.length; g.wide = Math.min(most, whole(f.g.wide)); g.tall = Math.min(most - g.wide, whole(f.g.tall));
    g.bombs = (Array.isArray(f.g.bombs) ? f.g.bombs : []).map(whole).filter((n: number) => n > 0).slice(-N.bombs.most); g.tree = words(f.g.tree).filter((id, i, all) => N.tree.some((t) => t.id === id) && all.indexOf(id) === i);
    return { g, at: amount(f.at), played: amount(f.played), log: words(f.log), did: words(f.did) };
  } catch { return null; }
}
export function load(now = Date.now()) {
  let s = null; try { const text = localStorage.getItem(SAVE); s = read(text); if (text && !s) localStorage.setItem(ASIDE, text); /* kept, never thrown away */ } catch { /* start fresh */ }
  if (!s) return restart(); restart(s.g, s.played, s.log, s.did); play.wall = s.at || now; catchUp(now);
}
/** Lets the time since the last look at the clock pass, all at once. Past the first minute away it grows and digs at the away rate (rules.away). A clock set back counts as no time. */
export function catchUp(now = Date.now()) {
  const { g, N } = play, s = (now - play.wall) / 1000; play.wall = now; if (!(s > 0) || R.isOver(g, N)) return;
  const rows = [...g.rows], ore = [...g.ore], heat = g.heat, share = R.awayShare(N, s); R.away(g, N, s);
  if (s < 60 || g.heat - heat < 1) return;
  const grew = N.rows.map((_, k) => ({ k, n: Math.floor(g.rows[k]) - Math.floor(rows[k]) })).filter((x) => x.n > 0).reverse(), dug = N.materials.map((_, m) => ({ m, n: Math.floor(g.ore[m] - ore[m]) })).filter((x) => x.n > 0).reverse();
  // Two looks away in a row are told as one.
  const was = play.back, add = <T extends { n: number }>(list: T[], old: T[] | undefined, same: (a: T, b: T) => boolean) => list.map((x) => ({ ...x, n: x.n + (old?.find((y) => same(x, y))?.n ?? 0) }));
  play.back = { seconds: s + (was?.seconds ?? 0), share: (s * share + (was ? was.seconds * was.share : 0)) / (s + (was?.seconds ?? 0)), heat: g.heat - heat + (was?.heat ?? 0), rows: add(grew, was?.rows, (a, b) => a.k === b.k), ore: add(dug, was?.ore, (a, b) => a.m === b.m) };
  write(`AWAY ${F.clock(s)}${share < 1 ? `, at ${Math.round(N.away.rate * 100)}% speed after the first ${F.clock(N.away.after)}` : ''}: +${count(g.heat - heat)} heat${grew.length ? `, +${grew.map((x) => several(N, 'rows', x.k, x.n)).join(', +')}` : ''}${dug.length ? `, dug ${dug.map((x) => `${count(x.n)} ${MATERIAL[N.materials[x.m].id].ore.toLowerCase()}`).join(', ')}` : ''}`); save();
}
const hop = (what: string) => { play.fresh = { what, at: 0 }; };

export function buy(l: Line, k: number): boolean {
  const { g, N } = play, own = l === 'rows' ? g.rows : g.dig, first = own[k] < 1, n = R.buy(g, N, l, k); if (!n) return false;
  did(l === 'dig' ? 'digger' : k ? 'row' : 'chicken'); play.back = null; hop(`${l}.${k}`); play.sounds.push(first ? 'new' : 'buy'); play.pops.push({ at: `${l}.${k}`, words: `+${count(n)}` });
  write(`bought ${several(N, l, k, n)}${first ? ', the first' : ''}, ${l === 'rows' ? `${count(g.heat)} heat` : `${count(g.ash)} ash`} left`); save(); return true;
}
export function stoke(): boolean { const { g, N } = play; if (play.show || R.isOver(g, N)) return false; const n = R.stoke(g, N); play.taps.stoke++; did('stoke'); play.sounds.push('stoke'); play.pops.push({ at: 'volcano', words: `+${few(n)}` }); return true; }
export function dig(m: number): boolean { const { g, N } = play; if (R.isOver(g, N)) return false; const n = R.digUp(g, N, m); if (!n) return false; play.taps.dig++; did('dig'); hop(`seam.${m}`); play.sounds.push('dig'); play.pops.push({ at: `seam.${m}`, words: `+${few(n)}` }); return true; }
export function pick(i: number): boolean { const n = R.pick(play.g, i); if (!n) return false; did('pick'); play.sounds.push('pick'); play.pops.push({ at: 'rock', words: `+${count(n)} Ash` }); write(`picked up a hot rock, +${count(n)} ash`); return true; }
export function build(): boolean {
  const { g, N } = play, m = R.nextMaterial(g, N); if (!R.build(g, N)) return false;
  did('build'); hop('body'); play.sounds.push('build'); write(`built course ${R.courses(g)}, of ${MATERIAL[N.materials[m].id].name.toLowerCase()}. Fits ${count(R.sizeOf(g, N))}, holds ${count(R.strength(g, N))}`); save(); return true;
}
export function forge(m: number): boolean { const { g, N } = play, n = R.forge(g, N, m); if (!n) return false; did('forge'); hop('forge'); play.sounds.push('forge'); write(`forged ${count(n)} ${MATERIAL[N.materials[m].id].name.toLowerCase()}, ${count(g.heat)} heat left`); save(); return true; }
export function grow(id: string): boolean { const { g, N } = play; if (!R.growTree(g, N, id)) return false; did('tree'); play.sounds.push('tree'); write(`grew ${TREE[id].name} on the tree, ${g.magma} magma left`); save(); return true; }
function shown(r: R.Report, was: { broken: number; wide: number; tall: number; age: number; rows: number[] }, seconds: number) {
  const { N } = play; play.show = { at: 0, seconds, report: r, broken: was.broken, wide: was.wide, tall: was.tall, rows: was.rows }; play.news = []; play.back = null; play.sounds.push(r.big ? 'big' : 'erupt');
  write(`${r.big ? 'THE BIG ONE' : 'ERUPTED'} ${F.height(r.height)}${was.age < 9e5 ? ` after ${F.clock(was.age)}` : ''}: ${count(r.load)} ${r.big ? 'of everything' : 'chickens'} and ${count(r.pressure)} heat went in. ${r.big ? `+${r.magma} magma` : `+${count(r.ash)} ash`}`);
  if (r.broke !== null) write(`BROKE ${SKY[N.sky[r.broke].id].the}`); save();
}
export function erupt(): boolean {
  const { g, N } = play; if (play.show) return false; const was = { broken: g.broken, wide: g.wide, tall: g.tall, age: g.age, rows: [...g.rows] }, r = R.erupt(g, N); if (!r) return false;
  did('erupt'); shown(r, was, N.show.seconds); return true;
}
export function bigOne(): boolean {
  const { g, N } = play; if (play.show) return false; const was = { broken: g.broken, wide: g.wide, tall: g.tall, age: g.run, rows: [...g.rows] }, r = R.bigOne(g, N); if (!r) return false;
  did('big'); shown(r, was, N.show.seconds * 1.6); return true;
}
/** How long after Erupt a press does nothing, in seconds: the second half of a double tap lands on the volcano. */
const GRACE = 0.6;
/** A press on the volcano hurries an eruption to its end, but never one that breaks something, and never a Big One: those always play out. */
export function hurry() { const s = play.show, end = s ? s.seconds * 0.8 : 0; if (s && s.report.broke === null && !s.report.big && s.at >= GRACE && s.at < end) s.at = end; }
/** Lets a moment pass on the page. Nothing stops for an eruption. */
export function step(dt: number) {
  const { g, N, show } = play; play.fresh.at += dt; if (!R.isOver(g, N)) { play.played += dt; R.pass(g, N, dt); }
  if (show && (show.at += dt) >= show.seconds) { play.show = null; if (show.report.broke !== null) play.news = [show.report.broke]; save(); }
}
export { nameOf };
