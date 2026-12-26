/** One shape for each living row and each digger, cut like the rest of the island, and the ink each material is cut from. One without a shape here fails a test. */
import * as THREE from 'three';
import { look, world as W } from '../../page/look';
import { ball, box, cone, shape, tube, type Part } from '../../page/world/shapes';

const hut = (x: number, z: number, s: number): Part[] => [[tube(0.2 * s, 0.22 * s, 0.24 * s, x, 0.2 + 0.12 * s, z, 6), W.woodLight], [cone(0.32 * s, 0.32 * s, x, 0.2 + 0.4 * s, z, 6), W.thatch]];
const tower = (x: number, z: number, w: number, h: number, c: string, top: string): Part[] => [[box(w, h, w, x, 0.12 + h / 2, z), c], [box(w * 1.12, 0.06, w * 1.12, x, 0.15 + h, z), top]];
/** Each about one unit wide, standing on the ground. */
export const SHAPES: Record<string, () => THREE.BufferGeometry> = {
  chicken: () => shape([ball(0.24, 0, 0.3), look.chicken], [ball(0.14, 0, 0.55, 0.16), look.chicken], [box(0.06, 0.12, 0.12, 0, 0.7, 0.16), look.comb], [box(0.08, 0.06, 0.12, 0, 0.53, 0.33), look.corn]),
  coop: () => shape([tube(0.4, 0.44, 0.56, 0, 0.28, 0, 8), W.woodLight], [tube(0.45, 0.45, 0.07, 0, 0.5, 0, 8), W.teal], [cone(0.46, 0.42, 0, 0.76, 0, 8), look.hay], [ball(0.08, 0, 1), look.comb], [box(0.2, 0.32, 0.08, 0, 0.16, 0.41), W.woodDark]),
  farm: () => shape([box(1.05, 0.08, 0.95, 0, 0.04), look.grass], [box(0.42, 0.36, 0.42, -0.22, 0.26, -0.15), look.barn], [new THREE.CylinderGeometry(0.3, 0.3, 0.46, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(-0.22, 0.5, -0.15), look.marsDark], ...[0.18, 0.36].flatMap((x): Part[] => [[box(0.08, 0.16, 0.7, x, 0.14), look.corn]])),
  village: () => shape([tube(0.6, 0.62, 0.2, 0, 0.1, 0, 10), look.grass], ...hut(-0.22, -0.15, 1), ...hut(0.24, -0.1, 0.9), ...hut(0.02, 0.28, 0.85)),
  town: () => shape([box(1.1, 0.12, 0.9, 0, 0.06), W.thatch], [box(0.26, 0.85, 0.26, 0.05, 0.5, -0.15), W.shell], [cone(0.22, 0.3, 0.05, 1.05, -0.15, 4), W.teal], [box(0.28, 0.45, 0.3, -0.34, 0.32, 0.05), W.woodLight], [box(0.3, 0.55, 0.28, 0.38, 0.38, 0.1), W.wood], [box(0.3, 0.28, 0.24, 0, 0.24, 0.28), W.fibre], [box(0.34, 0.06, 0.36, -0.34, 0.57, 0.05), W.woodDark], [box(0.36, 0.06, 0.34, 0.38, 0.68, 0.1), W.woodDark]),
  city: () => shape([box(1.15, 0.12, 1.0, 0, 0.06), W.basaltLight], ...tower(-0.33, -0.2, 0.26, 0.8, W.shell, W.tealDark), ...tower(0.02, -0.22, 0.3, 1.25, W.thatch, W.ink), ...tower(0.36, -0.12, 0.24, 0.95, W.fibre, W.tealDark), ...tower(-0.2, 0.22, 0.28, 0.5, W.woodLight, W.woodDark), ...tower(0.22, 0.26, 0.3, 0.65, W.shell, W.teal), [cone(0.1, 0.4, 0.02, 1.6, -0.22, 4), W.teal]),
};
/** A digger with a pick, a few at each seam. */
export const digger = () => shape([tube(0.14, 0.18, 0.42, 0, 0.21, 0, 6), W.teal], [ball(0.13, 0, 0.55), W.shell], [cone(0.17, 0.12, 0, 0.7, 0, 6), W.woodLight], [box(0.05, 0.5, 0.05).rotateZ(-0.9).translate(0.26, 0.45, 0), W.woodDark], [box(0.3, 0.06, 0.06).rotateZ(0.6).translate(0.46, 0.62, 0), look.metal]);
/** A lump of what comes out of a seam, and a cut block of it. */
export const lump = () => shape([new THREE.DodecahedronGeometry(0.5, 0).scale(1, 0.75, 1).translate(0, 0.32, 0), look.light]);
/** What each material is cut from, by its id in numbers.json. The volcano's courses, its seam and its blocks all wear it. */
export const INK: Record<string, string> = { sand: look.sand, rock: W.thatch, basalt: look.rock, iron: W.wood, steel: W.basaltLight, comet: look.neptune };
