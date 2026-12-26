/** The coop loop: its rules, that there are three good ways to play and nothing is a must, its first steps, its save, and that it leaves the older versions alone. */
import { readFileSync, readdirSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OTHERS, playOut, THINGS, WAYS, without } from '../sim/coop/player';
import { numbers, withChanges } from '../src/next/coop/numbers';
import * as R from '../src/next/coop/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/coop/page/game'), W = await import('../src/next/coop/page/words'), F1 = await import('../src/next/coop/page/first'), { MOMENTS } = await import('../src/next/coop/page/panel'), { SKY } = await import('../src/next/page/words');
const N = numbers(); let g = R.newGame(N); beforeEach(() => { g = R.newGame(N); kept.clear(); G.restart(); });
const at = (broken: number) => { g.broken = broken; R.settle(g, N); return g; };

describe('the coop loop: rules', () => {
  it('starts with just enough ash for a coop, and nothing to erupt', () => { expect(R.canErupt(g, N)).toBe(false); expect(R.buy(g, N, 'chickens')).toBe(true); expect(g.ash).toBe(0); expect(R.buy(g, N, 'chickens')).toBe(false); });
  it('piles chickens up by themselves, and the pile never fills', () => { R.buy(g, N, 'chickens'); R.grow(g, N, 10); expect(R.ready(g, N).chickens).toBe(10); R.grow(g, N, 1e6); expect(R.ready(g, N).chickens).toBe(1000010); });
  it('erupts whenever there is one chicken, and pays only when it has come down', () => { g.homes.chickens = 1; R.grow(g, N, 9.5); const r = R.erupt(g, N)!; expect([r.went.chickens, r.back, g.ash]).toEqual([9, 9, 10]); expect(g.pile.chickens).toBeCloseTo(0.5); R.collect(g, r); expect(g.ash).toBe(19); });
  it('breaks everything it passes, pays each prize once, and brings people', () => { g.pile.chickens = 400; const r = R.erupt(g, N)!; expect(r.broke).toEqual([0, 1]); expect(r.prize).toBe(N.sky[0].prize + N.sky[1].prize); expect(R.people(g, N)).toBe(2 * N.joins.people); expect(g.jobs.herd).toBe(2 * N.joins.people); });
  it('never loses or invents a person when they change jobs', () => { at(3); for (const [j, by] of [['dig', 1], ['dig', 1], ['stoke', 1], ['herd', -1], ['stoke', -1], ['stoke', -1], ['dig', 1], ['herd', 1]] as const) { R.move(g, N, j, by); expect(g.jobs.herd + g.jobs.dig + g.jobs.stoke).toBe(6); expect(Math.min(...Object.values(g.jobs))).toBeGreaterThanOrEqual(0); } at(1); expect(R.move(g, N, 'stoke', 1)).toBe(false); });
  it('gets Stone only from digging, and only Stone buys machines', () => { at(1); g.homes.chickens = 5; g.ash = 1e9; g.magma = 99; R.grow(g, N, 60); expect(g.stone).toBe(0); expect(R.canBuy(g, N, 'feeder')).toBe(false); R.move(g, N, 'dig', 1); R.grow(g, N, 500); expect(g.stone).toBeCloseTo(500 * N.jobs.dig.power); expect(R.buy(g, N, 'feeder')).toBe(true); expect(g.ash).toBe(1e9); });
  it('gets Magma only from doubling the best height, however the climb is split up', () => { const f = N.magma.from; g.best = f * 0.9; expect(R.magmaOf(g, N, f * 1.9)).toBe(0); expect(R.magmaOf(g, N, f * 2)).toBe(1); expect(R.magmaOf(g, N, f * 9)).toBe(3); g.best = f * 2.1; expect(R.magmaOf(g, N, f * 2)).toBe(0); expect(R.magmaOf(g, N, f * 9)).toBe(2); expect(R.nextMagma(g, N)).toBe(f * 4); });
  it('makes stoking lift the next eruption and then go cold, unless Embers keeps some', () => { at(3); g.pile.chickens = 100; const cold = R.heightOf(g, N); g.heat = 200; expect(R.heightOf(g, N)).toBeGreaterThan(cold * 1.3); const h = structuredClone(g); h.gifts.embers = 1; R.erupt(g, N); R.erupt(h, N); expect(g.heat).toBe(0); expect(h.heat).toBeCloseTo(200 * N.gifts.embers.power); });
  it('never gives back more than half with Aftershock', () => { g.homes.chickens = 10; g.gifts.startle = 3; g.pile.chickens = 20; expect(R.erupt(g, N)!.again.chickens).toBe(10); g.pile.chickens = 1e6; expect(R.erupt(g, N)!.again.chickens).toBe(10 * N.gifts.startle.power * 3); });
  it('each machine changes the one thing it says', () => {
    g.homes.chickens = 5; g.pile.chickens = 1000; const was = [R.rate(g, N, 'chickens'), R.heightOf(g, N), R.ashOf(g, N)];
    for (const [i, m] of (['feeder', 'bellows', 'sieve'] as const).entries()) { const h = structuredClone(g); h.machines[m] = 1; [R.rate(h, N, 'chickens'), R.heightOf(h, N), R.ashOf(h, N)].forEach((x, j) => expect(x / was[j]).toBeCloseTo(i === j ? N.machines[m].power : 1, 2)); }
  });
  it('takes only real numbers', () => { expect(withChanges({ 'sky.kite.height': 99 }).sky[1].height).toBe(99); expect(() => withChanges({ 'sky.moon.height': 9 })).toThrow(); expect(() => withChanges({ 'start.ash': -1 })).toThrow(); });
});

