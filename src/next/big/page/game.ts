/** Everything the page shares: the game, the eruption being watched, the run log and the save. The rules are in ../rules.ts. */
import * as F from '../../page/format';
import { numbers } from '../numbers';
import * as R from '../rules';
import { NAME, several, SKY } from './words';

/** The island's size, in plots: room for the buildings round the pile. */
export const LAND = 6;
/** The Windows app keeps everything whose name starts with "eruption-day-new". The other versions' saves are never read or written here. */
export const SAVE = 'eruption-day-new-big-1', ASIDE = 'eruption-day-new-big-aside', NUMBERS = 'eruption-day-new-big-numbers';
/** The version before this one, still played at /people. A player's first visit here carries on from it. It is only ever read. */
export const PEOPLE = 'eruption-day-new-people-1';
/** Raise this if the save's shape changes, add an upgrade step to read(), and keep an old save in tests/saves/. */
export const VERSION = 1;
export interface Show { at: number; seconds: number; report: R.Report; /** How many of `goals` were behind them before it. */ broken: number; goals: R.Goal[]; flags: number }
export type Sound = 'erupt' | 'big' | 'home' | 'machine' | 'move';
export const play = {
  g: null as never as R.Game, N: numbers(), show: null as Show | null,
  /** Ash still raining down: the counter climbs, and it can be spent already. */
  fall: null as { at: number; amount: number } | null,
  news: [] as { id: string; back: number; first: boolean }[], /** How far the Big One's button has been held, from 0 to 1. */ hold: 0, played: 0, log: [] as string[], speed: 1, paused: false, since: 0, saved: true,
  /** Bought just now, so it can hop. */
  fresh: { thing: '' as R.Thing | '', at: 9 }, sounds: [] as Sound[], pops: [] as string[],
  /** What the player has done at least once, or skipped: the first steps (first.ts) go by this, and it is saved. */ did: [] as string[],
};
export const write = (words: string) => { play.log.push(`${F.clock(play.played).padStart(6)}  ${words}`); if (play.log.length > 800) play.log.shift(); };
export const logText = () => [`Eruption Day, the Big One. Played ${F.clock(play.played)}, ${play.g.eruptions} eruptions, ${play.g.bigs} Big Ones, ${play.g.broken} of ${play.N.sky.length} broken.`, ...play.log].join('\n');
export function restart(g: R.Game = R.newGame(play.N), played = 0, log: string[] = [], did: string[] = []) { Object.assign(play, { g, played, log, did, show: null, fall: null, news: [], hold: 0, since: 0, fresh: { thing: '', at: 9 }, sounds: [], pops: [] }); }

