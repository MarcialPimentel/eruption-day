/** Plays whole games of the grow-the-volcano version with no screen. Pretend people, each with one way of erupting, building and spending, and one kind of day. */
import type { Numbers } from '../../src/next/grow/numbers';
import * as R from '../../src/next/grow/rules';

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
  /** spam: the moment it can, again and again. beat: every time the mountain has gathered itself. full: only once the crater and the walls are full. break: only to break the next thing. whim: at random. */
  erupt: 'spam' | 'beat' | 'full' | 'break' | 'whim';
  /** The share of the volcano built wide, 0 to 1. -1: whichever there is more to fill, never more than three apart. -2: whatever the bar's line says (rules.held), and by turns when it says neither. */ wide: number;
  /** How much of what the walls hold this player wants as Heat behind an eruption, 0 to 1. They stop buying living things to get it. */ hold: number;
  /** Saves Heat for the forge before buying anything alive. */ forge: boolean;
  /** Whether Big Ones are set off, and which branches of the tree come first. */ big: boolean; tree: string[]; /** How many times the last Big One's Magma the next has to pay. */ bigAt?: number;
  /** Stops buying chickens once there are this many times what the crater fits. The page's whole-game walker did this, at 1.5. */ flock?: number;
  seed?: number;
  /** Erupts to break the next thing, and otherwise only this many seconds after the last one. For `erupt: 'break'`. */ every?: number;
  /** Presses Forge whenever it is lit and the next course is short of blocks, and forges all it can, as the page's button does. */ forgeAll?: boolean;
  /** Breaks taken once each: `wait` minutes after breaking a thing in the sky, the page is left open and untouched for `idle` minutes (it grows at full speed), then shut for `minutes`. */ leave?: { after: string; wait: number; idle?: number; minutes: number }[];
  /** Minutes at the game when the first Big Ones are set off, whatever they pay. After them, only one that would break the next thing. */ bigs?: number[];
}
export interface Run {
  won: boolean; minutes: number; hours: number; eruptions: number; bigs: number;
  /** Minutes at the game when each thing broke. */ broke: number[]; /** Hours by the clock then. */ clock: number[];
  /** Ash from eruptions that came less than 30 seconds after the last, and all Ash. */ quickAsh: number; ash: number; quick: number;
  /** The longest stretch with nothing bought, built or forged, in minutes, and when. */ gap: number; gapAt: number;
  /** Minutes at each Big One, and how long the run after it took to get back to the height before it. */ bigAt: number[]; back: number[];
  /** What it was built of at the end: courses wide and tall. */ wide: number; tall: number; /** What the bar's line said each time a course was built. */ said: { wide: number; tall: number; other: number }; /** The shape at each Big One. */ shapes: string[];
  /** Every eruption: minutes at the game, and the Heat held against what the walls took (a Big One takes several times as much). */ erupts: { at: number; spare: number; big: boolean }[];
  /** Heat spent once the forge is open (the plane is broken): on living things, in the forge, and as pressure behind eruptions. By how many things were broken then. */ spent: { living: number; forge: number; pressure: number }[];
  g: R.Game;
}
export interface Player { g: R.Game; run: Run; day: number; slot: number; left: number; since: number; bought: number; dice(): number; whim: number; peak: number; chasing: number | null; taps: number; hand: number; /** Minutes when a course was last built. */ built: number; /** How many of the plan's breaks have been taken. */ gone: number }

export const start = (N: Numbers, plan: Plan): Player => {
  const g = R.newGame(N); let seed = 1 + (plan.seed ?? 0) * 7919; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647; dice();
  return { g, dice, whim: 120, day: 0, slot: 0, left: DAYS[plan.day].first[0][0] * 60, since: 99, bought: 0, gone: 0, peak: 0, chasing: null, taps: 0, hand: 0, built: 0, run: { won: false, minutes: 0, hours: 0, eruptions: 0, bigs: 0, broke: [], clock: [], quickAsh: 0, ash: 0, quick: 0, gap: 0, gapAt: 0, bigAt: [], back: [], wide: 0, tall: 0, said: { wide: 0, tall: 0, other: 0 }, shapes: [], erupts: [], spent: N.sky.map(() => ({ living: 0, forge: 0, pressure: 0 })), g } };
};
/** Counts Heat that was spent, from the plane onward. */
const FORGE_OPENS = 'plane';
function spend(p: Player, N: Numbers, on: 'living' | 'forge' | 'pressure', heat: number, b = p.g.broken) { if (heat > 0 && b < N.sky.length && R.opened(p.g, N, FORGE_OPENS)) p.run.spent[b][on] += heat; }
const did = (p: Player) => { const m = p.run.minutes - p.bought; if (m > p.run.gap) { p.run.gap = m; p.run.gapAt = p.bought; } p.bought = p.run.minutes; };

