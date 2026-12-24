/**
 * Everything the ash loop's page shares: the game, what is in the hand and in the air, and the eruption being watched.
 * No drawing and no page here, so the tests can play it. The rules are in ../rules.ts; this adds places and time.
 */
import * as R from '../rules';
import { numbers } from '../numbers';
import { beachZ, mountain, slope } from '../../page/layout';
import * as F from '../../page/format';
import { SKY } from '../../page/words';
import { load as open, store } from './store';
import { several, stepWords } from './words';

export interface V { x: number; y: number; z: number }
/** Something in the air. `free` was counted when it left a helper's hands. */
export interface Flight { thing: R.Thing; at: number; seconds: number; from: V; to: V; high: number; in: boolean; great: boolean; free: boolean }
/** Something lying on the beach, or still rolling there. */
export interface Loose { thing: R.Thing; x: number; z: number; from: V; at: number; seconds: number }
export interface Show { at: number; seconds: number; report: R.Report; had: number; broken: number }
export type Sound = 'pull' | 'throw' | 'in' | 'great' | 'miss' | 'back' | 'sling' | 'buy' | 'helper';

/** The island never gets bigger here: two plots' worth of land, with the beach in front. */
export const LAND = 2, M = mountain(0), PILE: V = { x: 0, y: 0.2, z: beachZ(LAND) - 0.5 }, SLING: V = { x: 0, y: 1.15, z: PILE.z - 3.4 }, MOUTH: V = { x: M.x, y: M.height, z: M.z };
/** How wide the pile looks for this much ash. Every purchase has to show. */
export const pileSize = (ash: number) => (ash <= 0 ? 0.4 : Math.min(2.3, 0.55 + 0.17 * ash ** 0.36));

export const play = {
  g: null as never as R.Game, N: numbers(), show: null as Show | null,
  hand: null as { things: R.Thing[]; loose: boolean; at: V; sling: boolean } | null,
  flying: [] as Flight[], loose: [] as Loose[],
  /** How far up the mountain each helper is, 0 to 1, and the wait before the next throw. */
  helpers: {} as Record<string, { up: number; wait: number }>,
  /** Ash raining into the pile after an eruption. */
  fall: null as { at: number; from: number } | null,
  /** What just broke, until the next throw. */
  news: [] as string[],
  played: 0, log: [] as string[], seen: new Set<string>(), speed: 1, paused: false,
  round: { pulls: 0, missed: 0, began: 0 }, /** Misses in a row, for the hint. */ misses: 0,
  /** How long ago the last one went in, and whether it was a perfect one: the crater flares. */
  flare: { at: 99, great: false }, streak: 0,
  /** Things that just happened: to be heard, and to be seen by the page. */
  sounds: [] as { what: Sound; n: number }[], pops: [] as { at: V; words: string }[], saved: true,
};
const say = (what: Sound, n = 1) => { play.sounds.push({ what, n }); };
export const write = (words: string) => { play.log.push(`${F.clock(play.played).padStart(6)}  ${words}`); if (play.log.length > 800) play.log.shift(); };
export const logText = () => [`Eruption Day, the ash version. Played ${F.clock(play.played)}, ${play.g.eruptions} eruptions, ${play.g.broken} of ${play.N.sky.length} broken.`, ...play.log].join('\n');

/** The places beside the pile, nearest first. */
const spot = (i: number) => ({ x: (i % 2 ? 1 : -1) * (1.9 + (Math.floor(i / 2) % 3) * 0.75), z: PILE.z - 0.5 + (Math.floor(i / 6) % 3) * 0.75 });
const free = () => { let i = 0; while (i < 40 && play.loose.some((l) => Math.hypot(l.x - spot(i).x, l.z - spot(i).z) < 0.3)) i++; return spot(i); };
const lay = (thing: R.Thing, from: V, seconds = 0) => { const at = free(); play.loose.push({ thing, ...at, from, at: 0, seconds }); };

