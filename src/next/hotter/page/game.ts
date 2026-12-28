/** Everything the page shares: the game, the eruption being watched, time away, the run log and the save. The rules are in ../rules.ts. */
import * as F from '../../page/format';
import { numbers } from '../numbers';
import * as R from '../rules';
import { count, DIGGER, few, FUEL, MATERIAL, several, SKY, TREE } from './words';

/** Its own save. No other version's save is read or written here. */
export const SAVE = 'eruption-day-new-hotter-1', ASIDE = 'eruption-day-new-hotter-aside', NUMBERS = 'eruption-day-new-hotter-numbers';
/** Raise this if the save's shape changes, add an upgrade step to read(), and keep an old save in tests/saves/. New fuels, diggers, materials, branches and things in the sky need no step: they are saved by name. */
export const VERSION = 1;
/** The eruption being watched: how the mountain stood before it, so the picture can show it burn, throw and drown. */
export interface Show { at: number; seconds: number; report: R.Report; broken: number; courses: number; fuel: number; on: number; /** The new mountain, that the old one lies under. */ next: number }
export interface Away { seconds: number; /** The share of that time that counted. */ share: number; heat: number; ore: { m: number; n: number }[] }
export type Sound = 'buy' | 'new' | 'dig' | 'stoke' | 'build' | 'forge' | 'erupt' | 'tree' | 'wreck' | 'lava' | 'hard';
export const play = {
  g: null as never as R.Game, N: numbers(), show: null as Show | null, /** What it gained while the page was shut or hidden. */ back: null as Away | null, /** The eruption just watched, until its news is put away. */ news: null as R.Report | null,
  played: 0, log: [] as string[], speed: 1, paused: false, saved: true, /** The clock when time last passed, in milliseconds. */ wall: 0,
  /** What changed just now, so its picture can hop: 'fuel', 'dig.0', 'body', 'seam.1'. */ fresh: { what: '', at: 9 }, sounds: [] as Sound[], pops: [] as { at: string; words: string }[],
  /** What the player has done at least once, or skipped: the first steps (first.ts) go by this, and it is saved. */ did: [] as string[],
  /** Presses not yet written into the log. */ taps: { stoke: 0, dig: 0 }, /** How far the Erupt button has been held, 0 to 1. */ hold: 0, /** The test scene is showing every shape. */ shapes: false, /** How far in the picture can be brought. */ zoomMost: 3,
  /** The absence going on now: seconds the page has been shut or hidden since it was last really seen. Saved, so shutting a hidden page halfway starts no new one. */ gone: 0, /** The page was hidden at some point since time last passed. */ hid: false, /** Seconds it has been open and in view since the last catch-up. */ seen: 0,
};
const LOG = 2000;
const line = (words: string) => { play.log.push(`${F.clock(play.played).padStart(6)}  ${words}`); if (play.log.length > LOG) play.log.shift(); };
/** Presses are written as one line, when the next thing happens. */
export const write = (words: string) => { const { stoke, dig } = play.taps; if (stoke + dig > 0) { line(`pressed the volcano ${stoke} times and dug ${dig} times`); play.taps = { stoke: 0, dig: 0 }; } line(words); };
export const logText = () => { const { g, N } = play; return [`Eruption Day, Hotter (Eruption v4). Played ${F.clock(play.played)}, ${g.eruptions} eruptions, ${g.broken} of ${N.sky.length} broken.`, now(), ...play.log].join('\n'); };
export const road = () => { const { g, N } = play; return g.fuel < 0 ? 'nothing yet' : several(FUEL[N.fuels[g.fuel].id], g.on); };
/** How things stand, for the top of the log. */
export const now = () => { const { g, N } = play; return `Now: ${count(g.heat)} of the ${count(R.holds(g, N))} heat its walls hold (+${few(R.heatRate(g, N))}/s), ${count(g.ash)} ash, ${g.magma} magma. On the road: ${road()}. ${g.courses} courses. Diggers: ${N.diggers.map((d, k) => (g.dig[k] ? several(DIGGER[d.id], g.dig[k]) : '')).filter(Boolean).join(', ') || 'none'}. Tree: ${g.tree.map((id) => TREE[id].name).join(', ') || 'none'}.`; };
export function restart(g: R.Game = R.newGame(play.N), played = 0, log: string[] = [], did: string[] = []) { Object.assign(play, { g, played, log, did, show: null, back: null, news: null, wall: Date.now(), fresh: { what: '', at: 9 }, sounds: [], pops: [], taps: { stoke: 0, dig: 0 }, gone: 0, hid: false, seen: 0, hold: 0 }); }

