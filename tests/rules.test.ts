import { describe, expect, it } from 'vitest';
import * as R from '../src/core/rules';
import { defaults, entries, keys, problems, type Tuning } from '../src/core/tuning';
import { play, STYLES } from '../sim/player';

const T = defaults();
const withFarm = (t: Tuning = T) => { const g = R.newGame(t); expect(R.build(g, t, 'farm', 4)).toBe(true); return g; };
const fill = (g: R.Game, plot = 4, n = R.capacity(g, T, g.plots[plot]!.kind)) => { g.plots[plot]!.pile = n; };

describe('data file', () => {
  it('keeps every number inside its own range', () => {
    expect(problems(Object.fromEntries(keys.map((k) => [k, entries[k].value])))).toEqual([]);
  });
  it('refuses unknown names, text, numbers out of range and half-switches', () => {
    expect(problems({ nope: 1, farmCap: 'x', farmRipen: -1, keepBuildings: 0.5, toString: 1 })).toHaveLength(5);
  });
});

describe('growing', () => {
  it('starts with exactly enough Ash for one corn farm', () => { expect(withFarm().ash).toBe(0); });
  it('makes a spot ready after its time, and not before', () => {
    const g = withFarm();
    R.tick(g, T, T.farmRipen * 0.9); expect(R.readySpots(g.plots[4]!)).toBe(0);
    expect(R.work(g, T, 4, 0)).toBe(false);
    R.tick(g, T, T.farmRipen * 0.2); expect(R.readySpots(g.plots[4]!)).toBe(T.farmSlots);
    expect(R.work(g, T, 4, 0)).toBe(true); expect(g.plots[4]!.pile).toBe(1);
    expect(R.work(g, T, 4, 0)).toBe(false);
  });
  it('never fills the pile without a hand or a helper', () => {
    const g = withFarm(); R.tick(g, T, 100); expect(g.plots[4]!.pile).toBe(0);
  });
  it('sends in ripe things nobody gathered, but not ones still growing; the switch turns that off', () => {
    for (const on of [1, 0]) {
      const t = { ...T, feedUngathered: on }, g = withFarm(t);
      R.tick(g, t, T.farmRipen * 0.5); expect(R.erupt(g, t)).toBeNull();
      R.tick(g, t, T.farmRipen); R.work(g, t, 4, 0); g.plots[4]!.spots[1] = 0.5;
      expect(R.erupt(g, t)!.fed.farm).toBe(on ? T.farmSlots - 1 : 1); expect(R.readySpots(g.plots[4]!)).toBe(0);
    }
  });
  it('stops when the plot is full', () => {
    const g = withFarm(); fill(g); R.tick(g, T, 100);
    expect(R.readySpots(g.plots[4]!)).toBe(0); expect(R.work(g, T, 4, 0)).toBe(false);
  });
});

describe('eruption', () => {
  it('feeds everything; height is size times multiplier; Ash is paid', () => {
    const g = withFarm(); fill(g); g.up.magma = 2;
    const r = R.erupt(g, T)!;
    expect(r.size).toBe(40); expect(r.height).toBeCloseTo(40 * T.magmaPower ** 2);
    expect(g.ash).toBe(R.ashFor(T, r.height)); expect(R.fedSize(g, T)).toBe(0); expect(g.best).toBe(r.height);
  });
  it('gives one free helper, once', () => {
    const g = withFarm(); fill(g); R.erupt(g, T); expect(g.helpers).toBe(1);
    fill(g); R.erupt(g, T); expect(g.helpers).toBe(1);
  });
  it('keeps buildings, helpers, upgrades and unlocks by default', () => {
    const g = withFarm(); g.helpers = 1; R.moveHelper(g, null, 4); g.up.soil = 1; fill(g); R.erupt(g, T);
    expect(g.plots[4]).toMatchObject({ kind: 'farm', helper: true, pile: 0 }); expect(g.up.soil).toBe(1); expect(g.unlocked).toBe(1);
  });
  it('wipes each of them when its switch is off, and always leaves a way to plant', () => {
    const t = { ...T, keepBuildings: 0, keepHelpers: 0, keepUpgrades: 0, keepUnlocks: 0, ashScale: 0.1 };
    const g = withFarm(t); g.helpers = 3; g.up.soil = 1; fill(g, 4, 1); R.erupt(g, t);
    expect(g.plots.every((p) => !p)).toBe(true); expect(g.helpers).toBe(0); expect(g.up.soil).toBe(0); expect(g.unlocked).toBe(0);
    expect(R.build(g, t, 'farm', 0)).toBe(true);
  });
  it('can pass several goals at once and ends at the Moon', () => {
    const g = withFarm(); fill(g); g.up.magma = 20;
    const r = R.erupt(g, T)!;
    expect(r.newGoals).toEqual([0, 1, 2, 3]); expect(g.won).toBe(true);
    const at = g.time; R.tick(g, T, 5); expect(g.time).toBe(at); expect(R.erupt(g, T)).toBeNull();
  });
});

