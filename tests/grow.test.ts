/** The grow-the-volcano version's rules (src/next/grow), with the game's own numbers and with small ones that are easy to count by hand. */
import { describe, expect, it } from 'vitest';
import { DIGGER, MATERIAL, ROW, SKY, TREE } from '../src/next/grow/names';
import { numbers, paths, settings, withChanges } from '../src/next/grow/numbers';
import * as R from '../src/next/grow/rules';
import { game, PLANS } from '../sim/grow/player';

const N = numbers(), fresh = () => R.newGame(N);
/** A game with everything open and plenty of everything, to try one rule at a time. */
const rich = () => { const g = fresh(); g.broken = N.sky.length - 1; g.heat = 1e30; g.ash = 1e30; return g; };

describe('names and data', () => {
  it('has a name for everything in the numbers', () => {
    for (const r of N.rows) expect(ROW[r.id], r.id).toBeTruthy(); for (const r of N.diggers) expect(DIGGER[r.id], r.id).toBeTruthy();
    for (const m of N.materials) expect(MATERIAL[m.id], m.id).toBeTruthy(); for (const s of N.sky) expect(SKY[s.id], s.id).toBeTruthy(); for (const t of N.tree) expect(TREE[t.id], t.id).toBeTruthy();
  });
  it('opens everything by something that is really in the sky, and never by the last thing', () => {
    const sky = N.sky.slice(0, -1).map((s) => s.id);
    for (const x of [...N.rows, ...N.diggers, ...N.materials, N.big]) if (x.opens) expect(sky, x.opens).toContain(x.opens);
    expect(N.rows[0].opens).toBe('');
    for (const t of N.tree) if (t.needs) expect(N.tree.some((x) => x.id === t.needs), t.needs).toBe(true);
    for (const m of N.materials) if (m.from) expect(N.materials.some((x) => x.id === m.from && !x.from), m.from).toBe(true);
  });
  it('has the sky in order, each thing higher and harder than the last', () => { N.sky.forEach((s, i) => { if (i) { expect(s.need).toBeGreaterThan(N.sky[i - 1].need); expect(s.height).toBeGreaterThan(N.sky[i - 1].height); } }); });
  it('gives every number a range it sits inside, and refuses a change outside it', () => {
    for (const [path, s] of Object.entries(settings())) { expect(s.value, path).toBeGreaterThanOrEqual(s.min); expect(s.value, path).toBeLessThanOrEqual(s.max); }
    expect(paths().length).toBeGreaterThan(100); expect(() => withChanges({ 'ash.power': 2 })).toThrow(); expect(() => withChanges({ nothing: 1 })).toThrow(); expect(withChanges({ 'rows.coop.heat': 99 }).rows[1].heat).toBe(99);
  });
});

describe('time', () => {
  it('comes to the same whether it passes in one piece or many', () => {
    const a = rich(), b = rich(); for (const g of [a, b]) { g.heat = 0; g.rows = [3, 2, 4, 1, 0, 2]; g.dig = [5, 1, 2, 1]; }
    R.pass(a, N, 3600); for (let i = 0; i < 3600; i++) R.pass(b, N, 1);
    expect(b.heat / a.heat).toBeCloseTo(1, 6); a.rows.forEach((n, k) => expect(b.rows[k] / n).toBeCloseTo(1, 6)); a.ore.forEach((n, m) => { if (n) expect(b.ore[m] / n).toBeCloseTo(1, 6); });
  });
  it('always warms a little, so nobody is ever left with nothing', () => { const g = fresh(); R.pass(g, N, 100); expect(g.heat).toBeCloseTo(N.hand.warm * 100); });
  it('digs every open seam at once, the harder ones slower', () => { const g = rich(); g.dig[0] = 10; R.pass(g, N, 10); const open = R.seams(g, N); expect(open.length).toBeGreaterThan(2); for (const m of open) expect(g.ore[m] * N.materials[m].hard).toBeCloseTo(g.ore[0] * N.materials[0].hard); const hardest = open.reduce((a, m) => (N.materials[m].hard > N.materials[a].hard ? m : a)); for (const m of open) expect(g.ore[hardest]).toBeLessThanOrEqual(g.ore[m]); expect(g.ore[2]).toBe(0); });
});