/** The best material there is anything to build with, and what the forge could work on. */
function shop(p: Player, N: Numbers, plan: Plan) {
  const { g } = p;
  // Ash: diggers from the top down. Keep some back if a recipe wants Ash.
  const wantsAsh = N.materials.some((m, i) => m.ash > 0 && R.opened(g, N, m.opens) && g.ore[R.seamOf(N, i)] >= m.ore);
  for (let again = true, i = 0; again && i < 4; i++) { again = false; for (let k = N.diggers.length - 1; k >= 0; k--) { const n = R.most(g, N, 'dig', k); if (n >= 1 && (n >= 0.2 * g.dig[k] || !g.dig[k])) { if (R.buy(g, N, 'dig', k, wantsAsh ? Math.ceil(n / 2) : Infinity)) { again = !wantsAsh; did(p); } } } }
  // The forge works on what the next course is made of. If the mountain isn't hot enough yet, a forger saves for it.
  let saving = 0; const m = R.nextMaterial(g, N);
  if (m >= 0 && R.forged(N, m) && R.opened(g, N, N.materials[m].opens) && g.blocks[m] < R.coursePrice(g, N)) {
    const r = R.recipe(g, N, m), short = R.coursePrice(g, N) - g.blocks[m];
    if (g.ore[R.seamOf(N, m)] >= r.ore && (!r.ash || g.ash >= r.ash)) {
      if (R.cold(g, N, m)) { if (r.temp <= (plan.forge ? 240 : 120) * R.heatRate(g, N)) saving = r.temp; } else { const h = g.heat; if (R.forge(g, N, m, plan.forge || plan.forgeAll ? Infinity : Math.ceil(short))) { did(p); spend(p, N, 'forge', h - g.heat); } }
      if (plan.forge) saving = Math.max(saving, Math.min(Math.min(short, g.ore[R.seamOf(N, m)] / r.ore) * r.heat, 60 * R.heatRate(g, N)));
    }
  }
  // The body: every course that can be paid for. Someone with no plan builds wide while the flock overflows the crater, and tall while it doesn't.
  for (let i = 0; i < 40 && R.canBuild(g, N); i++) { R.build(g, N); did(p); p.built = p.run.minutes; }
  // The living chain, with whatever Heat isn't being held back or saved.
  const keep = Math.max(saving, toBreak(p, N), R.ready(g, N) >= 0.4 ? want(p, N, plan) : 0);
  if (g.heat > keep) for (let again = true, i = 0; again && i < 6; i++) {
    again = false;
    for (let k = N.rows.length - 1; k >= 0; k--) {
      const spare = g.heat - keep; if (spare <= 0) break; if (!k && plan.flock && g.rows[0] >= R.sizeOf(g, N) * plan.flock) continue; const all = R.most(g, N, 'rows', k); if (all < 1) continue;
      const p1 = R.price(g, N, 'rows', k), n = Math.min(all, N.rise > 1 ? all : Math.floor(spare / p1.coin)); if (n < 1) continue;
      if (n >= 0.25 * g.rows[k] || g.rows[k] < 1) { const h = g.heat; if (R.buy(g, N, 'rows', k, n)) { again = true; did(p); spend(p, N, 'living', h - g.heat); } }
    }
  }
}
/** The Heat this player wants behind an eruption: a share of what the walls hold, but never more than a couple of minutes' worth. */
const want = (p: Player, N: Numbers, plan: Plan) => Math.max(toBreak(p, N), Math.min(plan.hold * R.strength(p.g, N), 120 * R.heatRate(p.g, N)));
/** If the mountain is big enough to break the next thing, the Heat that would do it with the chickens there are. Anyone holds on for that, if it is a few minutes away at most. */
function toBreak(p: Player, N: Numbers): number {
  const { g } = p, t = R.next(g, N), S = R.sizeOf(g, N), P = R.strength(g, N); if (!t || S * P < t.need) return 0;
  const heat = t.need / Math.max(1, Math.min(g.rows[0], S)); return heat <= P && heat <= g.heat + 240 * R.heatRate(g, N) + 60 ? heat : 0;
}
function hands(p: Player, N: Numbers, plan: Plan, seconds: number) {
  const { g } = p; p.taps += plan.taps * seconds; let n = Math.floor(p.taps); p.taps -= n; if (n < 1) return;
  while (n > 0 && g.bombs.length) { R.pick(g); n--; }
  const open = R.seams(g, N); if (!open.length) { for (let i = 0; i < n; i++) R.stoke(g, N); return; }
  // Dig the seam the best open material is made from, half the time; stoke the other half.
  let seam = open.at(-1)!; for (let m = N.materials.length - 1; m >= 0; m--) if (R.opened(g, N, N.materials[m].opens)) { seam = R.seamOf(N, m); break; }
  for (let i = 0; i < n; i++) if (p.hand++ % 2) R.stoke(g, N); else R.digUp(g, N, seam);
}
function wants(p: Player, N: Numbers, plan: Plan): boolean {
  const { g } = p; if (!R.canErupt(g, N) || p.since < 6) return false;
  if (plan.erupt === 'spam') return p.since >= 12 && (R.ashFor(g, N) >= 1 || R.reaches(g, N) || g.eruptions < 3);
  if (plan.erupt === 'whim') return p.since >= p.whim;
  if (R.reaches(g, N)) return true;
  if (plan.erupt === 'break') return !!plan.every && p.since >= plan.every * (R.opened(g, N, FORGE_OPENS) ? 1 : 0.3) && R.ready(g, N) >= 1 && R.ashFor(g, N) >= 1 && toBreak(p, N) === 0;
  if (R.ready(g, N) < 1 || R.ashFor(g, N) < 1 || toBreak(p, N) > 0) return false;
  const S = R.sizeOf(g, N), P = R.strength(g, N);
  if (plan.erupt === 'beat') return (g.rows[0] >= 0.5 * S && g.heat >= want(p, N, plan) * 0.98) || (p.since > R.settle(g, N) * 3 && g.rows[1] >= 1);
  return g.rows[0] >= S && g.heat >= P;
}
function tree(p: Player, N: Numbers, plan: Plan) {
  const { g } = p; for (let i = 0; i < 20; i++) { const id = [...plan.tree, ...N.tree.map((t) => t.id)].find((x) => R.canGrow(g, N, x)); if (!id || !R.growTree(g, N, id)) return; }
}
/** A Big One once the mountain is as full as it gets and the Magma is clearly more than last time, or when nothing has been built for a while. Never when the next thing is nearly there by the ordinary way. */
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
function erupt(p: Player, N: Numbers, big: boolean) {
  const { g, run } = p; if (big) run.shapes.push(`${g.wide}w ${g.tall}t`); const quick = p.since < 30, peak = g.best, m = R.magmaFor(g, N), spare = g.heat / (R.strength(g, N) * (big ? N.big.more : 1)), stage = g.broken, r = big ? R.bigOne(g, N)! : R.erupt(g, N)!;
  run.erupts.push({ at: run.minutes, spare, big }); spend(p, N, 'pressure', r.pressure, stage);
  run.eruptions++; run.ash += r.ash; if (quick && !big) { run.quickAsh += r.ash; run.quick++; }
  if (r.broke !== null) { run.broke.push(run.minutes); run.clock.push(run.hours); }
  if (big) { run.bigs++; run.bigAt.push(run.minutes); p.peak = m; p.chasing = peak; p.built = run.minutes; did(p); }
  p.since = 0; p.whim = 20 * 30 ** p.dice();
}
/** Away from the page: it grows and digs at the away rate, and the mountain rests in full. */
export function leave(p: Player, N: Numbers, minutes: number) { R.away(p.g, N, minutes * 60); p.run.hours += minutes / 60; p.since += minutes * 60; p.bought = p.run.minutes; }
const tick = (p: Player, N: Numbers, s: number) => { R.pass(p.g, N, s); p.run.minutes += s / 60; p.run.hours += s / 3600; p.left -= s; p.since += s; };

