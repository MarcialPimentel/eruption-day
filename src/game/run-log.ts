/** What happened in a run, and when. Kept on the player's own device: every purchase, eruption and new goal. A short form goes along with a Feedback note. */
import * as R from '../core/rules';
import type { Tuning } from '../core/tuning';
import * as F from './format';

export const GOAL_NAMES = ['Over the treetops', 'Into the clouds', 'Edge of space', 'The Moon', 'Mars', 'Neptune'];
export const NAMES: Record<R.Kind | R.Upgrade | 'helper', string> = {
  farm: 'Corn farm', coop: 'Coop', pasture: 'Pasture', goat: 'Goat pen', helper: 'Ash villager', magma: 'Hotter magma', heavy: 'Bigger harvest',
  soil: 'Richer soil', room: 'Roomier plots', hustle: 'Quicker helpers', giants: 'Giants', reach: 'Long arms', core: 'Magma core',
};
/** `at` is seconds played, `ash` is what's left afterwards. */
interface Bought { did: 'buy'; at: number; what: string; paid: number; ash: number }
/** `wait`: seconds since the last eruption. `ready`: how long Erupt could already be pressed. `glow`: how long it already reached the next goal. `hungry`: how long an animal was ready with no corn for it. */
interface Erupted { did: 'erupt'; at: number; height: number; earned: number; ash: number; wait: number; ready: number; glow: number; hungry: number; full: number; plots: string; helpers: number; goals: string[] }
interface Jumped { did: 'jump'; at: number; what: string }
export type Entry = Bought | Erupted | Jumped;
export interface Since { wait: number; ready: number; glow: number; hungry: number }
export interface Run { started: string; played: number; log: Entry[]; since: Since }

export const KEY = 'eruption-day-runs';
/** Runs kept, newest last. */
const KEEP = 5;
const MOST = 600;
const fresh = (): Since => ({ wait: 0, ready: 0, glow: 0, hungry: 0 });
export const newRun = (): Run => ({ started: new Date().toISOString(), played: 0, log: [], since: fresh() });
const tidy = (n: number) => Math.round(n * 10) / 10;

function add(run: Run, e: Entry) { run.log.push(e); if (run.log.length > MOST) run.log.shift(); }
export const bought = (run: Run, g: R.Game, what: keyof typeof NAMES, paid: number) =>
  add(run, { did: 'buy', at: tidy(run.played), what: what in g.up ? `${NAMES[what]} ${g.up[what as R.Upgrade]}` : NAMES[what], paid, ash: g.ash });
export const jumped = (run: Run, what: string) => add(run, { did: 'jump', at: tidy(run.played), what });

const goalInReach = (g: R.Game, T: Tuning) => g.goals < R.goalCount(T) && R.canErupt(g, T) && R.heightNow(g, T) >= R.goalHeight(T, g.goals);
/** An animal is ready, but there isn't enough corn for it. */
export const starving = (g: R.Game, T: Tuning) => g.plots.some((p) => p && R.readySpots(p) > 0 && !R.isFull(g, T, p) && !R.canFeed(g, T, p.kind));
/** Called while the island grows. */
export function watch(run: Run, g: R.Game, T: Tuning, seconds: number) {
  if (g.won) return;
  const s = run.since; s.wait += seconds;
  if (R.canErupt(g, T)) s.ready += seconds;
  if (goalInReach(g, T)) s.glow += seconds;
  if (starving(g, T)) s.hungry += seconds;
}
const island = (g: R.Game) => R.KINDS.map((k) => [g.plots.filter((p) => p?.kind === k).length, k] as const).filter(([n]) => n).map(([n, k]) => `${n} ${k}`).join(', ');
/** Called right after an eruption. `full` is how full the island was, 0 to 1. */
export function erupted(run: Run, g: R.Game, r: R.Report, full: number) {
  const s = run.since;
  add(run, { did: 'erupt', at: tidy(run.played), height: r.height, earned: r.ash, ash: g.ash, wait: tidy(s.wait), ready: tidy(s.ready), glow: tidy(s.glow), hungry: tidy(s.hungry), full: Math.round(full * 100), plots: island(g), helpers: g.helpers, goals: r.newGoals.map((i) => GOAL_NAMES[i]) });
  run.since = fresh();
}

const secs = (n: number) => `${Math.round(n)} s`;
function line(e: Entry): string {
  const at = F.clock(e.at).padStart(6);
  if (e.did === 'jump') return `${at}  JUMPED in the test scene to: ${e.what}`;
  if (e.did === 'buy') return `${at}  bought ${e.what} for ${F.count(e.paid)}, ${F.count(e.ash)} Ash left`;
  return `${at}  ERUPTED ${F.height(e.height)}, +${F.count(e.earned)} Ash = ${F.count(e.ash)}. Waited ${secs(e.wait)}; could erupt for ${secs(e.ready)}, reached the next goal for ${secs(e.glow)}, short of corn for ${secs(e.hungry)}. ${e.full}% full: ${e.plots}, ${e.helpers} ash villagers${e.goals.map((x) => `\n${at}  NEW GOAL ${x}`).join('')}`;
}
/** The whole run, readable. */
export const asText = (run: Run): string =>
  [`Eruption Day run, started ${run.started.slice(0, 16).replace('T', ' ')} UTC. Played ${F.clock(run.played)}, ${run.log.filter((e) => e.did === 'erupt').length} eruptions.`, ...run.log.map(line)].join('\n');
/** One line for a Feedback note, newest eruptions kept: when, how high, seconds waited / seconds the next goal was already in reach / seconds short of corn. */
export function short(run: Run, most: number): string {
  const all = run.log.flatMap((e) => (e.did === 'jump' ? ['jumped'] : e.did === 'erupt' ? [`${F.clock(e.at)} ${F.height(e.height)} ${Math.round(e.wait)}/${Math.round(e.glow)}/${Math.round(e.hungry)}`] : []));
  const head = `${F.clock(run.played)} played; `;
  while (all.length && head.length + all.join('; ').length > most) all.shift();
  return head + all.join('; ');
}

/** Saved runs, newest last. Anything unreadable counts as none. */
export function readRuns(): Run[] {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(all) ? all.filter((r) => r && Array.isArray(r.log) && r.since && typeof r.played === 'number' && typeof r.started === 'string') : [];
  } catch { return []; }
}
/** Saves this run over its older copy. Runs where nothing happened aren't kept. */
export function keepRun(run: Run) {
  if (!run.log.length) return;
  try { localStorage.setItem(KEY, JSON.stringify([...readRuns().filter((r) => r.started !== run.started), run].slice(-KEEP))); } catch { /* private browsing or full: play on without a log */ }
}
