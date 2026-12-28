/** Plays whole games of the long-walk version with no screen. Pretend people, each with one way of erupting, building and spending, and one kind of day. Modelled on sim/grow/player.ts, so the two can be compared. */
import type { Numbers } from '../../src/next/walk/numbers';
import * as R from '../../src/next/walk/rules';

export type Day = 'straight' | 'sits' | 'visits';
/** Minutes at the game, then hours away. The first day, and every day after. */
export const DAYS: Record<Day, { first: [number, number][]; then: [number, number][] }> = {
  straight: { first: [[1e9, 0]], then: [[1e9, 0]] },
  sits: { first: [[60, 23]], then: [[45, 23.25]] },
  visits: { first: [[30, 4], [10, 5], [10, 14]], then: [[15, 5], [10, 5], [10, 14]] },
};
export interface Plan {
  name: string; day: Day;
  /** Presses a second on the volcano, the seams and the hot rocks, while at the screen. */ taps: number;
  /** spam: the moment it can, again and again. beat: every time the mountain has gathered itself and the fire is up. full: only once the fire is up, the crater has settled and the walls are full. break: only to break the next thing. whim: at random. */
  erupt: 'spam' | 'beat' | 'full' | 'break' | 'whim';
  /** How much of what the walls hold this player wants as Heat behind an eruption, 0 to 1. They stop lengthening lines to get it. */ hold: number;
  /** Saves Heat for the forge before lengthening any line. */ forge: boolean;
  /** Whether Big Ones are set off, and which branches of the tree come first. */ big: boolean; tree: string[]; /** How many times the last Big One's Magma the next has to pay. */ bigAt?: number;
  seed?: number;
  /** Erupts to break the next thing, and otherwise only this many seconds after the last one. For `erupt: 'break'`. */ every?: number;
  /** Presses Forge whenever it is lit and the next course is short of blocks, and forges all it can. */ forgeAll?: boolean;
  /** Breaks taken once each: `wait` minutes after breaking a thing in the sky, the page is left open and untouched for `idle` minutes, then shut for `minutes`. */ leave?: { after: string; wait: number; idle?: number; minutes: number }[];
  /** Minutes at the game when the first Big Ones are set off, whatever they pay. After them, only one that would break the next thing. */ bigs?: number[];
  /** Never shuts the gate. */ noGate?: boolean; /** The longest this player will keep the gate shut for one throw, in seconds. */ gateWait?: number; /** Never forges. */ noForge?: boolean; /** Builds a course only when the mountain is too small to break the next thing. */ needOnly?: boolean;
  /** A line is worth lengthening if it pays for itself within this many seconds. */ payback?: number;
}
export interface Run {
  won: boolean; minutes: number; hours: number; eruptions: number; bigs: number;
  /** Minutes at the game when each thing broke. */ broke: number[]; /** Hours by the clock then. */ clock: number[];
  quickAsh: number; ash: number; quick: number;
  /** The longest stretch with nothing bought, built or forged, in minutes, and when. */ gap: number; gapAt: number;
  /** Minutes at each Big One, and how long the run after it took to get back to the height before it. */ bigAt: number[]; back: number[];
  /** Every eruption: minutes at the game, the Heat held against what the walls took, and what was thrown against what the crater fits. */ erupts: { at: number; spare: number; full: number; big: boolean; gate: boolean }[];
  /** Heat spent once the forge is open: on lines, in the forge, and as pressure behind eruptions. By how many things were broken then. */ spent: { living: number; forge: number; pressure: number }[];
  /** Minutes at the game of every purchase: a line lengthened, a digger hired, a course built, blocks forged, a branch grown. */ buys: number[];
  /** Once a minute at the game: Heat a second with the fire fully lit, all Heat made so far, and things broken. */ marks: { full: number; made: number; broken: number; /** How much of what the lines send the crater can take, 0 to 1. Under 1, the crater is what limits Heat. */ fits: number; /** Heat held, in seconds of Heat a second. */ held: number; /** How full of what the lines send the crater is once settled, 0 to 1. */ used: number }[];
  /** Minutes at the game of every lengthening of a line. */ lineBuys: number[]; /** For each of them, how much Heat a second (fire fully lit) went up by: 0.02 is 2%. */ felt: number[];
  /** Stretches at the page with nobody playing (the page open and untouched), in minutes at the game. */ off: [number, number][];
  /** Times the gate was opened onto an eruption. */ gates: number;
  g: R.Game;
}
export interface Player { g: R.Game; run: Run; day: number; slot: number; left: number; since: number; bought: number; dice(): number; whim: number; peak: number; chasing: number | null; taps: number; hand: number; built: number; gone: number; /** Seconds the gate has been shut. */ shutFor: number }