/** Plays on until `done` says so, or the game is finished, or a month has gone. */
export function play(p: Player, N: Numbers, plan: Plan, done: (p: Player) => boolean = () => false, most = 40 * 60): Player {
  const { g, run } = p;
  for (let i = 0; i < 400000 && !R.isOver(g, N) && !done(p) && run.hours < 24 * 30 && run.minutes < most; i++) {
    tree(p, N, plan); shop(p, N, plan);
    if (wantsBig(p, N, plan)) { erupt(p, N, true); continue; }
    if (wants(p, N, plan)) erupt(p, N, false);
    if (p.chasing !== null && R.heightOf(N, R.reach(g, N)) >= p.chasing) { run.back.push(run.minutes - run.bigAt.at(-1)!); p.chasing = null; }
    const off = plan.leave?.[p.gone]; if (off) { const at = run.broke[N.sky.findIndex((x) => x.id === off.after)]; if (at !== undefined && run.minutes >= at + off.wait) { p.gone++; if (off.idle) { did(p); tick(p, N, off.idle * 60); p.bought = run.minutes; } leave(p, N, off.minutes); continue; } }
    if (p.left <= 0) {
      const slots = DAYS[plan.day][p.day ? 'then' : 'first'], h = slots[p.slot][1];
      leave(p, N, h * 60);
      if (++p.slot >= slots.length) { p.slot = 0; p.day++; } p.left = DAYS[plan.day].then[p.slot]?.[0] * 60; continue;
    }
    const s = run.minutes < 10 ? 2 : 4; hands(p, N, plan, s); tick(p, N, s);
  }
  did(p); run.won = R.isOver(g, N); run.wide = g.wide; run.tall = g.tall; return p;
}
export const game = (N: Numbers, plan: Plan, most?: number): Run => play(start(N, plan), N, plan, undefined, most).run;
export const clone = (p: Player): Player => { const { dice, ...rest } = p; return { ...structuredClone(rest), dice }; };

