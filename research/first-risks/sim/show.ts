/** npm run show: prints the best line found, year by year, for the main cases (from results/fixes.json). */
import { readFileSync } from 'node:fs';
import { base, fixes } from './experiments';
import { makeRules, play, withChanges, THINGS, type YearLog } from './model';
import type { Row } from './run-types';

const { rows } = JSON.parse(readFileSync(new URL('../results/fixes.json', import.meta.url), 'utf8')) as { rows: Row[] };
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : ['Rules as written', 'Added-up score + upkeep and rot'];
for (const row of rows.filter((x) => wanted.includes(x.name))) {
  const c = [base, ...fixes].find((x) => x.name === row.name)!;
  const log: YearLog[] = [];
  play(makeRules(row.run, withChanges(c.changes)), row.plan, 0, log);
  console.log(`\n${row.name}, ${row.run}. Best scores by seed: ${row.seedScores.join(', ')}`);
  log.forEach((l, i) => {
    const bought = Object.entries(l.bought.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {})).map(([k, n]) => `${n} ${k}`).join(', ');
    console.log(`y${i + 1}: fed ${Math.round((100 * l.fedSize) / (l.hadSize || 1))}% = ${Math.round(l.height)} m; threw in ${THINGS.map((t, k) => (l.fed[k] ? `${l.fed[k]} ${t}` : '')).filter(Boolean).join(', ') || 'nothing'}; bought ${bought || 'nothing'}`);
  });
}
