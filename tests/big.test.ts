/** The Big One: its rules, what it keeps and takes, how long it takes to get back, its first steps, its save and saves from the version before, and that it leaves the older versions alone. */
import { readFileSync, readdirSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OTHERS, playOut, WAYS } from '../sim/big/player';
import { numbers, withChanges } from '../src/next/big/numbers';
import * as R from '../src/next/big/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/big/page/game'), W = await import('../src/next/big/page/words'), F1 = await import('../src/next/big/page/first'), { MOMENTS } = await import('../src/next/big/page/panel');
const N = numbers(); let g = R.newGame(N); beforeEach(() => { g = R.newGame(N); kept.clear(); G.restart(); });
const at = (broken: number) => { g.broken = broken; R.settle(g, N); return g; };

describe('the Big One: rules', () => {
  it('starts with just enough ash for a coop, and nothing to erupt', () => { expect(R.canErupt(g, N)).toBe(false); expect(R.buy(g, N, 'chickens')).toBe(true); expect(g.ash).toBe(0); expect(R.buy(g, N, 'chickens')).toBe(false); });
  it('piles chickens up by themselves, and the pile never fills', () => { R.buy(g, N, 'chickens'); R.grow(g, N, 10); expect(R.ready(g, N).chickens).toBe(10); R.grow(g, N, 1e6); expect(R.ready(g, N).chickens).toBe(1000010); });
  it('erupts whenever there is one chicken, and pays only when it has come down', () => { g.homes.chickens = 1; R.grow(g, N, 9.5); const r = R.erupt(g, N)!; expect([r.went.chickens, r.back, g.ash]).toEqual([9, 9, 10]); expect(g.pile.chickens).toBeCloseTo(0.5); R.collect(g, r); expect(g.ash).toBe(19); });
  it('breaks everything it passes, pays each prize once, and brings people', () => { g.pile.chickens = 400; const r = R.erupt(g, N)!; expect(r.broke).toEqual([0, 1]); expect(r.prize).toBe(N.sky[0].prize + N.sky[1].prize); expect(R.people(g, N)).toBe(2 * N.joins.people); expect(g.jobs.herd).toBe(2 * N.joins.people); });
  it('never loses or invents a person when they change jobs', () => { at(3); for (const [j, by] of [['dig', 1], ['dig', 1], ['stoke', 1], ['herd', -1], ['stoke', -1], ['stoke', -1], ['dig', 1], ['herd', 1]] as const) { R.move(g, N, j, by); expect(g.jobs.herd + g.jobs.dig + g.jobs.stoke).toBe(6); expect(Math.min(...Object.values(g.jobs))).toBeGreaterThanOrEqual(0); } at(1); expect(R.move(g, N, 'stoke', 1)).toBe(false); });
  it('gets Stone from digging, and only Stone buys machines', () => { at(1); g.homes.chickens = 5; g.ash = 1e9; g.magma = 99; R.grow(g, N, 60); expect(g.stone).toBe(0); expect(R.canBuy(g, N, 'feeder')).toBe(false); R.move(g, N, 'dig', 1); R.grow(g, N, 500); expect(g.stone).toBeCloseTo(500 * N.jobs.dig.power); expect(R.buy(g, N, 'feeder')).toBe(true); expect(g.ash).toBe(1e9); });
  it('gets no Magma from an ordinary eruption, however high', () => { g.pile.chickens = 1e9; expect(R.erupt(g, N)!.magma).toBe(0); expect(g.magma).toBe(0); });
  it('makes stoking lift the next eruption and then go cold, unless Embers keeps some', () => { at(3); g.pile.chickens = 100; const cold = R.heightOf(g, N); g.heat = 200; expect(R.heightOf(g, N)).toBeGreaterThan(cold * 1.3); const h = structuredClone(g); h.gifts.embers = 1; R.erupt(g, N); R.erupt(h, N); expect(g.heat).toBe(0); expect(h.heat).toBeCloseTo(200 * N.gifts.embers.power); });
  it('never gives back more than half with Aftershock', () => { g.homes.chickens = 10; g.gifts.startle = 1; g.pile.chickens = 20; expect(R.erupt(g, N)!.again.chickens).toBe(10); g.pile.chickens = 1e6; expect(R.erupt(g, N)!.again.chickens).toBe(10 * N.gifts.startle.power); });
  it('each machine changes the one thing it says', () => {
    g.homes.chickens = 5; g.pile.chickens = 1000; const was = [R.rate(g, N, 'chickens'), R.heightOf(g, N), R.ashOf(g, N)];
    for (const [i, m] of (['feeder', 'bellows', 'sieve'] as const).entries()) { const h = structuredClone(g); h.machines[m] = 1; [R.rate(h, N, 'chickens'), R.heightOf(h, N), R.ashOf(h, N)].forEach((x, j) => expect(x / was[j]).toBeCloseTo(i === j ? N.machines[m].power : 1, 2)); }
  });
  it('takes only real numbers', () => { expect(withChanges({ 'sky.kite.height': 99 }).sky[1].height).toBe(99); expect(() => withChanges({ 'sky.moon.height': 9 })).toThrow(); expect(() => withChanges({ 'start.ash': -1 })).toThrow(); });
});