describe('buying', () => {
  it('keeps every opened row on the list, and nothing before it is opened', () => { const g = fresh(); g.heat = 1e9; expect(R.most(g, N, 'rows', 0)).toBeGreaterThan(0); expect(R.most(g, N, 'rows', 1)).toBe(0); g.rows[0] = 100; g.broken = 1; expect(R.most(g, N, 'rows', 1)).toBeGreaterThan(0); });
  it('raises a price with each one bought, and brings it back down when they are used up', () => {
    const g = fresh(); g.heat = 1e6; const first = R.price(g, N, 'rows', 0).coin; R.buy(g, N, 'rows', 0, 10); expect(R.price(g, N, 'rows', 0).coin).toBeCloseTo(first * N.rise ** 10);
    g.heat = 1e6; R.erupt(g, N); expect(g.rows[0]).toBe(0); expect(R.price(g, N, 'rows', 0).coin).toBeCloseTo(first);
  });
  it('buys as many as there is Heat and row below for, and never more', () => { const g = rich(); g.heat = 1e5; g.rows[0] = 12; const n = R.buy(g, N, 'rows', 1); expect(n).toBe(2); expect(g.rows[0]).toBe(2); expect(g.heat).toBeGreaterThanOrEqual(0); });
  it('hires diggers with Ash', () => { const g = rich(); g.ash = N.diggers[0].ash * 3; expect(R.buy(g, N, 'dig', 0)).toBeGreaterThanOrEqual(2); expect(g.dig[0]).toBeGreaterThanOrEqual(2); });
});

describe('hands', () => {
  it('stokes a little Heat, and more the more the chickens make', () => { const g = fresh(), a = R.stoke(g, N); g.rows[0] = 1000; expect(a).toBe(N.hand.stoke); expect(R.stoke(g, N)).toBeGreaterThan(a * 100); });
  it('digs only a seam that is open', () => { const g = fresh(); expect(R.digUp(g, N, 0)).toBe(0); g.broken = 2; expect(R.digUp(g, N, 0)).toBeGreaterThan(0); expect(R.digUp(g, N, 1)).toBe(0); });
});

describe('the body', () => {
  it('fits more and holds more with every course, and doubles both in two', () => {
    const g = rich(); g.ore[0] = 1e9; const s = R.sizeOf(g, N), p = R.strength(g, N);
    expect(R.build(g, N)).toBe(true); expect(R.sizeOf(g, N)).toBeCloseTo(s * N.body.wide ** 0.5); expect(R.strength(g, N)).toBeCloseTo(p * N.body.tall ** 0.5);
    expect(R.build(g, N)).toBe(true); expect(R.sizeOf(g, N)).toBeCloseTo(s * N.body.wide); expect(R.strength(g, N)).toBeCloseTo(p * N.body.tall); expect([g.wide, g.tall]).toEqual([1, 1]);
  });
  it('takes its materials in order, so many courses of each, and a dearer course each time', () => {
    const g = rich(); g.ore = g.ore.map(() => 1e12); g.blocks = g.blocks.map(() => 1e12); const a = R.coursePrice(g, N); R.build(g, N); expect(R.coursePrice(g, N)).toBeCloseTo(a * N.body.grow);
    for (let i = 1; i < N.body.each; i++) R.build(g, N); expect(R.nextMaterial(g, N)).toBe(1); expect(R.tier(g, N)).toBe(0); expect(R.coursePrice(g, N)).toBeCloseTo(a);
    for (let i = 0; i < 200; i++) R.build(g, N); expect(R.courses(g)).toBe(N.body.each * N.materials.length); expect(R.nextMaterial(g, N)).toBe(-1); expect(R.canBuild(g, N)).toBe(false);
  });
  it("can't use a material before the thing that opens it is broken", () => { const g = fresh(); g.ore[0] = 1e9; expect(R.canBuild(g, N)).toBe(false); g.broken = 2; expect(R.canBuild(g, N)).toBe(true); });
});

