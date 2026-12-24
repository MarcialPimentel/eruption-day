import { describe, expect, it } from 'vitest';
import * as R from '../src/core/rules';
import { defaults, entries, keys, problems, type Tuning } from '../src/core/tuning';
import { islandSize, nearlyAll, rankIslands, STAGES } from '../sim/islands';
import { play, STYLES } from '../sim/player';

const NOW = defaults();
/** The first sandbox's rules: animals need no corn, erupt whenever, a helper for every plot. The basics are tested on these. */
const T: Tuning = { ...NOW, animalsEat: 0, needsFeeding: 0, helperMost: 9 };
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
  it('can pass several goals at once, stops at the Moon, and only then goes on to Neptune', () => {
    const g = withFarm(); fill(g); g.up.magma = 40;
    const r = R.erupt(g, T)!;
    expect(r.newGoals).toEqual([0, 1, 2, 3]); expect(r.height).toBe(T.goal4); expect(g.won).toBe(false);
    fill(g); const end = R.erupt(g, T)!;
    expect(end.newGoals).toEqual([4, 5]); expect(end.height).toBe(T.goal6); expect(g.won).toBe(true);
    const at = g.time; R.tick(g, T, 5); expect(g.time).toBe(at); expect(R.erupt(g, T)).toBeNull();
  });
  it('ends at the Moon when the short version is switched on', () => {
    const t = { ...T, moonEnds: 1 }, g = withFarm(t); fill(g); g.up.magma = 40; R.erupt(g, t); expect(g.won).toBe(true);
  });
});

describe('volcano needs feeding first', () => {
  const F = { ...T, needsFeeding: 1 };
  /** Someone slow, working one thing every half second, with no more buying. Returns how long until the volcano will erupt. */
  const untilReady = (g: R.Game, t: Tuning) => {
    for (let s = 0; s < 600; s += 0.5) {
      if (R.canErupt(g, t)) return s;
      R.tick(g, t, 0.5);
      const i = g.plots.findIndex((p) => p && !R.isFull(g, t, p) && R.readySpots(p) > 0 && R.canFeed(g, t, p.kind));
      if (i >= 0) R.work(g, t, i, g.plots[i]!.spots.findIndex((x) => x >= 1));
    }
    return Infinity;
  };
  it('is on by default, and off lets anything erupt', () => { expect(NOW.needsFeeding).toBe(1); const g = withFarm(); fill(g, 4, 1); expect(R.canErupt(g, T)).toBe(true); });
  it('refuses just under the share and allows exactly the share', () => {
    const g = withFarm(F); fill(g, 4, 19); expect(R.erupt(g, F)).toBeNull(); expect(g.eruptions).toBe(0);
    fill(g, 4, 20); expect(R.fullness(g, F)).toBe(0.5); expect(R.erupt(g, F)!.fed.farm).toBe(20);
  });
  it('counts by size, so one full cow pasture outweighs empty corn', () => {
    const g = withFarm(F); g.plots[0] = R.newPlot(F, 'pasture'); fill(g, 0); expect(R.fullness(g, F)).toBeGreaterThan(0.9);
  });
  it('does not let ripe things alone open it, for any kind of plot', () => {
    for (const k of R.KINDS) { const g = R.newGame(F); g.plots[0] = R.newPlot(F, k); R.tick(g, F, 20); expect(R.fedSize(g, F)).toBeGreaterThan(0); expect(R.canErupt(g, F), k).toBe(false); }
  });
  it('can always be reached: first eruption, after replacing a building, and at 100%', () => {
    for (const feedingShare of [50, 100]) for (const feedUngathered of [0, 1]) {
      const t = { ...F, feedingShare, feedUngathered }, g = withFarm(t); expect(untilReady(g, t)).toBeLessThan(120);
      g.ash = 1e6; g.unlocked = 2; expect(R.build(g, t, 'pasture', 4)).toBe(true); expect(R.canErupt(g, t)).toBe(false); expect(untilReady(g, t)).toBeLessThan(120);
    }
  });
  it('can always be reached from 500 random islands, with and without wipes', () => {
    let seed = 42; const roll = (n: number) => { seed = Math.imul(seed, 48271) % 2147483647; return Math.abs(seed) % n; };
    for (let n = 0; n < 500; n++) {
      const t = { ...F, feedingShare: 5 + roll(20) * 5, feedUngathered: roll(2), animalsEat: roll(2), keepBuildings: roll(2), keepHelpers: roll(2), keepUpgrades: roll(2), keepUnlocks: roll(2) }, g = R.newGame(t);
      g.ash = roll(50); g.eruptions = 1; g.goals = g.unlocked = roll(6); g.orbit = roll(30); g.helpers = roll(10);
      for (const u of R.UPGRADES) g.up[u] = roll(t[`${u}Max`] + 1);
      g.plots = g.plots.map(() => (roll(3) ? R.newPlot(t, R.KINDS[roll(4)]) : null));
      // The game never lets the last corn farm go while animals eat.
      if (t.animalsEat && !g.plots.some((p) => p?.kind === 'farm')) g.plots[roll(9)] = R.newPlot(t, 'farm');
      for (let i = 0; i < 9; i++) if (R.freeHelpers(g) > 0) R.moveHelper(g, null, i);
      for (const p of g.plots) if (p) p.pile = roll(R.capacity(g, t, p.kind) + 1);
      for (let turn = 0; turn < 2 && !g.won; turn++) {
        if (!g.plots.some(Boolean)) expect(R.build(g, t, 'farm', roll(9)), `game ${n} can plant`).toBe(true);
        expect(untilReady(g, t), `game ${n}`).toBeLessThan(600); expect(R.erupt(g, t)).not.toBeNull();
      }
    }
  });
});

