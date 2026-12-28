/** Hotter's rules (src/next/hotter), with the game's own numbers. */
import { describe, expect, it } from 'vitest';
import { DIGGER, FUEL, MATERIAL, SKY, TREE } from '../src/next/hotter/names';
import { numbers, paths, settings, withChanges } from '../src/next/hotter/numbers';
import * as R from '../src/next/hotter/rules';
import { play, PLANS } from '../sim/hotter/player';

const N = numbers(), fresh = () => R.newGame(N);
/** A mountain with this many courses, as hot as its walls hold, with everything below this place in the sky broken. */
const mountain = (courses: number, broken = 0) => { const g = fresh(); g.courses = courses; g.broken = broken; for (let c = 0; c < courses; c++) g.used[R.materialOf(N, c).m] += N.body.course * N.body.grow ** R.materialOf(N, c).nth; g.heat = R.holds(g, N); return g; };

describe('hotter: names and data', () => {
  it('has a name for everything in the numbers', () => { for (const [list, names] of [[N.fuels, FUEL], [N.diggers, DIGGER], [N.materials, MATERIAL], [N.sky, SKY], [N.tree, TREE]] as const) for (const x of list) expect((names as Record<string, unknown>)[x.id], x.id).toBeTruthy(); });
  it('opens everything by something really in the sky, never the last thing, and starts with hay, not chickens', () => {
    const sky = N.sky.slice(0, -1).map((s) => s.id); for (const x of [...N.fuels, ...N.diggers, ...N.materials]) if (x.opens) expect(sky, x.id).toContain(x.opens);
    expect(N.fuels.map((f) => f.id)).toEqual(['hay', 'cow', 'barn', 'village', 'town', 'mountain', 'moon', 'mars']); expect(N.fuels[0].opens).toBe('');
    for (const t of N.tree) if (t.needs) expect(N.tree.some((x) => x.id === t.needs), t.id).toBe(true); for (const m of N.materials) if (m.from) expect(N.materials.some((x) => x.id === m.from && !x.from), m.id).toBe(true);
  });
  it('gives something new for everything it breaks but the last', () => { for (const s of N.sky.slice(0, -1)) expect([...N.fuels, ...N.diggers, ...N.materials].some((x) => x.opens === s.id), s.id).toBe(true); });
  it('has the sky and the fuels in order, each harder and better than the last', () => { N.sky.forEach((s, i) => { if (i) { expect(s.need).toBeGreaterThan(N.sky[i - 1].need); expect(s.height).toBeGreaterThan(N.sky[i - 1].height); } }); N.fuels.forEach((f, i) => { if (i) { expect(f.heat).toBeGreaterThan(N.fuels[i - 1].heat); expect(f.rate).toBeGreaterThan(N.fuels[i - 1].rate); } }); });
  it('gives every number a range it sits inside, and refuses a change outside it', () => { for (const [path, s] of Object.entries(settings())) { expect(s.value, path).toBeGreaterThanOrEqual(s.min); expect(s.value, path).toBeLessThanOrEqual(s.max); } expect(paths().length).toBeGreaterThan(80); expect(() => withChanges({ 'ash.power': 2 })).toThrow(); expect(() => withChanges({ nothing: 1 })).toThrow(); });
  it('uses the plain Heat rule: a full mountain burns no better, and walls do not feed the fire', () => { expect(N.fire).toEqual({ fuller: 0, walls: 1 }); });
});

