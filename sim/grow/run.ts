/** npm run sim:grow: plays the grow-the-volcano version with pretend players and writes docs/balance/grow.md. It says plainly what holds and what doesn't. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { numbers } from '../../src/next/grow/numbers';
import { DAYS, game, PLANS, type Day, type Plan, type Run } from './player';

setPriority(10);
const N = numbers(), flat = { ...numbers(), rise: 1 };
const clock = (m: number) => (m < 90 ? `${m.toFixed(m < 10 ? 1 : 0)} min` : `${(m / 60).toFixed(1)} h`);
const WHO: Record<Day, string> = { straight: 'Never leaves', sits: 'Sits about an hour a day', visits: 'Drops in three times a day' };
const run = (id: string, day: Day = 'straight', more: Partial<Plan> = {}) => game(N, { ...PLANS[id], day, ...more }, 24 * 60);
const done = (r: Run) => (r.won ? clock(r.minutes) : `not in ${clock(r.minutes)} (${r.broke.length} of ${N.sky.length})`);
const WAYS = ['builder', 'grower', 'forger', 'holder'] as const, days = Object.keys(DAYS) as Day[];
const all = Object.fromEntries(days.map((d) => [d, Object.fromEntries(Object.keys(PLANS).map((id) => [id, run(id, d)]))])) as Record<Day, Record<string, Run>>;
const S = all.straight, waits = S.builder.broke.map((m, i) => m - (S.builder.broke[i - 1] ?? 0));
const best = (d: Day) => WAYS.map((w) => ({ w, r: all[d][w] })).filter((x) => x.r.won).sort((a, b) => a.r.minutes - b.r.minutes)[0];
const out = ['# Grow the volcano in the simulator', '', 'Written by `npm run sim:grow`. The players are pretend, and how they press and choose is a guess (`sim/grow/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.', '',
  '## What had to hold', '',
  `- **A player who spams eruptions finishes later than one who builds.** Builds: ${done(S.builder)}. Spams: ${done(S.spammer)}, with ${S.spammer.quick} of its ${S.spammer.eruptions} eruptions less than 30 seconds after the one before.`,
  `- **No single plan always wins.** ${days.map((d) => `${WHO[d]}: ${PLANS[best(d).w].name.split(':')[0].toLowerCase()} is quickest (${clock(best(d).r.minutes)})`).join('. ')}.`,
  `- **Never a stretch with nothing to buy.** The longest time with nothing bought, built or forged, for someone who never leaves: ${WAYS.map((w) => `${PLANS[w].name.split(':')[0].toLowerCase()} ${clock(S[w].gap)}`).join(', ')}. The hands always have the volcano and the seams.`,
  `- **Each new thing takes longer than the last.** For the builder the waits were ${waits.map(clock).join(', ')}.${waits.some((w, i) => i > 1 && w < waits[i - 1]) ? ' **Some waits are shorter than the one before: not met yet.**' : ''}`,
  `- **The Big One is worth pressing.** Never pressing it: ${done(S.noBig)}. After each of the builder's Big Ones, getting back to the old height took ${S.builder.back.map(clock).join(', ')}.`,
  `- **Hands help but aren't required.** Two presses a second: ${done(S.builder)}. One press every ten seconds: ${done(S.idle)}.`,
  `- **Do prices rise the more you buy?** They have to. With prices that never rise the builder holds ${game(flat, PLANS.builder, 40).g.heat.toExponential(0)} Heat after 40 minutes, and nothing else in the game can keep up. Here a price rises by ${Math.round((N.rise - 1) * 100)}% for each one bought and still owned.`,
  '', '## Every way of playing', '', '| Player | Way | Finished, at the game | Eruptions | Big Ones | Longest with nothing bought |', '|---|---|---|---|---|---|',
  ...days.flatMap((d) => Object.entries(PLANS).map(([id, p]) => `| ${WHO[d]} | ${p.name} | ${done(all[d][id])} | ${all[d][id].eruptions} | ${all[d][id].bigs} | ${clock(all[d][id].gap)} |`)),
  '', '## When each thing breaks, for someone who never leaves', '', `| Thing | ${WAYS.map((w) => PLANS[w].name.split(':')[0]).join(' | ')} |`, `|---|${WAYS.map(() => '---').join('|')}|`,
  ...N.sky.map((s, i) => `| ${s.id} | ${WAYS.map((w) => (S[w].broke[i] !== undefined ? clock(S[w].broke[i]) : 'never')).join(' | ')} |`), ''];
// Findings written by hand sit below this line in the file, and are kept.
const HAND = '<!-- written by hand below this line; `npm run sim:grow` keeps it -->', old = existsSync('docs/balance/grow.md') ? readFileSync('docs/balance/grow.md', 'utf8') : '', kept = old.includes(HAND) ? old.slice(old.indexOf(HAND)) : '';
writeFileSync('docs/balance/grow.md', out.join('\n') + (kept ? '\n' + kept : '')); console.log(out.join('\n'));