export function restart(g: R.Game = R.newGame(play.N), played = 0, log: string[] = [], seen: string[] = []) {
  Object.assign(play, { g, played, log, seen: new Set(seen), show: null, hand: null, flying: [], loose: [], helpers: {}, fall: null, news: [], round: { pulls: 0, missed: 0, began: played }, misses: 0, streak: 0 });
  for (const t of g.loose) lay(t, { ...PILE }); g.loose = [];
}
export function save() {
  const { g, N } = play;
  // Whatever is in the hand or the air is safe on the beach if the page closes.
  const g2 = { ...g, loose: [...play.loose.map((l) => l.thing), ...(play.hand?.things ?? []), ...play.flying.filter((f) => !f.free).map((f) => f.thing)] };
  play.saved = store({ g: g2, played: play.played, log: play.log, seen: [...play.seen] }, N);
}
export function load() { const s = open(play.N); if (s) restart(s.g, s.played, s.log, s.seen); else restart(); }

/** Something is happening that a throw or a purchase has to wait for. */
export const busy = () => !!play.show || R.isOver(play.g, play.N);
/** Takes the newest thing out of the pile. False if there isn't enough ash. */
export function pull(at: V): boolean {
  if (busy() || play.hand) return false;
  const { g, N } = play, things = R.make(g, N); if (!things.length) return false;
  play.fall = null; play.hand = { things, loose: false, at: { ...at }, sling: !!N.things[things[0]].sling }; say('pull', things.length); return true;
}
/** Picks up something that rolled back. */
export function pick(l: Loose): boolean {
  if (busy() || play.hand) return false;
  play.loose.splice(play.loose.indexOf(l), 1); play.hand = { things: [l.thing], loose: true, at: { x: l.x, y: 0.3, z: l.z }, sling: !!play.N.things[l.thing].sling }; say('pull'); return true;
}
/** Let go without a throw: back into the pile, or back on the beach. Nothing is lost. */
export function drop() {
  const h = play.hand; if (!h) return; play.hand = null;
  for (const t of h.things) if (h.loose) lay(t, h.at, 0.3); else R.unmake(play.g, play.N, t);
  say('back');
}
/** Where a throw comes down. `off` is how far to the side of the crater's middle, `power` 1 reaches it. */
export function landing(off: number, power: number, sling: boolean, from: V): { to: V; in: boolean; great: boolean } {
  const { N } = play, mouth = sling ? N.slingshot.mouth : N.throw.mouth;
  if (power >= 1 && Math.abs(off) <= mouth) return { to: { x: M.x + off * 0.55, y: M.height - 0.7, z: M.z }, in: true, great: Math.abs(off) <= N.throw.great };
  const x = M.x + Math.max(-5, Math.min(5, off)), z = power >= 1 ? M.z + M.crater * 0.9 : from.z + (M.z + M.crater - from.z) * Math.max(0.25, power * 0.92);
  return { to: { x: power >= 1 ? x : from.x + (x - from.x) * power, y: slope(M, x, z) + 0.1, z }, in: false, great: false };
}
/** Lets go of what's in the hand toward the crater. */
export function fling(off: number, power: number) {
  const h = play.hand; if (!h) return; play.hand = null;
  const { N } = play, n = h.things.length, how = h.sling ? N.slingshot : N.throw; play.round.pulls++; play.news = [];
  h.things.forEach((thing, i) => {
    const side = (i - (n - 1) / 2) * N.throw.spread, from = { ...h.at, x: h.at.x + side };
    play.flying.push({ thing, at: -i * 0.07, seconds: how.flight, from, high: how.high, free: false, ...landing(off + side, power, h.sling, from) });
  });
  play.seen.add(h.sling ? 'sling' : 'throw'); say(h.sling ? 'sling' : 'throw', n);
}
function land(f: Flight, quiet = false) {
  if (f.in) {
    if (!f.free) { R.enter(play.g, f.thing); play.misses = 0; play.streak++; if (f.great && !quiet) play.pops.push({ at: { ...MOUTH, y: MOUTH.y + 1 }, words: 'Perfect!' }); }
    play.flare = { at: 0, great: f.great && !f.free }; if (!quiet) say(f.great && !f.free ? 'great' : 'in', play.streak);
  } else { play.misses++; play.streak = 0; play.round.missed++; lay(f.thing, f.to, quiet ? 0 : play.N.throw.roll); if (!quiet) say('miss'); }
}
/** The next thing would break if it erupted now. */
export const reaches = () => { const t = R.next(play.g, play.N); return !!t && R.heightNow(play.g, play.N) >= t.height; };
/** Nothing left to throw, and nothing on its way. */
export const empty = () => { const { g, N } = play; return !play.hand && !play.flying.length && !play.loose.length && g.ash < N.things[R.newest(g, N)].ash; };

