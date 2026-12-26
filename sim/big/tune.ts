/** Looks for numbers that give the Big One its pace (the bands in `score`). `tsx sim/big/tune.ts <seed> <seconds> [changes to start from]` prints the best it found. It changes nothing. */
import { paths, withChanges, type Numbers } from '../../src/next/big/numbers';
import { OTHERS, playOut, WAYS } from './player';
let s = Number(process.argv[2] ?? 1) * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const base = Object.fromEntries(paths()), knobs = Object.keys(base).filter((k) => /^(animals|machines|huts|gifts|jobs|piano|balloon|big|left|magma)\..*(price|grow|rate|lift|ash|power|seconds|boost|homes|back|each|stone)$|^sky\.|^height\.power/.test(k) && base[k] && !/chickens\.(price|rate|lift|ash)$|gifts\..*price|treetops|sky\.(luna|mars|saturn)\.height|old-hut|balloon.*lift|raising/.test(k));
const low = (x: number, lo: number) => Math.max(0, lo - x) / lo, high = (x: number, hi: number) => Math.max(0, x - hi) / hi, band = (x: number, lo: number, hi: number) => low(x, lo) + high(x, hi);
function score(N: Numbers, stop: number) {
  const ways = WAYS.map((p) => playOut(N, p, 80)), out: Record<string, unknown> = {}; let miss = 0;
  for (const r of ways) miss += r.over ? 0 : 3 + (N.sky.length - r.broke.length); if (miss) return { miss: 40 + miss, out };
  const t = ways.map((r) => r.minutes), best = Math.min(...t), worst = Math.max(...t); out.ways = t; out.stretches = ways.map((r) => r.runs.map((x) => Math.round(x.minutes * 10) / 10)); out.gaps = ways.map((r) => r.gap);
  miss += 5 * high(worst / best, 1.12) + 8 * band((best + worst) / 2, 38, 52);
  out.back = ways.map((r) => {
    const [a, b] = r.runs; if (!b) { miss += 5; return 0; } const was = r.first.at(-1)![0], back = b.back / was;
    miss += 5 * band(a.minutes, 12.3, 14.8) + 4 * band(back, 0.27, 0.38) + 2.5 * band(b.minutes, 8, 12) + 2 * band(a.magma, 3, 5);
    for (const x of r.runs.slice(2, -1)) miss += 0.8 * band(x.minutes, 6.5, 13); miss += 1.5 * band(r.runs.length, 4, 6) + 1.5 * high(r.gap, 3.6); return back;
  });
  for (const r of ways) r.broke.forEach((b, i) => { const d = b - (r.broke[i - 1] ?? 0), want = [0.3, 0.7, 1.3, 1.6, 1.8, 2][i] ?? 0; miss += (low(d, want || 1) * (want ? 0.5 : 0) + high(d, 9) * 0.7) / 3; });
  if (miss > stop) return { miss: miss + 2, out };
  const bar: Record<string, number> = { Mixes: 0.93, Never: 1.5, 'Big One': 1.1, 'Erupts every 6': 1.1, 'Erupts every 4': 1.1, 'Everyone herds': 1.12, 'Everyone digs': 1.12, 'Everyone stokes': 1.2 };
  for (const p of OTHERS) { const k = Object.keys(bar).find((x) => p.name.startsWith(x)); if (!k) continue; const r = playOut(N, p, best * 1.6), v = (r.over ? r.minutes : best * 1.6) / best; out[k] = v; miss += 2.5 * low(v, bar[k]); if (miss > stop) return { miss: miss + 1, out }; }
  // Each new thing and each gift has to matter to somebody, and none may be a must.
  for (const x of ['pianos', 'balloons', 'barns', 'huts', 'feeder', 'bellows', 'sieve', 'startle', 'vent', 'embers', 'lake', 'quiet', 'breath', 'cellar']) { const v = Math.max(...WAYS.map((p, i) => { const r = playOut(N, { ...p, never: [x] }, t[i] * 1.8); return r.minutes / t[i]; })); out[x] = v; miss += 1.5 * low(v, 1.04) + high(v, 1.6); if (miss > stop) return { miss: miss + 1, out }; }
  return { miss, out };
}
const end = Date.now() + Number(process.argv[3] ?? 50) * 1000; let at: Record<string, number> = JSON.parse(process.argv[4] ?? '{}'), now = score(withChanges(at), 99), n = 0; const heat = Number(process.argv[5] ?? 1);
while (Date.now() < end) {
  n++; const to = { ...at }; for (let i = 0; i < 1 + rnd() * 3; i++) {
    const k = knobs[Math.floor(rnd() * knobs.length)], v = to[k] ?? base[k], shift = (d: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v + (rnd() - 0.5) * d * heat));
    to[k] = Number((/^animals.*grow/.test(k) ? shift(0.05, 1.08, 1.4) : k === 'huts.grow' ? shift(0.8, 1.6, 6) : /grow/.test(k) ? shift(0.25, 1.2, 2.6) : /^machines.*power/.test(k) ? shift(0.25, 1.15, 2) : k === 'height.power' ? shift(0.1, 1, 1.4) : k.startsWith('left') ? shift(0.2, 0.05, 0.5) : k === 'gifts.embers.power' || k === 'gifts.cellar.power' ? shift(0.2, 0.15, 0.85) : k === 'balloon.power' ? shift(0.1, 0.05, 0.5) : v * 2.6 ** ((rnd() - 0.5) * heat)).toPrecision(/sky|price/.test(k) ? 2 : 3));
  }
  const h = withChanges(to).sky.map((x) => x.height); if (h.some((x, i) => i && x < h[i - 1] * 2)) continue;
  const x = score(withChanges(to), now.miss + 0.001); if (x.miss <= now.miss) { at = to; now = x; }
}
console.log(n, now.miss.toFixed(3), JSON.stringify(now.out, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))); console.log(JSON.stringify(at));
