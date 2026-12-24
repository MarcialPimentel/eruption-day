/**
 * The new game's saves: read, checked and brought up to date. No storage and no screen here, so tests can run it.
 * What's broken is saved by name, so adding something to the sky never changes what a player has broken.
 * Anything this build doesn't know is carried along in `aside`, and works again once a build knows it.
 */
import type { Numbers } from './numbers';
import * as R from './rules';

/** Raise it when the save's shape changes, add a step to `upgrade`, and add a real save of the old version to tests/saves. */
export const SAVE_VERSION = 2;
/** The sky when saves had no version and only counted what was broken. Never change it. */
const FIRST_SKY = ['treetops', 'kite', 'clouds', 'mountain', 'jet', 'balloon', 'edge', 'station', 'glove', 'spy', 'maps', 'tv', 'probe', 'moon'];

type Bag = Record<string, unknown>;
export interface Aside { sky: string[]; tree: string[]; shop: Record<string, number> }
export interface Saved { g: R.Game; played: number; log: string[]; done: string[]; aside: Aside }
export interface Opened extends Saved { /** The version it was written in. */ from: number; /** What this build couldn't use, in words for the player. */ lost: string[] }
/** Why a save can't be opened: a newer game wrote it, or too much of it is missing. */
export class Unreadable extends Error { constructor(readonly why: 'newer' | 'broken') { super(why === 'newer' ? 'That game was saved by a newer version.' : 'That saved game is damaged.'); } }

export const noAside = (): Aside => ({ sky: [], tree: [], shop: {} });
const isBag = (x: unknown): x is Bag => typeof x === 'object' && x !== null && !Array.isArray(x);
const real = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const count = (x: unknown): x is number => real(x) && Number.isInteger(x) && x >= 0;
const amount = (x: unknown, or = 0) => (real(x) && x >= 0 ? x : or);
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const names = (x: unknown): string[] => list(x).filter((s): s is string => typeof s === 'string');

export function toText(s: Saved, N: Numbers): string {
  const { broken, hits, knocks, ...g } = s.g, ids = N.sky.map((t) => t.id);
  return JSON.stringify({ game: 'eruption-day-new', version: SAVE_VERSION, g: { ...g, sky: ids.slice(0, broken), aim: { id: ids[broken] ?? null, hits, knocks } }, played: s.played, log: s.log, done: s.done, aside: s.aside });
}

/** Version 0 is the first build at /next: no version, and only a count of what was broken. Version 1 had no near misses (`aim.knocks`, `climbs`): both start at 0. */
function upgrade(version: number, g: Bag): void {
  if (version < 1) { const n = count(g.broken) ? g.broken : 0; g.sky = FIRST_SKY.slice(0, n); g.aim = { id: FIRST_SKY[n] ?? null, hits: g.hits }; delete g.broken; delete g.hits; }
}

