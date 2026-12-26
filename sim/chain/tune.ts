/** npx tsx sim/chain/tune.ts [seconds] [seed] [file]: looks for numbers that meet the bands in docs/balance/chain-targets.json. It only prints them; the game's numbers are never changed. With a file, it picks up from the shape kept there and leaves the best one in it. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setPriority } from 'node:os';
import { miss } from '../../scripts/balance-loop.mjs';
import { asText, numbers, type Numbers } from '../../src/next/chain/numbers';
import { measures } from './bands';
import { pace } from './pace';

/** Out of the way of whatever else this PC is doing. */
setPriority(19);
const until = Date.now() + Number(process.argv[2] ?? 35) * 1000; let seed = Number(process.argv[3] ?? 11); const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
type T = { measure: string; min?: number; max?: number; weight?: number };
const targets = JSON.parse(readFileSync('docs/balance/chain-targets.json', 'utf8')).targets as T[];
/** What may move, and how far. Every row follows the one before it by the same step, so the chain stays one shape. */
const MAY = {
  warm: [0.12, 1],
  gain: [1.2, 30], part: [0.15, 0.7], heat: [3, 500], slow: [1.15, 1.6], rate: [0.05, 10], first: [1.2, 2.6],
  breed: [1.15, 2.5], room: [1.5, 60], share: [0.05, 0.95], price: [0.5, 12], grow: [1.4, 3.5], byRow: [0.05, 1.5], floor: [0.5, 4], per: [0.3, 4], rows: [10, 100], heats: [1, 20], fast: [5, 200], fastGrow: [5, 200],
} as const satisfies Record<string, readonly [number, number]>;
type Knob = keyof typeof MAY; type Knobs = Record<Knob, number>;
const two = (n: number) => Number(n.toPrecision(2));
export function build(k: Knobs): Numbers {
  const N = numbers();
  N.rows.forEach((r, i) => { r.heat = two(10 * k.heat ** i); r.rate = i ? two(k.rate * k.slow ** -(i - 1)) : two(k.warm); });
  N.start.heat = 50; N.start.rows = Math.round(k.rows); N.start.heats = two(k.heats); N.fast.price = two(k.fast); N.fast.grow = two(k.fastGrow); N.ash.floor = two(k.floor); N.ash.per = two(k.per);
  Object.assign(N.gifts, { price: two(k.price), byRow: two(k.byRow), grow: two(k.grow) }); N.gifts.breed.power = two(k.breed); N.gifts.keep.room = two(k.room); N.gifts.keep.share = two(k.share);
  return pace(N, k, 10);
}
const score = (m: Record<string, number>) => targets.reduce((s, t) => s + (t.weight ?? 1) * Math.min(2, miss(t, m[t.measure])), 0);
const FILE = process.argv[4], START: Knobs = { warm: 0.3, gain: 5, part: 0.4, heat: 50, slow: 1.4, rate: 0.25, first: 1.4, breed: 1.5, room: 10, share: 0.9, price: 3, grow: 2, byRow: 0.5, floor: 1, per: 2, rows: 30, heats: 3, fast: 30, fastGrow: 30, ...(FILE && existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}) };
let best: Knobs = START, at = score(measures(build(best))), tries = 0; const names = Object.keys(MAY) as Knob[];
while (Date.now() < until && at > 0) {
  const c = { ...best }, n = 1 + Math.floor(dice() * 4), wide = dice() < 0.3 ? 0.8 : 0.25; tries++;
  for (let i = 0; i < n; i++) { const k = names[Math.floor(dice() * names.length)], [lo, hi] = MAY[k]; c[k] = Math.min(hi, Math.max(lo, k === 'slow' || k === 'breed' ? 1 + (c[k] - 1) * Math.exp((dice() * 2 - 1) * wide) : c[k] * Math.exp((dice() * 2 - 1) * wide * 1.5))); }
  let s; try { s = score(measures(build(c))); } catch { continue; }
  if (s <= at) { if (s < at) console.error(tries, s.toFixed(3)); at = s; best = c; }
}
const N = build(best), m = measures(N); console.log(asText(N)); if (FILE) writeFileSync(FILE, JSON.stringify(best)); console.error(JSON.stringify(best)); console.error(`${tries} tries, ${at.toFixed(3)} off`);
for (const t of targets) console.error(miss(t, m[t.measure]) ? 'OFF' : 'ok ', t.measure, m[t.measure]?.toFixed(3), t.min ?? '', t.max ?? '');
console.error(JSON.stringify(Object.fromEntries(Object.entries(m).filter(([k]) => /against/.test(k)).map(([k, v]) => [k, +v.toFixed(3)]))));
