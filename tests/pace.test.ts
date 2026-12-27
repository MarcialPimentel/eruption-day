/** The drawing eases off by itself when frames are late, and comes back without flickering (src/next/page/world/pace.ts). */
import { describe, expect, it } from 'vitest';
import limits from '../src/art/limits.json';
import { EASE, makePace } from '../src/next/page/world/pace';

/** Plays frames for some seconds. `ms` says how long a frame takes at the step it is on. */
function run() {
  const used: number[] = [], pace = makePace(60, (_, level) => used.push(level)); let now = 1000; for (let i = 0; i <= EASE.graceSeconds * 60; i++) pace.frame((now += 16.7)); // past the first seconds, when nothing counts
  return { pace, used, play(seconds: number, ms: (level: number) => number) { for (const end = now + seconds * 1000; now < end;) { now += ms(pace.state().level); pace.frame(now); } } };
}
describe('easing the drawing off', () => {
  it('starts at the full look, and the full look is what it always was', () => { expect(EASE.steps[0]).toEqual({ sharp: 1, shadow: limits.laptop.shadowMap }); expect(run().pace.state().level).toBe(0); for (let i = 1; i < EASE.steps.length; i++) { expect(EASE.steps[i].sharp).toBeLessThanOrEqual(EASE.steps[i - 1].sharp); expect(EASE.steps[i].shadow).toBeLessThanOrEqual(EASE.steps[i - 1].shadow); } expect(EASE.steps.findIndex((s) => s.shadow < EASE.steps[0].shadow)).toBeGreaterThan(EASE.steps.findIndex((s) => s.sharp < 1)); });
  it('never moves while frames are on time, whatever the odd hitch', () => { const r = run(); let n = 0; r.play(600, () => (++n % 400 === 0 ? 120 : 16.7)); expect(r.used).toEqual([]); });
  it('steps down one at a time while frames stay late, to the bottom and no further', () => { const r = run(); r.play(1.2, () => 40); expect(r.pace.state().level).toBe(0); r.play(1, () => 40); expect(r.used).toEqual([1]); r.play(60, () => 40); expect(r.used).toEqual(EASE.steps.map((_, i) => i).slice(1)); });
  it('comes all the way back once the load has gone', () => { const r = run(); r.play(60, () => 40); r.play(EASE.climbAfterSeconds * EASE.steps.length + 5, () => 16.7); expect(r.pace.state().level).toBe(0); });
  it('does not flicker when one step is too much and the next is fine', () => {
    const r = run(), ms = (level: number) => (level < 2 ? 34 : 16.7); r.play(600, ms); const changes = r.used.length;
    expect(r.pace.state().wait).toBe(EASE.longestWaitSeconds); expect(changes).toBeLessThanOrEqual(14); expect(Math.min(...r.used.slice(2))).toBe(1); // it only ever tries one step up
    r.used.length = 0; r.play(600, ms); expect(r.used.length).toBeLessThanOrEqual(4);
  });
  it('late frames while the page is still opening do not count', () => { const used: number[] = [], pace = makePace(60, (_, l) => used.push(l)); let now = 0; while (now < (EASE.graceSeconds - 1) * 1000) pace.frame((now += 60)); while (now < 60000) pace.frame((now += 16.7)); expect(used).toEqual([]); });
  it('a hidden tab is not a slow one, and the test scene can hold a step', () => { const r = run(); r.play(30, () => 900); expect(r.used).toEqual([]); r.pace.hold(3); r.play(60, () => 16.7); expect(r.pace.state()).toMatchObject({ level: 3, held: true }); r.pace.hold(null); r.play(EASE.climbAfterSeconds * 4, () => 16.7); expect(r.pace.state().level).toBe(0); });
});
