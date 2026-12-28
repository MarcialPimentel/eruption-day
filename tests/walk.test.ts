/** The long-walk version's rules (src/next/walk): what must always hold, so the simulator can be trusted. No page is tested here, because there is none yet. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { numbers, paths, settings, withChanges } from '../src/next/walk/numbers';
import * as R from '../src/next/walk/rules';
import { game, PLANS } from '../sim/walk/player';

/** The same numbers with the gate switched on, to hold its rules while it is off, and with the room rule off, as in the first slice. */
const GATE = withChanges({ 'gate.on': 1 }), LOOSE = withChanges({ 'offer.room': 0 });
const N = numbers(), fresh = () => R.newGame(N), at = (id: string) => N.sky.findIndex((s) => s.id === id) + 1;
/** A game with everything open, a mountain half built and plenty of Heat, to try one rule at a time. */
const rich = () => { const g = fresh(); g.broken = N.sky.length - 1; g.heat = 1e30; g.ash = 1e30; g.wide = 20; g.tall = 20; g.lines = g.lines.map(() => 20); return g; };
/** Every number in a game, by name. */
const flat = (g: R.Game): [string, number][] => Object.entries(g).flatMap(([k, v]): [string, number][] => (typeof v === 'number' ? [[k, v]] : Array.isArray(v) ? v.filter((x) => typeof x === 'number').map((x, i): [string, number] => [`${k}[${i}]`, x as number]) : []));
/** A made-up player that presses everything at random, from a seed. */
function mash(seed: number, steps: number, each?: (g: R.Game, did: string, r: R.Report | null) => void) {
  const g = fresh(); let s = seed; const dice = () => (s = (s * 48271) % 2147483647) / 2147483647, pick = (n: number) => Math.floor(dice() * n);
  for (let i = 0; i < steps; i++) {
    const what = ['pass', 'pass', 'stoke', 'buy', 'buy', 'dig', 'digger', 'build', 'forge', 'erupt', 'shut', 'open', 'big', 'tree', 'away', 'pick'][pick(16)]; let r: R.Report | null = null;
    if (what === 'pass') R.pass(g, N, dice() * 30); else if (what === 'away') R.away(g, N, dice() * 600, dice() * 100); else if (what === 'stoke') { for (let j = 0; j < 20; j++) R.stoke(g, N); }
    else if (what === 'buy') R.buy(g, N, 'lines', pick(N.lines.length), 1 + pick(5)); else if (what === 'digger') R.buy(g, N, 'dig', pick(N.diggers.length)); else if (what === 'dig') { for (let j = 0; j < 20; j++) R.digUp(g, N, pick(N.materials.length)); }
    else if (what === 'build') R.build(g, N); else if (what === 'forge') R.forge(g, N, pick(N.materials.length)); else if (what === 'erupt') r = R.erupt(g, N); else if (what === 'shut') R.shut(g, N); else if (what === 'open') R.open(g, N);
    else if (what === 'big') r = R.bigOne(g, N); else if (what === 'tree') R.growTree(g, N, N.tree[pick(N.tree.length)].id); else R.pick(g);
    // Now and then, a gift, so the later parts of the game are reached too.
    if (i % 50 === 49) { g.heat += 10 ** pick(14); g.ash += 10 ** pick(6); g.magma += pick(30); g.ore = g.ore.map((n) => n + 10 ** pick(5)); }
    each?.(g, what, r);
  }
  return g;
}

