/**
 * npm run sim:chain: plays the one chain with pretend players and writes docs/balance/chain.md. It says plainly which bands are missed.
 * For the balance loop it also takes --tuning <file>, or --json <file> [--changes <file>]. There is no chance in the game, so --seeds changes nothing.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { miss } from '../../scripts/balance-loop.mjs';
import { settings, withChanges } from '../../src/next/chain/numbers';
import { size } from '../../src/next/chain/rules';
import { careless, CARELESS, gap, measures, REAL, runs, SPENDS, waits, WHENS } from './bands';
import { NAME } from '../../src/next/chain/names';
import type { Run } from './player';

setPriority(10);
const opt = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tuning = opt('tuning'), json = opt('json'), changesFile = opt('changes');
if (tuning) { writeFileSync(tuning, JSON.stringify(Object.fromEntries(Object.entries(settings()).map(([k, s]) => [k, { label: k, ...s }])))); process.exit(0); }
const N = withChanges(changesFile ? JSON.parse(readFileSync(changesFile, 'utf8')) : {}), R = runs(N), flat = measures(N, R);
if (json) { writeFileSync(json, JSON.stringify(flat)); process.exit(0); }

interface Target { measure: string; label: string; min?: number; max?: number; unit?: string; why: string }
const targets: Target[] = JSON.parse(readFileSync('docs/balance/chain-targets.json', 'utf8')).targets;
const show = (v: number | undefined, unit = '') => (v === undefined || !Number.isFinite(v) ? 'never' : unit === '%' ? `${Number((v * 100).toFixed(1))}%` : `${Number(v.toFixed(2))}${unit && ` ${unit}`}`);
const band = (t: Target) => (t.min !== undefined && t.max !== undefined ? `${show(t.min, t.unit)} to ${show(t.max, t.unit)}` : t.min !== undefined ? `at least ${show(t.min, t.unit)}` : `at most ${show(t.max, t.unit)}`);
const met = (t: Target) => miss(t, flat[t.measure]) === 0, off = targets.filter((t) => !met(t));
const clock = (m: number) => (m < 90 ? `${m.toFixed(m < 10 ? 1 : 0)} min` : `${(m / 60).toFixed(1)} h`), day = (h: number) => `day ${1 + Math.floor(h / 24)}`;
const WHO = { straight: 'Never leaves', sits: 'Sits an hour a day', visits: 'Drops in three times a day' } as const, HOW = { breed: 'all Breed', keep: 'all Keep', mix: 'half and half', any: 'anything' } as const;
const line = (r: Run) => `${r.eruptions} | ${r.firstHour} | ${clock(gap(r))} | ${r.won ? `${clock(r.minutes)}, ${day(r.hours)}` : 'never'} | ${clock(r.broke.reduce((s, b) => s + b.at, 0) / r.broke.length)}`;

const out = ['# The one chain in the simulator', '', 'Written by `npm run sim:chain`. The players are pretend: how often a person looks at the list is a guess (`PACE` in `sim/chain/player.ts`). Compare the ways of playing with each other, not with a stopwatch.', '',
  `**${targets.length - off.length} of ${targets.length} bands met.**${off.length ? ` Missed: ${off.map((t) => `${t.label.toLowerCase()} (${show(flat[t.measure], t.unit)}, wanted ${band(t)})`).join('; ')}.` : ''}`, '',
  '| | Band | Now | Why |', '|---|---|---|---|', ...targets.map((t) => `| ${met(t) ? '' : '**Missed:** '}${t.label} | ${band(t)} | ${show(flat[t.measure], t.unit)} | ${t.why} |`),
  '', '## Every way of playing', '', 'In the first hour "often" erupts as soon as a launch is three times the last one; after it, as soon as the Ash would buy another gift, and never sooner than ten minutes in. "rarely" only to break the next thing. The last column is the average time at which a thing in the sky broke, which is a finer measure than the finish: someone who visits always finishes on a visit.', '',
  '| Player | Erupts | Ash goes to | Eruptions | In hour one | Then one worth it every | Finished, at the game | Average break |', '|---|---|---|---|---|---|---|---|',
  ...(['straight', ...REAL] as const).flatMap((d) => WHENS.flatMap((w) => SPENDS.map((s) => `| ${WHO[d]} | ${w} | ${HOW[s]} | ${line(R(d, w, s))} |`))),
  '', '## Is one way always best?', '', ...REAL.map((d) => { const a = flat[`often.against.rarely.${d}`], b = flat[`breed.against.keep.${d}`], says = (x: number, one: string, two: string) => (Math.abs(x - 1) < 0.005 ? `${one} and ${two} are even` : x < 1 ? `${one} is ${show(1 - x, '%')} quicker than ${two}` : `${two} is ${show(1 - 1 / x, '%')} quicker than ${one}`); return `- **${WHO[d]}:** ${says(a, 'often', 'rarely')}, and ${says(b, 'Breed', 'Keep')}.`; }),
  '', '## Does choosing matter?', '', 'Six careless people erupt at random, 2 minutes to an hour into a run, and buy any gift at random. The number is the average time at which a thing broke. The middle column is for people who erupt at good times (the slower of often and rarely) but still pick gifts at random: close to the good plans, it means which gift you pick hardly matters.', '', '| Player | Best of the good plans | Slowest way of choosing on purpose | Good timing, random gifts | Careless | Careless people who finish |', '|---|---|---|---|---|---|',
  ...REAL.map((d) => { const q = WHENS.flatMap((w) => SPENDS.map((s) => R(d, w, s).broke.reduce((a, b) => a + b.at, 0) / N.sky.length)), c = careless(N, d); return `| ${WHO[d]} | ${clock(Math.min(...q))} | ${clock(Math.max(...q))} | ${clock(Math.max(...WHENS.map((w) => careless(N, d, w).quick)))} | ${clock(c.quick)} | ${c.won} of ${CARELESS.length} |`; }),
  '', '## When each row is first bought', '', '| Row | Never leaves, often | Wait since the last | Sits | Drops in |', '|---|---|---|---|---|'];
const S = R('straight', 'often', 'mix'), w = waits(S);
for (let k = 0; k < size(N); k++) out.push(`| ${NAME[N.rows[k].id].one} | ${S.rows[k] ? clock(S.rows[k].at) : 'never'} | ${k > 1 && w[k - 2] ? clock(w[k - 2]) : ''} | ${REAL.map((d) => { const m = R(d, 'often', 'mix').rows[k]; return m ? `${clock(m.at)}, ${day(m.clock)}` : 'never'; }).join(' | ')} |`);
out.push('');
writeFileSync('docs/balance/chain.md', out.join('\n')); console.log(out.join('\n'));
