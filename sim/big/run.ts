/** npm run sim:big: plays the front page's rules with every pretend player and prints how it goes. Add changes as JSON to try other numbers, "log" for the first player's whole game, and "without" for what each thing is worth. */
import { withChanges } from '../../src/next/big/numbers';
import * as R from '../../src/next/big/rules';
import { OTHERS, playOut, WAYS, without } from './player';
const N = withChanges(JSON.parse(process.argv[2]?.startsWith('{') ? process.argv[2] : '{}')); let best = 150; const f = (x: number) => x.toFixed(1), e = (x: number) => x.toExponential(1);
for (const p of [...WAYS, ...OTHERS]) {
  const r = playOut(N, p); if (r.over && WAYS.includes(p)) best = Math.min(best, r.minutes);
  console.log(`${p.name.padEnd(30)} ${r.over ? `${f(r.minutes)} min` : 'NOT DONE'}  ${r.eruptions} eruptions, held ${r.hold.toFixed(0)} s, longest with nothing new ${f(r.gap)} (at ${f(r.gapAt)})\n   broke ${r.broke.map(f).join(' ')}`);
  for (const [i, s] of r.runs.entries()) console.log(`   stretch ${i + 1}: ${f(s.minutes)} min${i ? `, past the old flag in ${f(s.back)}` : ''}, to ${e(s.high)}, Big One ${e(s.big)} for ${s.magma} Magma, ${s.broke} broken, first ${s.firsts.join(' ')}`);
  if (process.argv.includes('log') && p === WAYS[0]) console.log(r.log.join('\n'));
}
if (process.argv.includes('without')) for (const t of R.thingsOf(N)) if (t !== 'chickens') { const m = without(N, [t]); console.log(`without ${t.padEnd(12)} ${f(m)} min  x${(m / best).toFixed(2)}`); }
