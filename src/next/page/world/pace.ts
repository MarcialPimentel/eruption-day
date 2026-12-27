/**
 * Eases the drawing off by itself when frames keep arriving late, and brings it back slowly when they stop.
 * It goes down a step at a time: a less sharp picture first, then smaller shadows. At the top step nothing is changed at all.
 * Coming back up is a guess, because a frame that is on time doesn't say how much room is left. So each guess that fails makes it wait twice as long before the next, and the picture never flickers between two steps.
 * Every number is under "easeOff" in src/art/limits.json. This file only decides; world/index.ts does what it says.
 */
import limits from '../../../art/limits.json';

/** One step down: how sharp the picture is against full, and how big the shadow map is. */
export interface Step { sharp: number; shadow: number }
export interface Ease { /** A frame this many times longer than the screen's own is late. */ late: number; /** This many thousandths of a second of late frames, close together, and it steps down. */ dropAfterMs: number; /** Seconds of frames on time before it tries a step up. */ climbAfterSeconds: number; /** A step up that lasts this many seconds has worked. */ settleSeconds: number; /** The longest it ever waits to try again. */ longestWaitSeconds: number; /** Seconds after the page opens, or comes back from being hidden, when late frames don't count: the browser is still getting ready. */ graceSeconds: number; steps: Step[] }
export const EASE: Ease = limits.easeOff;
/** How sharp the picture is drawn right now, against full. The camera reads it when the page changes size. */
export const drawn = { sharp: 1 };

export function makePace(fps: number, use: (step: Step, level: number) => void, E: Ease = EASE) {
  let level = 0, bad = 0, good = 0, wait = E.climbAfterSeconds, up = 0, trying = false, held: number | null = null, last = 0, grace = E.graceSeconds, ms = 1000 / fps, changes = 0;
  const go = (to: number) => { to = Math.max(0, Math.min(E.steps.length - 1, Math.round(to))); if (to === level) return; level = to; changes++; drawn.sharp = E.steps[to].sharp; use(E.steps[to], to); };
  return {
    /** Once a frame, with the clock in thousandths of a second. */
    frame(now: number) {
      const dt = now - last; last = now; if (!(dt > 0) || dt > 250) { bad = 0; grace = E.graceSeconds; return; } // a hidden tab is not a slow one, and neither is one that has just come back
      ms += (dt - ms) * 0.05; if (held !== null) return; if (grace > 0) { grace -= dt / 1000; return; }
      const late = dt > (1000 / fps) * E.late; up += dt / 1000;
      if (late) { bad += dt; good = Math.max(0, good - 1); } else { bad = Math.max(0, bad - dt * 0.5); good += dt / 1000; }
      // The last step up didn't hold: wait twice as long before the next. One that held puts the wait back.
      if (bad > E.dropAfterMs) { bad = good = 0; if (level < E.steps.length - 1) { if (trying) wait = Math.min(E.longestWaitSeconds, wait * 2); trying = false; go(level + 1); } }
      else if (level > 0 && good > wait) { bad = good = 0; up = 0; trying = true; go(level - 1); }
      else if (trying && up >= E.settleSeconds) { trying = false; wait = E.climbAfterSeconds; }
    },
    /** The test scene can hold it at one step. Null lets it choose by itself again. */
    hold(at: number | null) { held = at; bad = good = 0; if (at !== null) go(at); },
    state: () => ({ level, levels: E.steps.length, ...E.steps[level], ms, held: held !== null, wait, changes }),
  };
}
