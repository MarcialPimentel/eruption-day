/** npx tsx sim/grow/trace.ts <plan> <minutes> <every>: how one pretend player's game stands, every so often. */
import { numbers } from '../../src/next/grow/numbers';
import * as R from '../../src/next/grow/rules';
import { play, PLANS, start } from './player';
const N = numbers(), plan = PLANS[process.argv[2] ?? 'builder'], until = Number(process.argv[3] ?? 60), every = Number(process.argv[4] ?? 5), p = start(N, plan), e = (n: number) => (n < 1e4 ? n.toFixed(0) : n.toExponential(1));
for (let m = every; m <= until && !R.isOver(p.g, N); m += every) {
  play(p, N, plan, (q) => q.run.minutes >= m); const g = p.g;
  console.log(`${String(m).padStart(4)}m brk ${g.broken} heat ${e(g.heat)} +${e(R.heatRate(g, N))}/s rows ${g.rows.map(e).join(',')} | ash ${e(g.ash)} dig ${g.dig.map(e).join(',')} ore ${g.ore.map(e).join(',')} blk ${g.blocks.map(e).join(',')} | S ${e(R.sizeOf(g, N))} P ${e(R.strength(g, N))} SP ${e(R.sizeOf(g, N) * R.strength(g, N))} need ${e(R.next(g, N)?.need ?? 0)} held ${R.held(g, N)} w ${g.wide} t ${g.tall} | er ${p.run.eruptions} bigs ${g.bigs} magma ${g.magma} tree ${g.tree.join(',')} bigM ${R.magmaFor(g, N)}`);
}
