import { describe, expect, it } from 'vitest';
import * as R from '../src/next/rules';
import { numbers, settings, withChanges } from '../src/next/numbers';
import { dice, play } from '../sim/next/player';
import { describe as describeRun } from '../sim/next/measure';
import { rank } from '../sim/next/islands';

const N = numbers();
const start = () => { const g = R.newGame(N); expect(R.build(g, N, 'corn', 0)).toBe(true); return g; };
/** A game where `broken` things are broken, with plenty of Ash and Magma. */
const later = (broken: number, villagers = 3) => {
  const g = R.newGame(N); g.broken = broken; g.brokenSince = 1; g.ash = 1e9; g.magma = 1e6;
  g.villagers = Array.from({ length: villagers }, () => ({ job: null, skill: 0, other: null }));
  return g;
};
const fill = (g: R.Game, at: number, n = R.capacity(g, N, g.plots[at]!.thing)) => { g.plots[at]!.pile = n; };

describe('numbers', () => {
  it('sit inside their own ranges, and refuse unknown names, text and wild values', () => {
    for (const [path, s] of Object.entries(settings())) { expect(s.value, path).toBeGreaterThanOrEqual(s.min); expect(s.value, path).toBeLessThanOrEqual(s.max); }
    for (const bad of [{ nope: 1 }, { 'things.corn.size': 'x' }, { 'things.corn.size': 1e9 }, { toString: 1 }, { 'bigOne.boost': 0.7 }, { 'shop.soil.power': 0.9 }]) expect(() => withChanges(bad)).toThrow();
    expect(withChanges({ 'things.corn.size': 3 }).things.corn.size).toBe(3); expect(numbers().things.corn.size).toBe(N.things.corn.size);
  });
  it('climb: every thing in the sky is higher than the last, and every upgrade needs one that exists', () => {
    N.sky.slice(1).forEach((s, i) => expect(s.height).toBeGreaterThan(N.sky[i].height));
    for (const n of R.nodesOf(N)) { const need = N.tree[n].needs as R.Node; if (need) expect(R.nth(N, N.tree[need].opens)).toBeLessThanOrEqual(R.nth(N, N.tree[n].opens)); }
    // Everything that opens is opened by something that exists, and each scale is one unbroken stretch of the sky.
    for (const x of [...Object.values(N.things), ...Object.values(N.shop), ...Object.values(N.tree), N.beach, N.bigOne]) expect(R.nth(N, x.opens), x.opens).toBeLessThan(Infinity);
    expect(R.nth(N, N.preview.ends)).toBeLessThan(Infinity); expect(new Set(N.sky.map((s) => s.id)).size).toBe(N.sky.length); expect(N.sky.filter((s, i) => s.scale !== N.sky[i - 1]?.scale).map((s) => s.scale)).toEqual(R.scalesOf(N));
    expect(R.nodesOf(N)).toHaveLength(15);
  });
});

describe('scales', () => {
  it('come from the data, however many there are', () => {
    const more = numbers(); more.sky.push(...['a', 'b'].map((id, i) => ({ ...more.sky[13], id, scale: 'world', height: 1e9 * (i + 1) })));
    expect(R.scalesOf(more)).toEqual(['village', 'island', 'world']); expect(settings()['sky.glove.height'].value).toBe(N.sky[8].height);
    const run = { broke: more.sky.map((_, i) => (i + 1) * 60), news: [0], bigOnes: [30, 500, 900], eruptions: [], restarts: [], finished: true, real: 960 } as unknown as Parameters<typeof describeRun>[0], d = describeRun(run, more);
    expect([d['time.village'], d['time.island'], d['time.world'], d.total]).toEqual([7, 7, 2, 16]); expect([d['bigOnes.village'], d['bigOnes.island'], d['bigOnes.world']]).toEqual([1, 1, 1]);
  });
  it('and nothing opens later because something was added below it', () => {
    const more = numbers(); more.sky.splice(1, 0, { ...more.sky[1], id: 'bird', height: 90 }); const g = R.newGame(more); g.broken = R.nth(more, more.bigOne.opens) - 1;
    R.build(g, more, 'corn', 0); fill(g, 0); g.brokenSince = 1; expect(R.canBigOne(g, more)).toBe(false); g.broken++; expect(R.canBigOne(g, more)).toBe(true);
  });
});