const byId = (list: { id: string }[], n: number[]) => Object.fromEntries(list.map((r, k) => [r.id, n[k]]));
export function save() {
  const { g, N } = play, m = (n: number[]) => byId(N.materials, n);
  try {
    localStorage.setItem(SAVE, JSON.stringify({ game: 'eruption-day-hotter', version: VERSION, at: play.wall, played: play.played, log: play.log, did: play.did, gone: play.gone,
      g: { heat: g.heat, ash: g.ash, magma: g.magma, fuel: N.fuels[g.fuel]?.id ?? '', on: g.on, dig: byId(N.diggers, g.dig), ore: m(g.ore), blocks: m(g.blocks), old: m(g.old), used: m(g.used), courses: g.courses, sky: N.sky.slice(0, g.broken).map((s) => s.id), best: g.best, hottest: g.hottest, eruptions: g.eruptions, tree: g.tree, age: g.age } }));
    play.saved = true;
  } catch { play.saved = false; }
}
export const did = (...what: string[]) => { for (const w of what) if (!play.did.includes(w)) play.did.push(w); };
const amount = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0), whole = (x: unknown) => Math.floor(amount(x));
/** Reads a saved game. Null if it can't be one. */
export function read(text: string | null): { g: R.Game; at: number; played: number; log: string[]; did: string[]; gone: number } | null {
  try {
    const f = JSON.parse(text ?? 'null'); if (f?.game !== 'eruption-day-hotter' || f.version !== VERSION || typeof f.g?.heat !== 'number') return null;
    const { N } = play, g = R.newGame(N), words = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []), each = (list: { id: string }[], from: unknown, into: number[], fix = amount) => list.forEach((r, k) => { into[k] = fix((from as Record<string, unknown> | undefined)?.[r.id]); });
    for (const k of ['ash', 'best', 'hottest', 'age'] as const) g[k] = amount(f.g[k]); g.magma = whole(f.g.magma); g.eruptions = whole(f.g.eruptions); g.courses = Math.min(R.mostCourses(N), whole(f.g.courses));
    g.broken = 1 + Math.max(-1, ...words(f.g.sky).map((id) => N.sky.findIndex((s) => s.id === id)));
    g.fuel = N.fuels.findIndex((x) => x.id === f.g.fuel); g.on = g.fuel < 0 ? 0 : Math.min(N.road.most, Math.max(1, whole(f.g.on)));
    each(N.diggers, f.g.dig, g.dig, whole); for (const k of ['ore', 'blocks', 'old', 'used'] as const) each(N.materials, f.g[k], g[k]);
    g.tree = words(f.g.tree).filter((id, i, all) => N.tree.some((t) => t.id === id) && all.indexOf(id) === i); g.heat = Math.min(amount(f.g.heat), R.holds(g, N));
    return { g, at: amount(f.at), played: amount(f.played), log: words(f.log), did: words(f.did), gone: amount(f.gone) };
  } catch { return null; }
}
export function load(now = Date.now()) {
  let s = null; try { const text = localStorage.getItem(SAVE); s = read(text); if (text && !s) localStorage.setItem(ASIDE, text); /* kept, never thrown away */ } catch { /* start fresh */ }
  if (!s) return restart(); restart(s.g, s.played, s.log, s.did); play.wall = s.at || now; play.gone = s.gone; catchUp(now, true);
}
/** A page that has been open and in view this long has been seen: the absence is over. A hidden page that wakes for a frame has not. */
const SEEN = 2;
const hidden = () => typeof document !== 'undefined' && !!document.hidden;
if (typeof document !== 'undefined') document.addEventListener?.('visibilitychange', () => { if (document.hidden) play.hid = true; });
/**
 * Lets the time since the last look at the clock pass, all at once. A clock set back counts as no time.
 * It was time away if the page was shut (`shut`), hidden at some point, or gone a minute or more; then the first minute of the absence counts in full and the rest at the away rate (rules.away).
 * An absence may come in many pieces: a hidden page wakes now and then, or is shut halfway. They add up to one, with one full minute, until the page is really seen again (step).
 * A page that is open and in view is never slowed: a short stall there is none of those three.
 */
