/**
 * npx tsx sim/grow/walker.ts: the page's whole-game walker (tools/walk-grow.ts, `whole`), played by the rules alone, with one of its habits changed at a time.
 * It answers why that walker took 6 to 7 hours of the game's time when the simulator's builder takes under 2.
 */
import { numbers, type Numbers } from '../../src/next/grow/numbers';
import * as R from '../../src/next/grow/rules';

interface Habits {
  /** bar: what the bar's line says, as the walker did. turns: wide and tall by turns. */ build: 'bar' | 'turns';
  /** Stops buying chickens at this many times what the crater fits. The walker: 1.5. 0: never stops. */ flock: number;
  /** steps: a Big One every four more courses, as the walker did. pays: when it pays this many times the last. */ big: 'steps' | number;
  /** Seconds let pass in one go when nothing was bought. The walker: 40. */ wait: number;
  /** How many turns it takes between looks at the screen. The page only redraws its buttons between the walker's bursts of 40 turns, so for 39 turns in 40 it pressed buttons as they were at the last look: one that had been greyed out stayed greyed out. 1: it sees every change at once, as a person does. */ looks: number;
}
const WALKER: Habits = { build: 'bar', flock: 1.5, big: 'steps', wait: 40, looks: 40 };
function play(N: Numbers, h: Habits, most = 24 * 3600) {
  const g = R.newGame(N); let t = 0, last = 0; const broke: number[] = [], bigs: string[] = [], said = { tall: 0, wide: 0, other: 0 }, pass = (s: number) => { R.pass(g, N, s); t += s; };
  let turn = 0, seen = { rows: [] as boolean[], dig: [] as boolean[], build: false, forge: false, erupt: false, seams: [] as number[], rocks: 0 };
  while (t < most && !R.isOver(g, N)) {
    const was = g.broken; if (turn++ % h.looks === 0) { const m = R.nextMaterial(g, N); seen = { rows: N.rows.map((_, k) => R.most(g, N, 'rows', k) >= 1), dig: N.diggers.map((_, k) => R.most(g, N, 'dig', k) >= 1), build: R.canBuild(g, N), forge: m >= 0 && R.forged(N, m) && R.mostForge(g, N, m) >= 1, erupt: R.canErupt(g, N), seams: R.seams(g, N), rocks: g.bombs.length }; }
    for (const x of N.tree) R.growTree(g, N, x.id); for (let i = 0; i < seen.rocks && g.bombs.length; i++) R.pick(g, 0);
    if (R.reaches(g, N)) { if (!seen.erupt) continue; R.erupt(g, N); turn = 0; pass(6); if (g.broken > was) broke.push(t / 60); continue; }
    const m = R.nextMaterial(g, N), stuck = m < 0 || !R.opened(g, N, N.materials[m].opens), worth = R.magmaFor(g, N);
    if (R.canBig(g, N) && g.run > 600 && (h.big === 'steps' ? stuck || R.courses(g) >= 20 + 4 * g.bigs : worth >= Math.max(8, h.big * last) || (stuck && worth >= Math.max(4, last)))) { bigs.push(`${g.wide}w ${g.tall}t at ${(t / 60).toFixed(0)} min`); last = worth; R.bigOne(g, N); turn = 0; pass(10); if (g.broken > was) broke.push(t / 60); continue; }
    for (const s of seen.seams) for (let i = 0; i < 3; i++) R.digUp(g, N, s);
    if (m >= 0 && R.forged(N, m) && seen.forge) R.forge(g, N, m);
    if (R.canBuild(g, N)) { if (!seen.build) continue; const why = R.held(g, N); said[why === 'walls' ? 'tall' : why === 'crater' ? 'wide' : 'other']++; R.build(g, N, h.build === 'turns' ? (g.wide <= g.tall ? 'wide' : 'tall') : why === 'crater' || (why !== 'walls' && g.wide <= g.tall) ? 'wide' : 'tall'); continue; }
    for (let k = N.diggers.length - 1; k >= 0; k--) if (seen.dig[k]) R.buy(g, N, 'dig', k);
    const saving = m >= 0 && R.forged(N, m) && R.opened(g, N, N.materials[m].opens) && g.ore[R.seamOf(N, m)] >= R.recipe(g, N, m).ore; let did = false;
    if (!saving || R.cold(g, N, m) || g.heat > R.recipe(g, N, m).heat * 40) for (let k = N.rows.length - 1; k >= 0; k--) if (seen.rows[k] && R.most(g, N, 'rows', k) >= 1 && (k > 0 || !h.flock || g.rows[0] < R.sizeOf(g, N) * h.flock)) did = R.buy(g, N, 'rows', k) > 0 || did;
    if (R.canErupt(g, N) && g.age > R.settle(g, N) && R.ashFor(g, N) >= 1 && R.held(g, N) !== 'heat') { if (seen.erupt) { R.erupt(g, N); turn = 0; pass(6); } continue; }
    for (let i = 0; i < 5; i++) R.stoke(g, N); pass(did ? 8 : h.wait);
  }
  return { g, t, broke, bigs, said, won: R.isOver(g, N) };
}
const N = numbers(), clock = (m: number) => (m < 90 ? `${m.toFixed(0)} min` : `${(m / 60).toFixed(1)} h`);
console.log('| The walker, with | Finished | Eruptions | Big Ones | Shape at each of the first Big Ones | The bar said, at each course | Sky\'s edge to space station |\n|---|---|---|---|---|---|---|');
for (const [name, more] of [['nothing changed', {}], ['eyes that see every change at once, as a person does', { looks: 1 }], ['eyes that see at once, wide and tall by turns', { looks: 1, build: 'turns' }], ['eyes that see at once, no limit on chickens', { looks: 1, flock: 0 }], ['eyes that see at once, a Big One only when it pays 3 times the last', { looks: 1, big: 3 }], ['wide and tall by turns, but the same slow eyes', { build: 'turns' }], ['eyes that see at once, and all three changed', { looks: 1, flock: 0, build: 'turns', big: 3 }], ['eyes that see at once, and looking every 8 seconds', { looks: 1, wait: 8 }]] as [string, Partial<Habits>][]) {
  const r = play(N, { ...WALKER, ...more });
  console.log(`| ${name} | ${r.won ? clock(r.t / 60) : `not in 24 h (${r.g.broken} of ${N.sky.length})`} | ${r.g.eruptions} | ${r.g.bigs} | ${r.bigs.slice(0, 5).join('; ') || 'none'} | ${r.said.tall} tall, ${r.said.wide} wide, ${r.said.other} neither | ${r.broke[5] !== undefined && r.broke[6] !== undefined ? clock(r.broke[6] - r.broke[5]) : 'never'} |`);
}
