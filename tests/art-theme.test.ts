/** The proposed look's rules that can be checked without eyes: words are readable, red stays with the volcano, and the limits are written down. */
import { describe, expect, it } from 'vitest';
import limits from '../src/art/limits.json';
import { contrast, pairs, ui, world } from '../src/art/theme';

const warmth = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r - Math.max(g, b); };
describe('the art theme', () => {
  it('keeps every word readable on its background, by day and by night', () => {
    for (const mode of ['day', 'night'] as const) for (const [words, back] of pairs) expect(contrast(ui[mode][words], ui[mode][back]), `${mode}: ${words} on ${back}`).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps red for the volcano: no cape, animal or building is red', () => {
    const heat = ['lavaRed', 'lava', 'lavaHot', 'core', 'ember'];
    for (const [name, c] of Object.entries(world)) for (const hex of Array.isArray(c) ? c : heat.includes(name) ? [] : [c]) expect(warmth(hex), name).toBeLessThan(90);
    for (const name of ['lavaRed', 'lava', 'ember']) expect(warmth(world[name as 'lava']), name).toBeGreaterThan(90);
  });
  it('has a limit for each machine', () => {
    expect(limits.laptop.fps).toBe(60); expect(limits.phone.fps).toBeGreaterThanOrEqual(30);
    expect(limits.phone.crowd).toBeLessThan(limits.laptop.crowd);
  });
});
