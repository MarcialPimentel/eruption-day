/**
 * npm run sim:hotter: plays Hotter with pretend players, compares the three Heat rules, and writes docs/balance/hotter.md. It says plainly what holds and what doesn't.
 * For the balance loop it also takes --tuning <file>, or --json <file> [--changes <file>] [--first-seed N].
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { miss } from '../../scripts/balance-loop.mjs';
import { numbers, settings, withChanges } from '../../src/next/hotter/numbers';
import { long, measures, parts, payback, TIMINGS, timingFor } from './bands';
import { play, PLANS, type Run } from './player';

setPriority(10);
const opt = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tuning = opt('tuning'), json = opt('json'), changes = opt('changes');
if (tuning) { writeFileSync(tuning, JSON.stringify(Object.fromEntries(Object.entries(settings()).map(([k, s]) => [k, { label: k, ...s }])))); process.exit(0); }
if (json) { writeFileSync(json, JSON.stringify(measures(changes ? withChanges(JSON.parse(readFileSync(changes, 'utf8'))) : numbers(), timingFor(Number(opt('first-seed') ?? 1))).flat)); process.exit(0); }
interface Target { measure: string; label: string; min?: number; max?: number; unit?: string; why: string }
const targets: Target[] = JSON.parse(readFileSync('docs/balance/hotter-targets.json', 'utf8')).targets, others: Record<string, Record<string, number>> = JSON.parse(readFileSync('sim/hotter/rules.json', 'utf8')), N = numbers();
const RULE = { plain: 'A, plain', fuller: 'B, fuller burns better', walls: 'C, walls feed the fire' } as const, ids = Object.keys(RULE) as (keyof typeof RULE)[];
const show = (v: number | undefined, unit = '') => (v === undefined || !Number.isFinite(v) ? 'never' : unit === '%' ? `${(v * 100).toFixed(0)}%` : `${Number(v.toPrecision(3))}${unit && ` ${unit}`}`), min = (m: number) => (Number.isFinite(m) ? `${m.toFixed(1)}` : '-');
const band = (t: Target) => (t.min !== undefined && t.max !== undefined ? `${show(t.min, t.unit)} to ${show(t.max, t.unit)}` : t.min !== undefined ? `at least ${show(t.min, t.unit)}` : `at most ${show(t.max, t.unit)}`);
const cell = (t: Target, f: Record<string, number>) => `${miss(t, f[t.measure]) === 0 ? '' : '**missed** '}${show(f[t.measure], t.unit)}`, met = (f: Record<string, number>) => targets.filter((t) => miss(t, f[t.measure]) === 0).length;
const seen = Object.fromEntries(ids.map((id) => { const n = withChanges(others[id]); return [id, { n, m: measures(n) }]; })), game = Object.entries(TIMINGS).map(([name, t]) => ({ name, m: measures(N, t) })), G = game[0].m, B = G.runs.builder, off = targets.filter((t) => miss(t, G.flat[t.measure]) !== 0);
const done = (r: Run) => (r.won ? `${r.minutes.toFixed(0)} min` : `not in ${r.minutes.toFixed(0)} min (${r.broke.length} of ${N.sky.length} broken)`), steps = (r: Run) => r.climbs.slice(1).map((c) => c.again).join(', ');
const out = ['# Hotter (Eruption v4) in the simulator', '', 'Written by `npm run sim:hotter`. The players are pretend, and how they press and choose is a guess (`sim/hotter/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.', '',
  '## The game as it is now', '', `**${targets.length - off.length} of ${targets.length} marks met.**${off.length ? ` Missed: ${off.map((t) => `${t.label.toLowerCase()} (${show(G.flat[t.measure], t.unit)}, wanted ${band(t)})`).join('; ')}.` : ''}`, '',
  `| | Wanted | Now | ${game.slice(1).map((x) => `Other timings: ${x.name}`).join(' | ')} | Why |`, `|---|---|---|${game.slice(1).map(() => '---|').join('')}---|`, ...targets.map((t) => `| ${t.label} | ${band(t)} | ${game.map((x) => cell(t, x.m.flat)).join(' | ')} | ${t.why} |`), '',
  '### Every way of playing', '', '| Player | Finished, at the screen | Mountains | At capacity | Longest with nothing done | Minutes on each mountain (first ten) |', '|---|---|---|---|---|---|', ...Object.entries(PLANS).map(([id, p]) => { const r = G.runs[id]; return `| ${p.name} | ${done(r)} | ${r.climbs.length} | ${show(r.full / r.played, '%')} | ${min(r.gap)} min | ${r.climbs.slice(0, 10).map((_, i) => min(long(r, i))).join(', ')} |`; }), '',
  '### Each mountain, for the steady builder', '', '| Mountain | Broke | At minute | Minutes | Courses | Back to the old height | Things done by hand to get back | First things done |', '|---|---|---|---|---|---|---|---|', ...B.climbs.map((c, i) => `| ${i + 1} | ${c.broke ?? 'nothing'} | ${min(c.end)} | ${min(long(B, i))} | ${c.courses} | ${i ? `${min(c.back)} min (${show(c.back / long(B, i - 1), '%')})` : '-'} | ${i ? c.again : '-'} | ${c.opening.slice(0, 6).join(', ')} |`), '',
  '## The three Heat rules', '', 'Each was tuned by the same search (`sim/hotter/tune.ts`), with the same goals and the same number of tries, before being compared. The numbers for each are in `sim/hotter/rules.json`.', '',
  '- **A, plain:** Heat a second is what the fuel gives.', '- **B, fuller burns better:** the same, times 1 when the mountain is empty and 4 when it is full.', '- **C, walls feed the fire:** the same, times 1.5 for each material the mountain has reached.', '',
  `| | Wanted | ${ids.map((id) => RULE[id]).join(' | ')} |`, `|---|---|${ids.map(() => '---|').join('')}`, `| **Marks met** | ${targets.length} | ${ids.map((id) => met(seen[id].m.flat)).join(' | ')} |`, ...targets.map((t) => `| ${t.label} | ${band(t)} | ${ids.map((id) => cell(t, seen[id].m.flat)).join(' | ')} |`),
  ...([['Minute of each eruption, steady builder', (id) => seen[id].m.runs.builder.climbs.map((c) => c.end.toFixed(0)).join(', ')],
    ['Fuel purchases that made Heat a second fall', (id) => show(payback(seen[id].m.runs.builder).drops, '%')], ['The worst such fall', (id) => show(payback(seen[id].m.runs.builder).drop, '%')],
    ['Seconds for fuel to bring back its cost: middle, longest', (id) => { const p = payback(seen[id].m.runs.builder); return `${p.secs.toFixed(0)}, ${p.most.toFixed(0)}`; }],
    ['How much of the game is the mountain and not the fuel', (id) => show(seen[id].m.flat['builder.build'], '%')], ['Careless (erupts at random) against the builder', (id) => `${show(seen[id].m.flat['random.slower'])} times as long`],
    ['Waits until full before spending, against the builder', (id) => `${show(seen[id].m.runs.waits.minutes / seen[id].m.runs.builder.minutes)} times as long${seen[id].m.runs.waits.won ? '' : ', not finished'}`], ['Things done by hand to get back to the old height, each mountain', (id) => steps(seen[id].m.runs.builder)]] as [string, (id: keyof typeof RULE) => string][]).map(([label, f]) => `| ${label} | | ${ids.map(f).join(' | ')} |`), '',
  `"How much of the game is the mountain": everything made to burn 30% hotter shortens the plain builder's game by ${show(parts(N, PLANS.builder, play(N, PLANS.builder)).fuel, '%')}, and everything dug 30% faster by ${show(parts(N, PLANS.builder, play(N, PLANS.builder)).dig, '%')}. The figure is the second as a share of both. "Nothing done": nothing bought, hired, melted, built or grown. The hands always have the volcano and the seams.`, ''];
const FILE = 'docs/balance/hotter.md', HAND = '<!-- written by hand below this line; `npm run sim:hotter` keeps it -->', old = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '', kept = old.includes(HAND) ? old.slice(old.indexOf(HAND)) : '';
writeFileSync(FILE, out.join('\n') + (kept ? '\n' + kept : '')); console.log(out.join('\n'));
