/** npm run sim:ash: plays the ash loop with many ways of buying, and writes docs/balance/ash.md. */
import { writeFileSync } from 'node:fs';
import * as F from '../../src/next/page/format';
import { numbers } from '../../src/next/ash/numbers';
import { SKY } from '../../src/next/page/words';
import { miss } from './bands';
import { play, PLANS } from './player';

const N = numbers(), m = miss(N), clock = (s: number) => F.clock(s), out: string[] = ['# The ash loop in the simulator', '', 'Written by `npm run sim:ash`. The player is pretend: how fast a real hand throws is a guess (`PACE` in `sim/ash/player.ts`), and real players will likely take longer. Compare the ways of buying with each other, not with a stopwatch.', '', '| Buying | Rounds | Finished at |', '|---|---|---|'];
for (const [name, plan] of Object.entries(PLANS)) { const r = play(N, plan); out.push(`| ${name} | ${r.rounds.length} | ${r.won ? clock(r.seconds) : 'never'} |`); }
const t = play(N, PLANS.thinking); out.push('', '## The thinking player', '', `Breaks: ${Object.entries(t.broke).map(([id, at]) => `${SKY[id].the} ${clock(at)}`).join(', ')}.`, '', `Buys: ${t.bought.map((b) => `${b.what} ${clock(b.at)}`).join(', ')}.`, '', '| Round | Throws | Height |', '|---|---|---|', ...t.rounds.map((r, i) => `| ${i + 1} | ${r.pulls} | ${F.height(r.height)} |`));
out.push('', '## Is one order always best?', '', `Best fixed orders: ${m.fixed.slice(0, 5).map((f) => `${f.name} (${clock(f.t)})`).join('; ')}. The quickest way found takes ${clock(m.best)}.`, '', m.notes.length ? `**Outside its bands:** ${m.notes.join('; ')}.` : 'Every band in `sim/ash/bands.ts` is met.', '');
writeFileSync('docs/balance/ash.md', out.join('\n')); console.log(out.join('\n')); process.exit(m.notes.length ? 1 : 0);