describe('names and data', () => {
  it('opens everything by something that is really in the sky, and never by the last thing', () => {
    const sky = N.sky.slice(0, -1).map((s) => s.id);
    for (const x of [...N.lines, ...N.diggers, ...N.materials, N.big, N.gate]) if (x.opens) expect(sky, x.opens).toContain(x.opens);
    expect(N.lines[0].opens).toBe('');
  });
  it('has the ladder in order: each kind opens after the one below, sends fewer, and each is worth more, heavier and slower to burn', () => {
    N.lines.forEach((x, k) => { if (!k) return; const b = N.lines[k - 1]; expect(at(x.opens), x.id).toBeGreaterThan(at(b.opens)); expect(x.rate).toBeLessThan(b.rate); expect(x.worth).toBeGreaterThan(b.worth); expect(x.weight).toBeGreaterThan(b.weight); expect(x.burn).toBeGreaterThan(b.burn); expect(x.heat).toBeGreaterThan(b.heat); expect(x.rate * x.worth).toBeGreaterThan(b.rate * b.worth); });
  });
  it('makes the sky things fuel from the Moon up', () => { expect(N.lines.find((x) => x.opens === 'moon')?.id).toBe('moonrock'); expect(N.lines.find((x) => x.opens === 'comet')?.id).toBe('cometfall'); expect(N.lines.slice(0, 6).map((x) => x.id)).toEqual(['chicken', 'cow', 'barn', 'village', 'town', 'mountain']); });
  it('opens the gate with the forge', () => { const first = N.materials.find((m) => m.heat > 0)!; expect(N.gate.opens).toBe(first.opens); expect(N.gate.opens).toBe('plane'); });
  it('has the sky in order, each thing higher and harder than the last', () => { N.sky.forEach((s, i) => { if (i) { expect(s.need).toBeGreaterThan(N.sky[i - 1].need); expect(s.height).toBeGreaterThan(N.sky[i - 1].height); } }); });
  it('gives every number a range it sits inside, and refuses a change outside it', () => {
    for (const [path, s] of Object.entries(settings())) { expect(s.value, path).toBeGreaterThanOrEqual(s.min); expect(s.value, path).toBeLessThanOrEqual(s.max); }
    expect(paths().length).toBeGreaterThan(120); expect(() => withChanges({ 'ash.power': 2 })).toThrow(); expect(() => withChanges({ nothing: 1 })).toThrow(); expect(withChanges({ 'lines.cow.heat': 99 }).lines[1].heat).toBe(99);
  });
  it('has more courses for each material than the live game, for the same mountain in the end', () => {
    const live = JSON.parse(readFileSync('src/next/grow/numbers.json', 'utf8'));
    expect(N.body.each).toBeGreaterThan(live.body.each); expect(N.body.wide ** N.body.each / live.body.wide ** live.body.each).toBeCloseTo(1, 2); expect(N.body.tall ** N.body.each / live.body.tall ** live.body.each).toBeCloseTo(1, 2);
  });
});

describe('nothing goes wrong, whatever is pressed', () => {
  it('never has a negative or broken number, never overfills the road, and never lets more walk in than the crater fits', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) mash(seed, 1500, (g, did) => {
      for (const [k, v] of flat(g)) { expect(Number.isFinite(v), `${k} after ${did}`).toBe(true); expect(v, `${k} after ${did}`).toBeGreaterThanOrEqual(0); }
      expect(R.onRoad(g, N)).toBeLessThanOrEqual(R.roadFits(g, N) * (1 + 1e-9) + 1e-9);
      expect(R.inCrater(g, N)).toBeLessThanOrEqual(R.sizeOf(g, N) * (N.gate.heap + N.wreck.load) * (1 + 1e-9) + 1e-9);
      expect(g.fire).toBeLessThanOrEqual(Math.max(0, R.kinds(g, N) - 1)); expect(g.broken).toBeLessThanOrEqual(N.sky.length);
    });
  });
  it('never breaks something an eruption could not reach, and never more than one thing at a time', () => {
    let seen = 0;
    for (const seed of [11, 12, 13, 14, 15, 16, 17, 18]) {
      let before = 0, reach = 0, big = 0; const g0 = fresh();
      mash(seed, 1500, (g, did, r) => {
        if (r) { seen++; const need = N.sky[before]?.need ?? Infinity; expect(r.load * r.pressure * N.body.throw).toBeCloseTo(r.big ? big : reach, -Math.log10(Math.max(1, reach, big)) + 6); if (r.broke !== null) { expect(r.broke).toBe(before); expect(r.load * r.pressure * N.body.throw).toBeGreaterThanOrEqual(need * (1 - 1e-12)); expect(g.broken).toBe(before + 1); } else { expect(r.load * r.pressure).toBeLessThan(need); expect(g.broken).toBe(before); } } else expect(g.broken, did).toBe(before);
        before = g.broken; reach = R.reach(g, N); big = R.bigReach(g, N);
      }); void g0;
    }
    expect(seen).toBeGreaterThan(50);
  });
});

