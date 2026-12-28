/** The one list of versions (server/versions.mjs), and the test scene at /?test, which must never touch a real save. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { asFront, latest, LATEST, VERSIONS } from '../server/versions.mjs';
import { TEST_NAMES, useTestSaves } from '../src/test-page/saves';

const read = (f: string) => readFileSync(f, 'utf8'), scriptOf = (page: string) => /<script type="module" src="\/([^"]+)">/.exec(read(page))?.[1] ?? '';
const NOT_GAMES = ['art.html', 'woodcut.html', 'test.html']; // two mock-ups that are never released, and the test scene

describe('the list of versions', () => {
  it('has every page and every game in the repo', () => {
    expect(readdirSync('.').filter((f) => f.endsWith('.html') && !NOT_GAMES.includes(f)).sort(), 'a page is missing from server/versions.mjs').toEqual(VERSIONS.map((v) => v.page).sort());
    const games = ['src/main.ts', 'src/next/page/main.ts', ...readdirSync('src/next', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `src/next/${d.name}/page/main.ts`).filter((f) => existsSync(f))];
    expect(VERSIONS.map((v) => scriptOf(v.page)).sort(), 'a game is missing from server/versions.mjs').toEqual(games.sort());
  });
  it('gives each its own address, page, save and words, and keeps each address and save players already have', () => {
    for (const k of ['id', 'at', 'page', 'name', 'line', 'save'] as const) expect(new Set(VERSIONS.map((v) => v[k])).size, k).toBe(VERSIONS.length);
    for (const v of VERSIONS) { expect(v.at).toBe(`/${v.id}`); expect(v.line.length).toBeLessThan(110); expect(read(v.page), v.page).toMatch(/name="robots" content="noindex"/); }
    expect(Object.fromEntries(VERSIONS.map((v) => [v.at, v.save]))).toMatchObject({ '/hotter': 'eruption-day-new-hotter-1', '/grow': 'eruption-day-new-grow-1', '/chain': 'eruption-day-new-chain-1', '/big': 'eruption-day-new-big-1', '/people': 'eruption-day-new-people-1', '/ash': 'eruption-day-new-ash-1', '/before': 'eruption-day-new-1', '/old': 'eruption-day-sandbox-2' });
  });
  it('makes the latest the front page: its own page, under the game’s name, open to search engines', () => {
    expect(latest.id).toBe(LATEST); const front = asFront(read(latest.page)); expect(front).toContain('<title>Eruption Day</title>'); expect(front).not.toContain('noindex'); expect(front).toContain(scriptOf(latest.page));
    expect(front.replace(/<title>.*<\/title>/, '')).toBe(read(latest.page).replace(/<meta name="robots"[^>]*>\r?\n/, '').replace(/<title>.*<\/title>/, ''));
  });
  it('has no version that sends players to another', () => {
    for (const v of VERSIONS) { const main = read(scriptOf(v.page)); expect(main, v.id).not.toMatch(/location\.(assign|replace|href)/); expect(read(v.page), v.id).not.toMatch(/<a\b/); for (const o of VERSIONS) expect(main, v.id).not.toMatch(new RegExp(`['"\`]${o.at}['"\`]`)); }
  });
});

describe('the test scene', () => {
  /** A browser's storage, as a class of its own so each test can change it. */
  const browser = () => {
    class Store { kept = new Map<string, string>(); get length() { return this.kept.size; } key(i: number) { return [...this.kept.keys()][i] ?? null; } getItem(k: string) { return this.kept.get(k) ?? null; } setItem(k: string, v: string) { this.kept.set(k, String(v)); } removeItem(k: string) { this.kept.delete(k); } clear() { this.kept.clear(); } }
    return { Store: Store as unknown as { prototype: Storage }, store: new Store() as unknown as Storage & { kept: Map<string, string> } };
  };
  /** A player with a game in every version, their settings, and a game put aside. The one chain's is a real save. */
  const player = () => new Map([...VERSIONS.map((v) => [v.save, `${v.name}, played for hours`] as const), ['eruption-day-new-chain-1', read('tests/saves/chain-v1.json')], ['eruption-day-new-people-1', read('tests/saves/people-v1.json')], ['eruption-day-new-settings', '{"sound":0.4}'], ['eruption-day-new-kept.5.over', 'put aside'], ['eruption-day-tuning', '{}']]);
  beforeEach(() => vi.resetModules()); afterEach(() => vi.unstubAllGlobals());

  it('keeps its saves apart, whatever a game does with storage', () => {
    const { Store, store } = browser(), before = player(); for (const [k, v] of before) store.setItem(k, v); useTestSaves(Store);
    expect(store.length).toBe(0); expect(store.key(0)).toBeNull(); for (const k of before.keys()) { expect(store.getItem(k), k).toBeNull(); store.setItem(k, 'test'); expect(store.getItem(k)).toBe('test'); }
    expect(store.length).toBe(before.size); expect(before.has(store.key(0)!)).toBe(true); store.removeItem('eruption-day-new-chain-1'); expect(store.getItem('eruption-day-new-chain-1')).toBeNull(); store.clear(); expect(store.length).toBe(0);
    expect(store.kept).toEqual(before);
  });
  it('leaves every real save alone while the one chain is played, jumped about, retuned and started over', async () => {
    const { Store, store } = browser(), before = player(); for (const [k, v] of before) store.setItem(k, v); useTestSaves(Store);
    vi.stubGlobal('localStorage', store); vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} })); vi.stubGlobal('document', { documentElement: { style: { setProperty: () => {} } }, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} });
    const G = await import('../src/next/chain/page/game'), { MOMENTS } = await import('../src/next/chain/page/panel'), { numbers } = await import('../src/next/chain/numbers');
    G.load(); expect(G.play.g.broken, 'a new game, not the player’s').toBe(0); for (const make of Object.values(MOMENTS)) { G.restart(make(numbers())); G.save(); } store.setItem(G.NUMBERS, '{}'); store.setItem(G.SAVE, '{broken'); G.load(); G.restart(); G.save();
    expect([...store.kept].filter(([k]) => !k.startsWith(TEST_NAMES))).toEqual([...before]); expect([...store.kept.keys()].filter((k) => k.startsWith(TEST_NAMES)).length).toBe(3);
  });
  it('turns to its own saves before any game is loaded, and is a page no other page asks for', () => {
    const main = read('src/test-page/main.ts'); expect(main.indexOf('useTestSaves();')).toBeGreaterThan(0); expect(main.indexOf('useTestSaves();')).toBeLessThan(main.indexOf("import('virtual:latest-page')"));
    expect([...main.matchAll(/^import (?:.* from )?'([^']+)'/gm)].map((m) => m[1])).toEqual(['./page.css', '../../server/versions.mjs', './saves']);
    for (const v of VERSIONS) expect(read(v.page) + read(scriptOf(v.page)), v.id).not.toMatch(/test-page|test\.html|\?test/);
  });
});
