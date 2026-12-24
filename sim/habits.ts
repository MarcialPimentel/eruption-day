/** npm run habits: how long the same game takes for people with different habits. Prints a table; changes nothing. */
import { defaults } from '../src/core/tuning';
import { MOON } from '../src/core/rules';
import { play, type Habits } from './player';

const T = defaults(), clock = (s?: number) => (s === undefined ? 'never' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
const PEOPLE: [string, number, Habits][] = [
  ['The usual pretend player', 0.8, {}],
  ['Looks around 10 s after each eruption', 0.8, { looks: 10 }],
  ['Shops after every second eruption', 0.8, { saves: true }],
  ['Misses the glowing button, erupts at 80% full', 0.8, { missesGlow: true, patient: true }],
  ['Misses it, and waits until 95% full', 0.95, { missesGlow: true, patient: true }],
  ['Rests between jobs: hands 3 times slower', 0.8, { rests: 3 }],
  ['Cows, then goats', 0.8, { cows: true, goats: true }],
  ['Cows then goats, misses the glow, erupts at 80%', 0.8, { cows: true, goats: true, missesGlow: true, patient: true }],
  ['The same, and rests between jobs', 0.8, { cows: true, goats: true, missesGlow: true, patient: true, rests: 3 }],
  ['Most like Marz: the same, erupting at 95%, looking around 10 s', 0.95, { cows: true, goats: true, missesGlow: true, patient: true, rests: 3, looks: 10 }],
  ['Most like Marz, but sees the glow', 0.95, { cows: true, goats: true, patient: true, rests: 3, looks: 10 }],
  ['Most like Marz, but four corn, five cows', 0.95, { cows: true, farms: 4, goats: true, missesGlow: true, patient: true, rests: 3, looks: 10 }],
  ['Most like Marz, but erupts at 60%', 0.6, { cows: true, goats: true, missesGlow: true, patient: true, rests: 3, looks: 10 }],
  ['Most like Marz, but buys a mix', 0.95, { missesGlow: true, patient: true, rests: 3, looks: 10 }],
];
const spent = Number(process.argv[2] ?? 124600);
/** `--part 1/3` plays a third of the list, so parts can run side by side. */
const LAST = process.argv.includes('--last') ? 5 : 0;
const [part, of] = (process.argv[process.argv.indexOf('--part') + 1]?.match(/^\d+\/\d+$/) ? process.argv[process.argv.indexOf('--part') + 1] : '1/1').split('/').map(Number);
console.log(`| Player | Had earned ${spent.toLocaleString('en-US')} Ash by | Moon | Neptune | Eruptions | Average wait | Waiting for corn |\n|---|---|---|---|---|---|---|`);
for (const [name, fill, habits] of PEOPLE.slice(-LAST).filter((_, i) => i % of === part - 1)) {
  const r = play(T, 'mix', 'new', fill, 3600, true, habits), sum = (f: (s: (typeof r.steps)[number]) => number) => r.steps.reduce((n, s) => n + f(s), 0);
  console.log(`| ${name} | ${clock(r.steps.find((s) => s.earned >= spent)?.at)} | ${clock(r.goals[MOON])} | ${r.won ? clock(r.real) : 'never'} | ${r.eruptions} | ${Math.round(sum((s) => s.wait) / r.steps.length)} s | ${Math.round((100 * sum((s) => s.cornShort)) / sum((s) => s.wait))}% |`);
  if (process.argv.includes('--steps')) for (const s of r.steps) console.log(`    ${clock(s.at)} ${Math.round(s.height / 1000)} km, waited ${Math.round(s.wait)} s, short of corn ${Math.round(s.cornShort)} s, earned ${Math.round(s.earned)}`);
}