describe('time', () => {
  const going = () => { const g = rich(); g.heat = 0; g.lines = [30, 25, 20, 12, 8, 5, 2, 1]; g.dig = [5, 1, 2, 1]; return g; };
  it('comes to the same whether it passes in one piece or many', () => {
    const a = going(), b = going(), c = going(); R.pass(a, N, 900); for (let i = 0; i < 900; i++) R.pass(b, N, 1); for (let i = 0; i < 3000; i++) R.pass(c, N, 0.3);
    for (const x of [b, c]) { expect(x.heat / a.heat).toBeCloseTo(1, 6); a.crater.forEach((n, k) => { if (n) expect(x.crater[k] / n).toBeCloseTo(1, 6); }); a.ore.forEach((n, m) => { if (n) expect(x.ore[m] / n).toBeCloseTo(1, 6); }); expect(x.fire).toBeCloseTo(a.fire, 6); }
  });
  it('works a long wait out in one sum once nothing is changing, and gets the same', () => {
    const a = going(), b = going(); R.pass(a, N, 8 * 3600); for (let i = 0; i < 8 * 60; i++) R.pass(b, N, 60);
    expect(b.heat / a.heat).toBeCloseTo(1, 6); expect(a.heat).toBeGreaterThan(8 * 3600 * R.fullRate(a, N) * 0.95); expect(a.heat).toBeLessThan(8 * 3600 * R.fullRate(a, N) * 1.01);
  });
  it('never earns less for a longer wait, at the page or away', () => {
    for (const seed of [21, 22, 23]) {
      const g = mash(seed, 600); let was = -1, wasAway = -1, wasOre = -1;
      for (const t of [0, 1, 7, 30, 59, 60, 61, 119, 300, 1800, 7200, 86400]) {
        const a = structuredClone(g), b = structuredClone(g); R.pass(a, N, t); R.away(b, N, t);
        expect(a.heat).toBeGreaterThanOrEqual(was); expect(b.heat).toBeGreaterThanOrEqual(wasAway); expect(b.ore[0]).toBeGreaterThanOrEqual(wasOre); expect(a.heat).toBeGreaterThanOrEqual(b.heat * (1 - 1e-9)); was = a.heat; wasAway = b.heat; wasOre = b.ore[0];
      }
    }
  });
  it('counts the first minute away in full and the rest at the away rate, once for each absence', () => {
    expect(R.awayShare(N, 30)).toBe(1); expect(R.awayShare(N, 120)).toBeCloseTo((60 + 60 * N.away.rate) / 120); expect(R.awayShare(N, 60, 60)).toBeCloseTo(N.away.rate);
  });
  it('always warms a little, so nobody is ever left with nothing', () => { const g = fresh(); R.pass(g, N, 100); expect(g.heat).toBeCloseTo(N.hand.warm * 100); });
});

