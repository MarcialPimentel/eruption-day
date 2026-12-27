/**
 * What the grow-the-volcano version is measured on, for docs/balance/grow-targets.json and `npm run balance:grow`.
 * Marz's whole game (2026-12-26) showed Heat was never short and time away beat playing, so these count exactly that:
 * how often the walls were full, how much Heat was spare, how much of it the forge took, and what coming back from a break is worth.
 */
import type { Numbers } from '../../src/next/grow/numbers';
import * as R from '../../src/next/grow/rules';
import { clone, game, leave, play, PLANS, start, type Plan, type Run } from './player';

/** How the pretend players are timed. There is no chance in the game, so the balance loop's three blocks of seeds are three sets of timings: tuned on the first, agreed by the second, checked on the third. */
export interface Timing { /** Minutes at the game when the player walks away. */ leaveAt: number; /** Presses a second. */ taps: number; /** The share of what the walls hold that the builder waits for. */ hold: number; /** Seconds the Marz-like player lets pass between eruptions that break nothing. */ every: number }
export const TIMINGS: Record<'tuned' | 'second' | 'checked', Timing> = {
  tuned: { leaveAt: 20, taps: 2, hold: 0.5, every: 300 },
  second: { leaveAt: 17, taps: 1.7, hold: 0.6, every: 240 },
  checked: { leaveAt: 25, taps: 2.4, hold: 0.4, every: 400 },
};
export const timingFor = (firstSeed: number): Timing => (firstSeed >= 2001 ? TIMINGS.second : firstSeed >= 1001 ? TIMINGS.checked : TIMINGS.tuned);

