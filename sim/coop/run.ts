/** npm run sim:coop: plays the coop loop with every pretend player and prints how it goes. Add changes as JSON to try other numbers, and "log" for the first player's whole game. */
import { withChanges } from '../../src/next/coop/numbers';
import { PLAYERS, playOut } from './player';
const N = withChanges(JSON.parse(process.argv[2]?.startsWith('{') ? process.argv[2] : '{}'));
for (const p of PLAYERS) {
  const r = playOut(N, p); console.log(`${p.name.padEnd(28)} ${r.over ? `${r.minutes.toFixed(1)} min`.padStart(9) : 'NOT DONE'.padStart(9)}  ${String(r.eruptions).padStart(4)} eruptions  dull ${r.gap.toFixed(1)}  broke ${r.broke.map((b) => b.toFixed(1)).join(' ')}  ${JSON.stringify(r.bought).replaceAll('"', '')}`);
  if (process.argv.includes('log') && p === PLAYERS[0]) console.log(r.log.join('\n'));
}
