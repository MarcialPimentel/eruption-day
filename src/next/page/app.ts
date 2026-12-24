/** Everything the new game's page shares: the game, the numbers in use and what the player is doing. Its save is its own; the first game's keys are never touched. */
import * as R from '../rules';
import { numbers, withChanges, type Numbers } from '../numbers';
import * as F from './format';
import { noAside, readSave, toText, type Aside, type Opened } from '../save';
import { back, elsewhere, GAME, keep, open, settled, putGame } from './store';
import { beachZ, land, litterAt, plotAt } from './layout';
import type { Cue } from './sound';
import { FINDS, nameOf, NODE, skyOf, THING } from './words';

export const KEYS = { game: GAME, numbers: 'eruption-day-new-numbers', moments: 'eruption-day-new-moments' };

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
  /** Things that just happened and can be heard. */
  cues: { what: Cue; x?: number }[];
  /** The last eruption, for the window that shows how it was worked out. Only for this visit. */
  last: { big: boolean; report: R.Report } | null;
  /** Things in the save that this build doesn't know. */
  aside: Aside;
}
/** This build stops after the first ten minutes of the Island. */
export const cut = (N: Numbers): Numbers => ({ ...N, sky: N.sky.slice(0, R.nth(N, N.preview.ends)) });

export const app: App = {
  g: null as never, N: cut(numbers()), show: null, picked: null, carry: null, pointer: { x: 0, z: 0 }, chief: { x: 0, to: 0 },
  played: 0, log: [], done: new Set(), speed: 1, paused: false, tree: false, pops: [], cues: [], last: null, aside: noAside(),
};
/** Plots to draw: during the show, the land that is going in. */
export const plotsNow = () => app.show?.plots ?? app.g.plots.length;

export const write = (words: string) => { app.log.push(`${F.clock(app.played).padStart(6)}  ${words}`); if (app.log.length > 1500) app.log.shift(); };
export const logText = () => [`Eruption Day, the new game. Played ${F.clock(app.played)}, ${app.g.eruptions} eruptions, ${app.g.bigOnes} Big Ones, ${app.g.broken} things broken.`, ...app.log].join('\n');

export function restart(g: R.Game = R.newGame(app.N), played = 0, log: string[] = [], done: string[] = []) {
  Object.assign(app, { g, played, log, show: null, carry: null, tree: false, pops: [], last: null, aside: noAside(), done: new Set(done) });
  app.picked = g.plots.some(Boolean) ? null : firstPick();
  app.chief.x = app.chief.to = 0;
}

const grown = (): Runner[] => app.g.plots.flatMap((p, plot) => (p && (p.pile || R.ready(p)) ? [{ thing: p.thing, plot, n: p.pile, spots: p.spots.flatMap((s, i) => (s >= 1 ? [i] : [])) }] : []));
const island = () => R.thingsOf(app.N).map((t) => [app.g.plots.filter((p) => p?.thing === t).length, t] as const).filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(', ');

export function blow(big: boolean): boolean {
  if (app.show || R.isOver(app.g, app.N)) return false;
  const { g, N } = app, from = grown(), before = g.best, plots = g.plots.length, full = Math.round(R.fullness(g, N) * 100), what = island(), missed = g.fallout.length;
  const report = big ? R.bigOne(g, N) : R.erupt(g, N);
  if (!report) return false;
  app.picked = null; app.carry = null; app.last = { big, report }; app.done.add(big ? 'bigOne' : 'erupt');
  app.show = { big, report, before, at: 0, seconds: big ? N.show.bigOne : report.hit !== null ? N.show.hit : N.show.usual, from, plots, hits: g.hits };
  write(`${big ? 'THE BIG ONE' : 'ERUPTED'} ${F.height(report.height)}, ${big ? `+${report.magma} Magma` : `+${F.count(report.ash)} Ash = ${F.count(g.ash)}`}. ${full}% full: ${what}, ${g.villagers.length} villagers${missed ? `, ${missed} left on the beach` : ''}`);
  if (report.broke !== null) write(`BROKE ${skyOf(N, report.broke).the}`); else if (report.hit !== null) write(`hit ${skyOf(N, report.hit).the}, not broken yet`);
  save(); // an eruption counts even if the page closes during the show
  return true;
}

/** A press during a show hurries it along, but only an ordinary eruption that hits nothing: a hit, a break or a Big One always plays out. */
export function hurry(): void {
  const s = app.show, end = s ? s.seconds * 0.8 : 0;
  if (s && !s.big && s.report.hit === null && s.at < end) s.at = end;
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
    app.pops.push({ x: at.x, z: beachZ(plots), words }); app.cues.push({ what: f.what, x: at.x });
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
  if (s.big && !s.pretend) { app.tree = true; app.picked = firstPick(); }
  save();
}