/** Someone about to do their first Big One. */
const ready = () => { Object.assign(g, { ash: 5000, stone: 800, magma: 1, huts: 3, guests: 3, high: 3e5, best: 3e5 }); at(6); Object.assign(g.homes, { chickens: 20, goats: 8, cows: 6 }); Object.assign(g.machines, { feeder: 4, bellows: 3, sieve: 2 }); Object.assign(g.pile, { chickens: 900, goats: 20, cows: 60 }); return g; };
describe('the Big One: what goes in and what stays', () => {
  it('waits for the weather balloon, and then goes higher than an ordinary eruption', () => { at(5); g.homes.chickens = 5; expect(R.canBig(g, N)).toBe(false); expect(R.bigOne(g, N)).toBeNull(); ready(); expect(R.canBig(g, N)).toBe(true); expect(R.bigHeight(g, N)).toBeGreaterThan(R.heightOf(g, N) * 4); });
  it('takes animals, homes, huts, machines, Ash and Stone, and leaves one coop', () => { ready(); const r = R.bigOne(g, N)!; expect(r.had).toMatchObject({ huts: 3, ash: 5000, stone: 800, machines: { feeder: 4 } }); expect(g).toMatchObject({ ash: 0, stone: 0, huts: 0, heat: 0, homes: { chickens: 1, goats: 0, cows: 0 }, machines: { feeder: 0, bellows: 0, sieve: 0 }, pile: { chickens: 0, goats: 0, cows: 0 } }); });
  it('keeps the people, the upgrades, the Magma and the broken sky, with goats and cows open', () => {
    ready(); g.gifts.quiet = 1; const r = R.bigOne(g, N)!; expect(g.broken).toBe(6 + r.broke.length); expect(R.people(g, N)).toBe(g.broken * N.joins.people + 3); expect(Object.values(g.jobs).reduce((a, b) => a + b)).toBe(R.people(g, N)); expect(g.gifts.quiet).toBe(1); expect(g.magma).toBe(1); R.collect(g, r); expect(g.magma).toBe(1 + r.magma);
    for (const t of ['goats', 'cows', 'pianos', 'huts'] as const) expect(R.needs(g, N, t), t).toBeNull(); expect(R.needs(g, N, 'balloons')).toBe('flag');
  });
  it('gives more Magma the higher it goes, and always some', () => { expect(R.magmaOf(N, 1)).toBe(1); let was = 0; for (let h = 1e5; h < 1e13; h *= 10) { const m = R.magmaOf(N, h); expect(m).toBeGreaterThanOrEqual(was); was = m; } expect(was).toBeGreaterThan(20); });
  it('leaves your own old things close by, lowest first, each giving something back', () => {
    ready(); R.collect(g, R.bigOne(g, N)!); const heights = R.goals(g, N).slice(R.passed(g)).map((x) => x.height); expect(g.left.map((x) => x.id)).toEqual(Object.keys(N.left)); expect([...heights].sort((a, b) => a - b)).toEqual(heights); expect(heights[0]).toBeLessThan(100); expect(g.left.at(-1)!.height).toBeCloseTo(3e5, -2);
    for (let i = 1; i < 6; i++) expect(heights[i] / heights[i - 1]).toBeLessThan(10); expect(R.canBig(g, N)).toBe(false); expect(R.next(g, N)!.id).toBe('old-feeder');
    const n = R.people(g, N); g.pile.chickens = 2e5; g.homes.chickens = 1; const broken = g.broken, r = R.erupt(g, N)!; expect(r.broke.length).toBe(6); expect(g.broken).toBe(broken); expect(g.homes.chickens).toBeGreaterThan(1); expect(g.homes.goats).toBeGreaterThan(0); expect(R.people(g, N)).toBe(n + 1); expect(R.canBig(g, N)).toBe(true); expect(R.needs(g, N, 'balloons')).toBeNull();
  });
  it('never stops anyone: straight after it the one coop earns, and huts, homes and machines can all be bought again', () => { ready(); R.collect(g, R.bigOne(g, N)!); let ash = 0; for (let i = 0; i < 40; i++) { R.grow(g, N, 5); const r = R.erupt(g, N); if (r) { R.collect(g, r); ash += r.back; } } expect(ash).toBeGreaterThan(100); expect(g.ash).toBeGreaterThan(R.price(g, N, 'chickens')); });
  it('each upgrade is bought once and does what it says', () => {
    ready(); g.magma = 99; for (const x of R.giftsOf(N)) { const up = N.gifts[x].opens; if (up in N.gifts) expect(R.needs(g, N, x) === null).toBe(g.gifts[up as R.Gift] > 0); expect(R.buy(g, N, x), x).toBe(true); expect(R.buy(g, N, x), x).toBe(false); } expect(R.giftsOf(N).length).toBe(8);
    const off = (x: R.Gift) => { const h = structuredClone(g); h.gifts[x] = 0; return h; }; g.quiet = 60; expect(R.trickle(g, N)).toBeGreaterThan(0); expect(R.trickle(off('vent'), N)).toBe(0); for (const x of ['lake', 'breath'] as const) expect(R.heightOf(g, N)).toBeGreaterThan(R.heightOf(off(x), N) * 1.2); expect(R.ashOf(g, N)).toBeGreaterThan(R.ashOf(off('quiet'), N) * 1.2); expect(R.needs(off('raising'), N, 'barns')).toBe('raising');
    const bare = off('cellar'); R.bigOne(g, N); R.bigOne(bare, N); expect(g.machines.feeder).toBeGreaterThan(0); expect(bare.machines.feeder).toBe(0);
  });
});

