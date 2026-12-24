/** Where things stand on the new island. Shared by drawing and touch, so what you see is what you can touch. */
import type { Family } from '../rules';

export const TILE = 3.5, PITCH = 3.9;
/** Column and row of each plot, in the order land is bought. A tall screen gets a block up to 4 wide, a wide screen up to 6 wide and 3 deep. */
const TALL = [[1, 0], [2, 0], [1, 1], [2, 1], [1, 2], [2, 2], [0, 0], [0, 1], [0, 2], [3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]];
const WIDE = [[1, 0], [2, 0], [1, 1], [2, 1], [0, 0], [3, 0], [0, 1], [3, 1], [1, 2], [2, 2], [0, 2], [3, 2], [-1, 1], [4, 1], [-1, 2], [4, 2]];
let CELLS = TALL;
/** Only where plots stand changes, never the game. True if it did. */
export const useWide = (wide: boolean): boolean => { const was = CELLS; CELLS = wide ? WIDE : TALL; return was !== CELLS; };
export const plotAt = (i: number) => ({ x: (CELLS[i][0] - 1.5) * PITCH, z: (CELLS[i][1] - 1) * PITCH + 1 });
export const plotUnder = (x: number, z: number, plots: number): number => {
  for (let i = 0; i < plots; i++) { const p = plotAt(i); if (Math.abs(x - p.x) <= PITCH / 2 && Math.abs(z - p.z) <= PITCH / 2) return i; }
  return -1;
};
/** The edges of the land with this many plots. */
export function land(plots: number) {
  const at = Array.from({ length: plots }, (_, i) => plotAt(i)), half = TILE / 2;
  return { left: Math.min(...at.map((p) => p.x)) - half, right: Math.max(...at.map((p) => p.x)) + half, front: Math.max(...at.map((p) => p.z)) + half };
}
/** Villagers with nothing to do wait here, in front of the plots. */
export const benchAt = (i: number, plots: number) => { const l = land(plots); return { x: (l.left + l.right) / 2 + (i % 2 ? 1 : -1) * Math.ceil((i % 7) / 2) * 1.2, z: l.front + 0.95 + Math.floor(i / 7) * 0.7 }; };
export const beachZ = (plots: number) => land(plots).front + 3;
export const litterAt = (spot: number, plots: number) => { const l = land(plots); return { x: (l.left + l.right) / 2 + (spot % 7 - 3) * 1.15, z: beachZ(plots) + (spot % 2 ? 0.4 : -0.3) }; };

export const HELPER = { x: -1.25, z: -1.2 };
/** Feed, or planks: dragged to big things. */
export const FEED = { x: 0, z: 1.25 };
/** Light things are carried up past this line. */
export const LINE = -0.45;
export function spotAt(family: Family, i: number, slots: number) {
  if (family === 'quick') return { x: -1.2 + (i % 4) * 0.8, z: -0.15 + Math.floor(i / 4) * 0.68 };
  if (family === 'many') return { x: -1.2 + (i % 4) * 0.8, z: 0.25 + Math.floor(i / 4) * 0.95 };
  if (family === 'light') return { x: -1.15 + (i % 4) * 0.77, z: 0.55 + (i % 2) * 0.6 + Math.floor(i / 4) * 0.3 };
  return { x: slots === 1 ? 0 : -1.1 + (i % 3) * 1.1, z: 0.1 + Math.floor(i / 3) * 0.5 };
}

/**
 * The player's own zoom: `by` 1 is the whole island. `x` and `z` are how far the middle of the view has moved from the usual one.
 * Zooming keeps the place under the pointer where it is, and the view never leaves the island.
 */
export interface Zoom { by: number; x: number; z: number }
export function zoomTo(was: Zoom, by: number, most: number, at: { x: number; z: number }, mid: { x: number; z: number }, half: { x: number; z: number }): Zoom {
  const to = Math.min(most, Math.max(1, was.by * by)), k = was.by / to;
  return keepIn({ by: to, x: at.x + (mid.x + was.x - at.x) * k - mid.x, z: at.z + (mid.z + was.z - at.z) * k - mid.z }, half);
}
export function keepIn(v: Zoom, half: { x: number; z: number }): Zoom {
  const free = (1 - 1 / v.by) * 1.1, hold = (n: number, h: number) => Math.min(h * free, Math.max(-h * free, n));
  return { by: v.by, x: hold(v.x, half.x), z: hold(v.z, half.z) };
}

/** The mountain grows a size with every Big One. It grows away from the plots. */
export const mountain = (sizes: number) => { const s = 1 + 0.12 * Math.min(sizes, 8); return { x: 0, z: -4.9 - 4.7 * s, base: 4.7 * s, crater: 1.1 * s, height: 6.6 * s }; };
export type Mountain = ReturnType<typeof mountain>;
/** How high the mountainside is at a place on the ground. */
export const slope = (M: Mountain, x: number, z: number) => { const r = Math.hypot(x - M.x, z - M.z); return r >= M.base ? 0.05 : ((M.base - Math.max(r, M.crater)) / (M.base - M.crater)) * M.height; };
/** Meters squeezed onto one drawable climb: every ten times higher is one step up. */
export const climbY = (m: number, top: number) => top + 13 * Math.log10(1 + Math.max(0, m) / 12);
export const climbHeight = (y: number, top: number) => 12 * (10 ** ((y - top) / 13) - 1);