export const start = (N: Numbers, plan: Plan): Player => {
  const g = R.newGame(N); let seed = 1 + (plan.seed ?? 0) * 7919; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647; dice();
  return { g, dice, whim: 120, day: 0, slot: 0, left: DAYS[plan.day].first[0][0] * 60, since: 99, bought: 0, gone: 0, peak: 0, chasing: null, taps: 0, hand: 0, built: 0, shutFor: 0, run: { won: false, minutes: 0, hours: 0, eruptions: 0, bigs: 0, broke: [], clock: [], quickAsh: 0, ash: 0, quick: 0, gap: 0, gapAt: 0, bigAt: [], back: [], erupts: [], spent: N.sky.map(() => ({ living: 0, forge: 0, pressure: 0 })), buys: [], lineBuys: [], felt: [], marks: [], off: [], gates: 0, g } };
};
const FORGE_OPENS = 'plane';
function spend(p: Player, N: Numbers, on: 'living' | 'forge' | 'pressure', heat: number, b = p.g.broken) { if (heat > 0 && b < N.sky.length && R.opened(p.g, N, FORGE_OPENS)) p.run.spent[b][on] += heat; }
const did = (p: Player, real = true) => { const m = p.run.minutes - p.bought; if (m > p.run.gap) { p.run.gap = m; p.run.gapAt = p.bought; } p.bought = p.run.minutes; if (real) p.run.buys.push(p.run.minutes); };

