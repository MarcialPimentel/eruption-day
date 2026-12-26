/** npx tsx sim/grow/quick.ts [plans...] [--pace] [--most=minutes]: a quick look at how each way of playing goes, for tuning by hand. */
import { writeFileSync } from 'node:fs';
import { asText, numbers } from '../../src/next/grow/numbers';
import { pace } from './pace';
import { game, PLANS } from './player';
const N = numbers(), names = process.argv.slice(2).filter((a) => !a.startsWith('-')), most = Number(process.argv.find((a) => a.startsWith('--most='))?.slice(7) ?? 600);
if (process.argv.includes('--pace')) { pace(N); if (process.argv.includes('--write')) writeFileSync('src/next/grow/numbers.json', asText(N)); console.log(asText(N).split('\n').filter((l) => /"(sand|rock|basalt|iron|steel|comet)"/.test(l) && /hard/.test(l)).join('\n')); }
for (const [id, plan] of Object.entries(PLANS)) {
  if (names.length && !names.includes(id)) continue;
  const t = Date.now(), r = game(N, plan, most);
  console.log(`${id.padEnd(9)} ${r.won ? 'won' : 'no '} ${r.minutes.toFixed(0).padStart(4)}m erupt ${String(r.eruptions).padStart(4)} bigs ${String(r.bigs).padStart(2)} quick ${String(r.quick).padStart(4)} (${String(r.ash ? Math.round(100 * r.quickAsh / r.ash) : 0).padStart(2)}% ash) gap ${r.gap.toFixed(1)}m@${r.gapAt.toFixed(0)} w/t ${r.wide}/${r.tall} tree ${r.g.tree.length} | ${r.broke.map((m) => m.toFixed(1)).join(' ')} | back ${r.back.map((m) => m.toFixed(1)).join(' ')} [${Date.now() - t}ms]`);
}