export function readSave(text: string, N: Numbers): Opened {
  let file: unknown;
  try { file = JSON.parse(text); } catch { throw new Unreadable('broken'); }
  if (!isBag(file)) throw new Unreadable('broken');
  const from = file.version ?? 0, old = file.g;
  if (real(from) && from > SAVE_VERSION) throw new Unreadable('newer');
  // Without its Ash, its plots and what was broken there's no game to open.
  if (!count(from) || !isBag(old) || !real(old.ash) || !Array.isArray(old.plots) || !(from ? Array.isArray(old.sky) : count(old.broken))) throw new Unreadable('broken');
  upgrade(from, old);
  const before = isBag(file.aside) ? file.aside : {}, aside = noAside(), lost: string[] = [], fresh = R.newGame(N);

  // The sky: everything up to the furthest thing broken counts as broken, along with what it gives.
  const ids = N.sky.map((t) => t.id as string), had = [...new Set([...names(old.sky), ...names(before.sky)])];
  aside.sky = had.filter((id) => !ids.includes(id));
  const broken = 1 + Math.max(-1, ...had.map((id) => ids.indexOf(id))), aim = isBag(old.aim) ? old.aim : {};
  const hits = broken < ids.length && aim.id === ids[broken] ? Math.min(Math.floor(amount(aim.hits)), N.sky[broken].hits - 1) : 0;

  const knocks = broken < ids.length && aim.id === ids[broken] ? Math.min(Math.floor(amount(aim.knocks)), N.knock.most) : 0;

  const things = N.things as Bag, thing = (x: unknown): x is R.Thing => typeof x === 'string' && Object.hasOwn(things, x);
  const job = (x: unknown): R.Thing | null => (thing(x) ? x : null);
  const villagers = list(old.villagers).filter(isBag).map((v): R.Villager => ({ job: job(v.job), skill: job(v.job) ? Math.min(1, amount(v.skill)) : 0, other: isBag(v.other) && thing(v.other.job) ? { job: v.other.job, skill: Math.min(1, amount(v.other.skill)) } : null }));
  for (let i = 0; i < broken; i++) if (!had.includes(ids[i])) for (let n = 0; n < N.sky[i].villager; n++) villagers.push({ job: null, skill: 0, other: null });

  const busy = new Set<number>(); let gone = 0;
  const plots = old.plots.map((p: unknown): R.Plot | null => {
    if (p === null) return null;
    if (!isBag(p) || !thing(p.thing)) { gone++; return null; }
    const works = count(p.villager) && p.villager < villagers.length && !busy.has(p.villager) ? p.villager : null, spots = list(p.spots);
    if (works !== null) busy.add(works);
    return { thing: p.thing, spots: Array.from({ length: N.things[p.thing].slots }, (_, i) => amount(spots[i])), pile: Math.floor(amount(p.pile)), villager: works, effort: amount(p.effort) };
  });
  while (plots.length < N.start.plots) plots.push(null);
  gone += plots.splice(N.start.mostPlots).filter(Boolean).length;
  if (gone) lost.push(`${gone} plot${gone === 1 ? '' : 's'}`);

  const tree: R.Node[] = [];
  for (const n of new Set([...names(old.tree), ...names(before.tree)])) if (Object.hasOwn(N.tree, n)) tree.push(n as R.Node); else aside.tree.push(n);
  const shop = fresh.shop, bought = { ...(isBag(before.shop) ? before.shop : {}), ...(isBag(old.shop) ? old.shop : {}) };
  for (const [s, n] of Object.entries(bought)) if (Object.hasOwn(shop, s)) shop[s as R.ShopItem] = Math.floor(amount(n)); else if (count(n) && n) aside.shop[s] = n;
  // Ones an earlier visit already put aside aren't news.
  const news = aside.tree.filter((n) => !names(before.tree).includes(n)).length + Object.keys(aside.shop).filter((s) => !isBag(before.shop) || !(s in before.shop)).length;
  if (news) lost.push(`${news} upgrade${news === 1 ? '' : 's'}`);

  const g: R.Game = {
    time: amount(old.time), ash: amount(old.ash), magma: amount(old.magma), best: amount(old.best), bestSince: amount(old.bestSince), eruptions: Math.floor(amount(old.eruptions)), bigOnes: Math.floor(amount(old.bigOnes)),
    broken, hits, knocks, brokenSince: Math.floor(amount(old.brokenSince)), climbs: Math.floor(amount(old.climbs)), villagers, plots, shop, tree,
    orbit: list(old.orbit).flatMap((o) => (isBag(o) && real(o.size) && real(o.left) ? [{ size: o.size, left: o.left }] : [])),
    fallout: list(old.fallout).flatMap((f) => (isBag(f) && count(f.spot) && real(f.ash) && ['ash', 'seed', 'find'].includes(f.what as string) ? [{ spot: f.spot, what: f.what as R.Fallout['what'], ash: f.ash }] : [])),
  };
  return { g, played: amount(file.played), log: names(file.log), done: names(file.done), aside, from, lost };
}