/** With bare land, corn is in hand already if it's all the player can plant. Otherwise the choice is theirs. */
const firstPick = (): R.Thing | null => (R.thingsOf(app.N).some((t) => t !== 'corn' && R.isOpen(app.g, app.N, t) && R.buildPrice(app.g, app.N, t) <= app.g.ash) ? null : 'corn');

/** Pays for something, and writes it in the run log. */
export function buy(what: string, pay: () => boolean, cue: Cue = 'buy', x = 0): boolean {
  const had = app.g.ash, magma = app.g.magma;
  if (!pay()) return false;
  app.cues.push({ what: cue, x });
  write(`${what} for ${magma !== app.g.magma ? `${magma - app.g.magma} Magma` : `${F.count(had - app.g.ash)}, ${F.count(app.g.ash)} Ash left`}`);
  return true;
}
export const plant = (t: R.Thing, plot: number) => buy(`planted ${THING[t].name} on plot ${plot + 1}`, () => R.build(app.g, app.N, t, plot), 'plant', plotAt(plot).x);
export const hire = () => { const ok = buy(`hired ${nameOf(app.g.villagers.length)}`, () => R.hire(app.g, app.N), 'villager'); if (ok) app.done.add('hire'); return ok; };
export const learn = (n: R.Node) => { const had = app.g.ash, ok = buy(`learned ${NODE[n].name}`, () => R.buyNode(app.g, app.N, n), 'learn'); if (ok && app.g.ash !== had) app.done.add('field'); return ok; };

/** What the last save did, so the page can tell a player whose browser won't store it. */
export const saving = { ok: true, held: false, /** Another tab has saved a game since. */ elsewhere: false };
const asText = () => toText({ g: app.g, played: app.played, log: app.log, done: [...app.done], aside: app.aside }, app.N);
export function save(): void {
  if (saving.held) return; // the last game couldn't be put aside, so it isn't written over
  const did = putGame(asText()); saving.elsewhere = did === 'elsewhere'; if (did !== 'elsewhere') saving.ok = did === 'saved';
}
/** Two tabs, one saved game: carry on with this tab's or the other's. The one left is kept. False if there was no room to keep it, so nothing changed. */
export function choose(mine: boolean): boolean {
  const other = elsewhere(); saving.elsewhere = false;
  if (other === null) { save(); return true; }
  if (!keep(mine ? other : asText(), 'swapped')) { saving.held = true; return false; }
  if (mine) saving.ok = putGame(asText(), true) === 'saved'; else load();
  return true;
}
/** Is this a game the rules can play? For moments saved in the test scene. */
export function sound(g: R.Game, N: Numbers): boolean {
  try { const o = readSave(toText({ g, played: 0, log: [], done: [], aside: noAside() }, N), N); return !o.lost.length && JSON.stringify(o.g.plots) === JSON.stringify(g.plots); } catch { return false; }
}
const resume = (o: Opened) => { restart(o.g, o.played, o.log, o.done); app.aside = o.aside; };
/** Opens the last game, and says what the player should be told, if anything. */
export function load(): Told | null {
  saving.held = false;
  const s = open(app.N);
  if (s.kind === 'ok') { resume(s.opened); if (s.opened.lost.length) return { what: 'parts', lost: s.opened.lost }; }
  else restart();
  if (s.kind === 'stuck') { saving.held = !s.safe; return { what: 'stuck', why: s.why, safe: s.safe }; }
  const old = back(app.N);
  return old && { what: 'back', played: old.opened.played, broken: old.opened.g.broken, go: () => { save(); const now = localStorage.getItem(KEYS.game); if (now) keep(now, 'swapped'); resume(old.opened); save(); settled(old.kept); }, stay: () => settled(old.kept) };
}
export type Told = { what: 'parts'; lost: string[] } | { what: 'stuck'; why: 'newer' | 'broken'; safe: boolean } | { what: 'back'; played: number; broken: number; go: () => void; stay: () => void };
/** Starts over, and keeps the old game in case it was a slip. */
export function startOver() {
  save(); keep(asText(), 'over');
  restart(); save();
}
export function loadNumbers() {
  try {
    // Numbers changed before things in the sky had names went by their place.
    const kept = Object.entries(JSON.parse(localStorage.getItem(KEYS.numbers) ?? '{}')).map(([k, v]) => [k.replace(/^sky\.(\d+)\./, (_, i) => `sky.${numbers().sky[i]?.id}.`), v]);
    app.N = cut(withChanges(Object.fromEntries(kept)));
  } catch { app.N = cut(numbers()); }
}
