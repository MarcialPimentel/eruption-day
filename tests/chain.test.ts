/** The one chain's rules and numbers: time in one sum, the sliding list, the restart, the gifts, and time away. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { miss } from '../scripts/balance-loop.mjs';
import { measures } from '../sim/chain/bands';
import { game } from '../sim/chain/player';
import { asText, numbers, paths, settings, withChanges } from '../src/next/chain/numbers';
import { NAME } from '../src/next/chain/names';
import * as R from '../src/next/chain/rules';

const N = numbers(), n = R.size(N);
/** A game with this many things broken, and some of every open row. */
const at = (broken: number, each = 1000) => { const g = R.newGame(N); g.broken = broken; g.eruptions = broken; g.reached = R.open(g, N); g.rows = g.rows.map((_, k) => (k < R.open(g, N) ? each : 0)); g.heat = 1e6 * N.rows[R.open(g, N) - 1].heat; return g; };
const near = (a: number[], b: number[]) => a.forEach((x, i) => expect(Math.abs(x - b[i]) / Math.max(1, Math.abs(b[i])), `row ${i}`).toBeLessThan(1e-9));

describe('the one chain: time', () => {
  it('raises every row from the one above it, and Heat from chickens', () => {
    const g = at(2, 0); g.heat = 0; g.rows[2] = 10; R.pass(g, N, 1);
    expect(g.rows[2]).toBe(10); expect(g.rows[1]).toBeCloseTo(10 * N.rows[2].rate); expect(g.rows[0]).toBeCloseTo((10 * N.rows[2].rate * N.rows[1].rate) / 2); expect(g.heat).toBeGreaterThan(0);
  });
  it('is exact: one long wait is the same as many short ones, a whole night with every row included', () => {
    for (const broken of [0, 3, 13]) { const one = at(broken), many = structuredClone(one); R.pass(one, N, 14 * 3600); for (let i = 0; i < 1000; i++) R.pass(many, N, 50.4); near([...one.rows, one.heat], [...many.rows, many.heat]); expect(one.rows.every(Number.isFinite)).toBe(true); }
  });
  it('matches ticking very finely', () => {
    const g = at(3, 20), t = structuredClone(g), dt = 0.005; R.pass(g, N, 20);
    for (let i = 0; i < 20 / dt; i++) { const was = [...t.rows]; t.heat += was[0] * R.rate(t, N, 0) * dt; for (let k = 0; k < n - 1; k++) t.rows[k] += was[k + 1] * R.rate(t, N, k + 1) * dt; }
    g.rows.forEach((x, k) => expect(Math.abs(x - t.rows[k]) / Math.max(1, x)).toBeLessThan(1e-3));
  });
  it('time never runs backwards, and no time changes nothing', () => { const g = at(3), was = structuredClone(g); for (const s of [0, -100, NaN]) R.pass(g, N, s); expect(g).toEqual(was); });
});

describe('the one chain: the list', () => {
  it('shows the top four rows, and slides up when a new one opens', () => {
    const list = (g: R.Game) => N.rows.map((_, k) => k).filter((k) => R.listed(g, N, k));
    expect(list(R.newGame(N))).toEqual([0]); expect(list(at(3))).toEqual([0, 1, 2, 3]); expect(list(at(4))).toEqual([1, 2, 3, 4]); expect(list(at(13))).toEqual([10, 11, 12, 13]);
  });
  it('a row that slid off can’t be bought or sped up, and keeps running', () => {
    const g = at(5), was = g.rows[0]; expect(R.most(g, N, 0)).toBe(0); expect(R.buy(g, N, 0)).toBe(0); expect(R.speed(g, N, 0)).toBe(false); R.pass(g, N, 10); expect(g.rows[0]).toBeGreaterThan(was);
  });
  it('buys all it can afford, and pays exactly that', () => {
    const g = at(3), k = 2, p = R.price(N, k), had = g.rows[k - 1], heat = g.heat, got = R.buy(g, N, k); expect(got).toBe(Math.min(Math.floor(had / p.below), Math.floor(heat / p.heat))); expect(g.rows[k - 1]).toBeCloseTo(had - got * p.below); expect(g.heat).toBeCloseTo(heat - got * p.heat); expect(R.most(g, N, k)).toBe(0);
  });
  it('the price never rises, and a buy always makes the pile bigger', () => { for (let k = 1; k < n; k++) expect(N.rows[k].size, N.rows[k].id).toBeGreaterThan(N.rows[k].below * N.rows[k - 1].size); const g = at(3), was = R.price(N, 3); R.buy(g, N, 3); expect(R.price(N, 3)).toEqual(was); });
  it('speeding a row up doubles it, until the eruption', () => { const g = at(3), was = R.rate(g, N, 3); expect(R.speed(g, N, 3)).toBe(true); expect(R.rate(g, N, 3)).toBeCloseTo(was * N.fast.power); expect(R.fastPrice(g, N, 3)).toBeGreaterThan(N.rows[3].heat * N.fast.price); R.erupt(g, N); expect(g.fast.every((x) => x === 0)).toBe(true); });
});

