/** The grow-the-volcano page: its save, time away, first steps and words, and that it leaves every other version alone. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { numbers } from '../src/next/grow/numbers';
import * as R from '../src/next/grow/rules';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
const G = await import('../src/next/grow/page/game'), W = await import('../src/next/grow/page/words'), F1 = await import('../src/next/grow/page/first'), { MOMENTS } = await import('../src/next/grow/page/panel'), { SHAPES, INK, digger, lump } = await import('../src/next/grow/page/shapes');
const N = numbers(), { play } = G, rest = () => { for (let i = 0; i < 600; i++) G.step(0.05); };
beforeEach(() => { kept.clear(); G.restart(); });

describe('grow the volcano: saves', () => {
  it('keeps everything', () => { G.restart(MOMENTS['Iron peak'](N), 99, ['a'], ['chicken']); play.g.bombs = [3, 4]; play.g.run = 77; const before = structuredClone(play.g); G.save(); const at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(before); expect([play.played, play.log, play.did]).toEqual([99, ['a'], ['chicken']]); });
  it('opens a real save from its first version', () => {
    kept.set(G.SAVE, readFileSync('tests/saves/grow-v1.json', 'utf8')); G.load(JSON.parse(kept.get(G.SAVE)!).at); expect(play.g).toMatchObject({ broken: 4, wide: 6, tall: 6 }); expect(play.g.dig[0]).toBe(12); expect(play.g.ore[1]).toBe(30); expect(play.did).toContain('build');
  });
  it('opens every kept save under today\'s numbers and carries on: it can still erupt, build and forge', () => {
    for (const file of readdirSync('tests/saves').filter((f) => f.startsWith('grow-'))) {
      kept.clear(); kept.set(G.SAVE, readFileSync(`tests/saves/${file}`, 'utf8')); G.load(JSON.parse(kept.get(G.SAVE)!).at); const { g } = play, forge = N.materials.findIndex((m, i) => R.forged(N, i) && R.opened(g, N, m.opens) && i >= R.nextMaterial(g, N));
      // Nobody is left waiting long: within half an hour of the game's time each of the three can be done, buying what there is Heat for on the way.
      const within = (can: () => boolean) => { for (let s = 0; s < 1800 && !can(); s += 10) { R.pass(g, N, 10); for (let k = N.rows.length - 1; k >= 0; k--) R.buy(g, N, 'rows', k); } return can(); };
      expect(within(() => R.canErupt(g, N)), `${file} erupts`).toBe(true); expect(G.erupt(), file).toBe(true); rest();
      expect(within(() => R.canBuild(g, N)), `${file} builds`).toBe(true); expect(G.build(), file).toBe(true);
      if (forge >= 0) { expect(within(() => R.mostForge(g, N, forge) >= 1), `${file} forges`).toBe(true); expect(G.forge(forge), file).toBe(true); }
    }
  });
  it('goes by name, so new rows, materials and things in the sky lose nothing', () => {
    G.restart(MOMENTS['Iron peak'](N)); G.save(); const was = structuredClone(play.g), s = JSON.parse(kept.get(G.SAVE)!); s.g.rows.dragon = 7; s.g.ore.glass = 3; s.g.sky.reverse(); s.g.tree.push('nothing', s.g.tree[0]); const g = G.read(JSON.stringify(s))!.g; expect(g).toEqual(was);
  });
  it('refuses nonsense, mends bad numbers, and always leaves a way on', () => {
    for (const bad of ['', 'null', '{}', '{broken', '{"game":"eruption-day-chain","version":1,"g":{"heat":1}}', '{"game":"eruption-day-grow","version":99,"g":{"heat":1}}']) expect(G.read(bad), bad).toBeNull();
    const g = G.read('{"game":"eruption-day-grow","version":1,"g":{"heat":-5,"ash":1e999,"rows":{"chicken":-3},"sky":["nothing"],"wide":999,"tall":-2,"bombs":["x",-1,5],"tree":"all"}}')!.g; expect(g).toMatchObject({ heat: 0, ash: 0, broken: 0, tall: 0, bombs: [5], tree: [] }); expect(g.wide).toBe(N.body.each * N.materials.length); expect(g.rows[0]).toBe(0);
    for (let i = 0; i < 40; i++) R.stoke(g, N); expect(R.most(g, N, 'rows', 0)).toBeGreaterThan(0);
  });
  it('puts a save it cannot read aside, and never touches another version’s', () => {
    const others = { 'eruption-day-new-1': 'village', 'eruption-day-new-ash-1': 'ash', 'eruption-day-new-people-1': 'people', 'eruption-day-new-big-1': 'big', 'eruption-day-new-chain-1': 'chain', 'eruption-day-sandbox-2': 'first' }; for (const [k, v] of Object.entries(others)) kept.set(k, v); kept.set(G.SAVE, '{broken'); G.load(); G.save();
    expect(kept.get(G.ASIDE)).toBe('{broken'); for (const [k, v] of Object.entries(others)) expect(kept.get(k)).toBe(v); expect(kept.size).toBe(8); expect(G.SAVE).toBe('eruption-day-new-grow-1');
  });
  it('a press hurries an eruption that breaks nothing, and never one that breaks something or a Big One', () => {
    G.hurry(); expect(play.show).toBeNull(); G.restart(MOMENTS['Ready to erupt'](N)); G.erupt(); expect(play.show!.report.broke).not.toBeNull(); G.step(1); G.hurry(); expect(play.show!.at).toBe(1); rest(); expect(play.show).toBeNull();
    play.g.rows[0] = 12; play.g.heat = 30; expect(G.erupt()).toBe(true); expect(play.show!.report.broke).toBeNull(); G.step(0.2); G.hurry(); expect(play.show!.at).toBe(0.2); G.step(0.8); G.hurry(); expect(play.show!.at).toBeCloseTo(play.show!.seconds * 0.8); rest(); expect(play.show).toBeNull();
    G.restart(MOMENTS['Big One ready'](N)); expect(G.bigOne()).toBe(true); G.step(1.5); G.hurry(); expect(play.show!.at).toBe(1.5); rest(); rest(); expect(play.show).toBeNull(); expect(play.g.magma).toBeGreaterThan(0);
  });
  it('the log to copy says how things stand, then every choice in order', () => {
    G.restart(MOMENTS['Rock pile'](N)); G.dig(0); G.build(); G.buy('rows', 0); G.buy('dig', 0); const lines = G.logText().split('\n');
    expect(lines[1]).toMatch(/^Now: .* heat.*, .* ash/); expect(lines.slice(2)).toEqual(play.log); expect(lines.slice(2).join()).toMatch(/built course.*bought.*bought/);
  });
  it('an eruption cut short is already paid for', () => { G.restart(MOMENTS['Ready to erupt'](N)); expect(G.erupt()).toBe(true); expect(G.erupt()).toBe(false); const now = structuredClone(play.g), at = play.wall; G.restart(); G.load(at); expect(play.g).toEqual(now); expect(play.g.broken).toBe(1); });
});

describe('grow the volcano: time away', () => {
  it('grows and digs while it is closed exactly as it would have open, once', () => {
    G.restart(MOMENTS['Rock pile'](N)); const at = play.wall, open = structuredClone(play.g); G.save(); R.away(open, N, 8 * 3600); G.restart(); G.load(at + 8 * 3.6e6);
    expect(play.g.heat).toBeCloseTo(open.heat, -3); expect(play.g.rows).toEqual(open.rows); expect(play.g.ore).toEqual(open.ore); expect(play.back!.seconds).toBeCloseTo(8 * 3600); expect(play.back!.ore.length).toBeGreaterThan(0); const heat = play.g.heat; G.load(at + 8 * 3.6e6); expect(play.g.heat).toBe(heat);
  });
  it('counts the first minute away in full and the rest at the away rate, the mountain\'s rest in full, and says so', () => {
    const slow = { ...N, away: { rate: 0.5, after: 60 } }, a = MOMENTS['Rock pile'](N), b = structuredClone(a), c = structuredClone(a); a.age = b.age = c.age = 0;
    R.away(a, slow, 600); R.pass(b, slow, 60 + 540 / 2); expect(a.heat).toBeCloseTo(b.heat, 6); a.rows.forEach((n, k) => expect(n).toBeCloseTo(b.rows[k], 6)); a.ore.forEach((n, m) => expect(n).toBeCloseTo(b.ore[m], 6)); expect(a.age).toBe(600); expect(b.age).toBe(330);
    R.away(c, slow, 59); const d = MOMENTS['Rock pile'](N); d.age = 0; R.pass(d, slow, 59); expect(c).toEqual(d); expect(R.awayShare(slow, 60)).toBe(1); expect(R.awayShare(slow, 120)).toBeCloseTo(0.75); expect(R.awayShare(slow, 36000)).toBeCloseTo(0.5, 2);
    const was = play.N; play.N = slow; try { G.restart(MOMENTS['Rock pile'](slow)); G.catchUp(play.wall + 600e3); expect(play.back!.share).toBeCloseTo(0.55); expect(G.logText()).toMatch(/AWAY 10:00, at 50% speed after the first 1:00/); } finally { play.N = was; G.restart(); }
  });
  it('gives the full-speed minute once an absence, however many pieces it comes in', () => {
    const whole = 33 * 60, one = MOMENTS['Rock pile'](N); R.away(one, N, whole);
    const same = (why: string, digits = 9) => { expect(play.g.heat / one.heat, why).toBeCloseTo(1, digits); play.g.rows.forEach((n, k) => expect(n / (one.rows[k] || 1), why).toBeCloseTo(one.rows[k] ? 1 : 0, digits)); play.g.ore.forEach((n, m) => expect(n / (one.ore[m] || 1), why).toBeCloseTo(one.ore[m] ? 1 : 0, digits)); expect(play.gone, why).toBeCloseTo(whole, Math.min(6, digits - 1)); };
    // A hidden page that wakes every 64 seconds, as Firefox did in Marz's run. First with nothing between the wake-ups: the same to the last figure.
    G.restart(MOMENTS['Rock pile'](N)); let at = play.wall; const end = at + whole * 1000; while (at < end) { at = Math.min(end, at + 64000); G.catchUp(at); } same('64-second wake-ups');
    // Then with a frame each time it wakes, which is half a second of ordinary time in all: the same to a part in a hundred, and nowhere near the 1.9 times that a fresh minute for every piece would give.
    G.restart(MOMENTS['Rock pile'](N)); at = play.wall; while (at < end) { at = Math.min(end, at + 64000); G.catchUp(at); G.step(0.016); play.wall = at; } same('64-second wake-ups with a frame each', 2);
    // One that wakes every 30 seconds: each piece is under a minute, but the page was hidden.
    G.restart(MOMENTS['Rock pile'](N)); at = play.wall; play.hid = true; for (let i = 0; i < 66; i++) { at += 30000; G.catchUp(at); } same('30-second wake-ups');
    // Hidden, then shut halfway and opened again: still one absence, because it is in the save.
    G.restart(MOMENTS['Rock pile'](N)); at = play.wall; for (let i = 0; i < 15; i++) { at += 64000; G.catchUp(at); } G.save(); expect(JSON.parse(kept.get(G.SAVE)!).gone).toBeCloseTo(960); G.restart(); G.load(at + (whole - 960) * 1000); same('shut halfway');
  });
  it('ends an absence only when the page is really seen again, and then the next one starts afresh', () => {
    G.restart(MOMENTS['Rock pile'](N)); G.catchUp(play.wall + 600e3); expect(play.gone).toBeCloseTo(600); G.step(0.5); expect(play.gone).toBeGreaterThan(0); for (let i = 0; i < 50; i++) G.step(0.05); expect(play.gone).toBe(0); expect(JSON.parse(kept.get(G.SAVE)!).gone).toBe(0);
    const g = structuredClone(play.g); R.away(g, N, 120); G.catchUp(play.wall + 120e3); expect(play.g.heat).toBeCloseTo(g.heat, 6); expect(G.logText()).toMatch(/AWAY 2:00, at 50% speed after the first 1:00/);
    G.catchUp(play.wall + 120e3); expect(G.logText()).toMatch(/AWAY 2:00, at 50% speed: /);
  });
  it('never slows a page that is open and in view, whatever its frames do', () => {
    G.restart(MOMENTS['Rock pile'](N)); const g = structuredClone(play.g); let at = play.wall, t = 0;
    for (let i = 0; i < 40; i++) { for (let k = 0; k < 20; k++) { G.step(0.05); t += 0.05; } play.wall = at; at += 30000; t += 30; G.catchUp(at); } // a second of frames, then a stall of half a minute, forty times
    R.pass(g, N, t); expect(play.g.heat / g.heat).toBeCloseTo(1, 9); play.g.rows.forEach((n, k) => expect(n).toBeCloseTo(g.rows[k], 3)); play.g.ore.forEach((n, m) => expect(n).toBeCloseTo(g.ore[m], 6)); expect(play.gone).toBe(0); expect(play.back).toBeNull(); expect(G.logText()).not.toMatch(/AWAY/);
  });
  it('opens saves from before absences were kept, with none going on', () => { for (const file of readdirSync('tests/saves').filter((f) => f.startsWith('grow-'))) { const text = readFileSync(`tests/saves/${file}`, 'utf8'); expect(JSON.parse(text).gone, file).toBeUndefined(); expect(G.read(text)!.gone, file).toBe(0); } });
  it('never earns less for a longer time away than for a shorter one', () => {
    const gaps = [1, 30, 58, 59, 59.9, 60, 60.1, 61, 62, 90, 120, 600, 1996, 3600, 8 * 3600, 86400, 30 * 86400];
    for (const rate of [N.away.rate, 0.01, 0.5, 1]) for (const moment of ['Rock pile', 'The Moon', 'Steel mountain']) for (const before of [0, 20, 59, 60, 5000]) {
      const M = { ...N, away: { ...N.away, rate } }; let last: R.Game | null = null;
      for (const s of gaps) { const g = MOMENTS[moment](M); R.away(g, M, s, before); if (last) { expect(g.heat, `${moment} ${s}s`).toBeGreaterThanOrEqual(last.heat); g.rows.forEach((n, k) => expect(n, `${moment} ${s}s row ${k}`).toBeGreaterThanOrEqual(last!.rows[k])); g.ore.forEach((n, m) => expect(n, `${moment} ${s}s ore ${m}`).toBeGreaterThanOrEqual(last!.ore[m])); expect(g.age).toBeGreaterThan(last.age); } last = g; }
    }
  });
  it('a clock set back costs nothing and gives nothing, and a short look away says nothing', () => { G.restart(MOMENTS['Rock pile'](N)); const g = structuredClone(play.g), at = play.wall; G.catchUp(at - 1e9); expect(play.g).toEqual(g); G.catchUp(at - 1e9 + 20000); expect(play.back).toBeNull(); expect(play.g.heat).toBeGreaterThan(g.heat); });
  it('writes the first eruption with no time before it, and a course with no wide or tall', () => {
    G.restart(); play.g.rows[0] = 2; play.g.heat = 60; G.erupt(); play.g.broken = 2; play.g.ore[0] = 1e3; G.build(); const log = G.logText();
    expect(log).toMatch(/ERUPTED [^\n]*: 2 chickens/); expect(log).not.toMatch(/ERUPTED [^\n]* after /); expect(log).toMatch(/built course 1, of sand/); expect(log).toMatch(/Volcano: 1 courses/);
  });
  it('never erupts, builds or spends for you', () => { G.restart(MOMENTS['Big One ready'](N)); const g = structuredClone(play.g); G.catchUp(play.wall + 30 * 86400e3); expect([play.g.eruptions, play.g.bigs, play.g.wide, play.g.tall, play.g.ash, play.g.broken]).toEqual([g.eruptions, g.bigs, g.wide, g.tall, g.ash, g.broken]); });
  it('stops when everything is broken', () => { G.restart(MOMENTS['The end'](N)); const g = structuredClone(play.g); G.catchUp(play.wall + 1e8); rest(); expect(play.g).toEqual(g); });
});

describe('grow the volcano: first steps', () => {
  const finish: Record<string, () => void> = {
    stoke: () => { G.stoke(); }, chicken: () => { play.g.heat = 50; G.buy('rows', 0); }, erupt: () => { play.g.rows[0] = 12; play.g.heat = 40; G.erupt(); }, row: () => { play.g.rows[0] = 1e4; play.g.heat = 1e5; G.buy('rows', 1); },
    dig: () => { play.g.broken = 2; G.dig(0); }, build: () => { play.g.ore[0] = 1e3; G.build(); }, pick: () => { play.g.bombs = [4]; G.pick(0); }, digger: () => { play.g.ash = 1e3; G.buy('dig', 0); },
    forge: () => { const m = N.materials.findIndex((_, i) => R.forged(N, i)); play.g.broken = N.sky.length - 1; play.g.heat = 1e30; play.g.ash = 1e9; play.g.ore = play.g.ore.map(() => 1e9); G.forge(m); },
    big: () => { G.restart(MOMENTS['Big One ready'](N), 0, [], play.did); G.bigOne(); }, tree: () => { play.g.magma = 99; G.grow(N.tree.find((t) => !t.needs)!.id); }, leave: () => { G.did('leave'); },
  };
  it('can all be finished by playing, in order, each by the thing it asks for', () => { expect(Object.keys(finish)).toEqual(F1.STEPS.map((s) => s.id)); expect(F1.stepNow()!.id).toBe('stoke'); for (const s of F1.STEPS) { expect(play.did, s.id).not.toContain(s.id); finish[s.id](); expect(play.did, s.id).toContain(s.id); rest(); rest(); } expect(F1.stepNow()).toBeNull(); });
  it('are never finished by doing nothing', () => { rest(); expect(play.did).toEqual([]); G.stoke(); const n = play.did.length; rest(); expect(play.did.length).toBe(n); });
  it('the first try cannot end in defeat: stoking alone always buys the first chicken', () => { for (let i = 0; i < 200 && R.most(play.g, N, 'rows', 0) < 1; i++) G.stoke(); expect(G.buy('rows', 0)).toBe(true); });
  it('have words and a real button in every moment, and can be skipped', () => {
    const page = readFileSync('grow.html', 'utf8') + readFileSync('src/next/grow/page/hud.ts', 'utf8');
    for (const [name, make] of Object.entries(MOMENTS)) { G.restart(make(N)); for (let i = 0; i < 14; i++) { const s = F1.stepNow(); if (!s) break; expect(s.words(), name).not.toMatch(/undefined|NaN/); expect(s.words().length, s.id).toBeLessThan(110); const at = s.at(); if (at) expect(page, at).toContain(at.startsWith('#') ? `id="${at.slice(1)}"` : at.slice(1).split('=')[0]); G.did(s.id); } expect(F1.stepNow(), name).toBeNull(); }
  });
});

describe('grow the volcano: words and shapes', () => {
  it('has a shape, an icon and words for every row, digger and material, and words and a drawing for everything in the sky', async () => {
    const { icon } = await import('../src/next/page/hud/icons'), { skyThings } = await import('../src/next/page/world/targets'), drawn = skyThings();
    for (const r of N.rows) { expect(SHAPES[r.id]().attributes.position.count, r.id).toBeGreaterThan(20); expect(icon(W.ICON[r.id], ''), r.id).toContain('<svg'); expect(W.ROW[r.id].many, r.id).toBeTruthy(); }
    for (const d of N.diggers) { expect(icon(W.ICON[d.id], ''), d.id).toContain('<svg'); expect(W.DIGGER[d.id].many, d.id).toBeTruthy(); } expect(digger().attributes.position.count).toBeGreaterThan(20); expect(lump().attributes.position.count).toBeGreaterThan(8);
    for (const m of N.materials) { expect(icon(W.ICON[m.id], ''), m.id).toContain('<svg'); expect(W.MATERIAL[m.id].name, m.id).toBeTruthy(); expect(INK[m.id], m.id).toBeDefined(); }
    for (const s of N.sky) { expect(W.SKY[s.id]?.broke, s.id).toBeTruthy(); expect(drawn[W.art(s.id)]?.children.length, s.id).toBeGreaterThan(0); expect(icon(W.art(s.id), ''), s.id).toContain('<svg'); }
    for (const t of N.tree) { expect(W.TREE[t.id]?.name, t.id).toBeTruthy(); expect(W.treeDoes(N, t.id), t.id).not.toMatch(/undefined|NaN/); }
  });
  it('opens every moment in the test scene as a game the rules accept, with words that hold', () => {
    for (const [name, make] of Object.entries(MOMENTS)) { const g = make(N); expect(G.read(JSON.stringify({ game: 'eruption-day-grow', version: G.VERSION, g: { heat: 1 } })), name).not.toBeNull(); R.pass(g, N, 60); for (const x of [g.heat, g.ash, R.reach(g, N), R.sizeOf(g, N), R.strength(g, N), ...g.rows, ...g.ore]) expect(Number.isFinite(x), name).toBe(true); N.rows.forEach((_, k) => expect(W.makes(g, N, 'rows', k), name).not.toMatch(/NaN|undefined|∞/)); expect(W.volcanoName(g, N), name).toBeTruthy(); }
  });
  it('keeps every number short', () => { for (let e = 0; e < 60; e += 0.07) expect(W.count(10 ** e).length, String(e)).toBeLessThanOrEqual(8); });
  it('keeps its colors in look.ts, its rules free of graphics, and its test scene out of the live game', () => {
    for (const f of readdirSync('src/next/grow/page')) expect(readFileSync(`src/next/grow/page/${f}`, 'utf8'), f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i);
    for (const f of ['rules.ts', 'numbers.ts', 'names.ts']) expect(readFileSync(`src/next/grow/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
    const main = readFileSync('src/next/grow/page/main.ts', 'utf8'); expect(main).not.toMatch(/import .*from '\.\/panel'/); expect(main).toContain("if (TEST) void import('./panel')");
  });
});