describe('the Big One: how long it takes (the simulator)', () => {
  const ways = WAYS.map((p) => playOut(N, p)), best = Math.min(...ways.map((r) => r.minutes)), other = (name: string) => playOut(N, OTHERS.find((p) => p.name.startsWith(name))!, best * 3);
  it('comes first after 12 to 15 minutes, however you play', () => { for (const r of ways) { expect(r.over).toBe(true); expect(r.runs[0].minutes).toBeGreaterThanOrEqual(12); expect(r.runs[0].minutes).toBeLessThanOrEqual(15); } });
  it('is back above the old record in about a third of the time, with two new things to launch by then', () => { for (const r of ways) { const [a, b] = r.runs; expect(b.back / a.minutes).toBeGreaterThan(0.2); expect(b.back / a.minutes).toBeLessThan(0.4); expect(b.firsts).toEqual(expect.arrayContaining(['pianos', 'balloons'])); } });
  it('never goes more than five minutes with nothing new', () => { for (const r of ways) expect(r.gap).toBeLessThan(5); });
  it('is worth doing, but not over and over', () => { expect(other('Never does').minutes / best).toBeGreaterThan(1.4); expect(other('Big One whenever').minutes / best).toBeGreaterThan(1.05); });
  it('is hopeless without buying', () => { const r = other('Buys one coop'); expect(r.over).toBe(false); expect(r.broke.length).toBeLessThan(5); });
});