export function catchUp(now = Date.now(), shut = false) {
  const { g, N } = play, s = (now - play.wall) / 1000; play.wall = now; if (!(s > 0) || R.isOver(g, N)) return;
  const was = play.gone, off = shut || play.hid || play.gone > 0 || s >= N.away.after, share = off ? R.awayShare(N, s, was) : 1, full = off ? Math.min(s, Math.max(0, N.away.after - was)) : s;
  const ore = [...g.ore], blocks = [...g.blocks], heat = g.heat; R.pass(g, N, s, share); if (off) play.gone = was + s; play.seen = 0; play.hid = hidden();
  const dug = N.materials.map((_, m) => ({ m, n: Math.floor(g.ore[m] - ore[m]) + Math.floor(g.blocks[m] - blocks[m]) })).filter((x) => x.n > 0).reverse();
  if (s < 60 || (g.heat - heat < 1 && !dug.length)) { if (off && was < N.away.after) save(); return; }
  // Two looks away in a row are told as one.
  const told = play.back, all = s + (told?.seconds ?? 0);
  play.back = { seconds: all, share: (s * share + (told ? told.seconds * told.share : 0)) / all, heat: g.heat - heat + (told?.heat ?? 0), ore: dug.map((x) => ({ ...x, n: x.n + (told?.ore.find((y) => y.m === x.m)?.n ?? 0) })) };
  write(`AWAY ${F.clock(s)}${share < 1 ? `, at ${Math.round(N.away.rate * 100)}% speed${full >= 1 ? ` after the first ${F.clock(full)}` : ''}` : ''}: +${count(g.heat - heat)} heat${dug.length ? `, dug ${dug.map((x) => `${count(x.n)} ${MATERIAL[N.materials[x.m].id].ore.toLowerCase()}`).join(', ')}` : ''}`); save();
}
const hop = (what: string) => { play.fresh = { what, at: 0 }; };

