/** The Hotter page: its save, time away, first steps and words, and that it leaves every other version alone. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { numbers } from '../src/next/hotter/numbers';
import * as R from '../src/next/hotter/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/hotter/page/game'), W = await import('../src/next/hotter/page/words'), F1 = await import('../src/next/hotter/page/first'), { MOMENTS } = await import('../src/next/hotter/page/panel'), { SHAPES, INK, WORKERS, WRECKS, lump } = await import('../src/next/hotter/page/shapes');
const N = numbers(), { play } = G, rest = () => { for (let i = 0; i < 600; i++) G.step(0.05); };
beforeEach(() => { kept.clear(); G.restart(); });

describe('hotter: saves', () => {
  it('keeps everything', () => { G.restart(MOMENTS['A late mountain'](N), 99, ['a'], ['fuel']); const before = structuredClone(play.g); G.save(); const at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(before); expect([play.played, play.log, play.did]).toEqual([99, ['a'], ['fuel']]); });
  it('opens a real save from its first version, and carries on: it can still build, melt and erupt', () => {
    kept.set(G.SAVE, readFileSync('tests/saves/hotter-v1.json', 'utf8')); G.load(JSON.parse(kept.get(G.SAVE)!).at); const { g } = play; expect(g).toMatchObject({ broken: 2, eruptions: 2, courses: 13 }); expect(g.dig[0]).toBe(2); expect(N.fuels[g.fuel].id).toBe('village'); expect(play.did).toContain('build');
    const within = (can: () => boolean) => { for (let s = 0; s < 1800 && !can(); s += 5) { R.pass(g, N, 5); R.buyFuel(g, N, g.fuel, 1); } return can(); };
    expect(within(() => R.mostForge(g, N) > 0)).toBe(true); expect(G.forge()).toBe(true); expect(within(() => { R.forge(g, N); return R.canBuild(g, N); })).toBe(true); expect(G.build()).toBe(true); expect(within(() => R.canErupt(g, N))).toBe(true); expect(G.erupt()).toBe(true);
  });
  it('goes by name, so new fuels, materials and things in the sky lose nothing', () => { G.restart(MOMENTS['A late mountain'](N)); G.save(); const was = structuredClone(play.g), s = JSON.parse(kept.get(G.SAVE)!); s.g.ore.glass = 3; s.g.dig.robot = 4; s.g.sky.reverse(); s.g.tree.push('nothing', s.g.tree[0]); expect(G.read(JSON.stringify(s))!.g).toEqual(was); });
  it('refuses nonsense, mends bad numbers, and always leaves a way on', () => {
    for (const bad of ['', 'null', '{}', '{broken', '{"game":"eruption-day-grow","version":1,"g":{"heat":1}}', '{"game":"eruption-day-hotter","version":99,"g":{"heat":1}}']) expect(G.read(bad), bad).toBeNull();
    const g = G.read('{"game":"eruption-day-hotter","version":1,"g":{"heat":-5,"ash":1e999,"fuel":"dragon","on":-3,"sky":["nothing"],"courses":999,"tree":"all"}}')!.g; expect(g).toMatchObject({ heat: 0, ash: 0, broken: 0, fuel: -1, on: 0, tree: [] }); expect(g.courses).toBeLessThanOrEqual(R.mostCourses(N));
    for (let i = 0; i < 40; i++) R.stoke(g, N); expect(R.mostFuel(g, N, 0)).toBeGreaterThan(0);
  });
  it('puts a save it cannot read aside, and never touches another version’s', () => {
    const others = { 'eruption-day-new-1': 'village', 'eruption-day-new-ash-1': 'ash', 'eruption-day-new-people-1': 'people', 'eruption-day-new-big-1': 'big', 'eruption-day-new-chain-1': 'chain', 'eruption-day-new-grow-1': 'grow', 'eruption-day-sandbox-2': 'first' }; for (const [k, v] of Object.entries(others)) kept.set(k, v); kept.set(G.SAVE, '{broken'); G.load(); G.save();
    expect(kept.get(G.ASIDE)).toBe('{broken'); for (const [k, v] of Object.entries(others)) expect(kept.get(k)).toBe(v); expect(kept.size).toBe(9); expect(G.SAVE).toBe('eruption-day-new-hotter-1');
  });
  it('an eruption cut short is already paid for, and cannot be set off twice', () => { G.restart(MOMENTS['Before the first eruption'](N)); expect(G.erupt()).toBe(true); expect(G.erupt()).toBe(false); const now = structuredClone(play.g), at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(now); expect(play.g.broken).toBe(1); });
  it('a press never skips the break or the wreck, and hurries only the lava cooling', () => { G.restart(MOMENTS['Before the first eruption'](N)); G.erupt(); const s = play.show!; G.step(1); G.hurry(); expect(s.at).toBe(1); while (s.at / s.seconds < N.show.lava) G.step(0.05); const at = s.at; G.hurry(); expect(s.at).toBe(at); while (s.at / s.seconds < N.show.lava + 0.15) G.step(0.05); G.hurry(); expect(s.at / s.seconds).toBeCloseTo(0.94); rest(); expect(play.show).toBeNull(); expect(play.news!.broke).toBe(0); });
  it('the log to copy says how things stand, then every choice in order', () => { G.restart(MOMENTS['A forge choice'](N)); G.send(2); G.forge(); G.dig(1); G.save(); const lines = G.logText().split('\n'); expect(lines[1]).toMatch(/^Now: .* heat its walls hold.* ash/); expect(lines.slice(2)).toEqual(play.log); expect(play.log.length).toBeGreaterThan(1); expect(G.logText()).not.toMatch(/undefined|NaN/); });
});

describe('hotter: time away', () => {
  it('burns and digs while it is closed exactly as the rules say, once, and never past what the walls hold', () => { G.restart(MOMENTS['Iron from the plane'](N)); const at = play.wall, open = structuredClone(play.g); G.save(); R.away(open, N, 8 * 3600); G.restart(); G.load(at + 8 * 3.6e6); expect(play.g.heat).toBeCloseTo(open.heat, -1); play.g.ore.forEach((n, m) => expect(n).toBeCloseTo(open.ore[m], 3)); expect(play.g.heat).toBeLessThanOrEqual(R.holds(play.g, N)); expect(play.back!.seconds).toBeCloseTo(8 * 3600); const g = structuredClone(play.g); G.load(at + 8 * 3.6e6); expect(play.g).toEqual(g); });
  it('never spends, builds or erupts for you', () => { G.restart(MOMENTS['Before the Moon'](N)); const { eruptions, courses, on, fuel, ash, broken } = play.g; G.catchUp(play.wall + 30 * 86400e3); expect(play.g).toMatchObject({ eruptions, courses, on, fuel, ash, broken }); });
  it('gives the full-speed minute once an absence, however many pieces it comes in', () => { const one = MOMENTS['A late mountain'](N), whole = 1980; one.heat = 0; R.away(one, N, whole); G.restart(MOMENTS['A late mountain'](N)); play.g.heat = 0; let at = play.wall; play.hid = true; for (let i = 0; i < 66; i++) { at += 30000; G.catchUp(at); } play.g.ore.forEach((n, m) => expect(n).toBeCloseTo(one.ore[m], 3)); expect(play.g.heat / one.heat).toBeCloseTo(1, 6); });
  it('a clock set back costs nothing and gives nothing', () => { G.restart(MOMENTS['A forge choice'](N)); const g = structuredClone(play.g); G.catchUp(play.wall - 1e9); expect(play.g).toEqual(g); });
  it('stops when everything is broken', () => { G.restart(MOMENTS['The end'](N)); const g = structuredClone(play.g); G.catchUp(play.wall + 1e8); rest(); expect(play.g).toEqual(g); });
});

describe('hotter: first steps', () => {
  const at = (m: string) => { const { did } = play; G.restart(MOMENTS[m](N), 0, [], did); };
  const finish: Record<string, () => void> = {
    stoke: () => { G.stoke(); }, fuel: () => { play.g.heat = 50; G.send(0); }, dig: () => { G.dig(0); }, build: () => { play.g.ore[0] = 1e3; G.build(); }, hotter: () => { play.g.courses = 5; play.g.heat = R.holds(play.g, N); G.send(1); },
    erupt: () => { at('Before the first eruption'); G.erupt(); }, digger: () => { G.hire(0); }, tree: () => { play.g.magma = 99; G.grow(N.tree.find((t) => !t.needs)!.id); }, forge: () => { at('A forge choice'); G.forge(); }, leave: () => { G.did('leave'); },
  };
  it('can all be finished by playing, in order, each by the thing it asks for', () => { expect(Object.keys(finish)).toEqual(F1.STEPS.map((s) => s.id)); expect(F1.stepNow()!.id).toBe('stoke'); for (const s of F1.STEPS) { expect(play.did, s.id).not.toContain(s.id); finish[s.id](); expect(play.did, s.id).toContain(s.id); rest(); } expect(F1.stepNow()).toBeNull(); });
  it('are never finished by doing nothing', () => { rest(); expect(play.did).toEqual([]); G.stoke(); const n = play.did.length; rest(); expect(play.did.length).toBe(n); });
  it('the first try cannot end in defeat: stoking alone always sends the first hay', () => { for (let i = 0; i < 200 && R.mostFuel(play.g, N, 0) < 1; i++) G.stoke(); expect(G.send(0)).toBe(true); });
  it('have words and a real button in every moment, and can be skipped', () => {
    const page = readFileSync('hotter.html', 'utf8') + readFileSync('src/next/hotter/page/hud.ts', 'utf8');
    for (const [name, make] of Object.entries(MOMENTS)) { G.restart(make(N)); for (let i = 0; i < 14; i++) { const s = F1.stepNow(); if (!s) break; expect(s.words(), name).not.toMatch(/undefined|NaN/); expect(s.words().length, s.id).toBeLessThan(110); const at = s.at(); if (at) expect(page, at).toContain(at.startsWith('#') ? `id="${at.slice(1).split(' ')[0]}"` : at.slice(1).split(/[=\]]/)[0]); G.did(s.id); } expect(F1.stepNow(), name).toBeNull(); }
  });
});

describe('hotter: words and shapes', () => {
  it('has a shape, an icon and words for everything', async () => {
    const { icon } = await import('../src/next/page/hud/icons'), { skyThings } = await import('../src/next/page/world/targets'), drawn = skyThings();
    for (const f of N.fuels) { expect(SHAPES[f.id]().attributes.position.count, f.id).toBeGreaterThan(20); expect(icon(W.ICON[f.id], ''), f.id).toContain('<svg'); expect(W.FUEL[f.id].many, f.id).toBeTruthy(); }
    for (const d of N.diggers) { expect(WORKERS[d.id]().attributes.position.count, d.id).toBeGreaterThan(20); expect(icon(W.ICON[d.id], ''), d.id).toContain('<svg'); } expect(lump().attributes.position.count).toBeGreaterThan(8);
    for (const m of N.materials) { expect(icon(W.ICON[m.id], ''), m.id).toContain('<svg'); expect(INK[m.id], m.id).toBeDefined(); }
    for (const [i, s] of N.sky.entries()) { expect(W.SKY[s.id]?.broke, s.id).toBeTruthy(); expect(drawn[W.art(s.id)]?.children.length, s.id).toBeGreaterThan(0); expect(icon(W.art(s.id), ''), s.id).toContain('<svg'); if (i < N.sky.length - 1) { expect(WRECKS[s.id]().attributes.position.count, s.id).toBeGreaterThan(20); expect(W.gives(N, i), s.id).toMatch(/^New: /); } }
    for (const t of N.tree) expect(W.treeDoes(N, t.id), t.id).not.toMatch(/undefined|NaN/);
  });
  it('opens every moment in the test scene as a game the rules accept', () => { for (const [name, make] of Object.entries(MOMENTS)) { const g = make(N); R.pass(g, N, 60); for (const x of [g.heat, g.ash, R.holds(g, N), ...g.ore, ...g.old]) expect(Number.isFinite(x), name).toBe(true); expect(W.volcanoName(g, N), name).toBeTruthy(); if (name.startsWith('Before')) expect(R.reaches(make(N), N), name).toBe(true); } expect(R.mostForge(MOMENTS['A forge choice'](N), N), 'something to melt').toBeGreaterThan(0); expect(R.mostFuel(MOMENTS['A forge choice'](N), N, 3), 'or something to send').toBeGreaterThan(0); });
  it('keeps every number short', () => { for (let e = 0; e < 60; e += 0.07) expect(W.count(10 ** e).length, String(e)).toBeLessThanOrEqual(8); });
  it('keeps its colors in look.ts, its rules free of graphics, and its test scene out of the live game', () => {
    for (const f of readdirSync('src/next/hotter/page')) expect(readFileSync(`src/next/hotter/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
    for (const f of ['rules.ts', 'numbers.ts', 'names.ts']) expect(readFileSync(`src/next/hotter/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
    const main = readFileSync('src/next/hotter/page/main.ts', 'utf8'); expect(main).not.toMatch(/import .*from '\.\/panel'/); expect(main).toContain("if (TEST) void import('./panel')");
  });
});