/** Marz's breaks on 2026-12-26, from their game log: about 11 minutes with the page hidden after the kite, then just after the plane (they forged a little basalt first, and built none of it) 21 minutes with the page open and untouched and 33 minutes with it shut, and two short ones late. */
const MARZ_AWAY = [{ after: 'kite', wait: 3.2, minutes: 11.1 }, { after: 'plane', wait: 0, idle: 21.2, minutes: 33.27 }, { after: 'station', wait: 12.5, minutes: 2.8 }, { after: 'moon', wait: 36, minutes: 2.1 }];
const base = { day: 'straight' as Day, taps: 2, bigAt: 3, wide: -1, hold: 0.5, forge: false, big: true, tree: [] as string[] };
/** The ways of playing the report compares. */
export const PLANS: Record<string, Plan> = {
  builder: { ...base, name: 'Builds: erupts on the beat, builds evenly', erupt: 'beat' },
  spammer: { ...base, name: 'Spams: erupts the moment it can', erupt: 'spam' },
  grower: { ...base, name: 'Grows: Heat into living things', erupt: 'beat', wide: 0.75, hold: 0, tree: ['hens', 'hatch', 'ashfall', 'crater', 'nest'] },
  forger: { ...base, name: 'Forges: saves Heat for the forge', erupt: 'beat', wide: 0.35, hold: 0.3, forge: true, tree: ['bellows', 'mason', 'picks', 'seams', 'bedrock'] },
  holder: { ...base, name: 'Holds: keeps the pressure up, erupts when full', erupt: 'full', wide: 0.3, hold: 1, tree: ['ashfall', 'walls', 'stoker', 'hens'] },
  patient: { ...base, name: 'Waits: only erupts to break something', erupt: 'break' },
  idle: { ...base, name: 'Hands off: never presses the volcano or a seam', erupt: 'beat', taps: 0.1 },
  noBig: { ...base, name: 'Never sets off a Big One', erupt: 'beat', big: false },
  marz: { ...base, name: 'Like Marz: buys and forges all it can, erupts to break things, one 33-minute break', erupt: 'break', every: 300, taps: 1, hold: 0, forgeAll: true, leave: MARZ_AWAY, bigs: [47.5, 65, 84.3], tree: ['hens', 'hatch', 'ashfall', 'walls', 'crater', 'bellows', 'mason', 'picks', 'seams'] },
  careless: { ...base, name: 'Careless: erupts at random', erupt: 'whim', wide: 0.5, hold: 0 },
};