describe('an empty island', () => {
  it('can always be planted, even with no Ash, and only the first farm is cheap', () => {
    const g = R.newGame({ ...T, startAsh: 0 }); expect(R.build(g, T, 'farm', 0)).toBe(true); expect(g.ash).toBe(0);
    expect(R.build(g, T, 'farm', 1)).toBe(false);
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

describe('animals eat corn', () => {
  const island = (...kinds: R.Kind[]) => { const g = R.newGame(NOW); kinds.forEach((k, i) => { g.plots[i] = R.newPlot(NOW, k); }); for (const p of g.plots) p?.spots.fill(1); return g; };
  it('takes the corn from the farms, and refuses when there is not enough', () => {
    const g = island('farm', 'coop', 'pasture'); expect(R.work(g, NOW, 1, 0)).toBe(false); expect(R.work(g, NOW, 2, 0)).toBe(false);
    g.plots[0]!.pile = NOW.pastureFood; expect(R.work(g, NOW, 2, 0)).toBe(true); expect(g.plots[0]!.pile).toBe(0); expect(R.work(g, NOW, 2, 1)).toBe(false);
    g.plots[0]!.pile = NOW.coopFood; expect(R.work(g, NOW, 1, 0)).toBe(true); expect(R.corn(g)).toBe(0);
  });
  it('shares the bill across farms exactly, and stops helpers too', () => {
    const g = island('farm', 'farm', 'pasture'); g.plots[0]!.pile = 5; g.plots[1]!.pile = 4;
    expect(R.work(g, NOW, 2, 0)).toBe(true); expect(R.corn(g)).toBe(1);
    g.plots[2]!.helper = true; g.helpers = 1; g.plots[0]!.spots.fill(0); g.plots[1]!.spots.fill(0); for (let i = 0; i < 50; i++) R.tick(g, NOW, 0.1); expect(g.plots[2]!.pile).toBe(1);
  });
  it('leaves goats and corn alone', () => { const g = island('farm', 'goat'); expect(R.work(g, NOW, 1, 0)).toBe(true); expect(R.work(g, NOW, 0, 0)).toBe(true); });
  it('lets any plot be swapped, but never the last corn farm', () => {
    const g = island('farm', 'pasture'); g.ash = 1e9; g.unlocked = 5;
    expect(R.build(g, NOW, 'coop', 0)).toBe(false); expect(R.build(g, NOW, 'farm', 1)).toBe(true); expect(R.build(g, NOW, 'coop', 0)).toBe(true);
    expect(R.build(g, NOW, 'goat', 1)).toBe(false);
  });
  it('offers a farm for whatever Ash is left if there is none', () => { const g = island('pasture'); expect(R.canPlace(g, NOW, 'coop', 1)).toBe(false); expect(R.build(g, NOW, 'farm', 1)).toBe(true); });
});

describe('fewer helpers than plots', () => {
  it('stops at the most allowed', () => {
    const g = R.newGame(NOW); R.build(g, NOW, 'farm', 4); g.eruptions = 1; g.ash = 1e9; while (R.hire(g, NOW)); expect(g.helpers).toBe(6); expect(NOW.helperMost).toBeLessThan(R.PLOTS);
  });
  it('long arms: a helper also works next door, slower, and never diagonally', () => {
    const g = R.newGame(NOW); [0, 1, 4].forEach((i) => { g.plots[i] = R.newPlot(NOW, 'farm'); }); g.helpers = 1; R.moveHelper(g, null, 0);
    expect(R.helpAt(g, NOW, 1)).toBe(0); g.up.reach = 1;
    expect(R.helpAt(g, NOW, 0)).toBe(1); expect(R.helpAt(g, NOW, 1)).toBe(NOW.reachPower); expect(R.helpAt(g, NOW, 4)).toBe(0);
    expect(R.neighbors(4).sort()).toEqual([1, 3, 5, 7]); expect(R.neighbors(2).sort()).toEqual([1, 5]);
    for (let i = 0; i < 200; i++) R.tick(g, NOW, 0.1);
    expect(g.plots[1]!.pile).toBeGreaterThan(0); expect(g.plots[1]!.pile).toBeLessThan(g.plots[0]!.pile); expect(g.plots[4]!.pile).toBe(0);
  });
});

describe('giants', () => {
  it('makes every tenth thing on a plot count for more', () => {
    const g = withFarm(); fill(g, 4, 25); expect(R.fedSize(g, T)).toBe(25); g.up.giants = 1;
    expect(R.fedSize(g, T)).toBe(25 + 2 * (T.giantsPower - 1)); expect(R.erupt(g, T)!.giants).toBe(2);
  });
});

describe('orbit', () => {
  const past = () => { const g = withFarm(NOW); g.goals = g.unlocked = 4; g.plots[4]!.pile = 40; return g; };
  it('keeps nothing up before the Moon, and some of every eruption after it, up to a limit', () => {
    const g = withFarm(NOW); g.plots[4]!.pile = 40; R.erupt(g, NOW); expect(g.orbit).toBe(0);
    const h = past(); R.erupt(h, NOW); expect(h.orbit).toBe(1); h.orbit = NOW.orbitMost; h.plots[4]!.pile = 40; R.erupt(h, NOW); expect(h.orbit).toBe(NOW.orbitMost);
  });
  it('drops food that has to be caught, never piles up past the landing places, and feeds animals or the volcano', () => {
    const g = past(); g.orbit = 10; for (let i = 0; i < 3000; i++) R.tick(g, NOW, 0.1);
    expect(g.drops).toHaveLength(R.LANDINGS); expect(new Set(g.drops).size).toBe(R.LANDINGS); expect(g.larder).toBe(0);
    expect(R.catchDrop(g, NOW, 3)).toBe(true); expect(R.catchDrop(g, NOW, 3)).toBe(false); expect(g.larder).toBe(NOW.dropCorn);
    g.plots[0] = R.newPlot(NOW, 'coop'); g.plots[0].spots.fill(1); const farm = g.plots[4]!.pile; R.work(g, NOW, 0, 0);
    expect(g.larder).toBe(NOW.dropCorn - NOW.coopFood); expect(g.plots[4]!.pile).toBe(farm);
    const left = g.larder, ungathered = R.readySpots(g.plots[4]!); expect(R.erupt(g, { ...NOW, needsFeeding: 0 })!.fed.farm).toBe(farm + ungathered + left); expect(g.larder).toBe(0); expect(g.drops).toEqual([]);
  });
});

describe('older saved games', () => {
  it('get anything they are missing', () => { const { orbit, drops, ...old } = R.newGame(NOW); const g = R.mend({ ...old, ash: 7, up: { magma: 2 } as R.Game['up'] }, NOW); expect(g).toMatchObject({ ash: 7, orbit: 0, drops: [] }); expect(g.up).toMatchObject({ magma: 2, reach: 0 }); });
});

describe('no single animal is the answer', () => {
  it.each(STAGES.map((s) => [s.name, s] as const))('%s: the best island is a mix', (name, s) => {
    const best = rankIslands(NOW, s)[0]; expect(R.KINDS.filter((k) => best.mix[k]).length).toBeGreaterThan(name === 'Before space' ? 1 : 2);
    // Cows are allowed to lead when they're new. From the Moon on, going all in on anything falls well short.
    if (name !== 'Before space') for (const k of s.kinds) expect(islandSize(NOW, s, nearlyAll(k, NOW)) / best.size, k).toBeLessThan(0.9);
  }, 30000);
});

describe('pacing, played by the simulator', () => {
  it('gives the same game twice', () => { expect(play(NOW, 'mix', 'new', 0.8, 1500)).toEqual(play({ ...NOW }, 'mix', 'new', 0.8, 1501)); });
  it('has the first eruption near 30 seconds, the Moon past halfway and Neptune near 10 minutes', () => {
    const r = play(NOW, 'mix', 'new');
    expect(r.won).toBe(true); expect(r.first).toBeGreaterThan(20); expect(r.first).toBeLessThan(40);
    expect(r.goals[3]).toBeGreaterThan(270); expect(r.goals[3]).toBeLessThan(440); expect(r.real).toBeGreaterThan(540); expect(r.real).toBeLessThan(660);
  });
  it('can be finished with every way of spending, except buying nothing but height', () => {
    for (const s of STYLES.filter((x) => x !== 'magma only')) expect(play(NOW, s, 'new').won, s).toBe(true);
    const lazy = play(NOW, 'magma only', 'new', 0.8, 1200); expect(!lazy.won || lazy.real > 900).toBe(true);
  });
});