export function erupt(): boolean {
  const { g, N } = play; if (busy()) return false;
  if (play.hand) drop();
  for (const f of play.flying.splice(0)) land(f, true);
  const had = g.ash, broken = g.broken, r = R.erupt(g, N); if (!r) return false;
  play.seen.add('erupt'); play.news = []; play.fall = null; play.streak = 0;
  play.show = { at: 0, seconds: N.show.seconds + 0.6 * Math.max(0, r.broke.length - 1), report: r, had, broken };
  const { pulls, missed, began } = play.round, went = R.thingsOf(N).filter((t) => r.went[t]).map((t) => several(r.went[t], t)).join(', ');
  write(`ERUPTED ${F.height(r.height)} with ${went}. ${pulls} throws, ${missed} missed, ${Math.round(play.played - began)} s. +${r.back} ash${r.prize ? ` and +${r.prize} for the prize` : ''} = ${g.ash}${had ? ` (${had} kept back)` : ''}`);
  for (const i of r.broke) write(`BROKE ${SKY[N.sky[i].id].the}`);
  save(); return true;
}
/** A press hurries an eruption along, but never past something breaking. */
export function hurry() { const s = play.show; if (s && !s.report.broke.length && play.seen.has('hurry') && s.at < s.seconds * 0.8) s.at = s.seconds * 0.8; }
export function buy(t: R.Trunk): boolean {
  const { g, N } = play, s = R.step(g, N, t); if (busy() || !s || !R.buy(g, N, t)) return false;
  play.fall = null; play.seen.add('buy'); write(`bought ${stepWords(N, s.id, s.power).name} for ${s.price}, ${g.ash} ash left`); say(s.id === 'helper' || s.id === 'second' ? 'helper' : 'buy'); save(); return true;
}
/** The ash to show: what an eruption pays is still in the air until it has rained down. */
export const ashNow = () => { const { g, show, fall, N } = play; return show ? show.had : fall ? Math.round(fall.from + (g.ash - fall.from) * Math.min(1, fall.at / N.show.fall)) : g.ash; };
/** Where a helper is on the way up. */
export const helperAt = (i: number, up: number): V => { const side = i ? 1 : -1, x = side * (2.6 - 1.7 * up), z = PILE.z - 2.4 + (M.z + 1.15 - PILE.z + 2.4) * up; return { x, y: slope(M, x, z), z }; };

export function step(dt: number) {
  const { g, N, show } = play;
  if (R.isOver(g, N) && !show) { play.fall = null; return; }
  play.played += dt; play.flare.at += dt;
  if (show) {
    show.at += dt; if (show.at < show.seconds) return;
    play.show = null; play.seen.add('hurry'); play.fall = { at: 0, from: show.had }; play.round = { pulls: 0, missed: 0, began: play.played };
    play.news = show.report.broke.map((i) => N.sky[i].id); save(); return;
  }
  if (play.fall && (play.fall.at += dt) >= N.show.fall) play.fall = null;
  for (const l of play.loose) l.at = Math.min(l.seconds, l.at + dt);
  for (const f of [...play.flying]) { f.at += dt; if (f.at >= f.seconds) { play.flying.splice(play.flying.indexOf(f), 1); land(f); } }
  // Helpers set off with the first throw of the round.
  const on = play.round.pulls > 0 || R.heat(g, N) > 0;
  R.thingsOf(N).forEach((t, i) => {
    const h = (play.helpers[t] ??= { up: 0, wait: 0 });
    if (!(on && g.baskets[t] > 0)) { h.up = Math.max(0, h.up - dt / N.helpers.walk); return; }
    if (h.up < 1) { h.up = Math.min(1, h.up + dt / N.helpers.walk); return; }
    h.wait += dt; if (h.wait < N.helpers.every) return;
    h.wait = 0; if (R.tip(g, t)) { const from = helperAt(i, 1); play.flying.push({ thing: t, at: 0, seconds: 0.5, from: { ...from, y: from.y + 1.2 }, to: { x: M.x, y: M.height - 0.7, z: M.z }, high: 1.1, in: true, great: false, free: true }); }
  });
}