/** What one more length of a line (or the lengths up to where it next walks one more abreast) adds to Heat a second, for each Heat it costs. Also true for a line that is kindling for the one above. */
function bargain(g: R.Game, N: Numbers, k: number): { n: number; cost: number; per: number } {
  const now = R.fullRate(g, N), was = g.lines[k], p = R.price(g, N, 'lines', k).coin, to = N.abreast.times > 1 ? N.abreast.every - (was % N.abreast.every) : 1;
  let best = { n: 1, cost: p, per: 0 }; const room = R.roomFor(g, N, k, to); if (room < 1) return { n: 0, cost: p, per: 0 };
  for (const n of to > 1 && room >= to ? [1, to] : [1]) { g.lines[k] = was + n; const cost = (p * (N.abreast.rise ** n - 1)) / (N.abreast.rise - 1), per = (R.fullRate(g, N) - now) / cost; if (per > best.per) best = { n, cost, per }; }
  g.lines[k] = was; return best;
}
function shop(p: Player, N: Numbers, plan: Plan) {
  const { g } = p;
  // Ash: diggers from the top down. Keep some back if a recipe wants Ash.
  const wantsAsh = N.materials.some((m, i) => m.ash > 0 && R.opened(g, N, m.opens) && g.ore[R.seamOf(N, i)] >= m.ore);
  for (let again = true, i = 0; again && i < 4; i++) { again = false; for (let k = N.diggers.length - 1; k >= 0; k--) { const n = R.most(g, N, 'dig', k); if (n >= 1 && (n >= 0.2 * g.dig[k] || !g.dig[k])) { if (R.buy(g, N, 'dig', k, wantsAsh ? Math.ceil(n / 2) : Infinity)) { again = !wantsAsh; did(p); } } } }
  // The forge works on what the next course is made of. If the mountain isn't hot enough yet, a forger saves for it.
  let saving = 0; const m = R.nextMaterial(g, N), builds = !plan.needOnly || R.bodyReach(g, N) < (R.next(g, N)?.need ?? 0);
  if (!plan.noForge && builds && m >= 0 && R.forged(N, m) && R.opened(g, N, N.materials[m].opens) && g.blocks[m] < R.coursePrice(g, N)) {
    const r = R.recipe(g, N, m), short = R.coursePrice(g, N) - g.blocks[m];
    if (g.ore[R.seamOf(N, m)] >= r.ore && (!r.ash || g.ash >= r.ash)) {
      if (R.cold(g, N, m)) { if (r.temp <= (plan.forge ? 240 : 120) * R.fullRate(g, N)) saving = r.temp; } else { const h = g.heat; if (R.forge(g, N, m, plan.forge || plan.forgeAll ? Infinity : Math.ceil(short))) { did(p); spend(p, N, 'forge', h - g.heat); } }
      if (plan.forge) saving = Math.max(saving, Math.min(Math.min(short, g.ore[R.seamOf(N, m)] / r.ore) * r.heat, 60 * R.fullRate(g, N)));
    }
  }
  // The body: every course that can be paid for. One player builds only when the mountain is too small for the next thing.
  for (let i = 0; i < 40 && R.canBuild(g, N) && (!plan.needOnly || R.bodyReach(g, N) < (R.next(g, N)?.need ?? 0)); i++) { R.build(g, N); did(p); p.built = p.run.minutes; }
  // The lines, with whatever Heat isn't being held back or saved: the best bargain first, and nothing that wouldn't pay for itself in time.
  const keep = Math.max(saving, toBreak(p, N), R.ready(g, N) >= 0.4 ? want(p, N, plan) : 0), K = R.kinds(g, N), slow = 1 / (plan.payback ?? 600);
  for (let i = 0; i < 400 && g.heat > keep; i++) {
    let pickK = -1, pick = { n: 0, cost: 0, per: 0 };
    for (let k = 0; k < K; k++) {
      const b = bargain(g, N, k), kindles = k + 1 < K && g.lines[k + 1] > 0 && R.kindling(g, N, k + 1) < 1, first = !g.lines[k];
      // Under the room rule nothing on offer does nothing, so a length that costs under a tenth of the Heat to spare is bought whatever it pays back.
      const cheap = N.offer.room > 0 && b.n >= 1 && b.per > 0 && b.cost <= 0.1 * (g.heat - keep);
      const per = b.n < 1 ? 0 : Math.max(b.per, kindles || first || cheap ? slow : 0); if (per >= slow && g.heat - keep >= b.cost && per > pick.per) { pick = { ...b, per }; pickK = k; }
    }
    if (pickK < 0) break; const h = g.heat, was = R.fullRate(g, N); if (!R.buy(g, N, 'lines', pickK, pick.n)) break; did(p); p.run.lineBuys.push(p.run.minutes); p.run.felt.push(R.fullRate(g, N) / was - 1); spend(p, N, 'living', h - g.heat);
  }
}
/** The Heat this player wants behind an eruption: a share of what the walls hold, but never more than a couple of minutes' worth. */
const want = (p: Player, N: Numbers, plan: Plan) => Math.max(toBreak(p, N), Math.min(plan.hold * R.strength(p.g, N), 120 * R.fullRate(p.g, N)));
/** If the mountain is big enough to break the next thing, the Heat that would do it with what the crater comes to hold. Anyone holds on for that, if it is a few minutes away at most. */
function toBreak(p: Player, N: Numbers): number {
  const { g } = p, t = R.next(g, N), P = R.strength(g, N); if (!t || R.bodyReach(g, N) < t.need) return 0;
  const heat = t.need / N.body.throw / Math.max(1, R.load(g, N), R.steadyLoad(g, N)); return heat <= P && heat <= g.heat + 240 * R.fullRate(g, N) + 60 ? heat : 0;
}
function hands(p: Player, N: Numbers, plan: Plan, seconds: number) {
  const { g } = p; p.taps += plan.taps * seconds; let n = Math.floor(p.taps); p.taps -= n; if (n < 1) return;
  while (n > 0 && g.bombs.length) { R.pick(g); n--; }
  const open = R.seams(g, N); if (!open.length) { for (let i = 0; i < n; i++) R.stoke(g, N); return; }
  let seam = open.at(-1)!; for (let m = N.materials.length - 1; m >= 0; m--) if (R.opened(g, N, N.materials[m].opens)) { seam = R.seamOf(N, m); break; }
  for (let i = 0; i < n; i++) if (p.hand++ % 2) R.stoke(g, N); else R.digUp(g, N, seam);
}
/** The fire is up: every open kind is alight. */
const lit = (g: R.Game, N: Numbers) => g.fire >= R.kinds(g, N) - 1;
function wants(p: Player, N: Numbers, plan: Plan): boolean {
  const { g } = p; if (!R.canErupt(g, N) || p.since < 6 || g.shut) return false;
  if (plan.erupt === 'spam') return p.since >= 12 && (R.ashFor(g, N) >= 1 || R.reaches(g, N) || g.eruptions < 3);
  if (plan.erupt === 'whim') return p.since >= p.whim;
  if (R.reaches(g, N)) return true;
  if (plan.erupt === 'break') return !!plan.every && p.since >= plan.every * (R.opened(g, N, FORGE_OPENS) ? 1 : 0.3) && R.ready(g, N) >= 1 && R.ashFor(g, N) >= 1 && toBreak(p, N) === 0;
  if (R.ready(g, N) < 1 || R.ashFor(g, N) < 1 || toBreak(p, N) > 0) return false;
  const steady = R.steadyLoad(g, N);
  if (plan.erupt === 'beat') return (lit(g, N) && R.load(g, N) >= 0.5 * steady && g.heat >= want(p, N, plan) * 0.98) || (p.since > R.settle(g, N) * 3 && g.lines[1] >= 1);
  return lit(g, N) && R.load(g, N) >= 0.9 * steady && g.heat >= R.strength(g, N);
}
/** The gate, for players who use it: shut it when a heaped crater would break the next thing and an ordinary one would not, and open it onto the eruption once the road holds enough. */
function gate(p: Player, N: Numbers, plan: Plan, seconds: number): boolean {
  const { g } = p, t = R.next(g, N); if (plan.noGate || !t || !R.hasGate(g, N)) return false;
  const S = R.sizeOf(g, N), P = R.pressure(g, N), heap = Math.min(S * N.gate.heap, R.inCrater(g, N) + R.onRoad(g, N));
  if (g.shut) {
    p.shutFor += seconds;
    if (heap * P >= t.need || p.shutFor > (plan.gateWait ?? 120) * 1.5) { const hit = heap * P >= t.need; R.open(g, N); p.shutFor = 0; if (hit && R.reaches(g, N)) { p.run.gates++; return true; } }
    return false;
  }
  const could = Math.min(S * N.gate.heap, R.roadFits(g, N)) * P, plain = Math.max(R.load(g, N), R.steadyLoad(g, N)) * Math.min(R.strength(g, N), g.heat + 120 * R.fullRate(g, N));
  // Only if the road would hold enough within a couple of minutes: a shut gate makes no Heat.
  const short = t.need / Math.max(1, P) - R.inCrater(g, N) - R.onRoad(g, N), soon = short <= 0 || short / Math.max(1e-9, R.walking(g, N)) <= (plan.gateWait ?? 120);
  if (could >= t.need && plain < t.need && p.since > 20 && soon) { R.shut(g, N); p.shutFor = 0; }
  return false;
}
function tree(p: Player, N: Numbers, plan: Plan) {
  const { g } = p; for (let i = 0; i < 20; i++) { const id = [...plan.tree, ...N.tree.map((t) => t.id)].find((x) => R.canGrow(g, N, x)); if (!id || !R.growTree(g, N, id)) return; did(p); }
}
function wantsBig(p: Player, N: Numbers, plan: Plan): boolean {
  const { g } = p; if (!plan.big || !R.canBig(g, N) || g.run < 240) return false;
  if (plan.bigs && plan.bigs[p.run.bigs] !== undefined) return p.run.minutes >= plan.bigs[p.run.bigs];
  if (R.bigReach(g, N) >= (R.next(g, N)?.need ?? Infinity)) return true;
  if (plan.bigs) return false;
  if (R.along(g, N) > 0.97 || !N.tree.some((t) => !g.tree.includes(t.id))) return false;
  const m = R.magmaFor(g, N), stuck = p.run.minutes - p.built > 4, open = N.tree.filter((t) => !g.tree.includes(t.id) && (!t.needs || g.tree.includes(t.needs)));
  if (!open.length || g.magma + m < Math.min(...open.map((t) => t.magma))) return false;
  return m >= Math.max(8, (plan.bigAt ?? 1.4) * p.peak) || (stuck && m >= Math.max(4, p.peak));
}
function erupt(p: Player, N: Numbers, big: boolean, gated = false) {
  const { g, run } = p; const quick = p.since < 30, peak = g.best, m = R.magmaFor(g, N), spare = g.heat / (R.strength(g, N) * (big ? N.big.more : 1)), full = R.load(g, N) / R.sizeOf(g, N), stage = g.broken;
  if (big && g.shut) R.open(g, N);
  const r = big ? R.bigOne(g, N)! : R.erupt(g, N)!;
  run.erupts.push({ at: run.minutes, spare, full, big, gate: gated }); spend(p, N, 'pressure', r.pressure, stage);
  run.eruptions++; run.ash += r.ash; if (quick && !big) { run.quickAsh += r.ash; run.quick++; }
  if (r.broke !== null) { run.broke.push(run.minutes); run.clock.push(run.hours); }
  if (big) { run.bigs++; run.bigAt.push(run.minutes); p.peak = m; p.chasing = peak; p.built = run.minutes; did(p, false); }
  p.since = 0; p.whim = 20 * 30 ** p.dice();
}
/** Away from the page: the lines, the fire and the diggers go at the away rate, and the mountain rests in full. */
export function leave(p: Player, N: Numbers, minutes: number) { R.away(p.g, N, minutes * 60); p.run.hours += minutes / 60; p.since += minutes * 60; p.bought = p.run.minutes; }
const tick = (p: Player, N: Numbers, s: number) => {
  const { g, run } = p, was = Math.floor(run.minutes + 1e-9);
  R.pass(g, N, s); run.minutes += s / 60; run.hours += s / 3600; p.left -= s; p.since += s;
  for (let m = was + 1; m <= Math.floor(run.minutes + 1e-9); m++) run.marks[m] = { full: R.fullRate(g, N), made: g.made, broken: g.broken, fits: R.fits(g, N), held: g.heat / R.fullRate(g, N), used: R.used(g, N) };
};

