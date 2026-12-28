/** npx tsx sim/hotter/trace.ts [plan] [path=value …]: one pretend game, line by line, or every plan in short with "all". */
import { readFileSync } from 'node:fs';
import { withChanges } from '../../src/next/hotter/numbers';
import { play, PLANS } from './player';
const [who = 'builder', ...set] = process.argv.slice(2), N = withChanges(Object.assign({}, ...set.map((s) => { if (s.endsWith('.json')) return JSON.parse(readFileSync(s, 'utf8')); const [k, v] = s.split('='); return { [k]: Number(v) }; })));
for (const id of who === 'all' ? Object.keys(PLANS) : [who]) {
  const r = play(N, PLANS[id], 300, true); if (who !== 'all') console.log(r.trace.join('\n'));
  console.log(`${id}: ${r.won ? 'won' : 'NOT won'} ${r.minutes.toFixed(1)} min, ${r.climbs.length} climbs, full ${(100 * r.full / r.played).toFixed(0)}%, gap ${r.gap.toFixed(1)} at ${r.gapAt.toFixed(0)} | ` + r.climbs.slice(0, 12).map((c, i) => `${c.broke ?? '-'} ${(c.end - c.start).toFixed(1)}${i ? `(back ${c.back.toFixed(1)}=${(100 * c.back / (r.climbs[i - 1].end - r.climbs[i - 1].start)).toFixed(0)}%)` : ''}`).join(', '));
}
