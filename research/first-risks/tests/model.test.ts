import { describe, expect, it } from 'vitest';
import { buy, buildingCost, erupt, finalScore, grow, makeRules, newGame, play, withChanges, type Purchase, type State } from '../sim/model';
import { compare, search, STYLES, styleShares } from '../sim/players';

const rules = (changes = {}, run: 'short' | 'full' = 'short') => makeRules(run, withChanges(changes));
const all = [1, 1, 1, 1, 1], none = [0, 0, 0, 0, 0];
/** A village set up by hand: [corn, chicken, goat, cow, elephant] and [farm, coop, goatPen, pasture, elephantYard, hut]. */
const village = (r: ReturnType<typeof rules>, have: number[], built: number[]): State => ({ ...newGame(r), have, built, record: 1e9 });

describe('worked out by hand', () => {
  it('scores the GDD example: 60 corn, 20 chickens, 2 cows at multiplier 2 = 520 m', () => {
    const r = rules({}, 'full');
    const s = village(r, [60, 20, 0, 2, 0], none.concat(0));
    s.up[3] = 2; // two +0.5 upgrades take the multiplier from 1 to 2
    const e = erupt(r, s, all);
    expect(e.fedSize).toBe(260); // 60x1 + 20x5 + 2x50
    expect(e.height).toBe(520);
    expect(s.ash).toBe(120 + 520);
  });

  it('plays 5 years of farms, feeding everything: 100, 140, 220, 280, 420', () => {
    // 2 villagers: two farms give 40, the rest 20.
    // y1 120 Ash = 3 farms: 40+40+20 = 100
    // y2 100 Ash = 2 farms (20 left): 80 + 3x20 = 140
    // y3 160 Ash = 4 farms (0 left): 80 + 7x20 = 220
    // y4 220 Ash = 3 farms, island full at 12 (100 left): 80 + 10x20 = 280
    // y5 380 Ash = better crops, +50%: 280 x 1.5 = 420
    const list: Purchase[] = ['farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'farm', 'crops'];
    const { score, state } = play(rules(), { list, share: styleShares('feedAll', 5, 0) });
    expect(state.heights).toEqual([100, 140, 220, 280, 420]);
    expect(score).toBe(420);
    expect(state.ash).toBe(230 + 420); // 380 - 150 = 230
  });

  it('hoarding from year 1 with 3 farms: 5 x 100 corn = 500, and no Ash on the way', () => {
    const { state } = play(rules(), { list: ['farm', 'farm', 'farm', 'farm'], share: styleShares('hoard', 5, 0) });
    expect(state.heights).toEqual([0, 0, 0, 0, 500]);
    expect(state.built[0]).toBe(3);
  });

  it('breeds kept chickens on kept corn', () => {
    // 10 chickens want 10 chicks at 5 x 0.4 = 2 corn each = 20 of the 25 corn.
    // The coop is beside a farm: 10 x 1.25 = 12.5, so 12 arrive. 10+10+12 = 32. Corn 5 + 40 = 45.
    const r = rules();
    const s = village(r, [25, 10, 0, 0, 0], [1, 1, 0, 0, 0, 0]);
    grow(r, s);
    expect(s.have).toEqual([45, 32, 0, 0, 0]);
  });

  it('breeds fewer when corn runs short: 7 corn makes 3 chicks and leaves 1', () => {
    const r = rules();
    const s = village(r, [7, 10, 0, 0, 0], [1, 1, 0, 0, 0, 0]);
    grow(r, s);
    expect(s.have).toEqual([41, 25, 0, 0, 0]);
  });

  it('10 kept cows fertilize crops by 20%: 2 farms x 40 x 1.2 = 96', () => {
    const r = rules();
    const s = village(r, [0, 0, 0, 10, 0], [2, 0, 0, 0, 0, 0]);
    grow(r, s);
    expect(s.have).toEqual([96, 0, 0, 10, 0]);
  });

  it('sends the villagers to the most valuable building first', () => {
    // 2 villagers, pasture 3 cows (150 size), coop 10 (50), farm 40. The farm goes without: 20.
    const r = rules();
    const s = village(r, none.slice(), [1, 1, 0, 1, 0, 0]);
    grow(r, s);
    expect(s.have).toEqual([20, 12, 0, 3, 0]);
  });
});

describe('buying', () => {
  it('waits when short of Ash, skips what is locked or has no room', () => {
    const r = rules();
    const s = newGame(r);
    expect(buy(r, s, 'coop')).toBe('skip'); // needs 100 m
    expect(buy(r, s, 'crops')).toBe('wait'); // 150 Ash, have 120
    s.used = 12;
    expect(buy(r, s, 'farm')).toBe('skip');
  });
});

describe('possible fixes, by hand', () => {
  it('upkeep: 10 chickens need 1 corn each; 8 corn keeps 8', () => {
    const r = rules({ 'fixes.upkeepCornPerSize': 0.2 });
    const s = village(r, [8, 10, 0, 0, 0], none.concat(0));
    grow(r, s);
    expect(s.have).toEqual([0, 8, 0, 0, 0]);
  });
  it('corn rot: half of 40 is gone', () => {
    const r = rules({ 'fixes.cornRot': 0.5 });
    const s = village(r, [40, 0, 0, 0, 0], none.concat(0));
    grow(r, s);
    expect(s.have[0]).toBe(20);
  });
  it('housing: one coop homes 20 of 50 chickens, so 30 go in even when keeping all', () => {
    const r = rules({ 'fixes.housing': true });
    const s = village(r, [10, 50, 0, 0, 0], [0, 1, 0, 0, 0, 0]);
    const e = erupt(r, s, none);
    expect(s.have).toEqual([10, 20, 0, 0, 0]);
    expect(e.height).toBe(150);
  });
  it('minimum height: under half the record earns no new land', () => {
    const r = rules({ 'fixes.minHeightShareOfRecord': 0.5 }, 'full');
    const s = { ...village(r, [100, 0, 0, 0, 0], none.concat(0)), record: 201 };
    erupt(r, s, all);
    expect(s.land).toBe(12);
    s.have = [101, 0, 0, 0, 0];
    erupt(r, s, all);
    expect(s.land).toBe(13);
  });
  it('rising costs: third farm at +15% each is 40 x 1.3225 = 52.9, so 53', () => {
    const r = rules({ 'fixes.costGrowthPerOwned': 0.15 });
    const s = village(r, none.slice(), [2, 0, 0, 0, 0, 0]);
    expect(buildingCost(r, s, 0)).toBe(53);
  });
  it('scoring ideas', () => {
    const h = [10, 0, 40, 20];
    expect(finalScore(rules(), h)).toBe(40);
    expect(finalScore(rules({ 'fixes.score': 'total' }), h)).toBe(70);
    expect(finalScore(rules({ 'fixes.score': 'bestYears' }), h)).toBeCloseTo(70 / 3);
  });
});

describe('the search player', () => {
  it('finds at least as good a line as trying all 442,368 plans of a small 4-year game', () => {
    const n = withChanges({ 'runs.short.years': 4 });
    const r = makeRules('short', n);
    const items: Purchase[] = ['farm', 'coop', 'crops', 'hut'];
    const L = 7, shares = [none, [0.5, 0.5, 0.5, 0.5, 0.5], all];
    let best = 0;
    for (let a = 0; a < 27; a++) {
      const share = [shares[a % 3], shares[Math.floor(a / 3) % 3], shares[Math.floor(a / 9)], all];
      for (let i = 0; i < 4 ** L; i++) best = Math.max(best, play(r, { share, list: Array.from({ length: L }, (_, k) => items[(i >> (2 * k)) & 3]) }).score);
    }
    expect(search(r, null, n.search.evalsShort, 1).score).toBeGreaterThanOrEqual(best);
  }, 60000);

  it('gives the same answer for the same seed, and never loses to a fixed style', () => {
    const r = rules();
    const a = compare(r, 6000, 7), b = compare(r, 6000, 7);
    expect(a).toEqual(b);
    for (const s of STYLES) expect(a.search.score).toBeGreaterThanOrEqual(a[s].score);
  });
});
