/** The new game's own settings and sounds: what is remembered, and what happens in the game that can be heard. */
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import * as R from '../src/next/rules';
import { numbers } from '../src/next/numbers';

const kept = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); }, removeItem: (k: string) => kept.delete(k) } });
const P = await import('../src/next/page/app'), { app } = P, S = await import('../src/next/page/settings'), { engine } = await import('../src/next/page/sound');
beforeEach(() => { app.N = P.cut(numbers()); P.restart(); app.cues.length = 0; });
const heard = () => app.cues.splice(0).map((c) => c.what);

describe('settings', () => {
  it('keeps what a player chose', () => {
    const mine = { effects: 0.25, ambience: 0, mute: true, glow: false, clean: true, calm: true, text: 'bigger' };
    expect(S.readPrefs(JSON.stringify(mine))).toEqual(mine);
  });
  it('falls back to the usual for anything missing or odd', () => {
    const usual = S.readPrefs(null); expect(usual).toEqual({ effects: 0.8, ambience: 0.6, mute: false, glow: null, clean: false, calm: false, text: 'usual' });
    for (const odd of ['', 'null', '[]', '{oops', '{"effects":9,"ambience":"loud","mute":1,"glow":"yes","clean":"very","calm":null,"text":"huge"}']) expect(S.readPrefs(odd), odd).toEqual(usual);
  });
  it('has a key of its own, apart from the saved game', () => { expect(Object.values(P.KEYS)).not.toContain(S.PREFS); });
});
describe('sound', () => {
  it('makes nothing until the player presses something', () => { expect(engine.ctx).toBeNull(); expect(engine.live).toBeNull(); });
  it('hears planting, buying and learning, and nothing when they fail', () => {
    app.g.ash = 0; expect(P.plant('cows', 0)).toBe(false); expect(heard()).toEqual([]);
    app.g.ash = 1e9; P.plant('corn', 0); expect(heard()).toEqual(['plant']);
    P.buy('heat', () => R.buyItem(app.g, app.N, 'heat')); expect(heard()).toEqual(['buy']);
    app.g.magma = 1000; app.g.bigOnes = 1; const n = R.nodesOf(app.N).find((x) => R.canLearn(app.g, app.N, x))!; expect(P.learn(n)).toBe(true); expect(heard()).toEqual(['learn']);
  });
  it('hears what the chief picks up on the beach', () => {
    app.g.broken = app.N.sky.length - 1; app.g.fallout = [{ spot: 0, what: 'ash', ash: 5 }] as never; app.done.add('beach');
    app.chief.x = -40; app.chief.to = 40; for (let i = 0; i < 600; i++) P.step(0.05);
    expect(app.g.fallout).toHaveLength(0); expect(heard()).toEqual(['ash']);
  });
  it('ships every sound file it lists, small enough for a phone', () => {
    const files = readdirSync('src/next/assets/sound'), used = readFileSync('src/next/page/sound/index.ts', 'utf8'), doc = readFileSync('docs/sound.md', 'utf8');
    for (const f of files) { expect(used, f).toContain(`assets/sound/${f}`); expect(doc, `${f} needs its source in docs/sound.md`).toContain(f); }
    expect(files.reduce((n, f) => n + readFileSync(`src/next/assets/sound/${f}`).length, 0)).toBeLessThan(200_000);
  });
});
