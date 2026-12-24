/** The new game's page: its own save, its own numbers file, and nothing of it in the public build. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import * as R from '../src/next/rules';
import { asText, numbers, withChanges } from '../src/next/numbers';

const kept = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } } });
const P = await import('../src/next/page/app'), { app } = P;
const { SITUATIONS } = await import('../src/next/page/situations'), words = await import('../src/next/page/words'), Lay = await import('../src/next/page/layout');
beforeEach(() => { kept.clear(); app.N = P.cut(numbers()); P.restart(); });
const finish = () => { while (app.show) P.step(0.25); };

describe('the beach', () => {
  const N = numbers(), at = (broken: number) => { const g = R.newGame(N); R.build(g, N, 'corn', 0); g.broken = broken; g.plots[0]!.pile = 40; return g; };
  it('opens on the Island, and not before', () => {
    for (const [broken, n] of [[N.beach.opens - 1, 0], [N.beach.opens, N.beach.pieces]]) { const g = at(broken); R.erupt(g, N); expect(g.fallout).toHaveLength(n); }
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

describe('the page', () => {
  it('keeps its save apart from the live game, and brings it back exactly', () => {
    kept.set('eruption-day-sandbox-2', 'the live save'); kept.set('eruption-day-tuning-2', 'the live numbers');
    P.restart(SITUATIONS['The Island opens'](app.N), 1234, ['a line'], ['erupt']); const g = structuredClone(app.g); P.save(); P.restart(); P.load();
    expect(app.g).toEqual(g); expect([app.played, app.log, [...app.done]]).toEqual([1234, ['a line'], ['erupt']]);
    P.startOver(); expect(kept.get('eruption-day-sandbox-2')).toBe('the live save'); expect(kept.get('eruption-day-tuning-2')).toBe('the live numbers');
    const live = readFileSync('src/game/app.ts', 'utf8') + readFileSync('src/game/run-log.ts', 'utf8') + readFileSync('src/test-scene/panel.ts', 'utf8');
    for (const k of Object.values(P.KEYS)) expect(live).not.toContain(`'${k}'`);
  });
  it('opens a save from before near misses counted', () => {
    P.restart(SITUATIONS['The Island opens'](app.N)); const { knocks: _k, climbs: _c, ...old } = structuredClone(app.g);
    kept.set(P.KEYS.game, JSON.stringify({ g: old, played: 60, log: [], done: [] })); P.load(); expect(app.g).toEqual({ ...old, knocks: 0, climbs: 0 });
  });
  it('puts a save it can’t read aside instead of losing it', () => {
    for (const bad of ['{', '{"g":{"ash":"lots"},"played":1}', '{"g":null}']) { kept.set(P.KEYS.game, bad); P.load(); expect(app.g.eruptions).toBe(0); expect(kept.get(P.KEYS.before)).toBe(bad); }
  });
  it('starting over keeps the last game once', () => { P.restart(SITUATIONS['Biggest crowd'](app.N)); P.save(); const was = kept.get(P.KEYS.game); P.startOver(); expect(kept.get(P.KEYS.before)).toBe(was); });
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
    expect(words.SKY).toHaveLength(app.N.sky.length); app.N.sky.forEach((_, i) => { const g = SITUATIONS['New game'](app.N); g.broken = i + 1; g.bigOnes = 1; g.villagers = Array.from({ length: i + 1 }, () => ({ job: null, skill: 0, other: null })); expect(words.gifts(g, app.N, i).length, words.SKY[i].the).toBeGreaterThan(0); });
  });
  it('gives every plot its own place, on both layouts', () => {
    for (const wide of [true, false]) { Lay.useWide(wide); for (let i = 0; i < app.N.start.mostPlots; i++) { const p = Lay.plotAt(i); expect(Lay.plotUnder(p.x, p.z, app.N.start.mostPlots)).toBe(i); } }
  });
  it('saves numbers in the data file’s own layout, and only good ones', () => {
    const text = readFileSync('src/next/numbers.json', 'utf8').replace(/\r\n/g, '\n'); expect(asText(numbers())).toBe(text);
    expect(JSON.parse(asText(withChanges({ 'things.corn.size': 3 }))).things.corn.size).toBe(3); expect(() => withChanges({ 'things.corn.size': -1 })).toThrow();
  });
  it('is not linked from the front page, and is built apart from it', () => {
    expect(readFileSync('index.html', 'utf8')).not.toContain('next'); expect(readFileSync('vite.config.ts', 'utf8')).not.toContain('next.html'); expect(readFileSync('next.html', 'utf8')).toContain('Early version');
  });
  it('keeps every color in look.ts, and the look apart from the rules', () => {
    const files = readdirSync('src/next/page').filter((f) => f !== 'look.ts'); expect(files.length).toBeGreaterThan(8);
    for (const f of files) { const text = readFileSync(`src/next/page/${f}`, 'utf8'); expect(text, f).not.toMatch(/['"\s:(]#[0-9a-f]{3,8}['";\s),]|rgba?\(|hsla?\(|0x[0-9a-f]{6}/i); expect(text, f).not.toMatch(/['"]\.\.\/\.\.\/(theme|style)/); }
    for (const f of ['rules.ts', 'numbers.ts']) expect(readFileSync(`src/next/${f}`, 'utf8'), f).not.toMatch(/from ['"](three|.*page)/);
  });
});