describe('the lines and the road', () => {
  it('opens each kind in order, and sells no line before its kind is open', () => {
    const g = fresh(); g.heat = 1e30; g.wide = 45; g.tall = 45; let open = 1;
    for (let b = 0; b < N.sky.length; b++) { g.broken = b; const k = R.kinds(g, N); expect(k).toBeGreaterThanOrEqual(open); expect(k - open).toBeLessThanOrEqual(1); open = k; N.lines.forEach((_, j) => expect(R.most(g, N, 'lines', j) > 0, `${j} at ${b}`).toBe(j < k)); }
    expect(open).toBe(N.lines.length);
  });
  it('raises a price with each length bought, and nothing makes the thing below it', () => {
    const g = fresh(); g.heat = 1e9; g.wide = 20; g.tall = 20; const first = R.price(g, N, 'lines', 0).coin; expect(R.buy(g, N, 'lines', 0, 10)).toBe(10); expect(R.price(g, N, 'lines', 0).coin).toBeCloseTo(first * N.abreast.rise ** 10);
    g.broken = 3; g.lines = [10, 10, 10, 0, 0, 0, 0, 0]; R.pass(g, N, 3600); expect(g.lines).toEqual([10, 10, 10, 0, 0, 0, 0, 0]);
  });
  it('sends more up a longer line, and a course gives room and not Heat: what is sent in is the cause', () => {
    const g = rich(); g.lines = [3, 2, 1, 0, 0, 0, 0, 0]; const a = R.sends(g, N, 2), room = R.sizeOf(g, N), rate = R.fullRate(g, N); g.lines[2]++; expect(R.sends(g, N, 2)).toBeGreaterThan(a); g.lines[2]--; g.ore = g.ore.map(() => 1e12); g.blocks = g.blocks.map(() => 1e12);
    expect(R.fits(g, N)).toBe(1); expect(R.build(g, N)).toBe(true); expect(R.sizeOf(g, N)).toBeGreaterThan(room); expect(R.sends(g, N, 2)).toBeCloseTo(a); expect(R.fullRate(g, N)).toBeCloseTo(rate);
  });
  it('backs the road up when the crater is full, and stops the lines when the road is full too', () => {
    const g = rich(); g.wide = 0; g.tall = 0; g.fire = 7; R.pass(g, N, 600);
    expect(R.fits(g, N)).toBeLessThan(1); expect(R.inCrater(g, N) / R.sizeOf(g, N)).toBeGreaterThan(0.95); expect(R.inCrater(g, N)).toBeLessThanOrEqual(R.sizeOf(g, N) * (1 + 1e-9)); expect(R.onRoad(g, N) / R.roadFits(g, N)).toBeGreaterThan(0.95);
    const small = R.fullRate(g, N); g.wide = 10; g.tall = 10; expect(R.fullRate(g, N)).toBeGreaterThan(small * 5);
  });
});

describe('what is on offer: nothing can be bought that does nothing', () => {
  it('sells no length the crater has no room to burn, however much Heat there is', () => {
    const g = fresh(); g.heat = 1e30; const n = R.buy(g, N, 'lines', 0); expect(n).toBeGreaterThan(0); expect(R.wanted(g, N)).toBeLessThanOrEqual(R.sizeOf(g, N) * (1 + 1e-9)); expect(R.fits(g, N)).toBe(1);
    expect(R.most(g, N, 'lines', 0)).toBe(0); expect(R.buy(g, N, 'lines', 0)).toBe(0); expect(R.roomOf(g, N, 0, g.lines[0] + 1)).toBeGreaterThan(R.sizeOf(g, N));
    const o = R.offers(g, N)[0]; expect(o.on).toBe(false); expect(o.short).toBe('room'); expect(o.heat).toBeGreaterThan(0);
  });
  it('opens the offer again with a course, and says Heat is what is short when it is', () => {
    const g = fresh(); g.heat = 1e30; R.buy(g, N, 'lines', 0); g.broken = 2; g.ore[0] = 1e9; for (let i = 0; i < 4; i++) expect(R.build(g, N)).toBe(true);
    expect(R.offers(g, N)[0].on).toBe(true); expect(R.most(g, N, 'lines', 0)).toBeGreaterThan(0); g.heat = 0; const o = R.offers(g, N)[0]; expect(o.on).toBe(false); expect(o.short).toBe('heat'); expect(o.room).toBe(true);
  });
  it('lists only the kinds that are open, and offers nothing when the game is over', () => {
    const g = fresh(); expect(R.offers(g, N).map((o) => o.id)).toEqual(['chicken']); g.broken = at('kite'); expect(R.offers(g, N).map((o) => o.id)).toEqual(['chicken', 'cow', 'barn']); g.broken = N.sky.length; expect(R.offers(g, N)).toEqual([]);
  });
  it('makes every length bought raise Heat a second, whatever is pressed, and never lets a purchase overfill the crater', () => {
    let bought = 0;
    for (const seed of [41, 42, 43, 44]) {
      const g = fresh(); let s = seed; const dice = () => (s = (s * 48271) % 2147483647) / 2147483647;
      for (let i = 0; i < 1500; i++) {
        if (i % 40 === 0) { g.heat += 10 ** Math.floor(dice() * 14); g.broken = Math.min(N.sky.length - 1, g.broken + (dice() < 0.2 ? 1 : 0)); g.ore = g.ore.map((n) => n + 1e4); g.blocks = g.blocks.map((n) => n + 1e3); }
        if (dice() < 0.3) R.build(g, N);
        const k = Math.floor(dice() * N.lines.length), was = R.fullRate(g, N), fit = R.fits(g, N), on = R.offers(g, N).find((o) => o.k === k)?.on ?? false, n = R.buy(g, N, 'lines', k, 1 + Math.floor(dice() * 4));
        expect(n > 0).toBe(on); if (n > 0) { bought++; expect(R.fullRate(g, N)).toBeGreaterThan(was); expect(fit).toBe(1); expect(R.fits(g, N)).toBe(1); }
      }
    }
    expect(bought).toBeGreaterThan(200);
  });
  it('can be switched off, as in the first slice: then any length may be bought', () => { const g = R.newGame(LOOSE); g.heat = 1e30; const room = R.buy(g, N, 'lines', 0, 60); g.lines[0] = 0; g.heat = 1e30; expect(room).toBeLessThan(60); R.buy(g, LOOSE, 'lines', 0, 60); expect(g.lines[0]).toBe(60); expect(R.fits(g, LOOSE)).toBeLessThan(1); });
});

