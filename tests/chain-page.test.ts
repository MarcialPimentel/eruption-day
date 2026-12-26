/** The one-chain page: its save, time away, first steps and words, and that it leaves every other version alone. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { numbers } from '../src/next/chain/numbers';
import * as R from '../src/next/chain/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/chain/page/game'), W = await import('../src/next/chain/page/words'), F1 = await import('../src/next/chain/page/first'), { MOMENTS } = await import('../src/next/chain/page/panel'), { SHAPES, LAYER } = await import('../src/next/chain/page/shapes');
const N = numbers(), { play } = G, rest = () => { for (let i = 0; i < 400; i++) G.step(0.05); };
beforeEach(() => { kept.clear(); G.restart(); });

describe('the one chain: saves', () => {
  it('keeps everything', () => { G.restart(MOMENTS['The Moon'](N), 99, ['a'], ['chicken']); play.g.breed[2] = 3; play.g.keep[5] = 2; play.g.fast[6] = 1; const before = structuredClone(play.g); G.save(); const at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(before); expect([play.played, play.log, play.did]).toEqual([99, ['a'], ['chicken']]); });
  it('opens a real save from its first version', () => {
    kept.set(G.SAVE, readFileSync('tests/saves/chain-v1.json', 'utf8')); G.load(1766700000000); expect(play.g).toMatchObject({ broken: 4, reached: 5 }); expect(play.g.breed[2]).toBe(1); expect(play.g.rows[R.bottom(play.g, N)]).toBeGreaterThan(0); expect(play.did).toContain('row');
  });
  it('a game from the first version, with its older and dearer gifts, carries on to the end', () => {
    kept.set(G.SAVE, readFileSync('tests/saves/chain-v1.json', 'utf8')); G.load(1766700000000); const g = play.g, ash = g.ash; expect(ash).toBe(45); expect(R.canGive(g, N, 4)).toBe(true); g.keep[1] = 2; expect(R.room(g, N, 1)).toBeGreaterThan(0);
    for (let i = 0; i < 60000 && !R.isOver(g, N); i++) { for (let k = R.open(g, N) - 1; k >= R.bottom(g, N); k--) if (R.most(g, N, k) >= Math.max(1, g.rows[k] * 0.25)) R.buy(g, N, k); if (R.reaches(g, N)) R.erupt(g, N); R.pass(g, N, 60); } expect(R.isOver(g, N)).toBe(true); expect(g.breed[2]).toBe(1);
  });
  it('goes by name, so new rows and new things in the sky lose nothing', () => {
    G.restart(MOMENTS['Four rows'](N)); G.save(); const was = structuredClone(play.g), s = JSON.parse(kept.get(G.SAVE)!); s.g.rows.dragon = 7; delete s.g.breed.blackhole; s.g.sky.reverse(); const g = G.read(JSON.stringify(s))!.g; expect(g.rows).toEqual(was.rows); expect(g.breed).toEqual(was.breed); expect(g.broken).toBe(was.broken);
  });
  it('refuses nonsense, mends bad numbers, and always leaves a way on', () => {
    for (const bad of ['', 'null', '{}', '{broken', '{"game":"eruption-day-big","version":1,"g":{"heat":1}}', '{"game":"eruption-day-chain","version":99,"g":{"heat":1}}']) expect(G.read(bad), bad).toBeNull();
    const g = G.read('{"game":"eruption-day-chain","version":1,"g":{"heat":-5,"ash":1e999,"rows":{"chicken":-3},"sky":["nothing"],"had":["blackhole"]}}')!.g; expect(g).toMatchObject({ heat: N.start.heat, ash: 0, broken: 0 }); expect(g.reached).toBeLessThanOrEqual(R.open(g, N)); expect(R.most(g, N, 0)).toBeGreaterThan(0);
    const later = G.read('{"game":"eruption-day-chain","version":1,"g":{"heat":0,"eruptions":9,"sky":["treetops","kite","clouds","mountain","jet"]}}')!.g; expect(later.rows[R.bottom(later, N)]).toBe(N.start.rows);
  });
  it('puts a save it cannot read aside, and never touches another version’s', () => {
    const others = { 'eruption-day-new-1': 'village', 'eruption-day-new-ash-1': 'ash', 'eruption-day-new-people-1': 'people', 'eruption-day-new-big-1': 'big', 'eruption-day-sandbox-2': 'first' }; for (const [k, v] of Object.entries(others)) kept.set(k, v); kept.set(G.SAVE, '{broken'); G.load(); G.save();
    expect(kept.get(G.ASIDE)).toBe('{broken'); for (const [k, v] of Object.entries(others)) expect(kept.get(k)).toBe(v); expect(kept.size).toBe(7);
  });
  it('a press hurries an eruption that breaks nothing, keeps its Ash, and never hurries a break', () => {
    G.hurry(); expect(play.show).toBeNull(); G.restart(MOMENTS['Ready to erupt'](N)); G.erupt(); expect(play.show!.report.broke).not.toBeNull(); G.step(1); G.hurry(); expect(play.show!.at).toBe(1); rest();
    play.g.rows[R.bottom(play.g, N)] = 400; expect(G.erupt()).toBe(true); expect(play.show!.report.broke).toBeNull(); const ash = play.g.ash; G.step(0.2); G.hurry(); expect(play.show!.at).toBe(0.2);
    G.step(0.8); G.hurry(); expect(play.show!.at).toBeCloseTo(play.show!.seconds * 0.8); G.hurry(); G.step(play.show!.seconds * 0.2 + 0.01); expect(play.show).toBeNull(); expect(play.g.ash).toBe(ash); expect(play.news).toEqual([]);
  });
  it('the log to copy says how things stand, then every choice in order', () => {
    G.restart(); expect(G.logText()).toMatch(/nothing yet\. Gifts: none\./); G.restart(MOMENTS['Four rows'](N)); play.g.ash = 100; G.give(1, 'breed'); G.give(2, 'keep'); G.buy(3); const lines = G.logText().split('\n');
    expect(lines[1]).toMatch(/^Now: .* heat, \d+ ash, .*chickens.*Gifts: Coop Breed 1, Farm Keep 1\.$/); expect(lines.slice(2)).toEqual(play.log); expect(lines.slice(2).join()).toMatch(/gave breed.*gave keep.*bought/);
  });
  it('an eruption cut short is already paid for', () => { G.restart(MOMENTS['Ready to erupt'](N)); expect(G.erupt()).toBe(true); expect(G.erupt()).toBe(false); const now = structuredClone(play.g); const at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(now); expect(play.g.broken).toBe(1); });
});

describe('the one chain: time away', () => {
  it('grows while it is closed exactly as it would have open, once', () => {
    G.restart(MOMENTS['Four rows'](N)); const at = play.wall, open = structuredClone(play.g); G.save(); R.pass(open, N, 8 * 3600); G.restart(); G.load(at + 8 * 3.6e6);
    expect(play.g.heat).toBeCloseTo(open.heat, -3); expect(play.g.rows).toEqual(open.rows); expect(play.back!.seconds).toBeCloseTo(8 * 3600); expect(play.back!.rows[0].k).toBeGreaterThan(play.back!.rows.at(-1)!.k); const heat = play.g.heat; G.load(at + 8 * 3.6e6); expect(play.g.heat).toBe(heat);
  });
  it('a clock set back costs nothing and gives nothing, and a short look away says nothing', () => { G.restart(MOMENTS['Four rows'](N)); const g = structuredClone(play.g), at = play.wall; G.catchUp(at - 1e9); expect(play.g).toEqual(g); G.catchUp(at - 1e9 + 20000); expect(play.back).toBeNull(); expect(play.g.heat).toBeGreaterThan(g.heat); });
  it('stops when everything is broken', () => { G.restart(MOMENTS['The end'](N)); const g = structuredClone(play.g); G.catchUp(play.wall + 1e8); rest(); expect(play.g).toEqual(g); });
});

describe('the one chain: first steps', () => {
  const finish: Record<string, () => void> = {
    chicken: () => { G.buy(0); }, more: () => { play.g.heat = 50; G.buy(0); }, erupt: () => { play.g.rows[0] = N.sky[0].pile * 1.1; G.erupt(); }, row: () => { play.g.rows[0] = 1e4; play.g.heat = 1e4; G.buy(1); }, gift: () => { play.g.ash = 50; G.give(0, 'breed'); },
    fast: () => { play.g.heat = 1e7; G.speed(0); }, choose: () => { play.g.rows[0] = 400; G.erupt(); }, leave: () => { play.g.broken = 4; G.did('leave'); },
  };
  it('can all be finished by playing, in order, each by the thing it asks for', () => { expect(Object.keys(finish)).toEqual(F1.STEPS.map((s) => s.id)); expect(F1.stepNow()!.id).toBe('chicken'); for (const s of F1.STEPS) { expect(play.did, s.id).not.toContain(s.id); finish[s.id](); expect(play.did, s.id).toContain(s.id); rest(); } expect(F1.stepNow()).toBeNull(); });
  it('are never finished by doing nothing', () => { rest(); expect(play.did).toEqual([]); G.buy(0); const n = play.did.length; rest(); expect(play.did.length).toBe(n); });
  it('have words and a real button in every moment, and can be skipped', () => {
    const page = readFileSync('chain.html', 'utf8') + readFileSync('src/next/chain/page/hud.ts', 'utf8');
    for (const [name, make] of Object.entries(MOMENTS)) { G.restart(make(N)); for (let i = 0; i < 12; i++) { const s = F1.stepNow(); if (!s) break; expect(s.words(), name).not.toMatch(/undefined|NaN/); expect(s.words().length, s.id).toBeLessThan(110); const at = s.at(); if (at) expect(page).toContain(at.startsWith('#') ? `id="${at.slice(1)}"` : at.slice(1).split('=')[0]); G.did(s.id); } expect(F1.stepNow(), name).toBeNull(); }
  });
});

describe('the one chain: words and shapes', () => {
  it('has a shape, a layer, an icon and words for every row, and words and a drawing for everything in the sky', async () => {
    const { icon } = await import('../src/next/page/hud/icons'), { skyThings } = await import('../src/next/page/world/targets'), drawn = skyThings();
    expect(LAYER).toHaveLength(N.rows.length); for (const r of N.rows) { expect(SHAPES[r.id]().attributes.position.count, r.id).toBeGreaterThan(20); expect(icon(W.ICON[r.id], ''), r.id).toContain('<svg'); }
    for (const [i, s] of N.sky.entries()) { expect(W.SKY[s.id]?.broke, s.id).toBeTruthy(); expect(drawn[s.id]?.children.length, s.id).toBeGreaterThan(0); expect(icon(s.id, ''), s.id).toContain('<svg'); expect(W.opened(N, i) + W.packed(N, i)).not.toMatch(/undefined/); }
    for (const make of Object.values(MOMENTS)) { const g = make(N); N.rows.forEach((_, k) => { expect(W.makes(g, N, k)).not.toMatch(/NaN|undefined|∞/); expect(W.keeps(g, N, k)).not.toMatch(/NaN/); }); }
  });
  it('keeps every number short, from one to the last launch and past it', () => {
    expect([0, 7.9, 999, 1000, 9999, 12345, 999999, 1e6, 1.5e15, 1.3e20, 1e30, 1e33].map(W.count)).toEqual(['0', '7', '999', '1K', '9.99K', '12.3K', '999K', '1M', '1.5Qa', '130Qi', '1No', '1Dc']);
    for (let e = 0; e < 90; e += 0.07) expect(W.count(10 ** e).length, String(e)).toBeLessThanOrEqual(8); expect(W.few(0.0042)).toBe('0.004');
  });
  it('shows the whole chain up to the black hole, and a hundred nights past it, in words that fit', () => {
    const g = MOMENTS['Biggest heaps'](N); for (let i = 0; i < 100; i++) R.pass(g, N, 14 * 3600);
    N.rows.forEach((_, k) => { for (const w of [W.count(g.rows[k]), W.count(R.fastPrice(g, N, k)), W.count(R.price(N, k).heat)]) { expect(w).not.toMatch(/NaN|∞|undefined/); expect(w.length).toBeLessThanOrEqual(8); } expect(W.makes(g, N, k)).not.toMatch(/NaN|∞/); }); expect(W.count(g.heat).length).toBeLessThanOrEqual(8);
  });
  it('keeps its colors in look.ts, its rules free of graphics, and its test scene out of the live game', () => {
    for (const f of readdirSync('src/next/chain/page')) expect(readFileSync(`src/next/chain/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
    for (const f of ['rules.ts', 'numbers.ts', 'names.ts']) expect(readFileSync(`src/next/chain/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
    const main = readFileSync('src/next/chain/page/main.ts', 'utf8'); expect(main).not.toMatch(/import .*from '\.\/panel'/); expect(main).toContain("if (TEST) void import('./panel')"); expect(readFileSync('.dockerignore', 'utf8')).toContain('!chain.html');
  });
});
