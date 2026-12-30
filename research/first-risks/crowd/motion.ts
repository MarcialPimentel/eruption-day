import S from './settings.json';
const V = S.volcano;

export const groundHeight = (r: number) => (r >= V.base ? 0 : ((V.base - Math.max(r, V.crater)) / (V.base - V.crater)) * V.height);

/** Where one person is at time t. Same sums as the shader in main.ts. Writes x, y, z, facing at `at`. */
export function place(out: Float32Array, at: number, angle: number, home: number, seed: number, t: number, stampede: boolean): void {
  let r = home, a = angle, hop: number;
  if (stampede) {
    const p = (t / S.stampedeSeconds + seed) % 1; // everyone loops, so the whole crowd is always being drawn
    r = home + (V.crater - home) * p;
    a += Math.sin(p * 9 + seed * 40) * 0.06;
    hop = Math.abs(Math.sin(t * 11 + seed * 60)) * 0.35;
  } else {
    r += Math.sin(t * 0.6 + seed * 50) * 0.6;
    a += Math.cos(t * 0.5 + seed * 90) * 0.02;
    hop = Math.abs(Math.sin(t * 4 + seed * 60)) * 0.08;
  }
  out[at] = Math.cos(a) * r;
  out[at + 1] = groundHeight(r) + hop;
  out[at + 2] = Math.sin(a) * r;
  out[at + 3] = a;
}

export interface Timing { frames: number; average: number; p95: number; worst: number }
export function summarize(ms: number[]): Timing {
  const s = ms.slice().sort((a, b) => a - b);
  const n = s.length;
  return { frames: n, average: n ? s.reduce((a, b) => a + b, 0) / n : 0, p95: n ? s[Math.ceil(n * 0.95) - 1] : 0, worst: n ? s[n - 1] : 0 };
}
export function rate(t: Timing): 'smooth' | 'playable' | 'too slow' {
  if (t.average <= S.smooth.averageMs && t.p95 <= S.smooth.p95Ms) return 'smooth';
  return t.average <= S.playable.averageMs && t.p95 <= S.playable.p95Ms ? 'playable' : 'too slow';
}
