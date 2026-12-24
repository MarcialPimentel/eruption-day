import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as R from '../src/core/rules';
import { app, buy, eruptNow, load, restart, save, step } from '../src/game/app';
import * as Log from '../src/game/run-log';
import { RUN_MAX } from '../server/limits.mjs';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } });
const wait = (seconds: number) => { for (let t = 0; t < seconds; t += 0.1) step(0.1); };
let clock = Date.UTC(2026, 11, 23);
vi.useFakeTimers();
/** A new game with its first farm planted. */
const start = () => { vi.setSystemTime((clock += 60_000)); restart(); app.g.ash = 40; expect(buy('farm', () => R.build(app.g, app.T, 'farm', 4))).toBe(true); };
const firstEruption = () => { app.g.plots[4]!.pile = 40; wait(5); expect(eruptNow()).toBe(true); };
beforeEach(() => { kept.clear(); restart(); kept.clear(); });

describe('run log', () => {
  it('writes down purchases, eruptions and new goals with the time played', () => {
    start(); wait(3); firstEruption();
    expect(app.run.log.map((e) => e.did)).toEqual(['buy', 'erupt']);
    const [b, e] = app.run.log as [Extract<Log.Entry, { did: 'buy' }>, Extract<Log.Entry, { did: 'erupt' }>];
    expect(b).toMatchObject({ at: 0, what: 'Corn farm', paid: 40, ash: 0 });
    expect(e.at).toBeCloseTo(8, 0); expect(e.wait).toBeCloseTo(8, 0); expect(e.ready).toBeCloseTo(5, 0); expect(e.glow).toBeCloseTo(5, 0);
    expect(e).toMatchObject({ goals: ['Over the treetops'], full: 100, plots: '1 farm', helpers: 1, ash: app.g.ash });
    expect(Log.asText(app.run)).toMatch(/bought Corn farm for 40[\s\S]*ERUPTED[\s\S]*NEW GOAL Over the treetops/);
  });
  it('counts seconds an animal had no corn, and nothing during the eruption show', () => {
    start(); firstEruption(); wait(20); expect(app.show).toBeNull(); const { wait: w } = app.run.since;
    app.g.plots[0] = R.newPlot(app.T, 'pasture'); app.g.plots[4] = R.newPlot(app.T, 'farm'); wait(9);
    expect(app.run.since.hungry).toBeGreaterThan(1); expect(app.run.since.wait).toBeCloseTo(w + 9, 0);
  });
  it("doesn't log something that couldn't be bought", () => { start(); expect(buy('magma', () => R.buyUpgrade(app.g, app.T, 'magma'))).toBe(false); expect(app.run.log).toHaveLength(1); });
  it('survives a reload, and starting again keeps the finished run', () => {
    start(); firstEruption(); wait(20); save(); const { started, played } = app.run;
    load(); expect(app.run).toMatchObject({ started, played }); expect(app.run.log).toHaveLength(2);
    start(); save(); expect(Log.readRuns().map((r) => [r.started === started, r.log.length])).toEqual([[true, 2], [false, 1]]);
  });
  it('drops an eruption the saved game never got to', () => { start(); wait(2); save(); firstEruption(); load(); expect(app.g.eruptions).toBe(0); expect(app.run.log.map((e) => e.did)).toEqual(['buy']); });
  it('keeps five runs, and carries on when the saved ones are unreadable', () => {
    for (let i = 0; i < 7; i++) { start(); save(); }
    expect(Log.readRuns()).toHaveLength(5);
    kept.set(Log.KEY, '{broken'); expect(Log.readRuns()).toEqual([]); kept.set(Log.KEY, '[null,{"log":3}]'); expect(Log.readRuns()).toEqual([]);
  });
  it('fits a long run in a note, newest eruptions last', () => {
    start(); firstEruption(); const e = app.run.log[1]; for (let i = 0; i < 200; i++) app.run.log.push({ ...e, at: 100 + i } as Log.Entry);
    const s = Log.short(app.run, RUN_MAX); expect(s.length).toBeLessThanOrEqual(RUN_MAX); expect(s).toMatch(/^0:05 played; .*4:59 [\d.]+ k?m \d+\/\d+\/\d+$/);
  });
});