describe('the fire', () => {
  const lit = () => { const g = rich(); g.heat = 0; g.fire = 7; R.pass(g, N, 600); return g; };
  it('burns small things in a moment and big things slowly, and what burns is Heat', () => {
    const g = fresh(); g.broken = 3; g.fire = 2; g.crater = [10, 10, 10, 0, 0, 0, 0, 0]; g.wide = 30; R.pass(g, N, 2);
    expect(g.crater[0]).toBeLessThan(g.crater[1]); expect(g.crater[1]).toBeLessThan(g.crater[2]); const made = g.made - N.hand.warm * 2;
    expect(made).toBeCloseTo((10 - g.crater[0]) * N.lines[0].worth + (10 - g.crater[1]) * N.lines[1].worth + (10 - g.crater[2]) * N.lines[2].worth, 6);
  });
  it('is out after an eruption: only chickens burn, bigger things wait in the crater, and each kind catches after the one below', () => {
    const g = lit(); g.heat = 1e9; R.erupt(g, N); g.wreck = 0; expect(g.fire).toBe(0); expect(R.inCrater(g, N)).toBe(0);
    R.pass(g, N, 4); expect(R.alight(g, 0)).toBe(true); expect(R.alight(g, 1)).toBe(false); const waiting = g.crater[3]; expect(waiting).toBeGreaterThan(0);
    const caught: number[] = []; for (let t = 4; t < 1200 && caught.length < 7; t++) { R.pass(g, N, 1); for (let k = caught.length + 1; k < 8 && R.alight(g, k); k++) caught.push(t); }
    expect(caught.length).toBe(7); caught.forEach((t, i) => { if (i) expect(t).toBeGreaterThan(caught[i - 1]); });
  });
  it('climbs more slowly when too little of the kind below is walking in, and a press on the volcano blows on it', () => {
    const time = (g: R.Game) => { g.fire = 0; let t = 0; while (!R.alight(g, 1) && t < 1e4) { R.pass(g, N, 1); t++; } return t; };
    const a = fresh(), b = fresh(); a.broken = b.broken = 1; a.lines = [50, 5, 0, 0, 0, 0, 0, 0]; b.lines = [1, 50, 0, 0, 0, 0, 0, 0];
    expect(R.kindling(a, N, 1)).toBe(1); expect(R.kindling(b, N, 1)).toBeLessThan(1); const quick = time(a); expect(time(b)).toBeGreaterThan(quick);
    a.fire = 0; for (let i = 0; i < 4; i++) R.stoke(a, N); expect(a.fire).toBeGreaterThan(0); expect(a.heat).toBeGreaterThan(0);
  });
  it('gives Heat by burning or height by being thrown, never both', () => {
    const a = lit(), b = structuredClone(a); a.heat = b.heat = R.strength(a, N); const L = R.load(a, N); expect(L).toBeGreaterThan(0);
    const r = R.erupt(a, N)!; expect(r.load).toBeCloseTo(L); const madeA = a.made; b.lines = b.lines.map(() => 0); b.road = b.road.map(() => 0); const madeB = b.made; R.pass(b, N, 3600);
    expect(a.made).toBe(madeA); expect(b.made - madeB).toBeGreaterThan(0); expect(R.inCrater(b, N)).toBeLessThan(L * 1e-5);
  });
});

