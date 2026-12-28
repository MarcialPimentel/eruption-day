/**
 * Turns a few knobs into a whole, consistent set of numbers for the long walk, and searches them against docs/balance/walk-targets.json. The simulator is the judge.
 * Three knobs are not in numbers.json themselves, because they set a whole column of it:
 *  - ladder.worth: how many times the Heat a second of the kind below one length of a line gives (a kind's `worth` is that, over how many it sends);
 *  - ladder.weight: how many times the room of the kind below one length of a line fills in the crater once it has settled (a kind's `weight` is that, over how many it sends and how long each burns);
 *  - ladder.room: the room one length of the chicken line fills.
 * Everything else is a path in numbers.json.
 * npx tsx sim/walk/tune.ts show <changes.json> [--write]   the numbers those changes come to; --write puts them in src/next/walk/numbers.json
 * npx tsx sim/walk/tune.ts search <out.json> [--runs N] [--from changes.json] [--fix path=value ...]   tries sets of knobs and keeps the best
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { miss } from '../../scripts/balance-loop.mjs';
import { asText, numbers, tidy, withChanges, type Numbers } from '../../src/next/walk/numbers';
import { measures, TIMINGS, type Timing } from './bands';

export const LADDER = ['ladder.worth', 'ladder.weight', 'ladder.room'] as const;
/** What the ladder knobs are in a set of numbers, read back off its first two kinds. */
export function ladderOf(N: Numbers) {
  const per = (k: number) => N.lines[k].rate * N.lines[k].worth, room = (k: number) => N.lines[k].rate * N.lines[k].weight * N.lines[k].burn, top = N.lines.length - 1;
  return { 'ladder.worth': tidy((per(top) / per(0)) ** (1 / top)), 'ladder.weight': tidy((room(top) / room(0)) ** (1 / top)), 'ladder.room': tidy(room(0)) };
}
export function derive(changes: Record<string, number>, from: Numbers = numbers()): Numbers {
  const plain = Object.fromEntries(Object.entries(changes).filter(([k]) => !k.startsWith('ladder.'))), N = withChanges(plain, from), L = { ...ladderOf(from), ...Object.fromEntries(Object.entries(changes).filter(([k]) => k.startsWith('ladder.'))) };
  // ladder.power: what a line sends grows as its price to this power, every length (0.7: ten times the Heat spent on a line, five times what it sends).
  if ('ladder.power' in changes) { N.abreast.every = 1; N.abreast.times = tidy(N.abreast.rise ** changes['ladder.power']); }
  // ladder.dense: how many times the Heat of the kind below a kind gives for the room it takes. It sets ladder.worth from ladder.weight.
  if ('ladder.dense' in changes) L['ladder.worth'] = L['ladder.dense' as keyof typeof L] * L['ladder.weight'];
  if (LADDER.some((k) => k in changes) || 'ladder.dense' in changes) N.lines.forEach((x, k) => { x.worth = tidy((N.lines[0].rate * N.lines[0].worth * L['ladder.worth'] ** k) / x.rate); x.weight = tidy((L['ladder.room'] * L['ladder.weight'] ** k) / (x.rate * x.burn)); });
  return N;
}
interface Target { measure: string; label: string; min?: number; max?: number; unit?: string; weight?: number; why: string }
export const targets = (): Target[] => JSON.parse(readFileSync('docs/balance/walk-targets.json', 'utf8')).targets;
/** How far a set of measures is from the bands: 0 when every band is met. A measure that can't be taken (the game never finished) counts as far off. */
export function score(flat: Record<string, number>, T = targets()) { return T.reduce((s, t) => s + (t.weight ?? 1) * (Number.isFinite(flat[t.measure]) ? Math.min(3, miss(t, flat[t.measure])) : 3), 0); }
export const missed = (flat: Record<string, number>, T = targets()) => T.filter((t) => !Number.isFinite(flat[t.measure]) || miss(t, flat[t.measure]) > 0).map((t) => t.measure);

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [mode, file] = process.argv.slice(2), opt = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
  if (mode === 'show') { const text = asText(derive(JSON.parse(readFileSync(file, 'utf8')))); if (process.argv.includes('--write')) writeFileSync('src/next/walk/numbers.json', text); console.log(text); }
  else if (mode === 'search') {
    // Knobs the search may move, each with its limits. Steps are taken in the knob's own terms (times, or plus), big at first and smaller as tries run out.
    const KNOBS: Record<string, [number, number, 'x' | '+', number]> = {
      'ladder.worth': [1.2, 30, 'x', 1.6], 'ladder.weight': [1, 40, 'x', 1.6], 'ladder.room': [0.02, 50, 'x', 2], 'road.each': [1, 1.3, '+', 0.05], 'road.per': [0, 2, '+', 0.2], 'abreast.times': [1, 3, '+', 0.3],
      'tree.hens.power': [1, 4, '+', 1.5], 'tree.hatch.power': [1, 3, '+', 1], 'ladder.power': [0.4, 0.9, '+', 0.12], 'ladder.dense': [2, 3, '+', 0.5], 'body.throw': [1, 1000, 'x', 3], 'abreast.rise': [1.1, 1.6, '+', 0.12], 'wreck.load': [0.05, 1, 'x', 2],
      'fire.catch': [3, 40, 'x', 1.5], 'body.grow': [1.05, 1.5, '+', 0.05], 'gate.heap': [1.5, 8, 'x', 1.4], 'wreck.heat': [0.2, 20, 'x', 2],
    };
    const fixed: Record<string, number> = Object.fromEntries(process.argv.filter((a) => a.startsWith('--fix=')).map((a) => { const [k, v] = a.slice(6).split(':'); return [k, Number(v)]; }));
    const only = opt('only')?.split(','), free = Object.keys(KNOBS).filter((k) => !(k in fixed) && (!only || only.includes(k)));
    const runs = Number(opt('runs') ?? 60), T = targets(), times: Timing[] = (opt('timings') ?? 'tuned').split(',').map((n) => TIMINGS[n]);
    const from = opt('from'), base = numbers(), startAt: Record<string, number> = { ...ladderOf(base), 'road.each': base.road.each, 'road.per': base.road.per, 'abreast.times': base.abreast.times, 'fire.catch': base.fire.catch, 'body.grow': base.body.grow, 'gate.heap': base.gate.heap, 'wreck.heat': base.wreck.heat, 'tree.hens.power': base.tree[0].power, 'tree.hatch.power': base.tree[1].power, ...(from && existsSync(from) ? JSON.parse(readFileSync(from, 'utf8')).changes : {}), ...fixed };
    const judge = (c: Record<string, number>) => { let s = 0; const all: string[] = []; for (const t of times) { const f = measures(derive(c), t, 5 * 60).flat; s += score(f, T); all.push(...missed(f, T)); } return { s: s / times.length, missed: all }; };
    let best = startAt, bestS = judge(best); let seed = Number(opt('seed') ?? 7); const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const say = (i: number) => console.log(`${String(i).padStart(4)} score ${bestS.s.toFixed(2)} missed ${bestS.missed.length} [${[...new Set(bestS.missed)].join(' ')}] ${JSON.stringify(best)}`);
    say(0);
    for (let i = 1; i <= runs && bestS.s > 0; i++) {
      const c = { ...best }, cool = 1 - (0.7 * i) / runs, n = 1 + Math.floor(dice() * 2);
      for (let j = 0; j < n; j++) { const k = free[Math.floor(dice() * free.length)], [lo, hi, how, step] = KNOBS[k], d = (dice() * 2 - 1) * cool; c[k] = Number(Math.min(hi, Math.max(lo, how === 'x' ? c[k] * step ** d : c[k] + step * d)).toPrecision(4)); }
      const s = judge(c); if (s.s < bestS.s) { best = c; bestS = s; say(i); writeFileSync(file, JSON.stringify({ score: bestS.s, missed: bestS.missed, changes: best }, null, 1)); }
    }
    say(runs); writeFileSync(file, JSON.stringify({ score: bestS.s, missed: bestS.missed, changes: best }, null, 1));
  } else throw new Error('npx tsx sim/walk/tune.ts show <changes.json> [--write] | search <out.json> [--runs N]');
}
