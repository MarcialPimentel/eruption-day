/** npm run sim:coop: plays the coop loop with every pretend player and prints how it goes. Add changes as JSON to try other numbers, and "log" for the first player's whole game. */
import { withChanges } from '../../src/next/coop/numbers';
import { GROUPS, OTHERS, playOut, THINGS, WAYS, without } from './player';
const N = withChanges(JSON.parse(process.argv[2]?.startsWith('{') ? process.argv[2] : '{}')); let best = 90;
for (const p of [...WAYS, ...OTHERS]) {
  const r = playOut(N, p); if (r.over) best = Math.min(best, r.minutes); console.log(`${p.name.padEnd(30)} ${r.over ? `${r.minutes.toFixed(1)} min`.padStart(9) : 'NOT DONE'.padStart(9)}  ${String(r.eruptions).padStart(4)} eruptions, held ${r.hold.toFixed(0)} s  dull ${r.gap.toFixed(1)}  broke ${r.broke.map((b) => b.toFixed(1)).join(' ')}  ${JSON.stringify(r.bought).replaceAll('"', '')}`);
  if (process.argv.includes('log') && p === WAYS[0]) console.log(r.log.join('\n'));
}
console.log(`\nThe quickest of the three ways, without:`); for (const [name, list] of [...THINGS.map((t): [string, string[]] => [t, [t]]), ...Object.entries(GROUPS)]) { const m = without(N, list); console.log(`${name.padEnd(30)} ${m.toFixed(1)} min  x${(m / best).toFixed(2)}`); }