describe('buying', () => {
  it('will not let the first Ash go on anything but a plot', () => {
    const g = R.newGame(T); g.ash = 1e6; g.eruptions = 1;
    expect(R.buyUpgrade(g, T, 'magma')).toBe(false); expect(R.hire(g, T)).toBe(false);
    R.build(g, T, 'farm', 0); expect(R.buyUpgrade(g, T, 'magma')).toBe(true);
  });
  it('locks things until their goal and refuses without enough Ash', () => {
    const g = withFarm(); g.ash = 1e6;
    expect(R.build(g, T, 'coop', 0)).toBe(false); g.unlocked = 1; expect(R.build(g, T, 'coop', 0)).toBe(true);
    expect(R.buyUpgrade(g, T, 'core')).toBe(false); expect(R.hire(g, T)).toBe(false);
    g.ash = 0; expect(R.buyUpgrade(g, T, 'magma')).toBe(false); expect(R.build(g, T, 'farm', 1)).toBe(false);
  });
  it('lets a bigger building replace a smaller one, never the other way, and keeps the helper', () => {
    const g = withFarm(); g.ash = 1e6; g.unlocked = 2; g.helpers = 1; R.moveHelper(g, null, 4);
    expect(R.build(g, T, 'pasture', 4)).toBe(true); expect(g.plots[4]!.helper).toBe(true); expect(R.build(g, T, 'farm', 4)).toBe(false);
  });
  it('raises helper prices by the same amount, or multiplies when switched', () => {
    const g = withFarm(); g.eruptions = 1; g.ash = 1e6;
    const p = [0, 1, 2].map(() => { const x = R.helperPrice(g, T); R.hire(g, T); return x; });
    expect(p[1] - p[0]).toBe(T.helperStep); expect(p[2] - p[1]).toBe(T.helperStep);
    expect(R.helperPrice(g, { ...T, helperMultiplies: 1 })).toBe(Math.round(T.helperPrice * T.helperGrow ** 3));
  });
});

describe('ash villagers', () => {
  it('do the job alone, slower than a fast hand, until the plot is full', () => {
    const g = withFarm(); g.helpers = 1; expect(R.moveHelper(g, null, 4)).toBe(true);
    for (let i = 0; i < 200; i++) R.tick(g, T, 0.1);
    const n = g.plots[4]!.pile; expect(n).toBeGreaterThan(8); expect(n).toBeLessThan(T.farmCap);
    for (let i = 0; i < 2000; i++) R.tick(g, T, 0.1);
    expect(g.plots[4]!.pile).toBe(T.farmCap);
  });
  it('move, swap and come back, and are never duplicated', () => {
    const g = withFarm(); g.ash = 1e6; R.build(g, T, 'farm', 0); g.helpers = 1;
    expect(R.moveHelper(g, null, 1)).toBe(false); expect(R.moveHelper(g, null, 4)).toBe(true); expect(R.moveHelper(g, null, 0)).toBe(false);
    expect(R.moveHelper(g, 4, 0)).toBe(true); expect(g.plots[4]!.helper).toBe(false); expect(R.freeHelpers(g)).toBe(0);
    expect(R.moveHelper(g, 0, null)).toBe(true); expect(R.freeHelpers(g)).toBe(1);
  });
});

describe('pacing, played by the simulator', () => {
  it('gives the same game twice', () => { expect(play(T)).toEqual(play(T)); });
  it('has the first eruption near 30 seconds and the Moon near 5 minutes', () => {
    const r = play(T, 'mix', 'new');
    expect(r.won).toBe(true); expect(r.first).toBeGreaterThan(20); expect(r.first).toBeLessThan(40);
    expect(r.real).toBeGreaterThan(240); expect(r.real).toBeLessThan(360);
  });
  it('can be finished with every way of spending', () => { for (const s of STYLES) expect(play(T, s, 'new').won, s).toBe(true); });
});
