/** npx tsx sim/walk/quick.ts [plans...] [--most=minutes] [--trace=plan] [--set path=value ...]: a quick look at how each way of playing goes, for tuning by hand. */
import { readFileSync } from 'node:fs';
import { numbers } from '../../src/next/walk/numbers';
import { derive } from './tune';
import * as R from '../../src/next/walk/rules';
import { game, play, PLANS, start } from './player';
const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const sets = Object.fromEntries(process.argv.filter((a) => a.startsWith('--set=')).map((a) => { const [k, v] = a.slice(6).split(':'); return [k, Number(v)]; }));
const from = arg('numbers');
const N = derive(sets, from ? JSON.parse(readFileSync(from, 'utf8')) : numbers()), names = process.argv.slice(2).filter((a) => !a.startsWith('-')), most = Number(arg('most') ?? 600), e = (n: number) => (n < 1e4 ? n.toFixed(0) : n.toExponential(1));
const trace = arg('trace');
if (trace) {
  const plan = PLANS[trace], p = start(N, plan), every = Number(arg('every') ?? 5);
  for (let m = every; m <= most && !R.isOver(p.g, N); m += every) {
    play(p, N, plan, (q) => q.run.minutes >= m); const g = p.g;
    console.log(`${String(m).padStart(4)}m brk ${g.broken} heat ${e(g.heat)} now ${e(R.heatRate(g, N))}/s full ${e(R.fullRate(g, N))}/s fits ${R.fits(g, N).toFixed(2)} used ${R.used(g, N).toFixed(2)} lines ${g.lines.join(',')} fire ${g.fire.toFixed(1)} | load ${e(R.load(g, N))} steady ${e(R.steadyLoad(g, N))} S ${e(R.sizeOf(g, N))} P ${e(R.strength(g, N))} need ${e(R.next(g, N)?.need ?? 0)} held ${R.held(g, N)} c ${R.courses(g)} | ash ${e(g.ash)} dig ${g.dig.map(e).join(',')} | er ${p.run.eruptions} bigs ${g.bigs} magma ${g.magma} tree ${g.tree.length} buys ${p.run.buys.length} gates ${p.run.gates}`);
  }
} else for (const [id, plan] of Object.entries(PLANS)) {
  if (names.length && !names.includes(id)) continue;
  const t = Date.now(), r = game(N, plan, most);
  console.log(`${id.padEnd(9)} ${r.won ? 'won' : 'no '} ${r.minutes.toFixed(0).padStart(4)}m erupt ${String(r.eruptions).padStart(4)} bigs ${String(r.bigs).padStart(2)} gates ${r.gates} gap ${r.gap.toFixed(1)}m@${r.gapAt.toFixed(0)} c ${R.courses(r.g)} tree ${r.g.tree.length} buys ${r.buys.length} | ${r.broke.map((m) => m.toFixed(1)).join(' ')} | back ${r.back.map((m) => m.toFixed(1)).join(' ')} [${Date.now() - t}ms]`);
}