describe('an eruption', () => {
  const set = () => { const g = fresh(); g.broken = 4; g.heat = 1e4; g.lines = [20, 10, 5, 0, 0, 0, 0, 0]; g.crater = [30, 6, 2, 0, 0, 0, 0, 0]; g.road = [3, 1, 0, 0, 0, 0, 0, 0]; g.fire = 2; g.dig[0] = 4; g.ore[0] = 50; g.wide = 6; g.tall = 6; return g; };
  it('throws what is in the crater unburned with the Heat the walls hold, and leaves the lines, the road and everything else', () => {
    const g = set(), U = R.inCrater(g, N), P = R.strength(g, N), r = R.erupt(g, N)!;
    expect(r.load).toBeCloseTo(U); expect(r.pressure).toBe(P); expect(g.heat).toBe(1e4 - P); expect(R.inCrater(g, N)).toBe(0); expect(g.fire).toBe(0); expect(g.lines).toEqual([20, 10, 5, 0, 0, 0, 0, 0]); expect(g.road).toEqual([3, 1, 0, 0, 0, 0, 0, 0]); expect(g.dig[0]).toBe(4); expect(g.ore[0]).toBe(50);
  });
  it('needs something unburned and some Heat', () => { const g = set(); g.crater = g.crater.map(() => 0); expect(R.erupt(g, N)).toBe(null); const h = set(); h.heat = 0; expect(R.erupt(h, N)).toBe(null); });
  it('breaks one thing at most, however hard it goes, and what it breaks falls and walks in once', () => {
    const g = set(); g.broken = 0; g.wide = 40; g.tall = 40; g.heat = 1e30; g.crater[2] = 1e12; const r = R.erupt(g, N)!;
    expect(r.broke).toBe(0); expect(g.broken).toBe(1); expect(r.height).toBe(N.sky[0].height); expect(g.wreck).toBeCloseTo(N.wreck.load * R.sizeOf(g, N)); expect(R.load(g, N)).toBeCloseTo(g.wreck);
    g.heat = 0; g.lines = g.lines.map(() => 0); const made = g.made; R.pass(g, N, 100000); expect(g.wreck).toBe(0); expect(g.made - made - N.hand.warm * 100000).toBeCloseTo(N.wreck.heat * R.strength(g, N), -6);
    g.heat = 0; g.crater[0] = 5; R.pass(g, N, 1); g.heat = 5; R.erupt(g, N); expect(g.wreck).toBe(0); // nothing broken, nothing falls
  });
  it('pays almost no Ash straight after another, and all of it once the mountain has gathered itself', () => {
    const a = set(), b = set(); a.age = 1e6; b.age = R.settle(b, N) / 10; const full = R.ashFor(a, N), soon = R.ashFor(b, N); expect(full).toBeGreaterThan(0); expect(soon).toBeLessThanOrEqual(full / 50);
  });
  it('says what is holding it back', () => {
    const g = fresh(); g.broken = 1; expect(R.held(g, N)).toBe('load'); g.crater[0] = (0.9 * R.sizeOf(g, N)) / N.lines[0].weight; expect(R.held(g, N)).toBe('heat'); g.heat = 1e6; expect(R.held(g, N)).toBe(''); g.broken = 2; expect(R.held(g, N)).toBe('body');
  });
});