const median = (list: number[]) => { const s = [...list].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
/** Eruptions before this many minutes are left out: the first ones are a handful of chickens and the mountain's own warmth. */
export const FROM = 10;
/** The share of eruptions where the Heat held was at or over what the walls took, and the median of Heat held over what the walls took. */
export function walls(r: Run) { const e = r.erupts.filter((x) => x.at >= FROM); return { full: e.filter((x) => x.spare >= 1).length / (e.length || 1), n: e.length, fullN: e.filter((x) => x.spare >= 1).length, spare: median(e.map((x) => x.spare)) }; }
/** Of all the Heat spent once the forge is open, the share the forge took. `stages` is the same share worked out between each two things broken, then averaged, so the last minutes of the game don't decide it alone. */
export function forgeShare(r: Run) {
  const sum = (s: Run['spent'][number]) => s.living + s.forge + s.pressure, all = r.spent.reduce((a, s) => a + sum(s), 0), per = r.spent.filter((s) => sum(s) > 0).map((s) => s.forge / sum(s));
  return { share: all ? r.spent.reduce((a, s) => a + s.forge, 0) / all : 0, stages: per.length ? per.reduce((a, b) => a + b, 0) / per.length : 0, per, pressure: all ? r.spent.reduce((a, s) => a + s.pressure, 0) / all : 0 };
}
/**
 * Coming back. The same player twice from the same moment: one stays and plays, one is away for `minutes` and then plays.
 * `first5`: things broken in the first five minutes back. `stayed`: things the one who stayed broke in that time away plus five minutes.
 * `worth`: how much of the time away was as good as playing. It is read off the first thing the one who stayed breaks after the other is back:
 * if the one who left gets there 12 minutes of play sooner after 30 minutes away, being away was worth 40% of playing.
 */
export function back(N: Numbers, plan: Plan, at: number, minutes = 30) {
  const base = play(start(N, plan), N, plan, (p) => p.run.minutes >= at), stays = clone(base), goes = clone(base), b0 = base.g.broken;
  play(stays, N, plan, (p) => p.run.minutes >= at + minutes + 5); const stayed = stays.g.broken - b0;
  leave(goes, N, minutes); play(goes, N, plan, (p) => p.run.minutes >= at + 5); const first5 = goes.g.broken - b0;
  // The first thing the one who stayed breaks after the other is back.
  play(stays, N, plan, (p) => p.run.broke.some((m) => m > at + minutes), at + 600); const k = stays.run.broke.findIndex((m) => m > at + minutes);
  if (k < 0) return { first5, stayed, worth: NaN, thing: -1 };
  play(goes, N, plan, (p) => p.run.broke.length > k, at + 600); const there = goes.run.broke[k];
  return { first5, stayed, worth: there === undefined ? NaN : (stays.run.broke[k] - there) / minutes, thing: k };
}

/** Coming back, from five moments two minutes apart around `at`: the most broken in the first five minutes, and the averages of the rest. One moment alone turns on whether a Big One happens to fall just after it. */
export function backs(N: Numbers, plan: Plan, at: number, minutes = 30) {
  const all = [-4, -2, 0, 2, 4].map((d) => back(N, plan, at + d, minutes)), worth = all.map((x) => x.worth).filter(Number.isFinite);
  const share = all.filter((x) => x.stayed > 0).map((x) => x.first5 / x.stayed);
  return { first5: Math.max(...all.map((x) => x.first5)), stayed: all[2].stayed, /** Things broken five minutes after coming back, over things broken by staying all that time. */ share: share.length ? share.reduce((a, b) => a + b, 0) / share.length : NaN, worth: worth.length ? worth.reduce((a, b) => a + b, 0) / worth.length : NaN, each: all };
}
/** For the player like Marz: things broken within five minutes of coming back from their own long break, the one after the plane. */
export function own5(N: Numbers, r: Run) { const off = PLANS.marz.leave!.find((x) => x.after === 'plane')!, left = r.broke[N.sky.findIndex((x) => x.id === 'plane')]; if (left === undefined) return NaN; const back = left + off.wait + (off.idle ?? 0); return r.broke.filter((m) => m > left && m <= back + 5).length; }
export interface Seen { flat: Record<string, number>; runs: Record<string, Run>; back: ReturnType<typeof backs>; backMarz: ReturnType<typeof backs> }
const WAYS = ['builder', 'grower', 'forger', 'holder'] as const;
/** Every plan that plays on purpose and never leaves for long: none of them may be left long with nothing to buy, build or forge. Three are left out because they are stuck by their own choice, and already were before any tuning: the spammer, the one who never sets off a Big One, and the one who only erupts to break something (no Ash, so no diggers: 246 minutes with nothing to do, and never finishes). The Marz-like player's own breaks are not counted. */
export const BUSY = ['builder', 'grower', 'forger', 'holder', 'idle', 'careless', 'marz'];
/** Every measure, by name, as the balance loop wants them. Pace and the old findings are measured on the plans as they are; the rest on this set of timings. */
export function measures(N: Numbers, t: Timing = TIMINGS.tuned, most = 12 * 60): Seen {
  const timed = (id: string): Plan => ({ ...PLANS[id], taps: PLANS[id].taps === 2 ? t.taps : PLANS[id].taps, ...(id === 'builder' ? { hold: t.hold } : {}), ...(id === 'marz' ? { every: t.every } : {}) });
  const runs: Record<string, Run> = {}; for (const id of [...WAYS, 'spammer', 'noBig', ...BUSY.filter((x) => !WAYS.includes(x as never) && x !== 'marz')]) runs[id] = game(N, PLANS[id], most);
  runs.timed = game(N, timed('builder'), most); runs.marz = game(N, timed('marz'), most);
  const w = walls(runs.timed), f = forgeShare(runs.timed), wm = walls(runs.marz), fm = forgeShare(runs.marz), b = backs(N, timed('builder'), t.leaveAt), { leave: _once, ...stays } = timed('marz'), bm = backs(N, stays, t.leaveAt);
  const won = WAYS.filter((x) => runs[x].won), quickest = Math.min(...won.map((x) => runs[x].minutes)), waits = runs.builder.broke.map((m, i) => m - (runs.builder.broke[i - 1] ?? 0));
  const flat: Record<string, number> = {
    'builder.wallsFull': w.full, 'builder.spare': w.spare, 'builder.forgeShare': f.share, 'builder.forgeStages': f.stages, 'builder.pressureShare': f.pressure,
    'holder.behind': runs.holder.won && won.length ? runs.holder.minutes / quickest - 1 : NaN,
    'back.first5': b.first5, 'back.stayed': b.stayed, 'back.share': b.share, 'back.worth': b.worth,
    'builder.hours': runs.builder.won ? runs.builder.minutes / 60 : NaN, 'builder.gap': runs.builder.gap, 'all.gap': Math.max(...BUSY.map((x) => runs[x].gap)), 'builder.shorter': waits.filter((x, i) => i > 1 && x < waits[i - 1]).length,
    'spammer.slower': runs.builder.won ? (runs.spammer.won ? runs.spammer.minutes : most) / runs.builder.minutes : NaN, 'noBig.won': runs.noBig.won ? 1 : 0,
    'marz.wallsFull': wm.full, 'marz.spare': wm.spare, 'marz.forgeShare': fm.share, 'marz.forgeStages': fm.stages, 'marz.first5': bm.first5, 'marz.stayed': bm.stayed, 'marz.share': bm.share, 'marz.worth': bm.worth, 'marz.own5': own5(N, runs.marz), 'marz.minutes': runs.marz.won ? runs.marz.minutes : NaN, 'marz.eruptions': runs.marz.eruptions, 'marz.bigs': runs.marz.bigs,
  };
  return { flat, runs, back: b, backMarz: bm };
}

/** A kept save (tests/saves) as a game, by name, as the page reads it. Only what the rules need. */
export function fromSave(N: Numbers, text: string): R.Game {
  const f = JSON.parse(text).g, g = R.newGame(N), each = (list: { id: string }[], from: Record<string, number>, into: number[]) => list.forEach((r, k) => { into[k] = from?.[r.id] ?? 0; });
  Object.assign(g, { heat: f.heat, ash: f.ash, magma: f.magma, wide: f.wide, tall: f.tall, best: f.best, eruptions: f.eruptions, age: f.age, bombs: f.bombs, bigs: f.bigs, tree: f.tree, run: f.run, broken: 1 + Math.max(-1, ...(f.sky as string[]).map((id) => N.sky.findIndex((s) => s.id === id))) });
  each(N.rows, f.rows, g.rows); each(N.rows, f.bought, g.bought); each(N.diggers, f.dig, g.dig); each(N.diggers, f.dug, g.dug); each(N.materials, f.ore, g.ore); each(N.materials, f.blocks, g.blocks); return g;
}
/** A long time away from a kept save: what it earns, what breaks in the first five minutes back, and what staying and playing all that time would have done. Time away is one exact sum however long it is (rules.pass): nothing is capped or cut short. */
export function longAway(N: Numbers, save: string, hours = 8, plan: Plan = PLANS.builder) {
  const at = () => { const p = start(N, plan); Object.assign(p.g, fromSave(N, save)); return p; }, goes = at(), stays = at(), was = structuredClone(goes.g);
  leave(goes, N, hours * 60); const back = structuredClone(goes.g); play(goes, N, plan, (p) => p.run.minutes >= 5);
  play(stays, N, plan, (p) => p.run.minutes >= hours * 60, hours * 60);
  return { heat: back.heat - was.heat, chickens: back.rows[0] - was.rows[0], rate: R.heatRate(back, N), was: was.broken, first5: goes.g.broken - was.broken, bigs5: goes.run.bigs, stayed: stays.g.broken - was.broken, stayedWon: stays.run.won, stayedMinutes: stays.run.minutes };
}
