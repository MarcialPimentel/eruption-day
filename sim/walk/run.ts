/**
 * npm run sim:walk: plays the long-walk version with pretend players, sets it beside today's live game played the same way, and writes docs/balance/walk.md.
 * It says plainly which bands hold and which don't. For the balance loop it also takes --tuning <file>, or --json <file> [--changes <file>] [--first-seed N].
 * There is no chance in the game, so fresh seeds are fresh sets of player timings (bands.ts).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { miss } from '../../scripts/balance-loop.mjs';
import { numbers, settings } from '../../src/next/walk/numbers';
import { asSeen, BUSY, brokenAt, flatStretch, heatAt, heatNow, liveSeen, MARKS, measures, timingFor, TIMINGS, windows, type Measured } from './bands';
import { game, PLANS } from './player';
import type { Numbers } from '../../src/next/walk/numbers';
import { derive, ladderOf, targets } from './tune';

setPriority(10);
const opt = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tuning = opt('tuning'), json = opt('json'), changesFile = opt('changes');
if (tuning) { const L = ladderOf(numbers()); writeFileSync(tuning, JSON.stringify({ ...Object.fromEntries(Object.entries(settings()).map(([k, s]) => [k, { label: k, ...s }])), ...Object.fromEntries(Object.entries(L).map(([k, value]) => [k, { label: k, value, min: 0.01, max: 100, step: 0.01 }])) })); process.exit(0); }
if (json) { writeFileSync(json, JSON.stringify(measures(changesFile ? derive(JSON.parse(readFileSync(changesFile, 'utf8'))) : numbers(), timingFor(Number(opt('first-seed') ?? 1))).flat)); process.exit(0); }

const N = numbers(), ONE = JSON.parse(readFileSync('sim/walk/slice1-numbers.json', 'utf8')) as Numbers, T = targets(), names = Object.keys(TIMINGS), seen: Record<string, Measured> = Object.fromEntries(names.map((n) => [n, measures(N, TIMINGS[n])])), m = seen.tuned;
const clock = (x: number) => (x < 90 ? `${x.toFixed(x < 10 ? 1 : 0)} min` : `${(x / 60).toFixed(1)} h`), big = (x: number) => (!Number.isFinite(x) ? 'none' : x < 1e4 ? `${Math.round(x)}` : x.toExponential(1).replace('e+', 'e'));
const show = (v: number | undefined, unit = '') => (v === undefined || !Number.isFinite(v) ? 'never' : `${Number(v.toPrecision(3))}${unit && ` ${unit}`}`);
const band = (t: typeof T[number]) => (t.min !== undefined && t.max !== undefined ? `${show(t.min, t.unit)} to ${show(t.max, t.unit)}` : t.min !== undefined ? `at least ${show(t.min, t.unit)}` : `at most ${show(t.max, t.unit)}`);
const met = (t: typeof T[number], f: Record<string, number>) => Number.isFinite(f[t.measure]) && miss(t, f[t.measure]) === 0;
const done = (r: { won: boolean; minutes: number; broke: number[] }) => (r.won ? clock(r.minutes) : `not in ${clock(r.minutes)} (${r.broke.length} of ${N.sky.length})`);
const walk = (id: string, timing = 'tuned') => asSeen(seen[timing].runs[id]), live = (id: string, timing = 'tuned') => liveSeen(id, TIMINGS[timing]);
const short = (id: string) => PLANS[id].name.split(':')[0];
const offOn = (n: string) => T.filter((t) => !met(t, seen[n].flat)), everywhere = T.filter((t) => names.every((n) => met(t, seen[n].flat))), tunedOn = names.slice(0, 2), fresh = names.slice(2);
const pct = (key: string) => names.map((n) => `${Math.round(seen[n].flat[key] * 100)}%`).join(', ');
const one: Record<string, Measured> = Object.fromEntries(names.map((n) => [n, measures(ONE, TIMINGS[n])]));
const span = (from: Record<string, Measured>, t: typeof T[number]) => { const v = names.map((n) => from[n].flat[t.measure]), ok = v.filter(Number.isFinite); return ok.length ? `${show(Math.min(...ok), t.unit)} to ${show(Math.max(...ok), t.unit)}${ok.length < v.length ? `, never on ${v.length - ok.length}` : ''}` : 'never'; };
const metOn = (from: Record<string, Measured>, t: typeof T[number]) => names.filter((n) => met(t, from[n].flat)).length;
const yes = names.every((n) => !offOn(n).length);

const out = ['# The long walk in the simulator', '',
  'Written by `npm run sim:walk`. The players are pretend, and how they press and choose is a guess (`sim/walk/player.ts`). "Live" is today\'s game, grow the volcano, played by its own pretend player of the same name on the same timing (`sim/walk/live.ts`); nothing of the live game is changed. Every number is a proposal.', '',
  '## Verdict', '',
  `The question: **does growth stay lively between one new kind and the next, without running too hot by minute 60?**`, '',
  yes ? `**YES.** All ${T.length} bands are met on the ${tunedOn.length} timings the numbers were tuned on and on the ${fresh.length} fresh timings.`
    : `**NO, not as it stands.** On the ${tunedOn.length} timings the numbers were tuned on, ${tunedOn.map((n) => `${T.length - offOn(n).length}`).join(' and ')} of ${T.length} bands are met. On the ${fresh.length} fresh timings: ${fresh.map((n) => `${T.length - offOn(n).length}`).join(', ')}. ${everywhere.length} of ${T.length} bands hold on every timing.`, '',
  ...(yes ? [] : ['What fails, and on how many of the timings:', '', ...T.filter((t) => !everywhere.includes(t)).map((t) => `- ${t.label}: wanted ${band(t)}; got ${names.map((n) => `${met(t, seen[n].flat) ? '' : '**'}${show(seen[n].flat[t.measure], t.unit)}${met(t, seen[n].flat) ? '' : '**'}`).join(', ')} (missed on ${names.filter((n) => !met(t, seen[n].flat)).length} of ${names.length})`), '']),
  'What this means, what was tried and the best fix are written by hand at the foot of this page.', '',
  '## Slice 1 against slice 2', '',
  `Slice 1 is the first set of rules (the road grows with every course, any length may be bought, the gate is on), played again here from its kept numbers (\`sim/walk/slice1-numbers.json\`). Slice 2 is the rules as they stand. Each cell is the range over the ${names.length} timings, and on how many of them the band is met. The last four bands were added for slice 2.`, '',
  '| Band | Wanted | Slice 1 | met on | Slice 2 | met on |', '|---|---|---|---|---|---|',
  ...T.map((t) => `| ${t.label} | ${band(t)} | ${span(one, t)} | ${metOn(one, t)} of ${names.length} | ${span(seen, t)} | ${metOn(seen, t)} of ${names.length} |`),
  `| **Bands met on every timing** | | | **${T.filter((t) => metOn(one, t) === names.length).length} of ${T.length}** | | **${T.filter((t) => metOn(seen, t) === names.length).length} of ${T.length}** |`, '',
  '## The bands', '',
  'From `docs/balance/walk-targets.json`. The first 18 were written before any tuning of slice 1 and the last four before the first run of the slice 2 rules; none was moved afterwards. Bold is a miss. The `why` of each band is in that file.', '',
  `| Band | Wanted | ${tunedOn.map((n) => `Tuned on: ${n}`).join(' | ')} | ${fresh.map((n) => `Fresh: ${n}`).join(' | ')} |`, `|---|---|${names.map(() => '---|').join('')}`,
  ...T.map((t) => `| ${t.label} | ${band(t)} | ${names.map((n) => `${met(t, seen[n].flat) ? '' : '**'}${show(seen[n].flat[t.measure], t.unit)}${met(t, seen[n].flat) ? '' : '**'}`).join(' | ')} |`), '',
  `The timings: ${names.map((n) => `${n} (${TIMINGS[n].taps} presses a second, the builder holds ${Math.round(TIMINGS[n].hold * 100)}% of what the walls take, the Marz-like player lets ${TIMINGS[n].every} seconds pass between eruptions, a line is worth lengthening if it pays back in ${TIMINGS[n].payback / 60} minutes)`).join('; ')}.`, '',
  '## When each thing breaks, against the live game', '', 'Minutes at the game. Marz\'s own run of the live game is from the page\'s clock, which stops while the page is shut.', '',
  '| Thing | The builder, long walk | The builder, live | Like Marz, long walk | Like Marz, live | Marz, for real (live) |', '|---|---|---|---|---|---|',
  ...N.sky.map((s, i) => `| ${s.id} | ${[walk('builder'), live('builder'), walk('marz'), live('marz')].map((x) => (x.broke[i] !== undefined ? clock(x.broke[i]) : 'never')).join(' | ')} | ${['0:30', '1:10', '8:43', '12:26', '20:04', '43:22', '45:26', '76:36', '113:59', '124:46'][i]} |`),
  `| Eruptions, Big Ones | ${[walk('builder'), live('builder'), walk('marz'), live('marz')].map((x) => `${x.eruptions}, ${x.bigs}`).join(' | ')} | 32, 4 |`, '',
  ...heat('builder'), ...heat('marz'),
  ...buying('builder'), ...buying('marz'),
  '## Every player, the whole game', '', 'On the first timing. The live game has no player who never forges, never uses the gate (it has none) or builds only at need.', '',
  '| Player | Long walk: finished | Eruptions | Big Ones | Times the gate was used | Longest with nothing to buy, build or forge | Live: finished | Live: eruptions, Big Ones |', '|---|---|---|---|---|---|---|---|',
  ...Object.keys(m.runs).map((id) => { const r = m.runs[id], l = ['builder', 'marz', 'idle', 'careless', 'spammer', 'noBig'].includes(id) ? live(id) : null; return `| ${PLANS[id].name} | ${done(r)} | ${r.eruptions} | ${r.bigs} | ${r.gates} | ${clock(r.gap)} | ${l ? done(l) : ''} | ${l ? `${l.eruptions}, ${l.bigs}` : ''} |`; }), '',
  `Players who play on purpose (${BUSY.map(short).join(', ').toLowerCase()}) are the ones the "nobody stuck" band counts. A game not finished in 8 hours at the page is stopped there.`, '',
  ...matter(),
  '## What the lines are doing', '', `Not bands. On each of the ${names.length} timings, for the builder and then the player like Marz.`, '',
  `- Share of the minutes (from minute 5) at which the lines send more than the crater can burn, so the crater and not the lines sets Heat a second: builder ${pct('builder.bound')}; like Marz ${pct('marz.bound')}.`,
  `- Longest wait between two lengthenings of a line, in minutes at play: builder ${names.map((n) => show(seen[n].flat['builder.lineWait'])).join(', ')}; like Marz ${names.map((n) => show(seen[n].flat['marz.lineWait'])).join(', ')}.`,
  `- Share of the builder's purchases that are a line lengthened: ${pct('builder.lineBuys')}.`, '',
  '## The numbers as they stand', '',
  `One length of a line gives ${ladderOf(N)['ladder.worth']} times the Heat a second of the kind below and fills ${ladderOf(N)['ladder.weight']} times the room, so a kind gives ${Number((ladderOf(N)['ladder.worth'] / ladderOf(N)['ladder.weight']).toPrecision(3))} times the Heat for the room it takes. Each length costs ${N.abreast.rise} times the last and ${N.abreast.every === 1 ? `sends ${N.abreast.times} times as much as the last (and one length more)` : `a line sends ${N.abreast.times} times as much at every ${N.abreast.every} lengths`}. ${N.road.each > 1 ? `Every course makes the road ${Number(((N.road.each - 1) * 100).toFixed(1))}% longer.` : 'A course does not make a line send more: it is room only.'} ${N.offer.room ? 'A line cannot be lengthened past what the crater can burn.' : ''} A mountain throws ${N.body.throw} times as hard as its size alone, so a thing can be broken by a smaller mountain than before. ${N.body.each} courses of each material (the live game: 10), for the same mountain in the end. ${N.gate.on ? `The gate heaps ${N.gate.heap} craters.` : 'The gate is switched off.'} A wreck takes ${N.wreck.load} of the crater and burns into ${N.wreck.heat} times what the walls hold. Away: the first ${N.away.after} seconds in full, the rest at ${N.away.rate} (the live game's rule).`, '',
  '| Kind | Opens with | First length costs | Sends a second, each length | Heat each | Room each (in chickens) | Burns in | Heat a second, each length | Kindling: of the kind below for each one |', '|---|---|---|---|---|---|---|---|---|',
  ...N.lines.map((x) => `| ${x.id} | ${x.opens || 'the start'} | ${big(x.heat)} | ${x.rate} | ${big(x.worth)} | ${x.weight < 100 ? Number(x.weight.toPrecision(3)) : big(x.weight)} | ${x.burn} s | ${x.rate * x.worth < 100 ? Number((x.rate * x.worth).toPrecision(3)) : big(x.rate * x.worth)} | ${x.light || ''} |`), ''];

function heat(id: string): string[] {
  const w = walk(id), l = live(id);
  return [`## Heat a second, ${id === 'builder' ? 'the builder' : 'the player like Marz'}`, '', 'The most there has been by that minute, and in brackets what it is at that very minute (a Big One drops it to nothing for a while, in both games). For the long walk it is counted with the fire fully lit. A game that has finished by a minute shows its last value.', '',
    `| Minute | ${MARKS.join(' | ')} |`, `|---|${MARKS.map(() => '---').join('|')}|`,
    `| Long walk | ${MARKS.map((x) => `${big(heatAt(w, x))} (${big(heatNow(w, x))})`).join(' | ')} |`, `| Live | ${MARKS.map((x) => `${big(heatAt(l, x))} (${big(heatNow(l, x))})`).join(' | ')} |`,
    `| Long walk over live | ${MARKS.map((x) => { const r = heatAt(w, x) / heatAt(l, x); return r >= 10 ? `${big(r)} times` : r >= 1 ? `${r.toFixed(1)} times` : `1/${(1 / r) >= 10 ? big(1 / r) : (1 / r).toFixed(1)}`; }).join(' | ')} |`,
    `| Things broken: long walk, live | ${MARKS.map((x) => `${brokenAt(w, x)}, ${brokenAt(l, x)}`).join(' | ')} |`, '',
    `Longest flat stretch (Heat a second up by less than a fifth, at play on one mountain): long walk ${flatStretch(w).longest} min from minute ${flatStretch(w).at}; live ${flatStretch(l).longest} min from minute ${flatStretch(l).at}.`, ''];
}
function buying(id: string): string[] {
  const w = windows(walk(id)), l = windows(live(id)), froms = [...new Set([...w, ...l].map((x) => x.from))].sort((x, y) => x - y), cell = (x?: { perMinute: number; wait: number }) => (x ? `${x.perMinute.toFixed(1)} | ${x.wait.toFixed(1)} min` : ' | ');
  return [`## Something to buy, ${id === 'builder' ? 'the builder' : 'the player like Marz'}`, '', 'For each 15 minutes at the game: purchases a minute (a line lengthened, a digger hired, a course built, blocks forged or a branch grown, each press counted once), and the longest wait between two. Time with nobody playing is left out.', '',
    '| Minutes | Long walk: purchases a minute | Long walk: longest wait | Live: purchases a minute | Live: longest wait |', '|---|---|---|---|---|',
    ...froms.map((from) => `| ${from} to ${from + 15} | ${cell(w.find((x) => x.from === from))} | ${cell(l.find((x) => x.from === from))} |`), ''];
}
/** What the forge, courses, waiting and the gate are each worth: the same builder with and without. */
function matter(): string[] {
  const long = 40 * 60, far = Object.fromEntries(['noForge', 'spammer', 'needOnly'].map((id) => [id, m.runs[id].won ? m.runs[id] : game(N, { ...PLANS[id], taps: TIMINGS.tuned.taps, payback: TIMINGS.tuned.payback, hold: TIMINGS.tuned.hold }, long)]));
  const fin = (id: string) => { const r = far[id]; return r.won ? `${clock(r.minutes)} (${(r.minutes / m.runs.builder.minutes).toFixed(1)} times the builder)` : `never: after ${long / 60} hours it has broken ${r.broke.length} of ${N.sky.length}, the last at ${r.broke.length ? clock(r.broke.at(-1)!) : 'no time'}`; };
  const each = (key: string) => names.map((n) => show(seen[n].flat[key])).join(', ');
  return ['## What the forge, courses and waiting are each worth', '', 'The same builder with and without, on the first timing. The band\'s own number counts a game not finished in 8 hours as 8 hours; the third column lets the game run for 40 hours to give a finite answer where there is one.', '',
    '| | With | Without, given 40 hours | The band\'s number on every timing (times longer without) |', '|---|---|---|---|',
    `| The forge | ${done(m.runs.builder)} | ${fin('noForge')} | ${each('forge.worth')} |`, `| Courses past need | ${done(m.runs.builder)} | ${fin('needOnly')} | ${each('courses.worth')} |`, `| Waiting for the fire | ${done(m.runs.builder)} | ${fin('spammer')} | ${each('waiting.worth')} |`,
    `| Waiting for everything (not a band) | Only waits: ${done(m.runs.waiter)} | Builds: ${done(m.runs.builder)} | ${names.map((n) => show(seen[n].runs.builder.minutes / seen[n].runs.waiter.minutes)).join(', ')} |`, '',
    'The gate is switched off in this slice (`gate.on` is 0 in the numbers; its rules are still in `rules.ts`), so the player who never uses it plays the same game as the builder.', ''];
}
// Findings written by hand sit below this line in the file, and are kept.
const HAND = '<!-- written by hand below this line; `npm run sim:walk` keeps it -->', old = existsSync('docs/balance/walk.md') ? readFileSync('docs/balance/walk.md', 'utf8').replace(/\r\n/g, '\n') : '', kept = old.includes(HAND) ? old.slice(old.indexOf(HAND)) : HAND + '\n';
writeFileSync('docs/balance/walk.md', out.join('\n') + '\n' + kept); console.log(out.join('\n'));