describe('growing and roles', () => {
  it('needs time, then a hand, and stops when full', () => {
    const g = start(); expect(R.work(g, N, 0)).toBe(false);
    R.tick(g, N, N.things.corn.ripen * 1.01); expect(R.work(g, N, 0)).toBe(true); expect(g.plots[0]!.pile).toBe(1);
    fill(g, 0); R.tick(g, N, 60); expect(R.work(g, N, 0)).toBe(false);
  });
  it('never eats: animals need no corn', () => { const g = later(3); R.build(g, N, 'cows', 0); R.tick(g, N, 60); expect(R.work(g, N, 0)).toBe(true); });
  it('many things pay extra Ash for the same size', () => {
    const pay = (t: R.Thing) => { const g = later(3); R.build(g, N, t, 0); g.plots[0]!.pile = 100 / N.things[t].size; return R.erupt(g, N)!; };
    const crowd = pay('chickens'), herd = pay('cows'); expect(crowd.size).toBeCloseTo(herd.size); expect(crowd.ash).toBeCloseTo(herd.ash * (1 + N.roles.manyAsh), -1);
  });
  it('light things stay up and help for a few eruptions, then come down', () => {
    const g = later(3); R.build(g, N, 'goats', 0); R.build(g, N, 'corn', 1); fill(g, 0); R.erupt(g, N); g.plots[0] = null;
    const helps = Array.from({ length: N.roles.orbitStay + 1 }, () => { const n = R.orbitSize(g); fill(g, 1); R.erupt(g, N); return n > 0; });
    expect(helps).toEqual([...Array(N.roles.orbitStay).fill(true), false]);
  });
});

describe('the sky', () => {
  it('stops an eruption at the next thing, and breaks one at a time', () => {
    const g = start(); g.ash = 0; g.shop.heat = 25; fill(g, 0);
    const r = R.erupt(g, N)!; expect(r).toMatchObject({ height: N.sky[0].height, hit: 0, broke: 0 }); expect(g.broken).toBe(1);
  });
  it('makes big things take several hits', () => {
    const at = N.sky.findIndex((s) => s.hits > 1), g = later(at, 0); g.shop.heat = 25; g.bigOnes = 3; R.build(g, N, 'corn', 0);
    for (let i = 1; i <= N.sky[at].hits; i++) { fill(g, 0); expect(R.erupt(g, N)!.broke).toBe(i === N.sky[at].hits ? at : null); }
    expect(g.villagers).toHaveLength(N.sky[at].villager);
  });
});

describe('villagers', () => {
  it('cannot be bought, start slow, and get faster', () => {
    const g = later(3, 1); R.build(g, N, 'corn', 0); R.place(g, 0, 0);
    expect(R.villagerSpeed(g, N, g.villagers[0], 'corn')).toBeCloseTo(N.villagers.newSpeed);
    for (let i = 0; i < 4000; i++) { R.tick(g, N, 0.25); g.plots[0]!.pile = 0; }
    expect(R.villagerSpeed(g, N, g.villagers[0], 'corn')).toBeCloseTo(N.villagers.goodSpeed);
  });
  it('start over at a new kind of job, unless the tree lets them keep a second one', () => {
    const g = later(8, 1); R.build(g, N, 'corn', 0); R.build(g, N, 'cows', 1); R.place(g, 0, 0); g.villagers[0].skill = 1;
    R.place(g, 0, 1); R.place(g, 0, 0); expect(g.villagers[0].skill).toBe(0);
    R.buyNode(g, N, 'learners'); R.buyNode(g, N, 'second'); g.villagers[0].skill = 1; R.place(g, 0, 1); expect(g.villagers[0].skill).toBe(0); R.place(g, 0, 0); expect(g.villagers[0].skill).toBe(1);
  });
  it('are only ever in one place', () => {
    const g = later(3, 2); R.build(g, N, 'corn', 0); R.build(g, N, 'corn', 1); R.place(g, 0, 0); R.place(g, 1, 0); R.place(g, 1, 1);
    expect(g.plots.map((p) => p?.villager ?? null)).toEqual([null, 1, null, null]); expect(R.waiting(g)).toEqual([0]);
  });
});

describe('a bored volcano', () => {
  it('counts more plots of one kind for less each, but more is still more', () => {
    let was = 0;
    for (let n = 1; n <= 16; n++) { const one = R.interest(N, n); expect(one).toBeLessThanOrEqual(n === 1 ? 1 : R.interest(N, n - 1)); expect(n * one).toBeGreaterThan(was); was = n * one; }
  });
  it('is no recipe: which kinds are grown together never matters', () => {
    const size = (other: R.Thing) => { const g = later(3); R.build(g, N, 'corn', 0); R.build(g, N, other, 1); return R.sizeOf(g, N, 'corn'); };
    expect(new Set([size('chickens'), size('goats'), size('cows')])).toEqual(new Set([N.things.corn.size]));
    const g = later(9); R.build(g, N, 'cows', 0); R.build(g, N, 'pianos', 1); expect(R.sizeOf(g, N, 'cows')).toBeLessThan(N.things.cows.size);
  });
});