describe('hotter: Heat and walls', () => {
  it('never gets hotter than its walls hold, however long it burns or is stoked', () => { const g = mountain(3); g.fuel = 1; g.on = N.road.most; R.pass(g, N, 1e6); expect(g.heat).toBeCloseTo(R.holds(g, N), 6); for (let i = 0; i < 99; i++) R.stoke(g, N); expect(g.heat).toBeLessThanOrEqual(R.holds(g, N)); });
  it('holds more with every course', () => { const g = fresh(); for (let c = 0; c < R.mostCourses(N); c++) expect(R.holds(g, N, c + 1)).toBeGreaterThan(R.holds(g, N, c)); });
  it('comes to the same whether time passes in one piece or many', () => { const make = () => { const g = mountain(20, 4); g.heat = 0; g.fuel = 3; g.on = 6; g.dig = g.dig.map((_, i) => 4 - i); g.old[3] = 30; return g; }, a = make(), b = make(); R.pass(a, N, 600); for (let i = 0; i < 6000; i++) R.pass(b, N, 0.1); expect(b.heat / a.heat).toBeCloseTo(1, 6); a.ore.forEach((n, m) => expect(b.ore[m]).toBeCloseTo(n, 4)); a.blocks.forEach((n, m) => expect(b.blocks[m]).toBeCloseTo(n, 4)); });
  it('always warms a little, so nobody is left with nothing', () => { const g = fresh(); R.pass(g, N, 20); expect(g.heat).toBeCloseTo(N.hand.warm * 20); });
  it('has one fuel on the road: a hotter one takes the place of the last, and a colder one cannot be sent back', () => { const g = mountain(12, 1); R.buyFuel(g, N, 0); expect([g.fuel, g.on > 0]).toEqual([0, true]); R.buyFuel(g, N, 2, 1); expect([g.fuel, g.on]).toEqual([2, 1]); expect(R.mostFuel(g, N, 0)).toBe(0); expect(R.offered(g, N)).toBeGreaterThan(2); });
  it('cannot send what costs more than the walls hold', () => { for (let c = 0; c <= R.mostCourses(N); c++) { const g = mountain(c, N.sky.length - 1); N.fuels.forEach((f, k) => { if (R.mostFuel(g, N, k) > 0) expect(f.heat).toBeLessThanOrEqual(R.holds(g, N) * 1.001); }); } });
});

describe('hotter: nothing can be bought that does nothing', () => {
  it('every fuel on sale raises Heat a second', () => { for (let c = 0; c <= R.mostCourses(N); c++) for (let k = -1; k < N.fuels.length; k++) { const g = mountain(c, N.sky.length - 1); g.fuel = k; g.on = k < 0 ? 0 : 1; const same = k >= 0 && R.mostFuel(g, N, k) > 0, up = R.offered(g, N); for (const buy of [same ? k : -1, up]) if (buy >= 0 && R.mostFuel(g, N, buy) > 0) { const h = structuredClone(g), was = R.heatRate(h, N); expect(R.buyFuel(h, N, buy, 1)).toBe(1); expect(R.heatRate(h, N), `${N.fuels[buy].id} after ${N.fuels[k]?.id}`).toBeGreaterThan(was); expect(h.heat).toBeLessThan(g.heat); } } });
  it('every digger digs, every course holds more, and a full road or a finished mountain sells nothing', () => {
    N.diggers.forEach((_, k) => { const g = mountain(5, N.sky.length - 1); g.ash = 1e9; const was = R.digRate(g, N); expect(R.hire(g, N, k, 1)).toBe(1); expect(R.digRate(g, N)).toBeGreaterThan(was); });
    const g = mountain(R.mostCourses(N), N.sky.length - 1); g.ore = g.ore.map(() => 1e30); g.blocks = g.blocks.map(() => 1e30); expect(R.canBuild(g, N)).toBe(false); expect(R.mostForge(g, N)).toBe(0); g.fuel = 0; g.on = N.road.most; expect(R.mostFuel(g, N, 0)).toBe(0);
  });
  it('the forge only sells what the next course is short of, and only while it is hot enough', () => {
    const m = N.materials.findIndex((_, i) => R.melted(N, i)), g = mountain(N.materials.slice(0, m).reduce((n, x) => n + x.courses, 0), N.sky.length - 1); g.ore = g.ore.map(() => 1e6); g.heat = N.materials[m].temp * 0.9; expect(R.mostForge(g, N)).toBe(0); g.heat = R.holds(g, N);
    for (let i = 0; i < 9 && R.mostForge(g, N) > 0; i++) { R.forge(g, N); g.heat = R.holds(g, N); } expect(R.canBuild(g, N)).toBe(true); expect(g.blocks[m]).toBeLessThan(R.coursePrice(g, N) * 1.01); expect(R.mostForge(g, N)).toBe(0);
  });
  it('every branch of the tree changes something', () => {
    const seen = (g: R.Game) => { const h = structuredClone(g), r = R.recipe(g, N, 2); R.erupt(h, N); const w = structuredClone(g); R.pass(w, N, 5); return JSON.stringify([R.holds(g, N), R.heatRate(g, N), R.digRate(g, N), R.coursePrice(g, N), R.stokeFor(g, N), R.ashFor(g, N), r, w.ore, { ...h, tree: 0, magma: 0 }]); };
    for (const t of N.tree) { const g = mountain(22, 5); g.fuel = 2; g.on = 3; g.dig = g.dig.map(() => 3); g.old = g.old.map(() => 50); g.magma = 1e6; if (t.needs) g.tree.push(t.needs); const was = seen(g); expect(R.growTree(g, N, t.id), t.id).toBe(true); expect(seen(g), t.id).not.toBe(was); expect(R.canGrow(g, N, t.id)).toBe(false); }
  });
});

