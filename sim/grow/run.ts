/**
 * npm run sim:grow: plays the grow-the-volcano version with pretend players and writes docs/balance/grow.md. It says plainly what holds and what doesn't.
 * For the balance loop it also takes --tuning <file>, or --json <file> [--changes <file>] [--first-seed N]. There is no chance in the game, so the loop's blocks of seeds are sets of player timings (bands.ts).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { miss } from '../../scripts/balance-loop.mjs';
import { numbers, settings } from '../../src/next/grow/numbers';
import { forgeShare, FROM, longAway, measures, TIMINGS, timingFor, walls } from './bands';
import { derive } from './tune';
import { DAYS, game, PLANS, type Day, type Plan, type Run } from './player';

setPriority(10);
const opt = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tuning = opt('tuning'), json = opt('json'), changesFile = opt('changes');
if (tuning) { writeFileSync(tuning, JSON.stringify(Object.fromEntries(Object.entries(settings()).map(([k, s]) => [k, { label: k, ...s }])))); process.exit(0); }
if (json) { writeFileSync(json, JSON.stringify(measures(changesFile ? derive(JSON.parse(readFileSync(changesFile, 'utf8'))) : numbers(), timingFor(Number(opt('first-seed') ?? 1))).flat)); process.exit(0); }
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
  '', ...bands(),
  '', ...slowed(),
  '', '## Every way of playing', '', '| Player | Way | Finished, at the game | Eruptions | Big Ones | Longest with nothing bought |', '|---|---|---|---|---|---|',
  ...days.flatMap((d) => Object.entries(PLANS).map(([id, p]) => `| ${WHO[d]} | ${p.name} | ${done(all[d][id])} | ${all[d][id].eruptions} | ${all[d][id].bigs} | ${clock(all[d][id].gap)} |`)),
  '', '## When each thing breaks, for someone who never leaves', '', `| Thing | ${WAYS.map((w) => PLANS[w].name.split(':')[0]).join(' | ')} |`, `|---|${WAYS.map(() => '---').join('|')}|`,
  ...N.sky.map((s, i) => `| ${s.id} | ${WAYS.map((w) => (S[w].broke[i] !== undefined ? clock(S[w].broke[i]) : 'never')).join(' | ')} |`), ''];
/** Where Heat goes and what coming back is worth: the measures from Marz's whole game, against the bands proposed for them. */
function bands(): string[] {
  interface Target { measure: string; label: string; min?: number; max?: number; unit?: string; why: string }
  const targets: Target[] = JSON.parse(readFileSync('docs/balance/grow-targets.json', 'utf8')).targets, seen = Object.entries(TIMINGS).map(([name, t]) => ({ name, m: measures(N, t) })), m = seen[0].m;
  const show = (v: number | undefined, unit = '') => (v === undefined || !Number.isFinite(v) ? 'never' : unit === '%' ? `${Number((v * 100).toFixed(1))}%` : `${Number(v.toPrecision(3))}${unit && ` ${unit}`}`);
  const band = (t: Target) => (t.min !== undefined && t.max !== undefined ? `${show(t.min, t.unit)} to ${show(t.max, t.unit)}` : t.min !== undefined ? `at least ${show(t.min, t.unit)}` : `at most ${show(t.max, t.unit)}`);
  const met = (t: Target, f: Record<string, number>) => miss(t, f[t.measure]) === 0, off = targets.filter((t) => !met(t, m.flat));
  const who = (name: string, r: Run, b: typeof m.back) => { const w = walls(r), f = forgeShare(r); return `| ${name} | ${w.fullN} of ${w.n} (${show(w.full, '%')}) | ${show(w.spare)} | ${show(f.share, '%')} | ${show(f.stages, '%')} | ${b.first5} | ${b.stayed} | ${show(b.share, '%')} | ${show(b.worth, '%')} | ${done(r)} |`; };
  return ['## Where Heat goes, and coming back from a break', '',
    'Marz played the whole game on 2026-12-26 (124:46, 32 eruptions, 4 Big Ones). In 29 of 32 eruptions the walls were full with Heat to spare, often thousands of times over, and 33 minutes away broke two things within 5 minutes of coming back. These measures count that. The bands are proposals until Marz agrees (`docs/balance/grow-targets.json`), so a miss is reported here and fails no test.', '',
    `**${targets.length - off.length} of ${targets.length} bands met.**${off.length ? ` Missed: ${off.map((t) => `${t.label.toLowerCase()} (${show(m.flat[t.measure], t.unit)}, wanted ${band(t)})`).join('; ')}.` : ''}`, '',
    `| | Band | Now | ${seen.slice(1).map((x) => `Other timings: ${x.name}`).join(' | ')} | Why |`, `|---|---|---|${seen.slice(1).map(() => '---|').join('')}---|`,
    ...targets.map((t) => `| ${met(t, m.flat) ? '' : '**Missed:** '}${t.label} | ${band(t)} | ${show(m.flat[t.measure], t.unit)} | ${seen.slice(1).map((x) => `${met(t, x.m.flat) ? '' : '**missed** '}${show(x.m.flat[t.measure], t.unit)}`).join(' | ')} | ${t.why} |`), '',
    `Counted after minute ${FROM}. "Walls full": the Heat held was at or over what the walls took. "Spare Heat": the middle value of Heat held over what the walls took. "Forge share": of all Heat spent once the plane is broken (living things, the forge, pressure behind eruptions), what the forge took; "by stage" works it out between each two things broken and averages, so the end of the game doesn't decide it alone. "Coming back": the same player from minute ${TIMINGS.tuned.leaveAt}, once staying and once away for 30 minutes, tried from five moments two minutes apart. "Away against staying": things broken five minutes after coming back, over things broken by staying all 35 minutes. "Play time the break saved later": how much sooner, in minutes of play, the one who left reaches the first thing the one who stayed breaks after that, as a share of the 30 minutes. It is small because a Big One soon after wipes most of what the break grew.`, '',
    '| Player | Walls full | Spare Heat | Forge share | Forge share, by stage | Broken in the first 5 minutes back (most of five tries) | Broken in 35 minutes of staying | Away against staying, in things broken | Play time the break saved later | Finished |', '|---|---|---|---|---|---|---|---|---|---|',
    who('The builder', m.runs.timed, m.back), who('Like Marz', m.runs.marz, m.backMarz), '| Marz, for real (2026-12-26, before any of this) | 29 of 32 | thousands of times over | not counted | not counted | 2, after 33 minutes away | | | | 124:46 at the page |',
    '', `The player like Marz takes Marz's own breaks, and broke ${m.flat['marz.own5']} things within 5 minutes of coming back from the long one (Marz: 2). It finished in ${done(m.runs.marz)}, ${m.runs.marz.eruptions} eruptions, ${m.runs.marz.bigs} Big Ones, breaking things at ${m.runs.marz.broke.map(clock).join(', ')} (Marz: 0:30, 1:10, 8:43, 12:26, 20:04, 43:22, 45:26, 76:36, 113:59 and 124:46, by the page's clock, which stops while it is shut).`];
}
/** What slowing time away changed, measured both ways with the same players and timings: time away at full speed (the game before 2026-12-27) and at the game's away rate now. Nothing else differs. */
function slowed(): string[] {
  const B = { ...N, away: { ...N.away, rate: 1 } }, SAVE = 'tests/saves/grow-v1-mid.json', save = readFileSync(SAVE, 'utf8'), seen = ([['Before: time away at full speed', B], [`After: at ${Math.round(N.away.rate * 100)}% speed past the first minute`, N]] as const).map(([name, n]) => ({ name, m: measures(n), away: longAway(n, save) }));
  const big = (x: number) => (x < 1e4 ? x.toFixed(0) : x.toExponential(2)), mins = (r: Run) => (r.won ? `${r.minutes.toFixed(1)} min` : done(r)), pc = (x: number) => `${Number((x * 100).toFixed(1))}%`;
  return ['## Slowing time away, before and after', '',
    'The same pretend players and timings, with time away at full speed and at the away rate. Measured only; nothing here is a band.', '',
    '### How long a whole game takes', '', '| | The builder, who never leaves | The player like Marz, at the page | The player like Marz, by the clock |', '|---|---|---|---|',
    ...seen.map((x) => `| ${x.name} | ${mins(x.m.runs.builder)}, ${x.m.runs.builder.eruptions} eruptions, ${x.m.runs.builder.bigs} Big Ones | ${mins(x.m.runs.marz)}, ${x.m.runs.marz.eruptions} eruptions, ${x.m.runs.marz.bigs} Big Ones | ${(x.m.runs.marz.hours * 60).toFixed(1)} min |`), '',
    'The builder never leaves, so nothing changes for it. The player like Marz takes Marz\'s own breaks (about 49 minutes with the page shut or hidden, and 21 with it open and untouched, which is not slowed). "At the page" stops while the page is shut, as the game\'s own clock does.', '',
    '### Coming back from 30 minutes away, around minute 20', '', '| | The builder: broken in the first 5 minutes back (most of five tries) | The builder: away against staying, in things broken | Like Marz: broken within 5 minutes of their own long break |', '|---|---|---|---|',
    ...seen.map((x) => `| ${x.name} | ${x.m.back.first5} | ${pc(x.m.back.share)} | ${x.m.flat['marz.own5']} |`), '',
    '### Eight hours away, from a kept save', '', `From \`${SAVE}\`: ${seen[0].away.was} things broken, 26 courses, two Big Ones behind it, ${big(JSON.parse(save).g.heat)} Heat. It is a save made by hand for the tests, not one from a real game. The page is shut for 8 hours, then the builder plays for 5 minutes. "Staying" is the builder playing those 8 hours instead.`, '',
    '| | Heat gained | Chickens gained | Heat a second on coming back | Broken in the first 5 minutes back | Big Ones in those 5 minutes | Staying and playing instead |', '|---|---|---|---|---|---|---|',
    ...seen.map((x) => `| ${x.name} | ${big(x.away.heat)} | ${big(x.away.chickens)} | ${big(x.away.rate)} | ${x.away.first5} of the ${N.sky.length - x.away.was} left | ${x.away.bigs5} | ${x.away.stayedWon ? `finishes the game in ${clock(x.away.stayedMinutes)}` : `${x.away.stayed} more things in 8 hours, not finished`} |`), '',
    'Time away is one exact sum however long it is, so the simulator caps and cuts nothing short. Only the first 5 minutes back are played, so what breaks later is not counted here. In those 5 minutes the pretend builder sets off a Big One both times, because one is due by its own rule, and that throws the Heat in: so this table shows what the time away earned, not what a careful player would do with it.'];
}
// Findings written by hand sit below this line in the file, and are kept.
const HAND = '<!-- written by hand below this line; `npm run sim:grow` keeps it -->', old = existsSync('docs/balance/grow.md') ? readFileSync('docs/balance/grow.md', 'utf8') : '', kept = old.includes(HAND) ? old.slice(old.indexOf(HAND)) : '';
writeFileSync('docs/balance/grow.md', out.join('\n') + (kept ? '\n' + kept : '')); console.log(out.join('\n'));
