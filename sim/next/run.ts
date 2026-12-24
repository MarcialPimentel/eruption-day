/**
 * npm run sim:next: plays the new game with pretend players and writes docs/balance/new-game.md.
 * For the balance loop it also takes --tuning <file>, or --json <file> --seeds N --first-seed S, and --changes <file>.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { settings, withChanges } from '../../src/next/numbers';
import { scalesOf } from '../../src/next/rules';
import { PLACE } from '../../src/next/page/words';
import { middle, people, measures, seedsFrom } from './measure';
import { planName } from './islands';
import { PACES, play, type Pace } from './player';
import { miss } from '../../scripts/balance-loop.mjs';

const opt = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tuning = opt('tuning'), json = opt('json'), changesFile = opt('changes');
const seeds = seedsFrom(Number(opt('first-seed') ?? 5001), Number(opt('seeds') ?? 12));
if (tuning) { writeFileSync(tuning, JSON.stringify(settings())); process.exit(0); }
const N = withChanges(changesFile ? JSON.parse(readFileSync(changesFile, 'utf8')) : {});
const { flat, islands } = measures(N, seeds);
if (json) { writeFileSync(json, JSON.stringify(flat)); process.exit(0); }

interface Target { measure: string; label: string; min?: number; max?: number; unit?: string; why: string }
const targets: Target[] = JSON.parse(readFileSync('docs/balance/targets.json', 'utf8')).targets;
const show = (v: number | undefined, unit = '') => (v === undefined || !Number.isFinite(v) ? 'never' : unit === '%' ? `${Math.round(v * 100)}%` : `${Number(v.toFixed(1))}${unit && ` ${unit}`}`);
const band = (t: Target) => (t.min !== undefined && t.max !== undefined ? `${show(t.min, t.unit)} to ${show(t.max, t.unit)}` : t.min !== undefined ? `at least ${show(t.min, t.unit)}` : `at most ${show(t.max, t.unit)}`);
const met = targets.filter((t) => miss(t, flat[t.measure]) === 0).length;
const clock = (s: number | undefined) => (s === undefined || !Number.isFinite(s) ? 'never' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

const WHO: Record<Pace, string> = { fast: 'Fast: never pauses', marz: "Marz's pace, from the 48:07 run", marzSlow: "Marz's slower pace, from the 93:30 run" };
const paces = Object.keys(PACES) as Pace[];
const all = Object.fromEntries(paces.map((p) => [p, p === 'marz' ? Object.fromEntries(Object.entries(flat).filter(([k]) => k.startsWith('marz.')).map(([k, v]) => [k.slice(5), v])) : people(N, p, seeds)]));
const scales = scalesOf(N), on = (id: string) => `${id === 'village' ? 'in' : 'on'} ${PLACE[id].replace('The', 'the')}`;
const ROWS: [string, string, string?][] = [
  ['firstEruption', 'First eruption', 's'], ['firstVillager', 'First villager', 'min'], ['firstBigOne', 'First Big One', 'min'], ...scales.map((id): [string, string, string] => [`time.${id}`, PLACE[id], 'min']), ['total', 'Both together', 'min'],
  ['cycle', 'Between eruptions', 'min'], ['bigOneGap', 'Between Big Ones', 'min'], ['longestGap', 'Longest stretch with nothing new', 'min'], ['longestWait', 'Longest wait with nothing useful to do', 's'],
  ['busy', 'Time with something to do', '%'], ['eruptions', 'Eruptions', ''], ...scales.map((id): [string, string, string] => [`bigOnes.${id}`, `Big Ones ${on(id)}`, '']),
];
const runs = Object.fromEntries(paces.map((p) => [p, seeds.map((seed) => play(N, { pace: p, seed, limit: 3 * 3600 }))]));
const broke = (p: Pace, i: number) => { const v = runs[p].map((r) => r.broke[i] ?? NaN); return clock(v.some(Number.isNaN) ? NaN : middle(v)); };

const text = `# The new game in the simulator

_Written by \`npm run sim:next\`: ${seeds.length} games per player, on seeds no tuning used. The new rules are in \`src/next/\` and the live game doesn't use them. Times include the eruption shows._

**${met} of ${targets.length} targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
${targets.map((t) => `| ${t.label} | ${band(t)} | ${show(flat[t.measure], t.unit)} | ${miss(t, flat[t.measure]) === 0 ? 'Met' : '**Missed**'} |`).join('\n')}

## Three pretend players

| | ${paces.map((p) => WHO[p]).join(' | ')} |
|---|${paces.map(() => '---|').join('')}
${ROWS.map(([k, label, unit]) => `| ${label} | ${paces.map((p) => show(all[p][k], unit)).join(' | ')} |`).join('\n')}

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (\`npm run sim:match\`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | ${paces.map((p) => WHO[p].split(':')[0].split(',')[0]).join(' | ')} |
|---|${paces.map(() => '---|').join('')}
${N.sky.map((s, i) => `| ${s.name} | ${paces.map((p) => broke(p, i)).join(' | ')} |`).join('\n')}

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows, pianos and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
${islands.map((s) => { const only = (f: string) => show(s.ranked.find((r) => planName(r.plan) === f)!.share, '%'); return `| ${s.stage} | ${s.ranked.slice(0, 3).map((r) => `${planName(r.plan)} (${show(r.share, '%')})`).join(' | ')} | ${['quick', 'many', 'light', 'heavy'].map(only).join(' | ')} |`; }).join('\n')}

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- Special land and later side systems. The beach is in, and the pretend players always pick everything up.
- Whether any of it is fun.
`;
if (!changesFile) writeFileSync('docs/balance/new-game.md', text);
console.log(text);