/** Plays on until `done` says so, or the game is finished, or a month has gone. */
export function play(p: Player, N: Numbers, plan: Plan, done: (p: Player) => boolean = () => false, most = 40 * 60): Player {
  const { g, run } = p;
  for (let i = 0; i < 400000 && !R.isOver(g, N) && !done(p) && run.hours < 24 * 30 && run.minutes < most; i++) {
    tree(p, N, plan); shop(p, N, plan);
    if (wantsBig(p, N, plan)) { erupt(p, N, true); continue; }
    const s = run.minutes < 10 ? 2 : 4;
    if (gate(p, N, plan, s)) erupt(p, N, false, true); else if (wants(p, N, plan)) erupt(p, N, false);
    if (p.chasing !== null && R.heightOf(N, Math.max(R.reach(g, N), R.steadyLoad(g, N) * R.pressure(g, N) * N.body.throw)) >= p.chasing) { run.back.push(run.minutes - run.bigAt.at(-1)!); p.chasing = null; }
    const off = plan.leave?.[p.gone]; if (off) { const at = run.broke[N.sky.findIndex((x) => x.id === off.after)]; if (at !== undefined && run.minutes >= at + off.wait) { p.gone++; if (off.idle) { did(p, false); const from = run.minutes; tick(p, N, off.idle * 60); run.off.push([from, run.minutes]); p.bought = run.minutes; } leave(p, N, off.minutes); continue; } }
    if (p.left <= 0) {
      const slots = DAYS[plan.day][p.day ? 'then' : 'first'], h = slots[p.slot][1];
      leave(p, N, h * 60);
      if (++p.slot >= slots.length) { p.slot = 0; p.day++; } p.left = DAYS[plan.day].then[p.slot]?.[0] * 60; continue;
    }
    hands(p, N, plan, s); tick(p, N, s);
  }
  did(p, false); run.won = R.isOver(g, N); return p;
}
export const game = (N: Numbers, plan: Plan, most?: number): Run => play(start(N, plan), N, plan, undefined, most).run;
export const clone = (p: Player): Player => { const { dice, ...rest } = p; return { ...structuredClone(rest), dice }; };

