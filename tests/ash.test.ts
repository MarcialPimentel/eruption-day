/** The ash loop: its rules, its throws, its save, its first round, and that the versions before it are left alone. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { miss } from '../sim/ash/bands';
import { asText, numbers, withChanges } from '../src/next/ash/numbers';
import * as R from '../src/next/ash/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/ash/page/game'), { throwOf, slingOf } = await import('../src/next/ash/page/hand'), S = await import('../src/next/ash/page/store'), { MOMENTS } = await import('../src/next/ash/page/panel'), { hintNow } = await import('../src/next/ash/page/hud'), W = await import('../src/next/ash/page/words'), { SKY } = await import('../src/next/page/words');
const { play } = G, run = (s: number) => { for (let i = 0; i < s * 20; i++) G.step(0.05); };
const all = () => { const N = play.N, t = R.newest(play.g, N); return play.g.ash + play.loose.length * N.things[t].ash + R.thingsOf(N).reduce((n, x) => n + play.g.inside[x] * N.things[x].ash, 0); };
beforeEach(() => { kept.clear(); play.N = numbers(); G.restart(); });

describe('the ash loop: rules', () => {
  it('has numbers the simulator accepts: no order of buying always wins', () => { expect(miss(numbers()).notes).toEqual([]); }, 60000);
  it('breaks everything an eruption passes, and pays for each', () => {
    const g = MOMENTS['Breaks four at once'](play.N), r = R.erupt(g, play.N)!; expect(r.broke).toEqual([0, 1, 2, 3]); expect(g.broken).toBe(4); expect(r.prize).toBe(play.N.sky.slice(0, 4).reduce((n, s) => n + s.prize, 0)); expect(R.newest(g, play.N)).toBe('pianos');
  });
  it('can never be stuck: an eruption always leaves something to throw, and no purchase takes it', () => {
    for (const make of Object.values(MOMENTS)) { const g = make(play.N); if (!R.canErupt(g, play.N)) g.inside.chickens = 1; if (R.isOver(g, play.N)) continue; R.erupt(g, play.N); if (R.isOver(g, play.N)) continue; for (let i = 0; i < 20; i++) for (const t of R.trunksOf(play.N)) if (R.canBuy(g, play.N, t)) R.buy(g, play.N, t); expect(R.make(g, play.N).length).toBeGreaterThan(0); }
  });
  it('sells upgrades only in the calm', () => { play.g.ash = 500; expect(R.canBuy(play.g, play.N, 'fire')).toBe(true); play.g.inside.chickens = 1; expect(R.canBuy(play.g, play.N, 'fire')).toBe(false); });
  it('saves numbers in the data file’s own layout, and only good ones', () => { expect(asText(numbers())).toBe(readFileSync('src/next/ash/numbers.json', 'utf8').replace(/\r\n/g, '\n')); expect(() => withChanges({ 'start.ash': -4 })).toThrow(); });
});

describe('the ash loop: the hand', () => {
  const crater = { x: 200, y: 100 }, up = { at: { x: 200, y: 400 }, v: { x: 0, y: -900 } };
  it('a flick at the crater goes in, a wide or weak one misses, and stopping first throws nothing', () => {
    const N = play.N, went = (x: number, y: number, at = up.at) => { const t = throwOf({ at, v: { x, y } }, crater, 30, 760, N); return t && G.landing(t.off, t.power, false, G.PILE); };
    expect(went(0, -900)).toMatchObject({ in: true, great: true }); expect(went(120, -900)!.in).toBe(true); expect(went(700, -900)!.in).toBe(false); expect(went(0, -300)!.in).toBe(false); expect(went(0, 0)).toBeNull(); expect(went(0, 900)).toBeNull(); expect(went(0, 0, { x: 205, y: 110 })!.in).toBe(true);
  });
  it('the slingshot goes the other way from the pull, and needs a full pull', () => {
    const s = (x: number, y: number) => slingOf({ x, y }, { x: 200, y: 420 }, crater, 30, 760, play.N); expect(s(0, 150)).toEqual({ off: 0, power: 1 }); expect(s(40, 150)!.off).toBeLessThan(0); expect(s(0, 60)!.power).toBeLessThan(1); expect(s(0, -50)).toBeNull();
  });
  it('never loses ash: letting go puts it back, and a miss can be thrown again', () => {
    expect(G.pull({ ...G.PILE })).toBe(true); expect(play.g.ash).toBe(9); G.drop(); expect(play.g.ash).toBe(10);
    G.pull({ ...G.PILE }); G.fling(3, 1); run(2.5); expect([play.g.ash, play.loose.length, all()]).toEqual([9, 1, 10]);
    expect(G.pick(play.loose[0])).toBe(true); G.fling(0, 1); run(1); expect([play.loose.length, R.heat(play.g, play.N), all()]).toEqual([0, 1, 10]);
  });
  it('erupts with whatever is in the air, and the ash comes back after', () => {
    for (let i = 0; i < 10; i++) { G.pull({ ...G.PILE }); G.fling(0, 1); } expect(play.flying).toHaveLength(10); expect(G.erupt()).toBe(true); expect(play.show!.report.went.chickens).toBe(10); expect(G.pull({ ...G.PILE })).toBe(false); expect(G.ashNow()).toBe(0);
    run(play.show!.seconds + 0.2); expect(play.show).toBeNull(); run(3); expect(G.ashNow()).toBe(play.g.ash); expect(play.g.ash).toBeGreaterThan(10);
  });
  it('helpers start with the first throw and tip in every one they carry', () => {
    G.restart(MOMENTS['Cows, and two helpers'](play.N)); const full = R.helped(play.g, play.N); run(20); expect(play.g.inside.chickens).toBe(0); G.pull({ ...G.PILE }); G.fling(0, 1); run(20); expect([play.g.inside.chickens, play.g.inside.goats]).toEqual([full.chickens, full.goats]);
  });
});

describe('the ash loop: teaching by playing', () => {
  it('every step can be finished, and doing nothing finishes none', () => {
    const first = hintNow(); expect(first).toMatch(/Pull a chicken/); run(120); expect(hintNow()).toBe(first); expect(play.seen.size).toBe(0);
    G.pull({ ...G.PILE }); expect(hintNow()).toMatch(/Flick/); G.fling(0, 1); run(1); expect(hintNow()).toMatch(/hotter/);
    while (play.g.ash) { G.pull({ ...G.PILE }); G.fling(0, 1); } run(1); expect(hintNow()).toMatch(/Erupt!/); G.erupt(); run(12); expect(hintNow()).toMatch(/Buy an upgrade/); expect(G.buy('fire')).toBe(true); expect(hintNow()).toBe('');
  });
  it('helps after three misses in a row', () => { for (let i = 0; i < 3; i++) { G.pull({ ...G.PILE }); G.fling(4, 1); } run(3); expect(hintNow()).toMatch(/Flick straight up/); });
  it('has words for every thing, step and target', () => {
    for (const t of R.thingsOf(play.N)) expect(W.THING[t].many).toBeTruthy(); for (const t of R.trunksOf(play.N)) for (const s of play.N.trunks[t].steps) expect(W.stepWords(play.N, s.id, s.power).does, s.id).not.toMatch(/NaN|undefined/); for (const s of play.N.sky) expect(SKY[s.id].broke, s.id).toBeTruthy();
  });
});

describe('the ash loop: saves', () => {
  it('comes back as it was, with whatever was in the air safe on the beach', () => {
    G.restart(MOMENTS.Goats(play.N)); G.pull({ ...G.PILE }); G.fling(0, 1); const ash = play.g.ash, n = play.flying.length; G.save(); G.restart(); G.load(); expect([play.g.ash, play.g.broken, play.loose.length, play.g.bought.fire]).toEqual([ash, 2, n, 1]);
  });
  it('sets an unreadable save aside, and never touches the other versions', () => {
    kept.set('eruption-day-new-1', 'village'); kept.set('eruption-day-sandbox-2', 'first'); kept.set(S.GAME, '{broken'); G.load(); G.save(); expect(kept.get(S.ASIDE)).toBe('{broken'); expect([kept.get('eruption-day-new-1'), kept.get('eruption-day-sandbox-2')]).toEqual(['village', 'first']);
  });
  it('still opens a save from its first build', () => { const s = S.read(readFileSync('tests/saves/ash-v1.json', 'utf8'), play.N)!; expect([s.g.broken, s.g.ash, s.g.bought.village, s.g.loose.length]).toEqual([2, 72, 1, 1]); });
  it('refuses nonsense and mends bad numbers', () => { for (const bad of ['', 'null', '{}', '{"game":"eruption-day-ash","version":99,"g":{"ash":1}}']) expect(S.read(bad, play.N)).toBeNull(); expect(S.read('{"game":"eruption-day-ash","version":1,"g":{"ash":-5,"loose":["x"],"bought":{"fire":99}}}', play.N)!.g).toMatchObject({ ash: 8, loose: [], bought: { fire: 4 } }); });
});

it('keeps every color in look.ts, and the rules apart from the page', () => {
  for (const f of readdirSync('src/next/ash/page')) { const text = readFileSync(`src/next/ash/page/${f}`, 'utf8'); expect(text, f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i); }
  for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/ash/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
});