describe('near misses', () => {
  const at = (share: number) => { const g = later(3); R.build(g, N, 'corn', 0); g.orbit = [{ size: N.sky[3].height * share, left: 9 }]; g.plots[0]!.pile = 1; return g; };
  it('knock the next thing lower, until it can be reached', () => {
    const g = at(N.knock.from + 0.01), first = R.needs(g, N); let tries = 0;
    while (g.broken === 3 && tries++ < 12) { const r = R.erupt(g, N)!, under = g.orbit[0]; expect(r.near).toBe(r.hit === null); g.plots[0]!.pile = 1; g.orbit = [{ ...under, left: 9 }]; if (g.broken === 3) expect(R.needs(g, N)).toBeLessThan(first); }
    expect(g.broken).toBe(4); expect(g.knocks).toBe(0); expect(tries).toBeGreaterThan(1);
  });
  it('need to be near, and never drop a thing to the last one broken', () => {
    const far = at(N.knock.from * 0.8); expect(R.erupt(far, N)!.near).toBe(false); expect(far.knocks).toBe(0);
    for (let i = 1; i < N.sky.length; i++) { const g = later(i); g.knocks = 99; expect(R.needs(g, N)).toBeGreaterThan(N.sky[i - 1].height); expect(R.needs(g, N)).toBeLessThanOrEqual(N.sky[i].height * 1.0001); }
  });
});

describe('the Big One', () => {
  it('waits for the third thing to break, and for something new since the last one', () => {
    const g = later(2); R.build(g, N, 'corn', 0); fill(g, 0); expect(R.bigOne(g, N)).toBeNull();
    g.broken = 3; g.brokenSince = 0; expect(R.bigOne(g, N)).toBeNull(); g.brokenSince = 1; expect(R.canBigOne(g, N)).toBe(true);
  });
  it('opens again after enough eruptions, so one pressed too early is never a dead end', () => {
    const g = later(5); g.brokenSince = 0; R.build(g, N, 'corn', 0);
    for (let i = N.bigOne.after; i > 0; i--) { expect(R.bigOneIn(g, N)).toBe(i); fill(g, 0); expect(R.canBigOne(g, N)).toBe(false); g.plots[0]!.pile = 1; R.erupt(g, N); expect(g.broken).toBe(5); }
    fill(g, 0); expect(R.canBigOne(g, N)).toBe(true); R.bigOne(g, N); expect(R.bigOneIn(g, N)).toBe(N.bigOne.after);
  });
  it('takes the village, keeps villagers and the tree, pays Magma and grows the mountain', () => {
    const g = later(5); for (const t of ['corn', 'cows'] as const) R.build(g, N, t, t === 'corn' ? 0 : 1); R.buyLand(g, N); R.buyItem(g, N, 'heat'); R.buyNode(g, N, 'hotter'); R.place(g, 0, 1); g.villagers[0].skill = 0.5; fill(g, 1);
    const magma = g.magma, r = R.bigOne(g, N)!;
    expect(r.magma).toBeGreaterThan(0); expect(g.magma).toBe(magma + r.magma);
    expect(g.plots).toEqual([null, null, null, null]); expect(g.shop.heat).toBe(0); expect(g.ash).toBe(N.start.ash);
    expect(g.tree).toEqual(['hotter']); expect(g.villagers[0]).toMatchObject({ job: 'cows', skill: 0.5 }); expect(R.multiplier(g, N)).toBeCloseTo(N.bigOne.mountain * N.tree.hotter.power);
    expect(R.build(g, N, 'corn', 0)).toBe(true);
  });
  it('can never leave a player stuck, however they spend, over 300 random games', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const roll = dice(seed), g = R.newGame(N), pick = <T,>(list: T[]) => list[Math.floor(roll() * list.length)];
      for (let i = 0; i < 60; i++) {
        const plot = Math.floor(roll() * g.plots.length);
        [() => R.build(g, N, pick(R.thingsOf(N)), plot), () => R.buyLand(g, N), () => R.buyItem(g, N, pick(R.itemsOf(N))), () => R.buyNode(g, N, pick(R.nodesOf(N))), () => R.place(g, 0, plot),
          () => { R.tick(g, N, 30); R.work(g, N, plot); }, () => R.erupt(g, N), () => R.bigOne(g, N)][Math.floor(roll() * 8)]();
        expect(g.ash).toBeGreaterThanOrEqual(0); expect(g.magma).toBeGreaterThanOrEqual(0);
      }
      if (!g.plots.some(Boolean)) expect(R.build(g, N, 'corn', 0)).toBe(true);
      R.tick(g, N, 60); expect(R.erupt(g, N)!.ash).toBeGreaterThan(0);
    }
  });
});

describe('pretend players', () => {
  it('play the same game twice, and a different one on another seed', () => {
    const a = play(N, { seed: 5 }); expect(play(N, { seed: 5 })).toEqual(a); expect(play(N, { seed: 6 }).real).not.toBe(a.real);
  });
  it("break the Moon at both of Marz's paces, the slower one later", () => {
    const [marz, slow] = (['marz', 'marzSlow'] as const).map((pace) => play(N, { pace, seed: 5 }));
    expect([marz.finished, slow.finished]).toEqual([true, true]); expect(slow.real).toBeGreaterThan(marz.real);
  });
  it('find a different best island as the game goes on', () => {
    expect(new Set(rank(N, [5001, 5002]).map((s) => JSON.stringify(s.ranked[0].plan))).size).toBeGreaterThan(1);
  });
});