/** Marz's breaks on 2026-12-26, from their game log, as sim/grow/player.ts has them. */
const MARZ_AWAY = [{ after: 'kite', wait: 3.2, minutes: 11.1 }, { after: 'plane', wait: 0, idle: 21.2, minutes: 33.27 }, { after: 'station', wait: 12.5, minutes: 2.8 }, { after: 'moon', wait: 36, minutes: 2.1 }];
const base = { day: 'straight' as Day, taps: 2, bigAt: 3, hold: 0.5, forge: false, big: true, tree: [] as string[] };
/** The ways of playing the report compares. The first six have the same habits as the players of the same name in sim/grow/player.ts. */
export const PLANS: Record<string, Plan> = {
  builder: { ...base, name: 'Builds: erupts on the beat, builds every course it can', erupt: 'beat' },
  marz: { ...base, name: 'Like Marz: buys and forges all it can, erupts to break things, takes Marz\'s breaks', erupt: 'break', every: 300, taps: 1, hold: 0, forgeAll: true, leave: MARZ_AWAY, bigs: [47.5, 65, 84.3], tree: ['hens', 'hatch', 'ashfall', 'walls', 'crater', 'bellows', 'mason', 'picks', 'seams'] },
  idle: { ...base, name: 'Hands off: one press every ten seconds', erupt: 'beat', taps: 0.1 },
  careless: { ...base, name: 'Careless: erupts at random', erupt: 'whim', hold: 0 },
  spammer: { ...base, name: 'Never waits: erupts the moment it can', erupt: 'spam' },
  noBig: { ...base, name: 'Never sets off a Big One', erupt: 'beat', big: false },
  waiter: { ...base, name: 'Only waits: erupts once the fire is up, the crater has settled and the walls are full', erupt: 'full', hold: 1 },
  noGate: { ...base, name: 'Never uses the gate', erupt: 'beat', noGate: true },
  noForge: { ...base, name: 'Never forges', erupt: 'beat', noForge: true },
  needOnly: { ...base, name: 'Never builds past need: a course only when the mountain is too small', erupt: 'beat', needOnly: true },
};