describe('the gate (switched off in this slice; its rules are held with it switched on)', () => {
  it('cannot be shut while it is switched off', () => { const g = fresh(); g.broken = N.sky.length - 1; expect(N.gate.on).toBe(0); expect(R.hasGate(g, N)).toBe(false); expect(R.shut(g, N)).toBe(false); expect(g.shut).toBe(false); });
  const ready = () => { const g = rich(); g.heat = 0; g.fire = 7; g.wide = 30; g.tall = 30; R.pass(g, GATE, 600); return g; };
  it('is not there until the forge is', () => { const g = R.newGame(GATE); g.broken = at('plane') - 1; expect(R.hasGate(g, GATE)).toBe(false); expect(R.shut(g, GATE)).toBe(false); expect(g.shut).toBe(false); g.broken = at('plane'); expect(R.shut(g, GATE)).toBe(true); expect(g.shut).toBe(true); });
  it('lets nothing in while it is shut: the road backs up and the fire dies down', () => {
    const g = ready(), fire = g.fire, held = R.inCrater(g, GATE); R.shut(g, GATE); R.pass(g, GATE, 30); expect(g.fire).toBeLessThan(fire); expect(R.inCrater(g, GATE)).toBeLessThan(held); R.pass(g, GATE, 3600);
    expect(g.crater[0]).toBeLessThan(1e-6); expect(R.onRoad(g, GATE)).toBeCloseTo(R.roadFits(g, GATE), 3); expect(g.fire).toBe(0); const made = g.made, left = R.inCrater(g, GATE); R.pass(g, GATE, 100); expect(g.made - made).toBeCloseTo(GATE.hand.warm * 100); expect(R.inCrater(g, GATE)).toBeCloseTo(left);
  });
  it('throws more through an opened gate than the crater fits, but never more than its heap', () => {
    const g = ready(), S = R.sizeOf(g, GATE), plain = R.load(g, GATE); expect(plain).toBeLessThanOrEqual(S * (1 + 1e-9)); R.shut(g, GATE); R.pass(g, GATE, 3600); const went = R.open(g, GATE);
    expect(went).toBeGreaterThan(0); expect(R.load(g, GATE)).toBeGreaterThan(S); expect(R.load(g, GATE)).toBeLessThanOrEqual(S * GATE.gate.heap * (1 + 1e-9)); expect(R.open(g, GATE)).toBe(0);
  });
});