export function save() {
  const { g, show, N } = play, r = show?.report, paid = structuredClone(g); if (r) R.collect(paid, r); // an eruption cut short still pays
  try { localStorage.setItem(SAVE, JSON.stringify({ game: 'eruption-day-big', version: VERSION, g: { ...paid, broken: undefined, under: undefined, sky: N.sky.slice(0, g.broken).map((s) => s.id), then: N.sky.slice(0, g.under).map((s) => s.id) }, played: play.played, log: play.log, did: play.did })); play.saved = true; } catch { play.saved = false; }
}
export const did = (...what: string[]) => { for (const w of what) if (!play.did.includes(w)) play.did.push(w); };
const amount = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
/** Reads a saved game, from this version or from the one before. Null if it can't be one. */
export function read(text: string | null): { g: R.Game; played: number; log: string[]; did: string[] } | null {
  try {
    const f = JSON.parse(text ?? 'null'); if ((f?.game !== 'eruption-day-big' && f?.game !== 'eruption-day-people') || f.version !== (f.game === 'eruption-day-people' ? 1 : VERSION) || typeof f.g?.ash !== 'number') return null;
    const { N } = play, g = R.newGame(N), ids = N.sky.map((s) => s.id) as string[], people = f.game === 'eruption-day-people', upTo = (x: unknown) => 1 + Math.max(-1, ...(Array.isArray(x) ? x : []).map((id) => ids.indexOf(String(id)))), whole = (x: unknown) => Math.floor(amount(x));
    g.ash = amount(f.g.ash); g.best = amount(f.g.best); g.eruptions = Math.floor(amount(f.g.eruptions)); g.broken = upTo(f.g.sky);
    for (const a of R.animalsOf(N)) { g.homes[a] = Math.floor(amount(f.g.homes?.[a])); g.pile[a] = amount(f.g.pile?.[a]); }
    for (const m of R.machinesOf(N)) g.machines[m] = Math.floor(amount(f.g.machines?.[m]));
    for (const x of R.giftsOf(N)) g.gifts[x] = Math.min(1, whole(f.g.gifts?.[x]));
    g.stone = amount(f.g.stone); g.magma = Math.floor(amount(f.g.magma)); g.heat = amount(f.g.heat); g.quiet = amount(f.g.quiet); g.huts = whole(f.g.huts);
    if (people) {
      // Everything comes along. Everyone their huts brought stays, and gifts bought more than once there give their Magma back: the second cost 2, the third 3, and so on.
      g.guests = g.huts; g.high = g.best; for (const x of ['startle', 'embers', 'quiet'] as const) for (let n = Math.min(99, whole(f.g.gifts?.[x])); n > 1; n--) g.magma += n;
    } else {
      g.guests = whole(f.g.guests); g.high = amount(f.g.high); g.bigs = whole(f.g.bigs); g.flags = whole(f.g.flags); g.under = Math.min(g.broken, upTo(f.g.then));
      g.left = (Array.isArray(f.g.left) ? f.g.left : []).filter((x: R.Left) => x?.id in N.left && amount(x.height) > 0).map((x: R.Left) => ({ id: x.id, height: amount(x.height), back: whole(x.back) })); g.down = Math.min(g.left.length, whole(f.g.down));
    }
    let left = R.people(g, N); for (const j of R.jobsOf(N)) if (R.jobOpen(g, N, j)) { g.jobs[j] = Math.min(left, Math.floor(amount(f.g.jobs?.[j]))); left -= g.jobs[j]; } R.settle(g, N);
    if (!g.homes.chickens) g.ash = Math.max(g.ash, N.start.ash); // never left with no way on
    const words = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
    return { g, played: amount(f.played), log: words(f.log), did: words(f.did) };
  } catch { return null; }
}
export function load() {
  let s = null; try { const text = localStorage.getItem(SAVE); s = read(text); if (text && !s) localStorage.setItem(ASIDE, text); /* kept, never thrown away */ if (!text) { s = read(localStorage.getItem(PEOPLE)); if (s) s.log.push('        CAME OVER from the people version'); } } catch { /* start fresh */ }
  if (s) restart(s.g, s.played, s.log, s.did); else restart();
}

