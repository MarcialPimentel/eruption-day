/** npx tsx sim/ash/tune.ts [tries] [seed] [seconds]: looks for numbers that meet the bands in bands.ts. It only prints them; nothing is saved. */
import { asText, numbers, settings, withChanges, type Numbers } from '../../src/next/ash/numbers';
import { miss } from './bands';

const tries = Number(process.argv[2] ?? 3000); let seed = Number(process.argv[3] ?? 11); const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const known = settings(), until = Date.now() + Number(process.argv[4] ?? 600) * 1000;
/** What may move, and how far. Heights stay where such things really hang. */
const may: [RegExp, number, number][] = [
  [/^back\.share$/, 1.0, 1.5], [/^height\.scale$/, 2, 5], [/^height\.power$/, 0.9, 1.4], [/^sky\.kite\.height$/, 90, 200], [/^sky\.clouds\.height$/, 500, 1500], [/^sky\.mountain\.height$/, 3000, 6000], [/^sky\.jet\.height$/, 10000, 12000],
  [/^sky\.treetops\.prize$/, 0, 15], [/^sky\.kite\.prize$/, 5, 60], [/^sky\.clouds\.prize$/, 20, 250], [/^sky\.mountain\.prize$/, 50, 700],
  [/^things\.goats\.ash$/, 2, 5], [/^things\.goats\.heat$/, 2, 9], [/^things\.cows\.ash$/, 6, 16], [/^things\.cows\.heat$/, 8, 50], [/^things\.pianos\.ash$/, 18, 60], [/^things\.pianos\.heat$/, 25, 300], [/^things\.chickens\.basket$/, 8, 14], [/^things\.goats\.basket$/, 6, 12],
  [/helper\.price$/, 20, 60], [/^trunks\.\w+\.steps\.\w+\.price$/, 4, 700], [/^trunks\.fire\.steps\.\w+\.power$/, 1.15, 1.6], [/^trunks\.ash\.steps\.\w+\.power$/, 1.15, 1.4],
];
const keys = Object.keys(known).filter((k) => may.some(([r]) => r.test(k))), band = (k: string) => may.find(([r]) => r.test(k))!;
const at = (N: Numbers, k: string) => Number(k.split('.').reduce((o: any, p) => (Array.isArray(o) ? o.find((x: any) => x.id === p) : o[p]), N));
/** Each trunk's steps share one strength, so a card can say the same thing each time. */
const tidy = (c: Record<string, number>) => { for (const t of ['fire', 'ash']) { const p = c[`trunks.${t}.steps.${t}1.power`]; for (let i = 2; i < 5; i++) c[`trunks.${t}.steps.${t}${i}.power`] = p; } for (const t of ['fire', 'ash']) for (let i = 2; i < 5; i++) { const k = (n: number) => `trunks.${t}.steps.${t}${n}.price`; c[k(i)] = Math.max(c[k(i)], c[k(i - 1)] + 1); } return c; };
let best = Object.fromEntries(keys.map((k) => [k, at(numbers(), k)])), cost = miss(withChanges(best)).total;
for (let i = 0; i < tries && Date.now() < until && cost > 0; i++) {
  const c = { ...best }, n = 1 + Math.floor(dice() * 5), size = 0.35 * (1 - i / tries) + 0.04;
  for (let j = 0; j < n; j++) { const k = keys[Math.floor(dice() * keys.length)], [r, lo, hi] = band(k); void r; let v = c[k] * (1 + (dice() * 2 - 1) * size); if (known[k].step === 1) v = Math.round(v) === c[k] ? c[k] + (dice() < 0.5 ? -1 : 1) : Math.round(v); else v = Number(v.toPrecision(/height$/.test(k) ? 2 : 3)); c[k] = Math.min(hi, Math.max(lo, v)); }
  let got; try { got = miss(withChanges(tidy(c))).total; } catch { continue; }
  if (got <= cost) { cost = got; best = c; }
}
const N = withChanges(best); console.log(asText(N)); console.error(cost.toFixed(3), miss(N).notes.join('\n'));