describe('the one chain: the eruption', () => {
  it('launches everything, breaks one thing, and opens one row', () => {
    const g = at(3, 1e9), went = [...g.rows], r = R.erupt(g, N)!; expect(r.went).toEqual(went); expect(r.broke).toBe(3); expect(g.broken).toBe(4); expect(r.height).toBe(N.sky[3].height); expect(R.open(g, N)).toBe(5); expect(r.ash).toBeGreaterThan(0); expect(g.ash).toBe(r.ash);
  });
  it('starts again at the bottom of the list, never at one chicken', () => {
    for (const broken of [0, 2, 5, 12]) { const g = at(broken); g.rows[broken] = 1e6; R.erupt(g, N); const b = R.bottom(g, N); expect(g.rows.map((x, k) => (x ? k : -1)).filter((k) => k >= 0)).toEqual([b]); expect(g.rows[b]).toBe(N.start.rows); expect(g.heat).toBeGreaterThan(0); }
  });
  it('a launch that falls short breaks nothing, and says how high it went', () => { const g = at(3, 0); g.rows[3] = 1; const r = R.erupt(g, N)!; expect(r.broke).toBeNull(); expect(g.broken).toBe(3); expect(r.height).toBeGreaterThan(0); expect(r.height).toBeLessThan(N.sky[3].height); });
  it('height always rises with the pile, and lands exactly on each thing', () => { let was = 0; for (let e = 0; e < Math.log10(N.sky.at(-1)!.pile) + 1; e += 0.1) { const h = R.heightOf(N, 10 ** e); expect(h).toBeGreaterThan(was); was = h; } for (const s of N.sky) expect(R.heightOf(N, s.pile) / s.height).toBeCloseTo(1, 6); });
  it('an empty mountain can’t erupt, and a finished game stops', () => { expect(R.erupt(R.newGame(N), N)).toBeNull(); const g = at(13); g.rows[13] = 1e12; R.erupt(g, N); expect(R.isOver(g, N)).toBe(true); expect(R.canErupt(g, N)).toBe(false); });
});

describe('the one chain: gifts', () => {
  it('Breed makes a row faster for good', () => { const g = at(3); g.ash = 1e6; const was = R.rate(g, N, 2); expect(R.give(g, N, 2, 'breed')).toBe(true); R.erupt(g, N); expect(R.rate(g, N, 2)).toBeCloseTo(was * N.gifts.breed.power); });
  it('Keep saves part of a row, with a ceiling that each level raises', () => {
    const g = at(3, 0); g.ash = 1e9; g.rows[3] = 40; R.give(g, N, 3, 'keep'); expect(R.kept(g, N, 3)).toBe(Math.floor(40 * N.gifts.keep.share)); g.rows[3] = 1e12; const one = R.kept(g, N, 3); expect(one).toBe(Math.floor(N.start.rows * N.gifts.keep.room)); R.give(g, N, 3, 'keep'); expect(R.kept(g, N, 3)).toBeGreaterThan(one); const kept = R.kept(g, N, 3); R.erupt(g, N); expect(g.rows[3]).toBe(kept);
  });
  it('both cost the same, the price rises with each, and nothing is bought without the Ash', () => { const g = at(3); expect(R.give(g, N, 1, 'breed')).toBe(false); g.ash = 1e6; const p = R.giftPrice(g, N, 1); R.give(g, N, 1, 'keep'); expect(g.ash).toBe(1e6 - p); expect(R.giftPrice(g, N, 1)).toBeGreaterThan(p); });
  it('only rows the player has had can be given one', () => { const g = at(3); g.ash = 1e6; g.reached = 2; expect(R.canGive(g, N, 1)).toBe(true); expect(R.canGive(g, N, 2)).toBe(false); });
});

describe('the one chain: numbers', () => {
  it('has a name for every row, and heights and piles that only rise', () => { for (const r of N.rows) expect(NAME[r.id].many).toBeTruthy(); expect(N.sky).toHaveLength(n - N.window.first + 1); N.sky.forEach((s, i) => { if (i) { expect(s.pile).toBeGreaterThan(N.sky[i - 1].pile); expect(s.height).toBeGreaterThan(N.sky[i - 1].height); } }); });
  it('keeps the data file’s own layout, and refuses bad numbers', () => { expect(asText(numbers())).toBe(readFileSync('src/next/chain/numbers.json', 'utf8').replace(/\r\n/g, '\n')); expect(Object.keys(settings())).toEqual(paths().map(([p]) => p)); expect(withChanges({ 'rows.coop.heat': N.rows[1].heat * 2 }).rows[1].heat).toBe(N.rows[1].heat * 2); for (const bad of [{ 'rows.coop.heat': 0 }, { 'rows.cat.heat': 5 }, { 'window.rows': 2.5 }, { 'sky.kite.pile': N.sky[2].pile * 2 }]) expect(() => withChanges(bad)).toThrow(); });
  it('can be finished by every pretend player, and doing nothing finishes nothing', () => { for (const day of ['sits', 'visits'] as const) expect(game(N, { day, when: 'often', spend: 'mix' }).won).toBe(true); const g = R.newGame(N); R.pass(g, N, 1e7); expect([g.heat, ...g.rows]).toEqual([N.start.heat, ...N.rows.map(() => 0)]); });
});

/** What the simulator found when these numbers were set. A band that was met has to stay met; one that never was is listed here, so nobody takes it for met. */
export const MISSED: string[] = ['rows.shortest.often', 'night.rows'];
describe('the one chain: the bands', () => {
  const targets = JSON.parse(readFileSync('docs/balance/chain-targets.json', 'utf8')).targets as { measure: string; min?: number; max?: number }[];
  it('meets every band but the ones named as missed', () => { const m = measures(N); expect(targets.filter((t) => miss(t, m[t.measure])).map((t) => t.measure)).toEqual(MISSED); });
  it('lets the balance loop change only settings that exist', () => { const known = settings(); for (const k of JSON.parse(readFileSync('docs/balance/chain-targets.json', 'utf8')).knobs as string[]) expect(known, k).toHaveProperty([k]); });
});