export function buy(t: R.Thing): boolean {
  const { g, N } = play, cost = R.price(g, N, t), coin = R.coinOf(N, t); if (R.isOver(g, N) || !R.buy(g, N, t)) return false;
  did(...(t === 'chickens' ? (play.did.includes('erupt') ? ['chickens', 'more'] : ['chickens']) : coin === 'stone' ? ['machine'] : coin === 'magma' ? ['gift'] : []));
  play.news = []; play.fresh = { thing: t, at: 0 }; play.sounds.push(coin === 'ash' ? 'home' : 'machine');
  write(`bought ${NAME[t].name} ${R.owned(g, N, t)} for ${F.count(cost)} ${coin}, ${F.count(g[coin])} left`); save(); return true;
}
/** Moves one person. The log only notes it once they've settled, at the next eruption. */
export function move(j: R.Job, by: 1 | -1): boolean {
  const was = { ...play.g.jobs }, ok = R.move(play.g, play.N, j, by); if (!ok) return false;
  play.sounds.push('move'); for (const k of ['dig', 'stoke'] as const) if (play.g.jobs[k] > was[k]) did(k); return true;
}
export function erupt(): boolean {
  const { g, N } = play; if (play.show) return false;
  const broken = R.passed(g), goals = R.goals(g, N), flags = g.flags, r = R.erupt(g, N); if (!r) return false;
  play.show = { at: 0, seconds: N.show.seconds + 0.6 * Math.max(0, r.broke.length - 1), report: r, broken, goals, flags }; play.news = []; play.sounds.push('erupt');
  if (play.did.includes('machine')) did('choose'); did('erupt', ...(r.broke.length ? ['break'] : []));
  write(`ERUPTED ${F.height(r.height)} after ${Math.round(play.since)} s (${R.jobsOf(N).map((j) => `${g.jobs[j]} ${j}`).join(', ')}) with ${R.animalsOf(N).filter((a) => r.went[a]).map((a) => several(r.went[a], a)).join(', ')}. +${F.count(r.back)} ash${r.prize ? ` and +${F.count(r.prize)} for the prize` : ''}${r.stone ? ` and +${F.count(r.stone)} stone` : ''}, ${F.count(g.ash)} was unspent`);
  for (const i of r.broke) write(`BROKE ${SKY[goals[i].id].the}`);
  play.since = 0; save(); return true;
}
/** Throws in everything (rules.ts, `bigOne`). */
export function bigOne(): boolean {
  const { g, N } = play; if (play.show) return false;
  const broken = R.passed(g), goals = R.goals(g, N), flags = g.flags, r = R.bigOne(g, N); if (!r) return false; const { had } = r;
  play.show = { at: 0, seconds: N.show.big + 0.8 * Math.max(0, r.broke.length - 1), report: r, broken, goals, flags }; play.news = []; play.fall = null; play.hold = 0; play.sounds.push('big'); did('big', ...(r.broke.length ? ['break'] : []));
  write(`BIG ONE ${g.bigs}: ${F.height(r.height)} for ${r.magma} magma. In went ${R.animalsOf(N).filter((a) => had!.homes[a]).map((a) => `${had!.homes[a]} ${NAME[a].name}`).join(', ')}, ${had!.huts} huts, ${R.machinesOf(N).map((m) => `${had!.machines[m]} ${m}`).join(', ')}, ${F.count(had!.ash)} ash, ${F.count(had!.stone)} stone`);
  for (const i of r.broke) write(`BROKE ${SKY[goals[i].id].the}`);
  play.since = 0; save(); return true;
}
export const ashNow = () => { const { g, fall, N } = play; return Math.max(0, g.ash - (fall ? fall.amount * (1 - Math.min(1, fall.at / N.show.fall)) : 0)); };
export function step(dt: number) {
  const { g, N, show } = play;
  if (R.isOver(g, N) && !show) { play.fall = null; return; }
  play.played += dt; play.since += dt; play.fresh.at += dt; if (!show?.report.big) R.grow(g, N, dt); // the coops never stop, not even for an eruption. In a Big One there are none left
  if (play.fall && (play.fall.at += dt) >= N.show.fall) play.fall = null;
  if (show && (show.at += dt) >= show.seconds) {
    const r = show.report; R.collect(g, r); play.show = null; play.fall = r.big ? null : { at: 0, amount: r.back + r.prize }; play.pops.push(r.big ? `+${r.magma} Magma` : `+${F.count(r.back + r.prize)}${r.stone ? ` and ${F.count(r.stone)} Stone` : ''}`); if (r.big) play.fresh = { thing: 'chickens', at: 0 };
    play.news = [...(r.big && g.bigs === 1 ? [{ id: 'big', back: 0, first: true }] : []), ...r.broke.map((i) => ({ id: show.goals[i].id, back: show.goals[i].left?.back ?? 0, first: !show.flags }))]; save();
  }
}