describe('the coop loop: choices are real', () => {
  const ways = WAYS.map((p) => playOut(N, p)), times = ways.map((r) => r.minutes), best = Math.min(...times), other = (name: string) => playOut(N, OTHERS.find((p) => p.name.startsWith(name))!, best * 2);
  it('has three ways to play that finish within 15% of each other, in 20 to 30 minutes', () => { expect(ways.every((r) => r.over)).toBe(true); expect(Math.max(...times) / best).toBeLessThan(1.15); expect(best).toBeGreaterThan(20); expect(Math.max(...times)).toBeLessThan(30); });
  it('has them really play differently', () => { expect(ways[0].hold).toBeLessThan(ways[1].hold * 0.7); expect(ways[1].hold).toBeLessThan(ways[2].hold * 0.7); });
  it('has no purchase that is a must: without any one, the best way takes at most half as long again', () => { for (const t of THINGS) expect(without(N, [t]) / best, t).toBeLessThan(1.5); });
  it('is slower with everyone on one job, or erupting non-stop', () => { for (const p of ['Everyone herds', 'Everyone stokes', 'Erupts every 6 seconds']) expect(other(p).minutes / best, p).toBeGreaterThan(1.5); });
  it('is hopeless without buying', () => { const r = other('Buys one coop'); expect(r.over).toBe(false); expect(r.broke.length).toBeLessThan(5); });
});

describe('the coop loop: the page', () => {
  it('keeps everything in a save, and pays for an eruption that was cut short', () => {
    G.restart(MOMENTS.Cows(N)); const before = structuredClone(G.play.g); G.save(); G.restart(); G.load(); expect(G.play.g).toEqual(before);
    expect(G.erupt()).toBe(true); const r = G.play.show!.report; G.save(); G.restart(); G.load(); expect([G.play.g.ash, G.play.g.magma, G.play.g.broken]).toEqual([before.ash + r.back + r.prize, before.magma + r.magma, before.broken + r.broke.length]);
  });
  it('keeps growing during an eruption, and pays once', () => { G.play.g.homes.chickens = 1; G.play.g.pile.chickens = 10; G.erupt(); for (let i = 0; i < 200; i++) G.step(0.05); expect(G.play.g.ash).toBe(20); expect(G.play.g.pile.chickens).toBeCloseTo(10, 0); expect(G.ashNow()).toBe(20); });
  it('refuses nonsense and mends bad numbers', () => { for (const bad of ['', 'null', '{}', '{"game":"eruption-day-coop","version":2,"g":{"ash":1}}', '{"game":"eruption-day-people","version":99,"g":{"ash":1}}']) expect(G.read(bad)).toBeNull(); expect(G.read('{"game":"eruption-day-people","version":1,"g":{"ash":-5,"sky":["treetops"],"jobs":{"dig":99},"homes":{"chickens":-2}}}')!.g).toMatchObject({ ash: 10, homes: { chickens: 0 }, jobs: { herd: 0, dig: N.joins.people } }); });
  it('has words for everything in every moment', () => { for (const [name, make] of Object.entries(MOMENTS)) { const s = make(N); for (const t of R.thingsOf(N)) expect(W.does(s, N, t), `${name} ${t}`).not.toMatch(/NaN|undefined|Infinity/); for (const j of R.jobsOf(N)) expect(W.doing(s, N, j)).not.toMatch(/NaN|undefined/); } for (const s of N.sky) { expect(SKY[s.id]?.broke, s.id).toBeTruthy(); expect(W.gained(N, s.id)).toMatch(/join/); } });
});