describe('the forge', () => {
  const basalt = N.materials.findIndex((m) => m.id === 'basalt');
  it('only works while the mountain holds enough Heat, and spends it', () => {
    const g = rich(), r = R.recipe(g, N, basalt); g.ore[R.seamOf(N, basalt)] = 1e9; g.heat = r.temp * 0.9; expect(R.cold(g, N, basalt)).toBe(true); expect(R.forge(g, N, basalt)).toBe(0);
    g.heat = r.temp + r.heat * 3.5; expect(R.forge(g, N, basalt)).toBeGreaterThanOrEqual(3); expect(g.blocks[basalt]).toBeGreaterThanOrEqual(3); expect(g.heat).toBeLessThan(r.temp);
  });
  it('makes basalt from rock and steel from iron ore', () => { expect(N.materials[R.seamOf(N, basalt)].id).toBe('rock'); expect(N.materials[R.seamOf(N, N.materials.findIndex((m) => m.id === 'steel'))].id).toBe('iron'); });
});

describe('an eruption', () => {
  const set = () => { const g = rich(); g.heat = 1e4; g.rows = [1000, 7, 3, 0, 0, 0]; g.dig[0] = 4; g.ore[0] = 50; g.wide = 1; g.tall = 1; g.broken = 3; return g; };
  it('takes the chickens that fit and the Heat the walls hold, and nothing else', () => {
    const g = set(), S = R.sizeOf(g, N), P = R.strength(g, N), r = R.erupt(g, N)!;
    expect(r.load).toBe(S); expect(r.pressure).toBe(P); expect(g.rows[0]).toBe(1000 - S); expect(g.heat).toBe(1e4 - P); expect(g.rows.slice(1, 3)).toEqual([7, 3]); expect(g.dig[0]).toBe(4); expect(g.ore[0]).toBe(50); expect([g.wide, g.tall]).toEqual([1, 1]);
  });
  it('pays almost no Ash straight after another, and all of it once the mountain has gathered itself', () => {
    const a = set(), b = set(); a.age = 1e6; b.age = R.settle(b, N) / 10; const full = R.ashFor(a, N), soon = R.ashFor(b, N);
    expect(full).toBeGreaterThan(0); expect(soon).toBeLessThanOrEqual(full / 50);
  });
  it('leaves hot rocks worth part of its Ash, and picking one up pays it', () => { const g = set(); g.rows[0] = 1e9; g.heat = 1e12; g.wide = 15; g.tall = 15; const ash = g.ash, r = R.erupt(g, N)!; expect(g.bombs.length).toBe(N.bombs.n); const lying = g.bombs.reduce((s, n) => s + n, 0); expect(g.ash).toBe(ash + r.ash); R.pick(g); expect(g.ash).toBe(ash + r.ash + lying / N.bombs.n); });
  it('breaks one thing at most, however hard it goes', () => { const g = set(); g.broken = 0; g.wide = 20; g.tall = 20; g.rows[0] = 1e30; const r = R.erupt(g, N)!; expect(r.broke).toBe(0); expect(g.broken).toBe(1); expect(r.height).toBe(N.sky[0].height); });
  it('says what is holding it back', () => {
    const g = fresh(); g.broken = 1; expect(R.held(g, N)).toBe('chickens'); g.rows[0] = 20; expect(R.held(g, N)).toBe('heat'); g.heat = 60; expect(R.held(g, N)).toBe('');
    g.broken = 2; expect(R.held(g, N)).toBe('body'); g.rows[0] = 1; g.heat = 1; expect(R.held(g, N)).not.toBe('body'); // building wouldn't help: say what is short
  });
  it('takes longer to gather itself the bigger it is', () => { const g = rich(), a = R.settle(g, N); g.wide = N.body.each * 2 + 1; expect(R.settle(g, N)).toBeCloseTo(a * N.ash.slower ** 2); });
});

