/** Plays whole games of Hotter with no screen. Pretend people, each with one way of spending Heat, building and erupting. */
import type { Numbers } from '../../src/next/hotter/numbers';
import * as R from '../../src/next/hotter/rules';

export interface Plan {
  name: string;
  /** Presses a second, half on the volcano and half on the seams, while at the screen. */ taps: number;
  /** ahead: buys fuel only if it brings the next goal nearer. always: whenever it can. cheap: one at a time, never skipping a kind. */ fuel: 'ahead' | 'always' | 'cheap';
  /** break: when it would break the next thing. spam: the moment the button lights. full: once the Heat has stopped growing, whatever it breaks. whim: at random. */ erupt: 'break' | 'spam' | 'full' | 'whim';
  /** Only builds and buys while the volcano is full. */ waits?: boolean;
  /** Leaves Heat alone once it is this share of what the next thing in the sky needs. */ saves?: number;
  tree?: string[]; seed?: number;
  /** Seconds between two looks at the buttons. A person doesn't act every second. */ looks?: number;
  /** Breaks: `wait` minutes after breaking a thing, the page sits open and untouched for `idle` minutes, then shut for `minutes`. */ leave?: { after: string; wait: number; idle?: number; minutes: number }[];
  /** Minutes at the game, then hours away, again and again. */ visits?: [number, number];
}
/** One mountain, from the first press to its eruption. */
export interface Climb {
  start: number; end: number; courses: number; broke: string | null; heat: number;
  /** Minutes to get back to the courses of the mountain before. */ back: number;
  /** The first things done, in order. */ opening: string[]; /** Things done by hand up to the old height, and in all. */ steps: number; again: number;
  /** Fuel bought: what each cost, what it added in Heat a second, and when. */ bought: { at: number; cost: number; adds: number; drop: number }[];
}
export interface Run {
  won: boolean; minutes: number; hours: number; climbs: Climb[]; broke: number[];
  /** Minutes at the screen, and those at capacity. */ played: number; full: number;
  /** The longest stretch at the screen with nothing bought, hired, melted, built or grown, in minutes, and when. */ gap: number; gapAt: number;
  trace: string[]; g: R.Game;
}

