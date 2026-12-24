import type { Kind } from '../core/rules';

/** Where things stand on the island. Shared by drawing and touch, so what you see is what you can touch. */
export const TILE = 3.5, PITCH = 3.9;
export const VOLCANO = { x: 0, z: -9.6, base: 4.7, crater: 1.1, height: 6.6 };
export const plotAt = (i: number) => ({ x: ((i % 3) - 1) * PITCH, z: (Math.floor(i / 3) - 1) * PITCH + 1 });
export const HELPER = { x: -1.25, z: -1.2 };
export const HAY = { x: 0, z: 1.25 };
/** Goats are brought up past this line, into the pen. */
export const PEN = -0.45;
/** Where things from orbit land: two rows along the front beach. */
export const landingAt = (i: number) => ({ x: -4.8 + (i % 5) * 2.4 + (i > 4 ? 0.5 : 0), z: i > 4 ? 8.1 : 7.2 });
export const benchAt = (i: number) => ({ x: -4.8 + i * 1.2, z: 7.9 });
export function spotAt(kind: Kind, i: number) {
  if (kind === 'farm') return { x: -1.2 + (i % 4) * 0.8, z: -0.15 + Math.floor(i / 4) * 0.68 };
  if (kind === 'coop') return { x: -1 + (i % 3), z: 0.25 + Math.floor(i / 3) * 0.95 };
  if (kind === 'goat') return { x: -1.15 + (i % 4) * 0.77, z: 0.55 + (i % 2) * 0.6 + Math.floor(i / 4) * 0.3 };
  return { x: -1.1 + (i % 3) * 1.1, z: 0.1 + Math.floor(i / 3) * 0.5 };
}
export function plotUnder(x: number, z: number): number {
  for (let i = 0; i < 9; i++) { const p = plotAt(i); if (Math.abs(x - p.x) <= PITCH / 2 && Math.abs(z - p.z) <= PITCH / 2) return i; }
  return -1;
}
/** Heights from meters to the Moon squeezed onto one drawable climb: every ten times higher is one step up. */
export const climbY = (m: number) => VOLCANO.height + 13 * Math.log10(1 + Math.max(0, m) / 12);
export const climbHeight = (y: number) => 12 * (10 ** ((y - VOLCANO.height) / 13) - 1);
