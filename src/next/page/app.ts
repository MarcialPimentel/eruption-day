/** Everything the new game's page shares: the game, the numbers in use and what the player is doing. Its save is its own; the live game's keys are never touched. */
import * as R from '../rules';
import { numbers, withChanges, type Numbers } from '../numbers';
import * as F from '../../game/format';
import { beachZ, land, litterAt } from './layout';
import { FINDS, NODE, SKY, THING } from './words';

export const KEYS = { game: 'eruption-day-new-1', before: 'eruption-day-new-1-before', numbers: 'eruption-day-new-numbers', moments: 'eruption-day-new-moments' };

export interface Runner { thing: R.Thing; plot: number; n: number; spots: number[] }
export interface Show { big: boolean; report: R.Report; before: number; at: number; seconds: number; from: Runner[]; plots: number; hits: number; /** Only watching, from the test scene. */ pretend?: boolean }
export type Carry = { what: 'feed'; plot: number } | { what: 'lift'; plot: number; spot: number } | { what: 'villager'; who: number; from: number | null };
export interface App {
  g: R.Game; N: Numbers; show: Show | null; picked: R.Thing | null; carry: Carry | null; pointer: { x: number; z: number };
  /** The chief on the beach, and where they're heading. */
  chief: { x: number; to: number };
  played: number; log: string[]; done: Set<string>; speed: number; paused: boolean;
  /** The upgrades inside the mountain are open. */
  tree: boolean;
  /** Small words that float up from a place on the island. */
  pops: { x: number; z: number; words: string }[];
  news: { title: string; lines: string[] } | null;
}
/** This build stops after the first ten minutes of the Island. */
export const cut = (N: Numbers): Numbers => ({ ...N, sky: N.sky.slice(0, N.preview.ends) });

export const app: App = {
  g: null as never, N: cut(numbers()), show: null, picked: null, carry: null, pointer: { x: 0, z: 0 }, chief: { x: 0, to: 0 },
  played: 0, log: [], done: new Set(), speed: 1, paused: false, tree: false, pops: [], news: null,
};
/** How high a thing hangs on screen. While a near miss plays, the thing it knocks hasn't dropped yet. */
export const hangs = (i: number, dropped = !app.show || app.show.at > app.show.seconds * 0.8) => {
  const { g, N, show } = app;
  if (i !== g.broken) return N.sky[i].height;
  return R.needs(show && !show.pretend && show.report.near && !dropped ? { ...g, knocks: g.knocks - 1 } : g, N);
};
/** Plots to draw: during the show, the land that is going in. */
export const plotsNow = () => app.show?.plots ?? app.g.plots.length;

export const write = (words: string) => { app.log.push(`${F.clock(app.played).padStart(6)}  ${words}`); if (app.log.length > 1500) app.log.shift(); };
export const logText = () => [`Eruption Day, the new game. Played ${F.clock(app.played)}, ${app.g.eruptions} eruptions, ${app.g.bigOnes} Big Ones, ${app.g.broken} things broken.`, ...app.log].join('\n');

export function restart(g: R.Game = R.newGame(app.N), played = 0, log: string[] = [], done: string[] = []) {
  Object.assign(app, { g, played, log, show: null, carry: null, tree: false, pops: [], news: null, done: new Set(done) });
  app.picked = g.plots.some(Boolean) ? null : 'corn';
  app.chief.x = app.chief.to = 0;
}

const grown = (): Runner[] => app.g.plots.flatMap((p, plot) => (p && (p.pile || R.ready(p)) ? [{ thing: p.thing, plot, n: p.pile, spots: p.spots.flatMap((s, i) => (s >= 1 ? [i] : [])) }] : []));
const island = () => R.thingsOf(app.N).map((t) => [app.g.plots.filter((p) => p?.thing === t).length, t] as const).filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(', ');

export function blow(big: boolean): boolean {
  if (app.show || R.isOver(app.g, app.N)) return false;
  const { g, N } = app, from = grown(), before = g.best, plots = g.plots.length, full = Math.round(R.fullness(g, N) * 100), what = island(), missed = g.fallout.length;
  const report = big ? R.bigOne(g, N) : R.erupt(g, N);
  if (!report) return false;
  app.picked = null; app.carry = null; app.done.add(big ? 'bigOne' : 'erupt');
  app.show = { big, report, before, at: 0, seconds: big ? N.show.bigOne : report.hit !== null ? N.show.hit : N.show.usual, from, plots, hits: g.hits };
  write(`${big ? 'THE BIG ONE' : 'ERUPTED'} ${F.height(report.height)}, ${big ? `+${report.magma} Magma` : `+${F.count(report.ash)} Ash = ${F.count(g.ash)}`}. ${full}% full: ${what}, ${g.villagers.length} villagers${missed ? `, ${missed} left on the beach` : ''}`);
  if (report.broke !== null) write(`BROKE ${SKY[report.broke].the}`); else if (report.hit !== null) write(`hit ${SKY[report.hit].the}, not broken yet`); else if (report.near) write(`near miss: ${SKY[g.broken].the} dropped to ${F.height(R.needs(g, N))}`);
  save(); // an eruption counts even if the page closes during the show
  return true;
}

