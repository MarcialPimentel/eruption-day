/** Looks for numbers where every purchase matters. `tsx sim/coop/tune.ts <seed> <seconds>` prints the best it found. It changes nothing. */
import { paths, withChanges, type Numbers } from '../../src/next/coop/numbers';
import { PLAYERS, playOut } from './player';
let s = Number(process.argv[2] ?? 1) * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const base = Object.fromEntries(paths()), knobs = Object.keys(base).filter((k) => /^(animals|machines)\..*\.(price|grow|rate|lift|ash)$|^sky\..*|^height\.power/.test(k) && base[k] && !/chickens\.(price|rate|lift|ash)$/.test(k));
const over = (x: number, lo: number) => Math.max(0, lo - x) / lo;
export function score(N: Numbers): { miss: number; best: number; ratios: Record<string, number>; e: number; gap: number } {
  const b = playOut(N, PLAYERS[0], 40); if (!b.over) return { miss: 50 - b.broke.length, best: 99, ratios: {}, e: 0, gap: 0 };
  const cap = Math.min(60, b.minutes * 2.5), ratios: Record<string, number> = {}; let miss = 4 * (over(b.minutes, 12) + Math.max(0, b.minutes - 16) / 16) + 2 * (over(b.eruptions, 18) + Math.max(0, b.eruptions - 34) / 34) + Math.max(0, b.gap - 2.5);
  const at = b.broke; at.forEach((t, i) => { const d = t - (at[i - 1] ?? 0); miss += over(d, [0.4, 0.9, 1.2, 1.3, 1.4, 1.5, 1.5][i]) * 0.7 + Math.max(0, d - 4) * 0.5; });
  if (miss > 6) return { miss: miss + 8, best: b.minutes, ratios, e: b.eruptions, gap: b.gap };
  for (const p of PLAYERS.slice(1)) { const r = playOut(N, p, cap), k = (r.over ? r.minutes : cap) / b.minutes; ratios[p.name] = Math.round(k * 100) / 100; miss += 3 * over(k, /nothing|no machines/.test(p.name) ? 2 : /every (20|60)/.test(p.name) ? 1.04 : 1.2); }
  return { miss, best: b.minutes, ratios, e: b.eruptions, gap: b.gap };
}
const end = Date.now() + Number(process.argv[3] ?? 50) * 1000; let at: Record<string, number> = {}, now = score(withChanges(at));
const start: Record<string, number> = {};
{ const x = score(withChanges(start)); if (x.miss < now.miss) { at = start; now = x; } }
while (Date.now() < end) {
  const to = { ...at }; for (let i = 0; i < 1 + rnd() * 4; i++) { const k = knobs[Math.floor(rnd() * knobs.length)], v = to[k] ?? base[k]; to[k] = Number((k.endsWith('grow') && k.startsWith('animals') ? Math.min(1.35, Math.max(1.1, v + (rnd() - 0.5) * 0.06)) : k === 'height.power' ? Math.min(1.5, Math.max(1, v + (rnd() - 0.5) * 0.1)) : k.endsWith('grow') ? Math.min(20, Math.max(2.5, v * 2 ** (rnd() - 0.5))) : v * 4 ** (rnd() - 0.5)).toPrecision(k.endsWith('grow') || k.endsWith('power') ? 3 : 2)); }
  const h = ['treetops', 'kite', 'clouds', 'mountain', 'edge', 'station', 'glove'].map((id) => to[`sky.${id}.height`] ?? base[`sky.${id}.height`]); if (h.some((x, i) => i && x < h[i - 1] * 1.8)) continue;
  const x = score(withChanges(to)); if (x.miss <= now.miss) { at = to; now = x; }
}
console.log(JSON.stringify({ ...now, miss: Number(now.miss.toFixed(3)) })); console.log(JSON.stringify(at));