describe('the Big One and the tree', () => {
  const big = () => { const g = rich(); g.heat = 1e9; g.ash = 500; g.rows = [1e6, 100, 10, 2, 0, 0]; g.dig = [30, 2, 0, 0]; g.dug = [30, 2, 0, 0]; g.ore[0] = 99; g.wide = 12; g.tall = 13; g.broken = 6; g.tree = ['picks']; g.magma = 3; return g; };
  it("isn't there until the thing that opens it is broken", () => { const g = big(); g.broken = 5; expect(R.canBig(g, N)).toBe(false); g.broken = 6; expect(R.canBig(g, N)).toBe(true); });
  it('pays Magma by how big the mountain was built, each course worth more than the last', () => { const g = big(), a = R.magmaFor(g, N); g.wide++; const b = R.magmaFor(g, N); g.wide++; expect(b).toBeGreaterThan(a); expect(R.magmaFor(g, N) - b).toBeGreaterThanOrEqual(b - a); });
  it('throws in everything alive and the mountain, and keeps Magma, the tree, the diggers and everything broken', () => {
    const g = big(), m = R.magmaFor(g, N), r = R.bigOne(g, N)!;
    expect(r.big).toBe(true); expect(r.magma).toBe(m); expect(g.magma).toBe(3 + m); expect(g.tree).toEqual(['picks']); expect(g.dig).toEqual([30, 2, 0, 0]); expect(g.broken).toBeGreaterThanOrEqual(6); expect(g.bigs).toBe(1);
    expect(g.rows.every((n) => n === 0)).toBe(true); expect([g.heat, g.ash, g.wide, g.tall, g.ore[0]]).toEqual([0, 0, 0, 0, 0]);
  });
  it('grows a branch only from the one before it, once, for Magma', () => {
    const g = fresh(); g.magma = 1000; expect(R.canGrow(g, N, 'hatch')).toBe(false); expect(R.growTree(g, N, 'hens')).toBe(true); expect(R.growTree(g, N, 'hens')).toBe(false); expect(R.growTree(g, N, 'hatch')).toBe(true); expect(g.magma).toBe(1000 - 4 - 12);
  });
  it('changes the game with every branch', () => {
    const base = rich(); base.broken = 7; base.wide = 12; base.tall = 12; base.rows = [100, 10, 5, 2, 1, 1]; base.dig = [10, 2, 1, 1]; base.ore[0] = 1e6; base.heat = 1e12;
    const measure = (g: R.Game) => { const h = structuredClone(g); R.pass(h, N, 60); const b = structuredClone(g); R.bigOne(b, N); return [R.heatRate(g, N), h.rows[0], h.ore[0], R.stokeFor(g, N), R.sizeOf(g, N), R.strength(g, N), R.ashFor(g, N), R.coursePrice(g, N), R.recipe(g, N, 2).heat, b.rows[0], b.bigs].join(); };
    for (const t of N.tree) { const g = structuredClone(base); g.tree = [t.id]; expect(measure(g), t.id).not.toBe(measure(base)); }
  });
});

describe('whole games, in the simulator', () => {
  const builder = game(N, PLANS.builder, 600), spammer = game(N, PLANS.spammer, 600), never = game(N, PLANS.noBig, 600);
  it('can be finished by someone who builds', () => { expect(builder.won).toBe(true); expect(builder.broke.length).toBe(N.sky.length); });
  it('is finished later, if at all, by someone who spams eruptions', () => { expect(spammer.won ? spammer.minutes : Infinity).toBeGreaterThan(builder.minutes * 1.3); });
  it("can't be finished without ever setting off a Big One", () => { expect(never.won).toBe(false); });
  it('never leaves a builder long with nothing to buy, build or forge', () => { expect(builder.gap).toBeLessThan(8); });
});