/** The chief walks along the beach and picks up whatever they pass. */
function walk(seconds: number) {
  const { g, N, chief } = app, plots = g.plots.length;
  if (!R.beachOpen(g, N)) return;
  const l = land(plots), to = Math.min(l.right, Math.max(l.left, chief.to)), far = to - chief.x;
  chief.x += Math.sign(far) * Math.min(Math.abs(far), seconds * 6);
  for (const f of g.fallout) {
    const at = litterAt(f.spot, plots);
    if (Math.abs(at.x - chief.x) > 0.55 || Math.abs(far) < 0.01 && !app.done.has('beach')) continue;
    R.pickUp(g, N, f.spot); app.done.add('beach');
    const words = f.what === 'seed' ? 'A seed! A plot is ripe' : f.what === 'find' ? `You found ${FINDS[(g.eruptions + g.bigOnes) % FINDS.length]}! +${F.count(f.ash)}` : `+${F.count(f.ash)}`;
    app.pops.push({ x: at.x, z: beachZ(plots), words });
    if (f.what !== 'ash') write(`picked up ${f.what === 'seed' ? 'a seed' : `a find worth ${F.count(f.ash)}`}`);
  }
}
/** Moves the game on: either the island grows, or the eruption plays. */
export function step(seconds: number) {
  const s = app.show;
  if (!s) {
    if (R.isOver(app.g, app.N)) return;
    app.played += seconds; R.tick(app.g, app.N, seconds); walk(seconds); return;
  }
  app.played += seconds; s.at = Math.min(s.seconds, s.at + seconds);
  if (s.at < s.seconds) return;
  app.show = null;
  if (s.big && !s.pretend) { app.tree = true; app.picked = 'corn'; }
  save();
}

/** Pays for something, and writes it in the run log. */
export function buy(what: string, pay: () => boolean): boolean {
  const had = app.g.ash, magma = app.g.magma;
  if (!pay()) return false;
  write(`${what} for ${magma !== app.g.magma ? `${magma - app.g.magma} Magma` : `${F.count(had - app.g.ash)}, ${F.count(app.g.ash)} Ash left`}`);
  return true;
}
export const plant = (t: R.Thing, plot: number) => buy(`planted ${THING[t].name} on plot ${plot + 1}`, () => R.build(app.g, app.N, t, plot));
export const learn = (n: R.Node) => { const had = app.g.ash, ok = buy(`learned ${NODE[n].name}`, () => R.buyNode(app.g, app.N, n)); if (ok && app.g.ash !== had) app.done.add('field'); return ok; };

export function save() {
  try { localStorage.setItem(KEYS.game, JSON.stringify({ g: app.g, played: app.played, log: app.log, done: [...app.done] })); } catch { /* private browsing: play on without saving */ }
}
/** Is this really a saved game? Every number the rules use must be there. */
export function sound(g: R.Game, N: Numbers): boolean {
  const n = (...v: unknown[]) => v.every((x) => typeof x === 'number' && Number.isFinite(x));
  return !!g && n(g.time, g.ash, g.magma, g.best, g.bestSince, g.eruptions, g.bigOnes, g.broken, g.hits, g.brokenSince, g.knocks, g.climbs) && Array.isArray(g.plots) && g.plots.length >= N.start.plots && g.plots.length <= N.start.mostPlots
    && g.plots.every((p) => p === null || (Object.hasOwn(N.things, p.thing) && Array.isArray(p.spots) && n(p.pile, p.effort, ...p.spots) && (p.villager === null || !!g.villagers[p.villager])))
    && Array.isArray(g.villagers) && g.villagers.every((v) => n(v.skill)) && Array.isArray(g.orbit) && Array.isArray(g.fallout) && Array.isArray(g.tree) && R.itemsOf(N).every((s) => n(g.shop?.[s]));
}
export function load() {
  let kept: string | null = null;
  try {
    kept = localStorage.getItem(KEYS.game);
    const s = JSON.parse(kept ?? '');
    // Saves from before near misses counted.
    if (s.g) { s.g.knocks ??= 0; s.g.climbs ??= 0; }
    if (!sound(s.g, app.N) || typeof s.played !== 'number') throw new Error('not a saved game');
    restart(s.g, s.played, s.log, s.done);
  } catch {
    // Never lose a save this version can't read: put it aside first.
    try { if (kept) localStorage.setItem(KEYS.before, kept); } catch { /* nothing to be done */ }
    restart();
  }
}
/** Starts over, and keeps the old game once in case it was a slip. */
export function startOver() {
  try { const was = localStorage.getItem(KEYS.game); if (was) localStorage.setItem(KEYS.before, was); } catch { /* play on */ }
  restart(); save();
}
export function loadNumbers() {
  try { app.N = cut(withChanges(JSON.parse(localStorage.getItem(KEYS.numbers) ?? '{}'))); } catch { app.N = cut(numbers()); }
}