describe('the Big One, the tree and the forge', () => {
  const big = () => { const g = rich(); g.heat = 1e9; g.ash = 500; g.lines = [40, 30, 20, 10, 2, 0, 0, 0]; g.crater[0] = 5; g.dig = [30, 2, 0, 0]; g.dug = [30, 2, 0, 0]; g.ore[0] = 99; g.wide = 18; g.tall = 19; g.broken = 6; g.tree = ['picks']; g.magma = 3; return g; };
  it("isn't there until the thing that opens it is broken", () => { const g = big(); g.broken = 5; expect(R.canBig(g, N)).toBe(false); g.broken = 6; expect(R.canBig(g, N)).toBe(true); });
  it('throws in every line and the mountain, and keeps Magma, the tree, the diggers and everything broken', () => {
    const g = big(), m = R.magmaFor(g, N), r = R.bigOne(g, N)!;
    expect(r.big).toBe(true); expect(r.magma).toBe(m); expect(g.magma).toBe(3 + m); expect(g.tree).toEqual(['picks']); expect(g.dig).toEqual([30, 2, 0, 0]); expect(g.broken).toBeGreaterThanOrEqual(6); expect(g.bigs).toBe(1);
    expect(g.lines.every((n) => n === 0)).toBe(true); expect([g.heat, g.ash, g.wide, g.tall, g.ore[0], R.inCrater(g, N), R.onRoad(g, N)]).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
  it('changes the game with every branch', () => {
    const base = rich(); base.broken = 7; base.wide = 12; base.tall = 12; base.lines = [30, 20, 10, 5, 2, 1, 0, 0]; base.dig = [10, 2, 1, 1]; base.ore[0] = 1e6; base.heat = 1e12; base.fire = 5; base.crater = [50, 20, 5, 2, 1, 0, 0, 0];
    const measure = (g: R.Game) => { const h = structuredClone(g); R.pass(h, N, 60); const b = structuredClone(g); R.bigOne(b, N); return [R.fullRate(g, N), h.made, h.ore[0], R.stokeFor(h, N), R.sizeOf(g, N), R.strength(g, N), R.ashFor(g, N), R.coursePrice(g, N), R.recipe(g, N, 2).heat, b.lines[0], b.bigs].join(); };
    for (const t of N.tree) { const g = structuredClone(base); g.tree = [t.id]; expect(measure(g), t.id).not.toBe(measure(base)); }
  });
  it('forges only while the mountain holds enough Heat, and spends it', () => {
    const basalt = N.materials.findIndex((m) => m.id === 'basalt'), g = rich(), r = R.recipe(g, N, basalt); g.ore[R.seamOf(N, basalt)] = 1e9; g.heat = r.temp * 0.9; expect(R.forge(g, N, basalt)).toBe(0);
    g.heat = r.temp + r.heat * 3.5; expect(R.forge(g, N, basalt)).toBeGreaterThanOrEqual(3); expect(g.heat).toBeLessThan(r.temp);
  });
});

describe('the save', () => {
  it('comes back exactly as it was, from any moment of a game', () => {
    for (const seed of [31, 32, 33]) { const g = mash(seed, 800), back = R.fromSave(JSON.parse(JSON.stringify(R.toSave(g, N))), N)!; expect(back).toEqual(g); const a = structuredClone(g); R.pass(a, N, 500); R.pass(back, N, 500); expect(back).toEqual(a); }
  });
  it('has its own name and version, and reads no other version\'s save', () => {
    const s = R.toSave(fresh(), N); expect(s.game).toBe('eruption-day-walk'); expect(s.version).toBe(1);
    expect(R.fromSave({ ...s, version: 2 }, N)).toBe(null); expect(R.fromSave(null, N)).toBe(null); expect(R.fromSave(JSON.parse(readFileSync('tests/saves/grow-v1.json', 'utf8')), N)).toBe(null);
  });
  it('reads a kept save from this version and carries on', () => {
    const g = R.fromSave(JSON.parse(readFileSync('tests/saves/walk-v1.json', 'utf8')), N)!; expect(g.broken).toBe(5); expect(g.lines[2]).toBeGreaterThan(0); const made = g.made; R.pass(g, N, 60); expect(g.made).toBeGreaterThan(made);
  });
  it('mends a save with a bad number in it', () => { const s = R.toSave(fresh(), N); s.g.heat = -5; s.g.fire = 99; (s.g.lines as Record<string, unknown>).cow = 'many'; const g = R.fromSave(s, N)!; expect(g.heat).toBe(0); expect(g.fire).toBe(0); expect(g.lines[1]).toBe(0); });
});

describe('whole games, in the simulator', () => {
  const builder = game(N, PLANS.builder, 600), never = game(N, PLANS.noForge, 300);
  it('can be finished by someone who builds', () => { expect(builder.won).toBe(true); expect(builder.broke.length).toBe(N.sky.length); });
  it('breaks the things in the sky in order', () => { builder.broke.forEach((m, i) => { if (i) expect(m).toBeGreaterThanOrEqual(builder.broke[i - 1]); }); });
  it("can't be finished without the forge", () => { expect(never.won).toBe(false); });
  it('never lengthens a line past the room in a whole game: the crater burns all the lines send, but for a moment after a branch of the tree grows', () => { const marks = builder.marks.filter(Boolean); expect(marks.filter((m) => m.fits >= 0.999).length / marks.length).toBeGreaterThan(0.9); });
});
