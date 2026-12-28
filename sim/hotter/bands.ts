/** What Hotter is measured on, for docs/balance/hotter-targets.json, `npm run sim:hotter` and `npm run balance:hotter`. */
import { withChanges, type Numbers } from '../../src/next/hotter/numbers';
import { play, PLANS, type Plan, type Run } from './player';

/** There is no chance in the game, so the balance loop's three blocks of seeds are three sets of timings: tuned on the first, agreed by the second, checked on the third. */
export interface Timing { taps: number; looks: number; seed: number }
export const TIMINGS: Record<'tuned' | 'second' | 'checked', Timing> = { tuned: { taps: 2, looks: 2, seed: 0 }, second: { taps: 1.7, looks: 3, seed: 1 }, checked: { taps: 2.4, looks: 1, seed: 2 } };
export const timingFor = (firstSeed: number): Timing => (firstSeed >= 2001 ? TIMINGS.second : firstSeed >= 1001 ? TIMINGS.checked : TIMINGS.tuned);
export const long = (r: Run, i: number) => (r.climbs[i] ? r.climbs[i].end - r.climbs[i].start : NaN);
const middle = (list: number[]) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
/** How long fuel takes to bring back the Heat it cost, in seconds, and the share that does before the eruption or before a better fuel takes the road. */
export function payback(r: Run) {
  const all = r.climbs.flatMap((c) => c.bought.map((b) => ({ secs: b.cost / b.adds, paid: b.adds * (c.end - b.at) * 60 >= b.cost, drop: b.drop })));
  return { secs: middle(all.map((b) => b.secs)), most: Math.max(...all.map((b) => b.secs)), paid: all.filter((b) => b.paid).length / all.length, drops: all.filter((b) => b.drop > 0.001).length / all.length, drop: Math.max(0, ...all.map((b) => b.drop)) };
}
/** How much quicker the game gets if everything burns 30% hotter, and if everything is dug 30% faster. The share that comes from digging is how much of the game is the mountain's. */
export function parts(N: Numbers, plan: Plan, now: Run) {
  const at = (paths: [string, number][]) => withChanges(Object.fromEntries(paths), N), fuel = play(at(N.fuels.map((f) => [`fuels.${f.id}.rate`, f.rate * 1.3])), plan).minutes, dig = play(at(N.materials.map((m) => [`materials.${m.id}.hard`, m.hard / 1.3])), plan).minutes;
  const a = Math.max(0, 1 - fuel / now.minutes), b = Math.max(0, 1 - dig / now.minutes); return { fuel: a, dig: b, build: b / (a + b || 1) };
}
/** How alike the first eight things done on two mountains are, 0 to 1: the share in the same place. */
export const alike = (a: string[], b: string[]) => a.filter((x, i) => x === b[i]).length / Math.max(1, a.length);
export interface Seen { flat: Record<string, number>; runs: Record<string, Run> }
export function measures(N: Numbers, t: Timing = TIMINGS.tuned): Seen {
  const runs = Object.fromEntries(Object.entries(PLANS).map(([id, p]) => [id, play(N, { ...p, taps: p.taps === 2 ? t.taps : p.taps, looks: p.looks ?? t.looks, seed: t.seed }, 10 * 60)]));
  const b = runs.builder, m = runs.marz, back = b.climbs.slice(1).map((c, i) => c.back / long(b, i)), won = (r: Run) => (r.won ? r.minutes : 10 * 60), pay = payback(b), busy = ['builder', 'fuel', 'builds', 'cheap', 'saves', 'full', 'marz'];
  return { runs, flat: {
    'spam.slower': won(runs.spam) / won(b), 'random.slower': won(runs.random) / won(b), 'marz.apart': Math.max(won(m) / won(b), won(b) / won(m)), 'all.gap': Math.max(...busy.map((x) => runs[x].gap)), 'builder.full': b.full / b.played, 'marz.full': m.full / m.played,
    'builder.back': back[0], 'builder.backLater': middle(back.slice(1)), 'opening.alike': alike(b.climbs[0].opening, b.climbs[1]?.opening ?? b.climbs[0].opening), 'builder.first': long(b, 0), 'builder.second': b.broke[1] ?? NaN, 'builder.minutes': b.won ? b.minutes : NaN, 'marz.minutes': m.won ? m.minutes : NaN,
    'fuel.paid': pay.paid, 'fuel.drop': pay.drop, 'builder.build': parts(N, PLANS.builder, play(N, PLANS.builder)).build,
  } };
}
