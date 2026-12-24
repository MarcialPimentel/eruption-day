/** What every part of the picture is told, once a frame. */
import type { Show } from '../app';
import type { land, Mountain } from '../layout';

/** During a show, `run` is how far everyone has run (0 to 1) and `tip` is the top of the eruption in meters. */
/** Where the thing being hit is right now, and how much room (`r`) the flying crowd leaves round it. The sky sets it, the crowd reads it. */
export const clear = { x: 0, y: 0, r: 0 };

export interface Stage { run: number; tip: number; rise: number; hit: number; big: boolean }
export interface Frame {
  /** Seconds on the page's own clock. */
  t: number; stage: Stage | null; show: Show | null;
  /** Plots to draw, the edge of the land, and the mountain as big as it is now. */
  plots: number; edge: ReturnType<typeof land>; M: Mountain;
  /** Where a height in meters is drawn. */
  top: (meters: number) => number; tipY: number; rise: number;
  /** 0 by day, 1 in the middle of the night. */
  night: number;
}
