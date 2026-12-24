/** Looks for numbers where the three ways to play finish close together and nothing is a must. `tsx sim/coop/tune.ts <seed> <seconds> [changes to start from]` prints the best it found. It changes nothing. */
import { paths, withChanges, type Numbers } from '../../src/next/coop/numbers';
import { OTHERS, playOut, THINGS, WAYS, without } from './player';
let s = Number(process.argv[2] ?? 1) * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const base = Object.fromEntries(paths()), knobs = Object.keys(base).filter((k) => /^(animals|machines|huts|gifts|jobs)\..*(price|grow|rate|lift|ash|power|seconds)$|^sky\.|^height\.power/.test(k) && base[k] && !/chickens\.(price|rate|lift|ash)$|gifts\..*price|treetops/.test(k));
const low = (x: number, lo: number) => Math.max(0, lo - x) / lo, high = (x: number, hi: number) => Math.max(0, x - hi) / hi;
function score(N: Numbers, stop: number) {
  const ways = WAYS.map((p) => playOut(N, p, 45)), out: Record<string, number> = {}; let miss = 0;
  for (const r of ways) miss += r.over ? 0 : 4 + (N.sky.length - r.broke.length); if (miss) return { miss: 40 + miss, out };
  const t = ways.map((r) => r.minutes), best = Math.min(...t), worst = Math.max(...t); out.ways = worst / best; ways.forEach((r, i) => { out[`way${i}`] = r.minutes; });
  miss += 6 * high(worst / best, 1.08) + 12 * (low(best, 23) + high(worst, 28)) + ways.reduce((n, r) => n + 0.5 * high(r.gap, 3.2), 0) + 2 * high(ways[2].minutes / 28, 1);
  for (const r of ways) r.broke.forEach((b, i) => { const d = b - (r.broke[i - 1] ?? 0), want = [0.3, 0.7, 1.3, 1.6, 2, 2, 2.2, 2.2, 2.2][i]; miss += (low(d, want) * 0.5 + high(d, 4.5) * 0.7) / 3; });
  if (miss > stop) return { miss: miss + 2, out };
  for (const p of OTHERS.slice(1)) { const r = playOut(N, p, best * 1.6), k = (r.over ? r.minutes : best * 1.6) / best; out[p.name] = k; miss += p.name.startsWith('Mixes') ? 3 * low(k, 0.97) : 3 * low(k, 1.18); }
  if (miss > stop) return { miss: miss + 1, out };
  // Each Magma gift has to matter to the way of playing it is for.
  (['startle', 'embers', 'quiet'] as const).forEach((x, i) => { const r = playOut(N, { ...WAYS[i], never: [x], gifts: [x] }, best * 1.8), k = r.minutes / ways[i].minutes; out[`${x} to its own way`] = k; miss += 5 * low(k, 1.12) + 2 * high(k, 1.45); });
  for (const x of THINGS.slice(0, 6)) { const k = without(N, [x], best * 1.8) / best; out[x] = k; miss += 4 * low(k, 1.05) + 2 * high(k, 1.4); }
  return { miss, out };
}
const end = Date.now() + Number(process.argv[3] ?? 50) * 1000; let at: Record<string, number> = JSON.parse(process.argv[4] ?? '{}'), now = score(withChanges(at), 99), n = 0;
while (Date.now() < end) {
  n++; const to = { ...at }; for (let i = 0; i < 1 + rnd() * 3; i++) {
    const k = knobs[Math.floor(rnd() * knobs.length)], v = to[k] ?? base[k], shift = (d: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v + (rnd() - 0.5) * d));
    to[k] = Number((/^animals.*grow/.test(k) ? shift(0.05, 1.1, 1.3) : k === 'huts.grow' ? shift(0.8, 1.6, 6) : /grow/.test(k) ? shift(0.25, 1.2, 2.6) : /^machines.*power/.test(k) ? shift(0.25, 1.15, 2) : k === 'height.power' ? shift(0.1, 1, 1.4) : v * 2.6 ** (rnd() - 0.5)).toPrecision(k.includes('sky') || k.includes('price') ? 2 : 3));
  }
  const h = WAYS && withChanges(to).sky.map((x) => x.height); if (h.some((x, i) => i && x < h[i - 1] * 2)) continue;
  const x = score(withChanges(to), now.miss + 0.001); if (x.miss <= now.miss) { at = to; now = x; }
}
console.log(n, now.miss.toFixed(3), JSON.stringify(now.out, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))); console.log(JSON.stringify(at));