describe('the people version: saves', () => {
  it('opens a real save from the first version of it', () => { kept.set(G.SAVE, readFileSync('tests/saves/people-v1.json', 'utf8')); G.load(); expect(G.play.g).toMatchObject({ broken: 4, homes: { chickens: 22, goats: 9 }, magma: 2, huts: 2 }); expect(G.play.did).toEqual(['chickens', 'erupt']); expect(G.play.played).toBe(300); });
  it('puts a save it cannot read aside, and never touches the older versions', () => {
    const others = { 'eruption-day-new-1': 'village', 'eruption-day-new-ash-1': 'ash', 'eruption-day-sandbox-2': 'first' }; for (const [k, v] of Object.entries(others)) kept.set(k, v); kept.set(G.SAVE, '{broken'); G.load(); G.save();
    expect(kept.get(G.ASIDE)).toBe('{broken'); for (const [k, v] of Object.entries(others)) expect(kept.get(k)).toBe(v); expect(kept.size).toBe(5);
  });
});

describe('the people version: first steps', () => {
  const finish: Record<string, () => void> = {
    chickens: () => { G.buy('chickens'); }, erupt: () => { G.play.g.pile.chickens = 20; G.erupt(); }, more: () => { G.buy('chickens'); }, break: () => { G.play.g.pile.chickens = 60; G.erupt(); }, dig: () => { G.move('dig', 1); },
    machine: () => { G.play.g.stone = 1000; G.buy('sieve'); }, choose: () => { G.play.g.pile.chickens = 9; G.erupt(); }, gift: () => { G.play.g.broken = 2; G.play.g.magma = 1; G.buy('startle'); }, stoke: () => { G.play.g.broken = 3; R.settle(G.play.g, N); G.move('stoke', 1); },
  };
  const rest = () => { for (let i = 0; i < 400; i++) G.step(0.05); };
  it('can all be finished by playing, in order, each by the thing it asks for', () => {
    expect(Object.keys(finish)).toEqual(F1.STEPS.map((s) => s.id)); expect(F1.stepNow('ash')!.id).toBe('chickens');
    for (const s of F1.STEPS) { expect(G.play.did, s.id).not.toContain(s.id); finish[s.id](); expect(G.play.did, s.id).toContain(s.id); rest(); } expect(F1.stepNow('ash')).toBeNull();
  });
  it('are never finished by doing nothing, and never stop the game', () => { rest(); expect(G.play.did).toEqual([]); G.buy('chickens'); const n = G.play.did.length; rest(); expect(G.play.did.length).toBe(n); expect(G.play.g.pile.chickens).toBeGreaterThan(15); });
  it('have words and a real button in every moment, on every tab, and can be skipped', () => {
    const page = readFileSync('people.html', 'utf8') + readFileSync('src/next/coop/page/hud.ts', 'utf8');
    for (const make of Object.values(MOMENTS)) for (const tab of ['ash', 'stone', 'magma'] as const) { G.restart(make(N)); for (let i = 0; i < 12; i++) { const s = F1.stepNow(tab); if (!s) break; expect(s.words(tab)).not.toMatch(/undefined|NaN/); expect(s.words(tab).length).toBeLessThan(110); const at = s.at(tab); if (at) expect(page).toContain(at.startsWith('#') ? `id="${at.slice(1)}"` : at.slice(1).split('=')[0]); G.did(s.id); } expect(F1.stepNow(tab)).toBeNull(); }
  });
  it('are remembered, and start again with a new game', () => { G.buy('chickens'); G.save(); G.load(); expect(G.play.did).toEqual(['chickens']); G.restart(); expect(F1.stepNow('ash')!.id).toBe('chickens'); });
});

it('keeps its colors in look.ts, its rules free of graphics, and its test scene out of the live game', () => {
  for (const f of readdirSync('src/next/coop/page')) expect(readFileSync(`src/next/coop/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
  for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/coop/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
  const main = readFileSync('src/next/coop/page/main.ts', 'utf8'); expect(main).not.toMatch(/import .*from '\.\/panel'/); expect(main).toContain("if (TEST) void import('./panel')"); for (const f of ['ash.html', 'before.html', 'old.html']) expect(readFileSync('.dockerignore', 'utf8')).toContain(`!${f}`);
});