describe('the Big One: the page', () => {
  it('keeps everything in a save, and pays for an eruption that was cut short', () => {
    G.restart(MOMENTS.Cows(N)); const before = structuredClone(G.play.g); G.save(); G.restart(); G.load(); expect(G.play.g).toEqual(before);
    expect(G.erupt()).toBe(true); const r = G.play.show!.report; G.save(); G.restart(); G.load(); expect([G.play.g.ash, G.play.g.magma, G.play.g.broken]).toEqual([before.ash + r.back + r.prize, before.magma + r.magma, before.broken + r.broke.length]);
  });
  it('keeps a Big One in the save, and pays for one that was cut short', () => { G.restart(MOMENTS['First Big One'](N)); const magma = G.play.g.magma; expect(G.bigOne()).toBe(true); const r = G.play.show!.report, now = structuredClone(G.play.g); expect(G.play.g.magma).toBe(magma); G.save(); G.restart(); G.load(); expect(G.play.g).toEqual({ ...now, magma: magma + r.magma }); });
  it('keeps growing during an eruption, and pays once', () => { G.play.g.homes.chickens = 1; G.play.g.pile.chickens = 10; G.erupt(); for (let i = 0; i < 200; i++) G.step(0.05); expect(G.play.g.ash).toBe(20); expect(G.play.g.pile.chickens).toBeCloseTo(10, 0); expect(G.ashNow()).toBe(20); });
  it('refuses nonsense and mends bad numbers', () => { for (const bad of ['', 'null', '{}', '{"game":"eruption-day-coop","version":1,"g":{"ash":1}}', '{"game":"eruption-day-big","version":99,"g":{"ash":1}}']) expect(G.read(bad)).toBeNull(); expect(G.read('{"game":"eruption-day-big","version":1,"g":{"ash":-5,"sky":["treetops"],"jobs":{"dig":99},"homes":{"chickens":-2}}}')!.g).toMatchObject({ ash: 10, homes: { chickens: 0 }, jobs: { herd: 0, dig: N.joins.people } }); });
  it('has words for everything in every moment', () => { for (const [name, make] of Object.entries(MOMENTS)) { const s = make(N); for (const t of R.thingsOf(N)) expect(W.does(s, N, t), `${name} ${t}`).not.toMatch(/NaN|undefined|Infinity/); for (const j of R.jobsOf(N)) expect(W.doing(s, N, j)).not.toMatch(/NaN|undefined/); } for (const s of N.sky) { expect(W.SKY[s.id]?.broke, s.id).toBeTruthy(); expect(W.gained(N, s.id)).toMatch(/join/); } for (const id of Object.keys(N.left)) expect(W.SKY[id]?.broke, id).toBeTruthy(); });
});

describe('the Big One: saves', () => {
  const people = readFileSync('tests/saves/people-v1.json', 'utf8');
  it('opens a real save from its first version', () => { kept.set(G.SAVE, readFileSync('tests/saves/big-v1.json', 'utf8')); G.load(); expect(G.play.g).toMatchObject({ bigs: 1, down: 3, guests: 5, magma: 7, gifts: { startle: 1 } }); expect(G.play.g.left.length).toBe(6); });
  it('carries on from the people version, and leaves that save as it was', () => { kept.set(G.PEOPLE, people); G.load(); expect(G.play.g).toMatchObject({ broken: 4, homes: { chickens: 22, goats: 9 }, magma: 2, huts: 2, guests: 2, bigs: 0 }); expect(R.people(G.play.g, N)).toBe(4 * N.joins.people + 2); expect(R.needs(G.play.g, N, 'startle')).toBeNull(); G.buy('chickens'); G.save(); expect(kept.get(G.PEOPLE)).toBe(people); G.load(); expect(G.play.g.homes.chickens).toBeGreaterThanOrEqual(22); });
  it('gives a finished people game more to do, and pays back upgrades that are now bought once', () => {
    const s = JSON.parse(people); s.g.sky = N.sky.slice(0, 10).map((x) => x.id); s.g.gifts = { startle: 3, embers: 1, quiet: 0 }; s.g.magma = 1; s.g.huts = 9; kept.set(G.PEOPLE, JSON.stringify(s)); G.load(); const h = G.play.g;
    expect(h.gifts).toMatchObject({ startle: 1, embers: 1, quiet: 0 }); expect(h.magma).toBe(1 + 3 + 2); expect(R.isOver(h, N)).toBe(false); expect(R.canBig(h, N)).toBe(true); expect(R.people(h, N)).toBe(10 * N.joins.people + 9); const r = R.bigOne(h, N)!; R.collect(h, r); expect(R.people(h, N)).toBe(h.broken * N.joins.people + 9);
  });
  it('puts a save it cannot read aside, and never touches the older versions', () => {
    const others = { 'eruption-day-new-1': 'village', 'eruption-day-new-ash-1': 'ash', 'eruption-day-new-people-1': 'people', 'eruption-day-sandbox-2': 'first' }; for (const [k, v] of Object.entries(others)) kept.set(k, v); kept.set(G.SAVE, '{broken'); G.load(); G.save();
    expect(kept.get(G.ASIDE)).toBe('{broken'); for (const [k, v] of Object.entries(others)) expect(kept.get(k)).toBe(v); expect(kept.size).toBe(6);
  });
});