export function send(k: number): boolean {
  const { g, N } = play, first = k !== g.fuel, rate = R.heatRate(g, N), n = play.show ? 0 : R.buyFuel(g, N, k); if (!n) return false; const name = FUEL[N.fuels[k].id];
  did('fuel', ...(k ? ['hotter'] : [])); play.back = null; hop('fuel'); play.sounds.push(first ? 'new' : 'buy'); play.pops.push({ at: 'road', words: `+${few(R.heatRate(g, N) - rate)} Heat/s` });
  write(`sent ${several(name, n)} up the road${first ? ', the first of this mountain' : ''}, ${count(g.heat)} heat left`); save(); return true;
}
export function hire(k: number): boolean { const { g, N } = play, first = !g.dig[k], n = R.hire(g, N, k); if (!n) return false; did('digger'); hop(`dig.${k}`); play.sounds.push(first ? 'new' : 'buy'); play.pops.push({ at: `dig.${k}`, words: `+${n}` }); write(`hired ${several(DIGGER[N.diggers[k].id], n)}, ${count(g.ash)} ash left`); save(); return true; }
export function stoke(): boolean { const { g, N } = play; if (play.show || R.isOver(g, N)) return false; const n = R.stoke(g, N); play.taps.stoke++; did('stoke'); hop('stoke'); play.sounds.push('stoke'); play.pops.push({ at: 'volcano', words: n > 0 ? `+${few(n)}` : 'Full' }); return true; }
export function dig(m: number): boolean { const { g, N } = play; if (play.show || R.isOver(g, N)) return false; const n = R.digUp(g, N, m); if (!n) return false; play.taps.dig++; did('dig'); hop(`seam.${m}`); play.sounds.push('dig'); play.pops.push({ at: `seam.${m}`, words: `+${few(n)}` }); return true; }
export function build(): boolean {
  const { g, N } = play, m = R.nextMaterial(g, N); if (play.show || !R.build(g, N)) return false;
  did('build'); hop('body'); play.sounds.push('build'); write(`built course ${g.courses}, of ${MATERIAL[N.materials[m].id].name.toLowerCase()}. Holds ${count(R.holds(g, N))}`); save(); return true;
}
export function forge(): boolean { const { g, N } = play, m = R.nextMaterial(g, N), n = play.show ? 0 : R.forge(g, N); if (!n) return false; did('forge'); hop('forge'); play.sounds.push('forge'); write(`melted ${count(n)} ${MATERIAL[N.materials[m].id].name.toLowerCase()}, ${count(g.heat)} heat left`); save(); return true; }
export function grow(id: string): boolean { const { g, N } = play; if (!R.growTree(g, N, id)) return false; did('tree'); play.sounds.push('tree'); write(`grew ${TREE[id].name} on the tree, ${g.magma} magma left`); save(); return true; }
/** The end of this mountain. The rules settle it at once, and the picture then shows it: closing the page halfway loses nothing. */
export function erupt(): boolean {
  const { g, N } = play; if (play.show) return false; const was = { broken: g.broken, courses: g.courses, fuel: g.fuel, on: g.on }, age = g.age, r = R.erupt(g, N); if (!r) return false;
  did('erupt'); play.show = { at: 0, seconds: N.show.seconds, report: r, ...was, next: g.courses }; play.news = null; play.back = null; play.sounds.push('erupt');
  write(`ERUPTED ${F.height(r.height)} after ${F.clock(age)}: ${r.courses} courses and ${count(r.heat)} heat went. +${count(r.ash)} ash, +${r.magma} magma`); if (r.broke !== null) write(`BROKE ${SKY[N.sky[r.broke].id].the}`); save(); return true;
}
/** A press while the lava hardens hurries it to its end. What is thrown and what it breaks always play out. */
export function hurry() { const s = play.show; if (s && s.at / s.seconds > play.N.show.lava + 0.12 && s.at < s.seconds * 0.94) s.at = s.seconds * 0.94; }
/** Lets a moment pass on the page. */
export function step(dt: number) {
  const { g, N, show } = play; play.fresh.at += dt; if (!R.isOver(g, N)) { play.played += dt; if (!show) R.pass(g, N, dt); }
  if (!hidden() && (play.seen += dt) >= SEEN && play.gone > 0) { play.gone = 0; save(); }
  if (!show) return; const p = show.at / show.seconds, q = (show.at += dt) / show.seconds, past = (x: number) => p < x && q >= x;
  if (past(N.show.lava)) play.sounds.push('lava'); if (past(0.9)) play.sounds.push('hard'); if (show.report.broke !== null && past(wreckLands(N))) play.sounds.push('wreck');
  if (q >= 1) { play.show = null; play.news = show.report; save(); }
}
/** When in the show the wreck hits the ground. */
export const wreckLands = (N: typeof play.N) => N.show.lava - 0.04;
