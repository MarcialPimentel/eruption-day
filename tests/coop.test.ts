/** The coop loop: its rules, that buying matters, its save, and that it stays out of the live game. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { PLAYERS, playOut } from '../sim/coop/player';
import { numbers, withChanges } from '../src/next/coop/numbers';
import * as R from '../src/next/coop/rules';

const N = numbers(), player = (name: string) => PLAYERS.find((p) => p.name.startsWith(name))!;
let g = R.newGame(N); beforeEach(() => { g = R.newGame(N); });

describe('the coop loop: rules', () => {
  it('starts with just enough ash for a coop, and nothing to erupt', () => { expect(R.canErupt(g, N)).toBe(false); expect(R.buy(g, N, 'chickens')).toBe(true); expect(g.ash).toBe(0); expect(R.buy(g, N, 'chickens')).toBe(false); });
  it('piles chickens up by themselves, and the pile never fills', () => { R.buy(g, N, 'chickens'); R.grow(g, N, 10); expect(R.ready(g, N).chickens).toBe(10); R.grow(g, N, 1e6); expect(R.ready(g, N).chickens).toBe(1000010); });
  it('erupts whenever there is one chicken, and pays only when it has come down', () => { g.homes.chickens = 1; R.grow(g, N, 9.5); const r = R.erupt(g, N)!; expect([r.went.chickens, r.back, g.ash]).toEqual([9, 9, 10]); expect(g.pile.chickens).toBeCloseTo(0.5); R.collect(g, r); expect(g.ash).toBe(19); expect(R.erupt(g, N)).toBeNull(); });
  it('breaks everything it passes, pays each prize once, and opens new things', () => { expect(R.canBuy({ ...g, ash: 1e9 }, N, 'goats')).toBe(false); g.pile.chickens = 400; const r = R.erupt(g, N)!; expect(r.broke).toEqual([0, 1]); expect(r.prize).toBe(N.sky[0].prize + N.sky[1].prize); expect(R.needs(g, N, 'goats')).toBeNull(); expect(R.needs(g, N, 'cows')).toBe('clouds'); });
  it('each machine changes the one thing it says', () => {
    g.homes.chickens = 5; g.pile.chickens = 100; const was = [R.rate(g, N, 'chickens'), R.heightOf(g, N), R.ashOf(g, N)];
    for (const [i, m] of (['feeder', 'bellows', 'sieve'] as const).entries()) { const h = structuredClone(g); h.machines[m] = 1; [R.rate(h, N, 'chickens'), R.heightOf(h, N), R.ashOf(h, N)].forEach((x, j) => expect(x / was[j]).toBeCloseTo(i === j ? 2 : 1, 5)); }
  });
  it('takes only real numbers', () => { expect(withChanges({ 'sky.kite.height': 99 }).sky[1].height).toBe(99); expect(() => withChanges({ 'sky.moon.height': 9 })).toThrow(); expect(() => withChanges({ 'start.ash': -1 })).toThrow(); });
});

describe('the coop loop: buying matters', () => {
  const best = playOut(N, player('Thinks'));
  it('takes a thoughtful player 9 to 16 minutes', () => { expect(best.over).toBe(true); expect(best.minutes).toBeGreaterThan(9); expect(best.minutes).toBeLessThan(16); });
  it('is hopeless without buying: one coop, or no machines, is nowhere near done long after', () => { expect(playOut(N, player('Buys one coop')).over).toBe(false); expect(playOut(N, player('Coops only'), 40).over).toBe(false); });
  it('is slower without any one thing', () => { for (const p of ['No goats', 'No cows', 'No feeder', 'No bellows', 'No sieve']) expect(playOut(N, player(p)).minutes / best.minutes, p).toBeGreaterThan(1.1); });
  it('is slower when always rushing or always waiting', () => { for (const p of ['Erupts every 5 s', 'Erupts every 180 s']) expect(playOut(N, player(p)).minutes / best.minutes, p).toBeGreaterThan(1.3); });
});

describe('the coop loop: the page', async () => {
  const store = new Map<string, string>(); Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } });
  const G = await import('../src/next/coop/page/game');
  it('pays for an eruption that was cut short', () => { G.restart(); G.play.g.homes.chickens = 2; G.play.g.pile.chickens = 40; expect(G.erupt()).toBe(true); G.save(); G.restart(); G.load(); expect([G.play.g.ash, G.play.g.broken, G.play.g.homes.chickens]).toEqual([10 + 40 + N.sky[0].prize, 1, 2]); });
  it('keeps growing during an eruption, and pays once', () => { G.restart(); G.play.g.homes.chickens = 1; G.play.g.pile.chickens = 10; G.erupt(); for (let i = 0; i < 200; i++) G.step(0.05); expect(G.play.g.ash).toBe(20); expect(G.play.g.pile.chickens).toBeCloseTo(10, 0); expect(G.ashNow()).toBe(20); });
  it('refuses nonsense and mends bad numbers', () => { for (const bad of ['', 'null', '{}', '{"game":"eruption-day-ash","version":1,"g":{"ash":1}}']) expect(G.read(bad)).toBeNull(); expect(G.read('{"game":"eruption-day-coop","version":1,"g":{"ash":-5,"homes":{"chickens":-2}}}')!.g).toMatchObject({ ash: 10, homes: { chickens: 0 } }); });
});

it('keeps its colors in look.ts, its rules free of graphics, and itself out of the live game', () => {
  for (const f of readdirSync('src/next/coop/page')) expect(readFileSync(`src/next/coop/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
  for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/coop/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
  for (const f of ['tools/build-old.mjs', '.dockerignore', 'index.html', 'before.html', 'old.html']) if (existsSync(f)) expect(readFileSync(f, 'utf8'), f).not.toContain('coop.html');
});