export function play(N: Numbers, plan: Plan, most = 12 * 60, log = false): Run {
  const g = R.newGame(N), run: Run = { won: false, minutes: 0, hours: 0, climbs: [], broke: [], played: 0, full: 0, gap: 0, gapAt: 0, trace: [], g };
  let seed = 1 + (plan.seed ?? 0) * 7919; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647; dice();
  let last = 0, taps = 0, hand = 0, gone = 0, look = 0, session = plan.visits?.[0] ?? Infinity, whim = 60 * 2 ** (4 * dice()), old = 0;
  const fresh = (): Climb => ({ start: run.minutes, end: 0, courses: 0, broke: null, heat: 0, back: NaN, opening: [], steps: 0, again: 0, bought: [] }); let climb = fresh();
  const say = (s: string) => { if (log) run.trace.push(`${run.minutes.toFixed(1).padStart(6)}  ${s}  [heat ${g.heat.toExponential(1)} of ${R.holds(g, N).toExponential(1)}, ${R.heatRate(g, N).toExponential(1)}/s, dig ${R.digRate(g, N).toFixed(1)}/s]`); };
  const did = (what: string) => { if (run.minutes - last > run.gap) { run.gap = run.minutes - last; run.gapAt = last; } last = run.minutes; climb.steps++; if (climb.opening.length < 8 && climb.opening.at(-1) !== what) climb.opening.push(what); say(what); };
  /** The Heat wanted next, for something other than fuel: the eruption that breaks a thing, or the forge. 0 for none. */
  const goal = () => {
    const t = R.next(g, N)!, m = R.nextMaterial(g, N), can = R.holds(g, N);
    if (plan.erupt === 'break' && can >= t.need) return t.need;
    if (m >= 0 && R.melted(N, m) && R.opened(g, N, N.materials[m].opens) && N.materials[m].temp <= can) { const short = R.coursePrice(g, N) - g.blocks[m]; if (short > 0 && g.ore[R.seamOf(N, m)] >= Math.min(short, 1) * N.materials[m].ore) return Math.max(N.materials[m].temp, Math.min(can, short * R.recipe(g, N, m).heat)); }
    return 0;
  };
  const fuel = () => {
    for (let i = 0; i < 40; i++) {
      const up = plan.fuel === 'cheap' ? (g.fuel < 0 || g.on >= N.road.most ? g.fuel + 1 : -1) : R.offered(g, N), can = (k: number) => k >= 0 && k < N.fuels.length && R.mostFuel(g, N, k) > 0;
      const k = can(up) ? up : can(g.fuel) ? g.fuel : -1; if (k < 0) return;
      const cost = R.fuelPrice(g, N, k), now = R.heatRate(g, N), G = goal(), then = { ...g, fuel: k, on: k === g.fuel ? g.on + 1 : 1 }, r2 = R.heatRate(then, N);
      if (plan.fuel === 'ahead' && G && (Math.max(0, G - g.heat) + (G > g.heat ? cost : 1e99)) / r2 >= Math.max(0, G - g.heat) / now) return;
      if (plan.saves && g.heat >= plan.saves * R.next(g, N)!.need) return;
      R.buyFuel(g, N, k, 1); climb.bought.push({ at: run.minutes, cost, adds: r2 - now, drop: 1 - R.heatRate(g, N) / now }); did(N.fuels[k].id);
    }
  };
  const shop = () => {
    for (const id of [...(plan.tree ?? []), ...N.tree.map((t) => t.id)]) if (R.growTree(g, N, id)) did(`tree ${id}`);
    for (let k = N.diggers.length - 1; k >= 0; k--) if (R.hire(g, N, k)) did(`hire ${N.diggers[k].id}`);
    if (plan.waits && g.heat < R.holds(g, N) * 0.999) return;
    for (let i = 0; i < 40; i++) { if (R.canBuild(g, N)) { const m = R.nextMaterial(g, N); R.build(g, N); did(`build ${N.materials[m].id}`); } else if (R.mostForge(g, N) > 0 && (R.mostForge(g, N) >= R.coursePrice(g, N) - g.blocks[R.nextMaterial(g, N)] - 1e-6 || g.heat >= R.holds(g, N) * 0.9)) { const m = R.nextMaterial(g, N); if (!R.forge(g, N)) break; did(`melt ${N.materials[m].id}`); } else break; }
    if (Number.isNaN(climb.back) && run.climbs.length && g.courses >= old) { climb.back = run.minutes - climb.start; climb.again = climb.steps; }
    fuel();
  };
  const wants = () => { if (!R.canErupt(g, N)) return false; const age = run.minutes - climb.start; return plan.erupt === 'spam' ? true : plan.erupt === 'whim' ? age * 60 >= whim : R.reaches(g, N) || (plan.erupt === 'full' && g.heat >= R.holds(g, N) && run.minutes - last > 2); };
  const away = (minutes: number) => { R.away(g, N, minutes * 60); run.hours += minutes / 60; last = run.minutes; };
  while (!R.isOver(g, N) && run.minutes < most && run.hours < 24 * 30) {
    if (look <= 0) {
      shop(); look = plan.looks ?? 2;
      if (wants()) {
        const r = R.erupt(g, N)!; did('erupt'); Object.assign(climb, { end: run.minutes, courses: r.courses, heat: r.heat, broke: r.broke === null ? null : N.sky[r.broke].id }); run.climbs.push(climb); old = Math.max(r.courses, plan.erupt === 'break' ? 0 : old); if (r.broke !== null) run.broke.push(run.minutes);
        say(`== ${climb.broke ?? 'nothing'}: ash ${r.ash}, magma ${r.magma}, ${r.courses} courses`); climb = fresh(); whim = 60 * 2 ** (4 * dice()); continue;
      }
    }
    const off = plan.leave?.[gone], at = off ? run.broke[N.sky.findIndex((s) => s.id === off.after)] : undefined;
    if (off && at !== undefined && run.minutes >= at + off.wait) { gone++; if (off.idle) { R.pass(g, N, off.idle * 60); run.minutes += off.idle; run.hours += off.idle / 60; } away(off.minutes); continue; }
    if (run.minutes >= session) { away(plan.visits![1] * 60); session = run.minutes + plan.visits![0]; continue; }
    const s = 1; taps += plan.taps * s; let n = Math.floor(taps); taps -= n; const seams = R.seams(g, N);
    // The nearer seam, unless there is already enough for the next course.
    while (n-- > 0) { if (hand++ % 2 || !seams.length) R.stoke(g, N); else R.digUp(g, N, seams[0]); }
    if (g.heat >= R.holds(g, N) * 0.999) run.full += s / 60;
    run.played += s / 60; R.pass(g, N, s); run.minutes += s / 60; run.hours += s / 3600; look -= s;
  }
  did('end'); run.won = R.isOver(g, N); return run;
}

/** Marz's breaks on 2026-12-26, from their game log: about 11 minutes with the page hidden early on, 21 minutes with it open and untouched and then 33 with it shut, and two short ones late. Tied here to this game's sky. */
const MARZ_AWAY = [{ after: 'plane', wait: 3.2, minutes: 11.1 }, { after: 'balloon', wait: 0, idle: 21.2, minutes: 33.27 }, { after: 'station', wait: 12.5, minutes: 2.8 }, { after: 'moon', wait: 12, minutes: 2.1 }];
const base = { taps: 2, fuel: 'ahead' as const, erupt: 'break' as const };
/** The ways of playing the report compares. */
export const PLANS: Record<string, Plan> = {
  builder: { ...base, name: 'Steady builder: builds and buys what brings the next goal nearer' },
  fuel: { ...base, name: 'Buys fuel whenever it can', fuel: 'always' },
  builds: { ...base, name: 'Builds whenever it can, one press on the volcano in five', fuel: 'always', tree: ['picks', 'bellows', 'mason', 'seams'], looks: 1 },
  waits: { ...base, name: 'Waits until full before building or buying', fuel: 'always', waits: true },
  cheap: { ...base, name: 'Cheapest first: never skips a kind of fuel', fuel: 'cheap' },
  saves: { ...base, name: 'Saves for eruptions: stops buying at a third of the way', fuel: 'always', saves: 0.33 },
  full: { ...base, name: 'Erupts once the mountain is full and there is nothing to buy', fuel: 'always', erupt: 'full' },
  spam: { ...base, name: 'Erupts as fast as it can', fuel: 'always', erupt: 'spam' },
  random: { ...base, name: 'Careless: erupts at random', fuel: 'always', erupt: 'whim', looks: 10 },
  idle: { ...base, name: 'Hands off: one press every ten seconds', taps: 0.1 },
  visits: { ...base, name: 'Leaves and comes back: 15 minutes, then 4 hours away', visits: [15, 4] },
  marz: { ...base, name: 'Like Marz: buys and melts all it can, long breaks', taps: 1, fuel: 'always', looks: 4, leave: MARZ_AWAY },
};
