/** The new game's page: its own save, its own numbers file, and nothing of it in the public build. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import * as R from '../src/next/rules';
import { asText, numbers, withChanges } from '../src/next/numbers';

const kept = new Map<string, string>(); let full = false;
Object.assign(globalThis, { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { if (full) throw new Error('full'); kept.set(k, v); }, removeItem: (k: string) => { kept.delete(k); }, key: (i: number) => [...kept.keys()][i] ?? null, get length() { return kept.size; } } });
const F = await import('../src/next/page/format'), Live = await import('../src/game/format');
const P = await import('../src/next/page/app'), { app } = P;
const { KEPT } = await import('../src/next/page/store'), { readSave, SAVE_VERSION, toText, Unreadable, noAside } = await import('../src/next/save');
const { SITUATIONS } = await import('../src/next/page/situations'), words = await import('../src/next/page/words'), Lay = await import('../src/next/page/layout');
const aside = (why: string) => [...kept].filter(([k]) => k.startsWith(KEPT) && k.endsWith(`.${why}`)).map(([, v]) => v);
beforeEach(() => { kept.clear(); full = false; app.N = P.cut(numbers()); P.restart(); });
const dice = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const finish = () => { while (app.show) P.step(0.25); };

describe('the beach', () => {
  const N = numbers(), at = (broken: number) => { const g = R.newGame(N); R.build(g, N, 'corn', 0); g.broken = broken; g.plots[0]!.pile = 40; return g; };
  it('opens on the Island, and not before', () => {
    for (const [broken, n] of [[R.nth(N, N.beach.opens) - 1, 0], [R.nth(N, N.beach.opens), N.beach.pieces]]) { const g = at(broken); R.erupt(g, N); expect(g.fallout).toHaveLength(n); }
  });
  it('pays once for each thing picked up, waits however long you take, and is replaced by the next eruption', () => {
    const g = at(8); R.erupt(g, N); const lying = [...g.fallout]; R.tick(g, N, 36000); expect(g.fallout).toEqual(lying);
    const had = g.ash; for (const f of lying) { expect(R.pickUp(g, N, f.spot)).toEqual(f); expect(R.pickUp(g, N, f.spot)).toBeNull(); }
    expect(g.ash).toBe(had + lying.reduce((n, f) => n + f.ash, 0)); expect(g.ash).toBeGreaterThan(had); expect(g.fallout).toEqual([]);
    R.erupt(g, N); expect(g.fallout).toHaveLength(N.beach.pieces);
  });
  it('gives a seed that ripens the plot furthest behind', () => {
    const g = at(8); g.ash = 500; R.build(g, N, 'chickens', 1); R.erupt(g, N); g.plots[0]!.spots.fill(1);
    R.pickUp(g, N, g.fallout.find((f) => f.what === 'seed')!.spot); expect(R.ready(g.plots[1]!)).toBe(N.things.chickens.slots);
  });
});

describe('saves', () => {
  const N = P.cut(numbers()), real = () => readdirSync('tests/saves').filter((f) => f.startsWith('next-v')), text = (f: string) => readFileSync(`tests/saves/${f}`, 'utf8');
  it('opens a real save of every version, with nothing lost', () => {
    for (let v = 0; v <= SAVE_VERSION; v++) expect(real().some((f) => f.startsWith(`next-v${v}-`)), `a real save of version ${v}`).toBe(true);
    for (const f of real()) {
      const o = readSave(text(f), N), was = JSON.parse(text(f)); expect(o.lost, f).toEqual([]); expect(o.g.broken, f).toBe(was.g.broken ?? was.g.sky.length); expect(o.g.broken).toBeGreaterThan(4);
      const { broken: _b, hits: _h, sky: _s, aim: _a, ...rest } = was.g; expect(o.g, f).toMatchObject(rest); expect([o.played, o.log, o.done]).toEqual([was.played, was.log, was.done]);
      expect(readSave(toText(o, N), N)).toMatchObject({ g: o.g, lost: [] }); for (let i = 0; i < 50; i++) R.tick(o.g, N, 5); expect(R.erupt(o.g, N)).not.toBeNull();
    }
  });
  it('puts a thing that near misses had lowered back at its own height, and keeps the hits on it', () => {
    const s = { ...game(), g: SITUATIONS['Falls just short'](N) }; R.erupt(s.g, N); const old = JSON.parse(toText(s, N)); old.version = 2; old.g.aim.knocks = 3; expect(R.needs(readSave(JSON.stringify(old), N).g, N)).toBe(N.sky[s.g.broken].height);
    old.version = 1; delete old.g.aim.knocks; delete old.g.climbs; expect(readSave(JSON.stringify(old), N).g).toEqual({ ...s.g, climbs: 0 });
  });
  it('keeps a copy from before a change of format', () => { const old = text(real().find((f) => f.startsWith('next-v0-'))!); kept.set(P.KEYS.game, old); expect(P.load()).toBeNull(); expect(aside('v0')).toEqual([old]); });
  const game = () => ({ g: SITUATIONS['The Island opens'](N), played: 9, log: [], done: [], aside: noAside() });
  it('survives new things, upgrades and targets', () => {
    const more = structuredClone(N) as typeof N, s = game(); s.g.hits = 0;
    Object.assign(more.shop, { bellows: { ...N.shop.heat } }); Object.assign(more.tree, { extra: { ...N.tree.hotter } }); Object.assign(more.things, { ducks: { ...N.things.chickens } });
    more.sky.splice(2, 0, { ...N.sky[1], id: 'bird', name: 'A bird', villager: 1 }); more.sky.push({ ...N.sky[9], id: 'later' });
    const o = readSave(toText(s, N), more); expect(o.lost).toEqual([]); expect(o.g.broken).toBe(s.g.broken + 1); expect(more.sky[o.g.broken].id).toBe(N.sky[s.g.broken].id); expect(o.g.villagers).toHaveLength(s.g.villagers.length + 1);
    expect((o.g.shop as Record<string, number>).bellows).toBe(0); expect(o.g.plots).toEqual(s.g.plots); expect(o.g.tree).toEqual(s.g.tree);
  });
  it('carries what it doesn’t know, says so once, and gives it back when it can', () => {
    const less = structuredClone(N) as typeof N, s = game(); s.g.tree = ['swipe', 'field']; s.g.shop.soil = 3;
    delete (less.things as Partial<typeof less.things>).haystacks; delete (less.tree as Partial<typeof less.tree>).field; delete (less.shop as Partial<typeof less.shop>).soil; less.sky.splice(1, 1);
    const o = readSave(toText(s, N), less); expect(o.lost).toEqual(['1 plot', '2 upgrades']); expect(o.g.broken).toBe(s.g.broken - 1); expect(o.g.tree).toEqual(['swipe']);
    const again = readSave(toText(o, less), less); expect(again.lost).toEqual([]);
    const home = readSave(toText(again, less), N); expect(home.g.broken).toBe(s.g.broken); expect(home.g.tree).toEqual(['swipe', 'field']); expect(home.g.shop).toEqual(s.g.shop); expect(home.g.villagers).toHaveLength(s.g.villagers.length);
  });
  it('fills in what’s missing, and never opens a game the rules can’t play', () => {
    const roll = dice(7), whole = JSON.parse(toText(game(), N)); let opened = 0;
    for (let i = 0; i < 400; i++) {
      const s = structuredClone(whole), at = roll() < 0.3 ? s : s.g, keys = Object.keys(at), k = keys[Math.floor(roll() * keys.length)], v = [undefined, null, 'x', -5, [], {}, [null], [{}], 1e9][Math.floor(roll() * 9)];
      if (v === undefined) delete at[k]; else at[k] = v;
      try { const o = readSave(JSON.stringify(s), N); opened++; R.tick(o.g, N, 30); R.build(o.g, N, 'corn', 0); R.erupt(o.g, N); R.bigOne(o.g, N); expect(Number.isFinite(o.g.ash) && Number.isFinite(o.g.best), k).toBe(true); expect(readSave(toText(o, N), N).lost).toEqual([]); } catch (e) { expect(e, `${k} = ${JSON.stringify(v)}`).toBeInstanceOf(Unreadable); }
    }
    expect(opened).toBeGreaterThan(200);
  });
});

describe('the page', () => {
  it('keeps its save apart from the live game, and brings it back exactly', () => {
    kept.set('eruption-day-sandbox-2', 'the live save'); kept.set('eruption-day-tuning-2', 'the live numbers');
    P.restart(SITUATIONS['The Island opens'](app.N), 1234, ['a line'], ['erupt']); const g = structuredClone(app.g); P.save(); P.restart(); P.load();
    expect(app.g).toEqual(g); expect([app.played, app.log, [...app.done]]).toEqual([1234, ['a line'], ['erupt']]);
    P.startOver(); expect(kept.get('eruption-day-sandbox-2')).toBe('the live save'); expect(kept.get('eruption-day-tuning-2')).toBe('the live numbers');
    const live = readFileSync('src/game/app.ts', 'utf8') + readFileSync('src/game/run-log.ts', 'utf8') + readFileSync('src/test-scene/panel.ts', 'utf8');
    for (const k of Object.values(P.KEYS)) expect(live).not.toContain(`'${k}'`);
  });
  it('keeps a save it can’t read, tells the player, and never writes over an earlier one', () => {
    const bads = ['{', '{"g":{"ash":"lots"},"played":1}', '{"g":null}', '7'];
    for (const bad of bads) { kept.set(P.KEYS.game, bad); expect(P.load()).toEqual({ what: 'stuck', why: 'broken', safe: true }); expect(app.g.eruptions).toBe(0); P.save(); }
    expect(aside('unreadable').sort()).toEqual([...bads].sort());
  });
  it('keeps a save from a newer build, and offers it back once it can be opened', () => {
    P.restart(SITUATIONS['The Island opens'](app.N), 5000); P.save(); const n = app.g.broken, good = kept.get(P.KEYS.game)!, newer = JSON.stringify({ ...JSON.parse(good), version: SAVE_VERSION + 1 });
    kept.set(P.KEYS.game, newer); expect(P.load()).toMatchObject({ what: 'stuck', why: 'newer', safe: true }); expect(aside('unreadable')).toEqual([newer]); P.save();
    // Later, a build that can read it.
    const at = [...kept.keys()].find((k) => k.endsWith('unreadable'))!; kept.set(at, good); const told = P.load(); expect(told).toMatchObject({ what: 'back', played: 5000, broken: n });
    if (told?.what === 'back') told.go(); expect(app.g.broken).toBe(n); expect(aside('swapped')).toHaveLength(1); expect(aside('offered')).toEqual([good]); expect(P.load()).toBeNull(); expect(app.g.broken).toBe(n);
  });
  it('never writes over a save it could neither read nor keep, and notices a browser that won’t store', () => {
    kept.set(P.KEYS.game, '{'); full = true; expect(P.load()).toMatchObject({ what: 'stuck', safe: false }); full = false; P.save(); expect(kept.get(P.KEYS.game)).toBe('{');
    kept.clear(); P.load(); full = true; P.save(); expect(P.saving.ok).toBe(false); full = false; P.save(); expect(P.saving.ok).toBe(true);
  });
  it('never lets one tab write over another’s game', () => {
    P.restart(SITUATIONS['Biggest crowd'](app.N), 10); kept.clear(); P.save(); const mine = kept.get(P.KEYS.game)!, other = JSON.stringify({ ...JSON.parse(mine), played: 77 });
    kept.set(P.KEYS.game, other); app.played = 20; P.save(); expect(P.saving.elsewhere).toBe(true); expect(kept.get(P.KEYS.game)).toBe(other);
    expect(P.choose(true)).toBe(true); expect([JSON.parse(kept.get(P.KEYS.game)!).played, P.saving.elsewhere]).toEqual([20, false]); expect(aside('swapped')).toEqual([other]); P.save(); expect(P.saving.elsewhere).toBe(false);
    kept.set(P.KEYS.game, other); P.save(); expect(P.choose(false)).toBe(true); expect(app.played).toBe(77); expect(aside('swapped').map((t) => JSON.parse(t).played).sort()).toEqual([20, 77]);
    kept.set(P.KEYS.game, mine); P.save(); full = true; expect(P.choose(true)).toBe(false); full = false; P.save(); expect(kept.get(P.KEYS.game)).toBe(mine); P.load();
  });
  it('starting over keeps the last three games', () => {
    for (let i = 1; i <= 5; i++) { P.restart(SITUATIONS['Biggest crowd'](app.N), i); P.startOver(); expect(app.g.eruptions).toBe(0); }
    expect(aside('over').map((t) => JSON.parse(t).played).sort()).toEqual([3, 4, 5]);
  });
  it('saves an eruption even if the page closes during the show, and pays it once', () => {
    P.restart(SITUATIONS['Ready for the first eruption'](app.N)); P.blow(false); const after = structuredClone(app.g); P.load(); expect(app.g).toEqual(after); expect(app.show).toBeNull();
  });
  it('opens the mountain after a Big One, and only then', () => {
    P.restart(SITUATIONS['First Big One ready'](app.N)); P.blow(false); finish(); expect(app.tree).toBe(false);
    P.restart(SITUATIONS['First Big One ready'](app.N)); expect(P.blow(true)).toBe(true); finish(); expect([app.tree, app.g.bigOnes, app.g.plots.length]).toEqual([true, 1, app.N.start.plots]);
  });
  it('walks the chief to whatever the player points at, and picks up what they pass', () => {
    P.restart(SITUATIONS['The Island opens'](app.N)); const n = app.g.fallout.length; P.step(1); expect(app.g.fallout).toHaveLength(n);
    app.chief.to = 99; for (let i = 0; i < 40; i++) P.step(0.1); app.chief.to = -99; for (let i = 0; i < 80; i++) P.step(0.1); expect(app.g.fallout).toEqual([]); expect(app.pops).toHaveLength(n);
  });
  it('ends with the spy satellite, and nothing can be thrown in after', () => {
    P.restart(SITUATIONS['One eruption from the end'](app.N)); expect(P.blow(false)).toBe(true); finish(); expect(R.isOver(app.g, app.N)).toBe(true); expect(P.blow(false)).toBe(false);
  });
  it('has moments that all load, with every villager and plot in order', () => {
    for (const [name, make] of Object.entries(SITUATIONS)) { const g = make(app.N); expect(P.sound(g, app.N), name).toBe(true); const at = g.plots.flatMap((p) => (p && p.villager !== null ? [p.villager] : [])); expect(new Set(at).size, name).toBe(at.length); }
  });
  it('has words for everything', () => {
    for (const t of R.thingsOf(app.N)) expect(words.THING[t].name).toBeTruthy(); for (const n of R.nodesOf(app.N)) expect(words.NODE[n].does(app.N.tree[n].power)).not.toMatch(/NaN|undefined/);
    for (const s of R.scalesOf(numbers())) expect(words.PLACE[s], s).toBeTruthy(); for (const s of app.N.sky) expect(words.SKY[s.id], s.id).toBeTruthy(); app.N.sky.forEach((_, i) => { const g = SITUATIONS['New game'](app.N); g.broken = i + 1; g.bigOnes = 1; g.villagers = Array.from({ length: i + 1 }, () => ({ job: null, skill: 0, other: null })); expect(words.gifts(g, app.N, i).length, words.skyOf(app.N, i).the).toBeGreaterThan(0); });
  });
  it('has a drawing for every target a player can reach', async () => {
    Object.assign(globalThis, { document: { documentElement: { style: { setProperty: () => {} } } } }); // look.ts hands its colors to the page
    const { skyThings } = await import('../src/next/page/world/targets'), drawn = skyThings(); for (const s of app.N.sky) expect(drawn[s.id]?.children.length, s.id).toBeGreaterThan(0);
  });
  it('writes heights and counts from a meter to the edge of the universe', () => {
    expect([30, 999.4, 1000, 8900, 384.4e6, 1.5e11, 4e12].map(F.height)).toEqual(['30 m', '999 m', '1 km', '8.9 km', '384,400 km', '150 million km', '4 billion km']);
    expect([4e16, 2.4e22, 4.4e26].map(F.height)).toEqual(['4.2 light years', '2.5 million light years', '46.5 billion light years']);
    expect([7, 99999, 100000, 2.5e6, 3e9, 4.2e12, 1e15, 1e40].map(F.count)).toEqual(['7', '99,999', '100K', '2.5M', '3.0B', '4.2T', '1.0Qa', '10000000000.0No']);
    // The same words as the live game's for anything the first hour can show.
    for (let i = 0; i < 400; i++) { const n = 10 ** (i / 36); expect(F.height(n)).toBe(Live.height(n)); if (n < 9e8) expect(F.count(n)).toBe(Live.count(n)); }
  });
  it('keeps numbers Marz changed before targets had names', () => { kept.set(P.KEYS.numbers, '{"sky.3.height":7000,"things.corn.size":3}'); P.loadNumbers(); expect([app.N.sky[3].height, app.N.things.corn.size]).toEqual([7000, 3]); });
  it('gives every plot its own place, on both layouts', () => {
    for (const wide of [true, false]) { Lay.useWide(wide); for (let i = 0; i < app.N.start.mostPlots; i++) { const p = Lay.plotAt(i); expect(Lay.plotUnder(p.x, p.z, app.N.start.mostPlots)).toBe(i); } }
  });
  it('saves numbers in the data file’s own layout, and only good ones', () => {
    const text = readFileSync('src/next/numbers.json', 'utf8').replace(/\r\n/g, '\n'); expect(asText(numbers())).toBe(text);
    expect(JSON.parse(asText(withChanges({ 'things.corn.size': 3 }))).things.corn.size).toBe(3); expect(() => withChanges({ 'things.corn.size': -1 })).toThrow();
  });
  it('is kept at /before, beside the Big One at the front, the people version at /people, the ash loop at /ash and the first game at /old', () => {
    const front = readFileSync('index.html', 'utf8'), ash = readFileSync('ash.html', 'utf8'), before = readFileSync('before.html', 'utf8'), old = readFileSync('old.html', 'utf8'); expect(front).toContain('/src/next/big/page/main.ts'); const people = readFileSync('people.html', 'utf8'); expect(people).toContain('/src/next/coop/page/main.ts'); expect(people).toContain('noindex'); expect(ash).toContain('/src/next/ash/page/main.ts'); expect(ash).toContain('noindex'); const chain = readFileSync('chain.html', 'utf8'); expect(chain).toContain('/src/next/chain/page/main.ts'); expect(chain).toContain('noindex'); const grow = readFileSync('grow.html', 'utf8'); expect(grow).toContain('/src/next/grow/page/main.ts'); expect(grow).toContain('noindex'); expect(front).toContain('<title>Eruption Day</title>'); expect(front).not.toMatch(/noindex|next\/(ash|coop|chain|grow)|\/src\/main\.ts|\/src\/next\/page/);
    expect(before).toContain('/src/next/page/main.ts'); expect(before).toContain('noindex'); expect(before).not.toMatch(/next\/(ash|coop|big)/);
    expect(old).toContain('/src/main.ts'); expect(old).toContain('noindex'); expect(old).not.toContain('src/next'); expect(readFileSync('vite.config.ts', 'utf8')).not.toMatch(/(old|before|ash|people|chain|grow)\.html/);
  });
  it('keeps every color in look.ts, and the look apart from the rules', () => {
    const files = (readdirSync('src/next/page', { recursive: true }) as string[]).filter((f) => /\.(ts|css)$/.test(f) && f !== 'look.ts'); expect(files.length).toBeGreaterThan(24);
    for (const f of files) { const text = readFileSync(`src/next/page/${f}`, 'utf8'); expect(text, f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i); expect(text, f).not.toMatch(/['"](\.\.\/)+(theme|style|game|core|data)\b/); }
    for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
  });
});

describe('the printed look', () => {
  it('keeps menu words readable: 4.5 to 1 or better', async () => {
    const { look } = await import('../src/next/page/look'), one = (h: string) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const mixed = (a: string, b: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
    const pairs: [string, string, string][] = [['words on paper', look.ink, look.paper], ['quiet words', look.muted, look.paper], ['prices', look.good, look.paper], ['a chosen button', look.paper, look.good], ['Erupt', look.eruptText, look.erupt], ['Erupt when full', look.eruptText, mixed(look.lava, look.erupt, 0.55)], ['the Big One', look.bigText, look.big], ['Magma', look.big, look.paper], ['a resting slab', look.muted, mixed(look.slab, look.plankLight, 0.85)], ['a resting Erupt', look.paper, mixed(look.lava, look.plank, 0.3)], ['Learn, resting', look.ink, look.shut], ['the hint', look.paper, look.ink]];
    for (const [what, a, b] of pairs) { const [hi, lo] = [one(a), one(b)].sort((x, y) => y - x); expect((hi + 0.05) / (lo + 0.05), what).toBeGreaterThanOrEqual(4.5); }
  });
  it('cuts every letter it is asked for, and keeps the real words for screen readers', async () => {
    const { letters } = await import('../src/next/page/letters');
    for (const w of ['Eruption', 'Erupt!', 'The Big One', 'Carry on', 'Your last eruption', '90,000', '1.2Qa', '384,400 km', '4.2 light years']) { const html = letters(w); expect(html, w).toContain('<svg'); expect(html, w).toContain(`<span class="said">${w}</span>`); }
    expect(letters('Pâté <b>')).toBe('Pâté &#60;b&#62;'); // a mark that isn't cut yet falls back to the plain font
  });
});

describe('playing on after the playtest of 24 December', () => {
  const show = (name: string, big = false) => { P.restart(SITUATIONS[name](app.N)); expect(P.blow(big)).toBe(true); return app.show!; };
  it('a press hurries an ordinary eruption, and never a hit, a break or a Big One', () => {
    let s = show('Falls just short'); expect(s.report.hit).toBeNull(); P.hurry(); expect(s.at).toBe(s.seconds * 0.8); finish();
    s = show('About to break the edge of space'); expect(s.report.hit).not.toBeNull(); for (let i = 0; i < 20; i++) { P.hurry(); P.step(0.05); } expect(s.at).toBeCloseTo(1); finish();
    s = show('First Big One ready', true); P.hurry(); expect(s.at).toBe(0);
  });
  it('anything the player can pay for can go on bare land', () => {
    const g = SITUATIONS['Just after a Big One'](app.N); g.ash = 5000; P.restart(g); expect(app.picked).toBeNull(); expect(P.plant('cows', 0)).toBe(true); expect(app.g.plots[0]?.thing).toBe('cows');
    g.plots.fill(null); g.ash = 0; expect(R.buildPrice(g, app.N, 'corn')).toBe(0); P.restart(R.newGame(app.N)); expect(app.picked).toBe('corn');
  });
  it('keeps the last eruption to look at, and forgets it with the game', () => { const s = show('Falls just short'); expect(app.last).toEqual({ big: false, report: s.report }); P.restart(); expect(app.last).toBeNull(); });
  it('zooms round the pointer, and never leaves the island', () => {
    const half = { x: 8, z: 6 }, mid = { x: 1, z: 2 }, at = { x: 3, z: 1 }, z = Lay.zoomTo({ by: 1, x: 0, z: 0 }, 1.5, 2.5, at, mid, half);
    expect(z.by).toBe(1.5); for (const i of ['x', 'z'] as const) expect((at[i] - mid[i] - z[i]) * z.by).toBeCloseTo(at[i] - mid[i]);
    expect(Lay.zoomTo(z, 9, 2.5, at, mid, half).by).toBe(2.5); expect(Lay.zoomTo(z, 0.1, 2.5, at, mid, half)).toMatchObject({ by: 1 }); const home = Lay.zoomTo(z, 0.1, 2.5, at, mid, half); expect(Math.abs(home.x) + Math.abs(home.z)).toBe(0);
    const far = Lay.keepIn({ by: 2, x: 99, z: -99 }, half); expect(far.x).toBeLessThan(half.x); expect(far.z).toBeGreaterThan(-half.z);
  });
});
