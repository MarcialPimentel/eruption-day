/**
 * npx tsx sim/hotter/tune.ts <plain|fuller|walls> <file> [rounds] [seed]: looks for numbers that give one Heat rule the wanted pace, by small random steps, keeping what scores better.
 * Every rule goes through the same search with the same goals, so none is compared with numbers made for another. It writes the changes, by path, and nothing else.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { numbers, paths, tidy, withChanges, type Numbers } from '../../src/next/hotter/numbers';
import { play, PLANS, type Run } from './player';

/** The three Heat rules. */
export const RULES: Record<string, Record<string, number>> = { plain: { 'fire.fuller': 0, 'fire.walls': 1 }, fuller: { 'fire.fuller': 3, 'fire.walls': 1 }, walls: { 'fire.fuller': 0, 'fire.walls': 1.5 } };
/** Minutes wanted for each mountain. The first two are the brief's; the rest grow a little, to about 90 to 120 in all. */
export const WANT = [4, 8.5, 10, 11, 12, 13, 14, 15];
/** What the search may move. Anything else is a choice made by hand. */
const KNOBS = ['materials.sand.hard', 'materials.rock.hard', 'materials.basalt.heat', 'materials.iron.hard', 'materials.iron.heat', 'materials.steel.hard', 'materials.steel.heat', 'materials.comet.hard', 'materials.comet.heat', 'body.grow',
  'diggers.digger.rate', 'diggers.lift.rate', 'diggers.drill.rate', 'ash.per', 'ash.power', 'old.share', 'old.rich', 'hand.digShare', 'hand.stokeShare',
  'fuels.cow.rate', 'fuels.barn.rate', 'fuels.village.rate', 'fuels.town.rate', 'fuels.mountain.rate', 'fuels.moon.rate', 'fuels.mars.rate', 'sky.plane.need', 'sky.balloon.need', 'sky.spy.need', 'sky.station.need', 'sky.moon.need', 'sky.comet.need', 'sky.mars.need', 'sky.jupiter.need'];
const out = (x: number, lo: number, hi: number) => (Number.isFinite(x) ? (x < lo ? lo - x : x > hi ? x - hi : 0) : 1);
/** One of the next fuel must beat a full road of the last, or buying it would be a step down. */
export const ladder = (N: Numbers) => N.fuels.every((f, k) => !k || (f.rate >= 1.1 * N.road.most * N.fuels[k - 1].rate && f.rate <= 2.2 * N.road.most * N.fuels[k - 1].rate));
const pace = (r: Run) => WANT.reduce((n, w, i) => { const c = r.climbs[i]; return n + (c && r.won ? Math.log((c.end - c.start) / w) ** 2 : 2); }, 0);
export const backs = (r: Run) => r.climbs.slice(1).map((c, i) => c.back / (r.climbs[i].end - r.climbs[i].start));
/** What an eruption leaves must be of use on the very next mountain: a digger and a branch after the first, and the new kinds of digger right after the things that open them. And every mountain has at least three courses the last one hadn't. */
const gifts = (r: Run) => { const did = (i: number, what: string) => r.climbs[i]?.opening.some((x) => x.startsWith(what)) ?? false; return [did(1, 'hire digger'), did(1, 'tree'), did(2, 'hire lift'), did(3, 'hire drill')].filter((x) => !x).length + r.climbs.slice(1).reduce((n, c, i) => n + 0.3 * out(c.courses - r.climbs[i].courses, 3, 99) ** 2, 0); };
export function cost(N: Numbers): number {
  if (!ladder(N)) return 1e9; const b = play(N, PLANS.builder, 240); let n = 3 * pace(b); if (!b.won) return n + 100;
  n += gifts(b) + backs(b).reduce((a, x, i) => a + (i ? 4 : 30) * out(x, 0.21, 0.34) ** 2, 0) + 60 * out(b.full / b.played, 0.35, 0.65) ** 2 + 0.5 * out(b.gap, 0, 2.6) ** 2;
  if (n > 8) return n + 10;
  const f = play(N, PLANS.fuel, 240); n += 3 * pace(f) + 30 * out(backs(f)[0], 0.21, 0.34) ** 2 + 20 * out(f.full / f.played, 0.3, 0.7) ** 2; const m = play(N, PLANS.marz, 240), s = play(N, PLANS.spam, 400), v = play(N, PLANS.idle, 300);
  n += 10 * out(Math.max(m.minutes / b.minutes, b.minutes / m.minutes), 1, 1.4) ** 2 + 0.3 * out(m.gap, 0, 2.6) ** 2 + 3 * out(s.minutes / b.minutes, 1.7, 99) ** 2 + 0.05 * out(v.gap, 0, 5) ** 2; return n;
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('sim/hotter/tune.ts')) {
  setPriority(10);
  const [rule, file, rounds = '4000', seed0 = '1'] = process.argv.slice(2); let seed = Number(seed0); const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) dice();
  const now = Object.fromEntries(paths(numbers())); let best: Record<string, number> = { ...RULES[rule], ...(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}) }, score = cost(withChanges(best)); const from = score;
  for (let i = 0; i < Number(rounds); i++) {
    const t = { ...best }, n = 1 + Math.floor(dice() * 4), wide = [0.5, 0.2, 0.06][i % 3];
    for (let k = 0; k < n; k++) { const p = KNOBS[Math.floor(dice() * KNOBS.length)], v = t[p] ?? now[p]; t[p] = tidy(/power|body\.grow/.test(p) ? v + (dice() - 0.5) * wide * 0.3 : v * Math.exp((dice() - 0.5) * 2 * wide)); if (p === 'body.grow') t[p] = Math.min(1.7, Math.max(1.1, t[p])); if (p === 'old.share') t[p] = Math.min(0.8, Math.max(0.2, t[p])); if (p.endsWith('Share')) t[p] = Math.min(0.2, t[p]); if (p === 'ash.power') t[p] = Math.min(0.6, Math.max(0.2, t[p])); }
    let c = 1e9; try { c = cost(withChanges(t)); } catch { continue; }
    if (c < score) { best = t; score = c; if (i % 10 === 0) writeFileSync(file, JSON.stringify(best, null, 1)); }
  }
  writeFileSync(file, JSON.stringify(best, null, 1)); console.log(rule, 'score', from.toFixed(2), '->', score.toFixed(3));
}
