import { expect, it } from 'vitest';
import { groundHeight, place, rate, summarize } from '../crowd/motion';
import S from '../crowd/settings.json';

it('the stampede runs from home on flat ground up to the crater rim', () => {
  const out = new Float32Array(4);
  const at = (part: number) => { place(out, 0, 0, 30, 0, part * S.stampedeSeconds, true); return { r: Math.hypot(out[0], out[2]), y: out[1] }; };
  expect(at(0).r).toBeCloseTo(30, 3);
  expect(at(0).y).toBeCloseTo(0, 3);
  expect(at(0.999).r).toBeLessThan(S.volcano.crater + 0.1);
  expect(at(0.999).y).toBeGreaterThan(S.volcano.height - 0.1);
  expect(groundHeight(S.volcano.base)).toBe(0);
});

it('times frames and rates them', () => {
  const t = summarize([...Array(95).fill(16), ...Array(5).fill(40)]);
  expect(t).toEqual({ frames: 100, average: 17.2, p95: 16, worst: 40 });
  expect(rate(t)).toBe('smooth');
  expect(rate(summarize(Array(100).fill(33)))).toBe('playable');
  expect(rate(summarize(Array(100).fill(60)))).toBe('too slow');
});
