/** The Windows app: what it saves, which files it serves, what goes in the package, and that it lets go when it closes. */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

type Saved = Record<string, string> | null;
const { pick, readJson, writeJson, openSave, gameFile } = createRequire(import.meta.url)('../desktop/files.cjs') as { pick(d: unknown): Saved; readJson(f: string): unknown; writeJson(f: string, d: unknown): boolean; openSave(f: string, now?: number): Saved; gameFile(root: string, path: string): string | null };
const read = (f: string) => readFileSync(f, 'utf8'), main = read('desktop/main.cjs'), dir = mkdtempSync(join(tmpdir(), 'eruption-app-test-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('the Windows app', () => {
  it('keeps everything the new game stores, and nothing else', () => {
    const mine = { 'eruption-day-new-1': 'game', 'eruption-day-new-people-1': 'people', 'eruption-day-new-big-1': 'front', 'eruption-day-new-settings': 's', 'eruption-day-new-kept.5.over': 'old' };
    expect(pick({ ...mine, 'eruption-day-sandbox': 'the first game', other: 'x', 'eruption-day-new-odd': 4 })).toEqual(mine); expect(pick(null)).toEqual({});
  });
  it('saves and loads, and puts a damaged file aside instead of writing over it', () => {
    const file = join(dir, 'new', 'save.json'), save = { 'eruption-day-new-1': 'Olm' };
    expect(openSave(file)).toBeNull(); expect(writeJson(file, save)).toBe(true); expect(openSave(file)).toEqual(save);
    writeFileSync(file, '{"eruption'); expect(openSave(file, 7)).toBeNull(); expect(readdirSync(join(dir, 'new'))).toEqual(['save.broken-7.json']); expect(read(join(dir, 'new', 'save.broken-7.json'))).toBe('{"eruption'); expect(readJson(file)).toBeNull();
  });
  it('opens on the new game, and serves nothing outside its folder', () => {
    const root = resolve('.'); expect(gameFile(root, '/')).toBe(join(root, 'index.html'));
    for (const bad of ['/../package.json', '/..%2fpackage.json', '/..%5cpackage.json', '/%', '/nope.js', '/src']) expect(gameFile(join(root, 'src'), bad), bad).toBeNull();
  });
  it('packs what it loads and only the new game, signs and publishes nothing, and leaves the website alone', () => {
    const { build } = JSON.parse(read('desktop/package.json')) as { build: { files: (string | { filter: string[] })[]; publish?: unknown; win: { target: string[] } } }, files = build.files;
    for (const [, f] of main.matchAll(/(?:require\('\.\/|__dirname, ')([\w-]+\.\w+)'/g)) expect(files, f).toContain(f);
    expect(files.flatMap((f) => (typeof f === 'string' ? [] : f.filter))).toEqual(['index.html', 'assets/**/*', '!assets/chain-*', '!assets/grow-*', '!assets/people-*', '!assets/ash-*', '!assets/before-*', '!assets/old-*']);
    expect(build.publish).toBeUndefined(); expect(build.win.target).toEqual(['dir']); expect(read('desktop/pack.mjs')).toContain('--publish never');
    expect(read('package.json')).not.toContain('electron');
  });
  it('lets go of the one-copy lock on closing and on Quit', () => {
    expect(main).toMatch(/'window-all-closed', \(\) => \{ app\.releaseSingleInstanceLock\(\);/); expect(main).toMatch(/'will-quit', \(\) => \{ app\.releaseSingleInstanceLock\(\);/);
  });
  it('never sends a checking run\'s note to the real inbox', () => { expect(main).toContain("(HIDDEN ? '' : 'https://eruption.marz.gg')"); });
  it('gives the page exactly what settings.ts describes', () => {
    const given = [...read('desktop/preload.cjs').split("exposeInMainWorld('eruptionDesktop', {")[1].matchAll(/^ {2}(\w+):/gm)].map((m) => m[1]).sort(), typed = [...read('src/next/page/settings.ts').match(/interface Desktop \{(.*)\}/)![1].matchAll(/(\w+)\([^)]*\)(?=:)|(\w+)\(then/g)].map((m) => m[1] ?? m[2]).sort();
    expect(given).toEqual(['full', 'isFull', 'onFull', 'quit']); expect(typed).toEqual(given);
  });
});