describe('the Big One: first steps', () => {
  const finish: Record<string, () => void> = {
    chickens: () => { G.buy('chickens'); }, erupt: () => { G.play.g.pile.chickens = 20; G.erupt(); }, more: () => { G.buy('chickens'); }, break: () => { G.play.g.pile.chickens = 60; G.erupt(); }, dig: () => { G.move('dig', 1); },
    machine: () => { G.play.g.stone = 1000; G.buy('sieve'); }, choose: () => { G.play.g.pile.chickens = 9; G.erupt(); }, big: () => { const p = G.play.g; p.broken = 6; p.homes.chickens = 9; R.settle(p, N); G.bigOne(); }, gift: () => { G.play.g.broken = 7; G.play.g.magma = 2; G.buy('startle'); }, stoke: () => { G.play.g.broken = 7; R.settle(G.play.g, N); G.move('stoke', 1); },
  };
  const rest = () => { for (let i = 0; i < 400; i++) G.step(0.05); };
  it('can all be finished by playing, in order, each by the thing it asks for', () => {
    expect(Object.keys(finish)).toEqual(F1.STEPS.map((s) => s.id)); expect(F1.stepNow('ash')!.id).toBe('chickens');
    for (const s of F1.STEPS) { expect(G.play.did, s.id).not.toContain(s.id); finish[s.id](); expect(G.play.did, s.id).toContain(s.id); rest(); } expect(F1.stepNow('ash')).toBeNull();
  });
  it('are never finished by doing nothing, and never stop the game', () => { rest(); expect(G.play.did).toEqual([]); G.buy('chickens'); const n = G.play.did.length; rest(); expect(G.play.did.length).toBe(n); expect(G.play.g.pile.chickens).toBeGreaterThan(15); });
  it('have words and a real button in every moment, on every tab, and can be skipped', () => {
    const page = readFileSync('index.html', 'utf8') + readFileSync('src/next/big/page/hud.ts', 'utf8');
    for (const make of Object.values(MOMENTS)) for (const tab of ['ash', 'stone', 'magma'] as const) { G.restart(make(N)); for (let i = 0; i < 12; i++) { const s = F1.stepNow(tab); if (!s) break; expect(s.words(tab)).not.toMatch(/undefined|NaN/); expect(s.words(tab).length).toBeLessThan(110); const at = s.at(tab); if (at) expect(page).toContain(at.startsWith('#') ? `id="${at.slice(1)}"` : at.slice(1).split('=')[0]); G.did(s.id); } expect(F1.stepNow(tab)).toBeNull(); }
  });
  it('are remembered, and start again with a new game', () => { G.buy('chickens'); G.save(); G.load(); expect(G.play.did).toEqual(['chickens']); G.restart(); expect(F1.stepNow('ash')!.id).toBe('chickens'); });
});

it('keeps its colors in look.ts, its rules free of graphics, and its test scene out of the live game', () => {
  for (const f of readdirSync('src/next/big/page')) expect(readFileSync(`src/next/big/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
  for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/big/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
  const main = readFileSync('src/next/big/page/main.ts', 'utf8'); expect(main).not.toMatch(/import .*from '\.\/panel'/); expect(main).toContain("if (TEST) void import('./panel')"); for (const f of ['people.html', 'ash.html', 'before.html', 'old.html']) expect(readFileSync('.dockerignore', 'utf8')).toContain(`!${f}`);
});