describe('hotter: the eruption', () => {
  it('pays exactly what the screen before it says, ends the mountain, and keeps what stays', () => {
    const g = mountain(9); g.fuel = 2; g.on = 2; g.dig[0] = 3; g.tree = ['draft']; g.ash = 2; g.magma = 1; g.ore[0] = 40; const ash = R.ashFor(g, N), magma = R.magmaFor(g, N), heat = g.heat, r = R.erupt(g, N)!;
    expect(r).toMatchObject({ ash, magma, heat, broke: 0 }); expect(g).toMatchObject({ ash: 2 + ash, magma: 1 + magma, courses: 0, fuel: -1, on: 0, broken: 1, eruptions: 1, tree: ['draft'] }); expect(g.dig[0]).toBe(3); expect(g.ore.every((x) => x === 0)).toBe(true); expect(g.heat).toBe(0);
  });
  it('leaves the old mountain under the new one, and it digs far faster than the ground', () => {
    const g = mountain(9); R.erupt(g, N); expect(g.old[0]).toBeGreaterThan(0); const poor = structuredClone(g); poor.old = poor.old.map(() => 0); const a = R.digUp(g, N, 0), b = R.digUp(poor, N, 0); expect(a).toBeGreaterThan(b * 1.5); const was = g.old[0]; R.digUp(g, N, 0); expect(g.old[0]).toBeLessThan(was);
  });
  it('breaks one thing at most, and only with enough Heat', () => { const t = N.sky[0], g = mountain(12); g.heat = t.need * 0.98; expect(R.reaches(g, N)).toBe(false); const h = structuredClone(g); expect(R.erupt(g, N)!.broke).toBeNull(); expect(g.broken).toBe(0); h.heat = t.need * 1e3; expect(R.erupt(h, N)!.broke).toBe(0); expect(h.broken).toBe(1); });
  it('can only happen when it pays for a digger and some Magma', () => { const g = fresh(); expect(R.canErupt(g, N)).toBe(false); expect(R.erupt(g, N)).toBeNull(); for (let c = 0; c < 12; c++) { const m = mountain(c); if (R.canErupt(m, N)) { expect(R.ashFor(m, N)).toBeGreaterThanOrEqual(N.diggers[0].ash); expect(R.magmaFor(m, N)).toBeGreaterThanOrEqual(1); } } });
  it('has nobody digging before the first one, and somebody straight after the one that breaks the plane', () => { const g = mountain(9); g.ash = 1e6; expect(R.mostDig(g, N, 0)).toBe(0); g.ash = 0; g.heat = N.sky[0].need; R.erupt(g, N); expect(R.hire(g, N, 0)).toBeGreaterThan(0); expect(R.digRate(g, N)).toBeGreaterThan(0); });
  it('ends the game with the last thing in the sky', () => { const g = mountain(R.mostCourses(N), N.sky.length - 1); g.tree = N.tree.map((t) => t.id); g.heat = N.sky.at(-1)!.need; expect(R.erupt(g, N)!.broke).toBe(N.sky.length - 1); expect(R.isOver(g, N)).toBe(true); expect(R.canErupt(g, N)).toBe(false); });
});

describe('hotter: can be played', () => {
  it('to the end by the steady builder, breaking everything in order, with the walls strong enough for every target', () => { const r = play(N, PLANS.builder); expect(r.won).toBe(true); expect(r.broke.length).toBe(N.sky.length); const g = fresh(); g.tree = N.tree.map((t) => t.id); expect(R.holds(g, N, R.mostCourses(N))).toBeGreaterThan(N.sky.at(-1)!.need); });
});
