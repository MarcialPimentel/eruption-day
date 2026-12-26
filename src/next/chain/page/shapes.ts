/** One shape for each row, cut like the rest of the island. The later ones are plain stand-ins until they get their own art. One without a shape here fails a test. */
import * as THREE from 'three';
import { look, world as W } from '../../page/look';
import { ball, box, cone, shape, tube, type Part } from '../../page/world/shapes';

const hut = (x: number, z: number, s: number): Part[] => [[tube(0.2 * s, 0.22 * s, 0.24 * s, x, 0.2 + 0.12 * s, z, 6), W.woodLight], [cone(0.32 * s, 0.32 * s, x, 0.2 + 0.4 * s, z, 6), W.thatch]];
const peak = (x: number, z: number, r: number, h: number): Part[] => [[cone(r, h, x, h / 2, z, 5), W.basaltLight], [cone(r * 0.42, h * 0.42, x, h * 0.8, z, 5), W.shell]];
const orbit = (r: number, c: string) => [new THREE.TorusGeometry(r, 0.035, 3, 20).rotateX(Math.PI / 2).translate(0, 0.5, 0), c] as Part;
/** Each about one unit wide, standing on the ground. */
export const SHAPES: Record<string, () => THREE.BufferGeometry> = {
  chicken: () => shape([ball(0.24, 0, 0.3), look.chicken], [ball(0.14, 0, 0.55, 0.16), look.chicken], [box(0.06, 0.12, 0.12, 0, 0.7, 0.16), look.comb], [box(0.08, 0.06, 0.12, 0, 0.53, 0.33), look.corn]),
  coop: () => shape([tube(0.4, 0.44, 0.56, 0, 0.28, 0, 8), W.woodLight], [tube(0.45, 0.45, 0.07, 0, 0.5, 0, 8), W.teal], [cone(0.46, 0.42, 0, 0.76, 0, 8), look.hay], [ball(0.08, 0, 1), look.comb], [box(0.2, 0.32, 0.08, 0, 0.16, 0.41), W.woodDark]),
  farm: () => shape([box(1.05, 0.08, 0.95, 0, 0.04), look.grass], [box(0.42, 0.36, 0.42, -0.22, 0.26, -0.15), look.barn], [new THREE.CylinderGeometry(0.3, 0.3, 0.46, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(-0.22, 0.5, -0.15), look.marsDark], ...[0.18, 0.36].flatMap((x): Part[] => [[box(0.08, 0.16, 0.7, x, 0.14), look.corn]])),
  village: () => shape([tube(0.6, 0.62, 0.2, 0, 0.1, 0, 10), look.grass], ...hut(-0.22, -0.15, 1), ...hut(0.24, -0.1, 0.9), ...hut(0.02, 0.28, 0.85)),
  town: () => shape([box(1.1, 0.12, 0.9, 0, 0.06), W.thatch], [box(0.26, 0.85, 0.26, 0.05, 0.5, -0.15), W.shell], [cone(0.22, 0.3, 0.05, 1.05, -0.15, 4), W.teal], [box(0.28, 0.45, 0.3, -0.34, 0.32, 0.05), W.woodLight], [box(0.3, 0.55, 0.28, 0.38, 0.38, 0.1), W.wood], [box(0.3, 0.28, 0.24, 0, 0.24, 0.28), W.fibre], [box(0.34, 0.06, 0.36, -0.34, 0.57, 0.05), W.woodDark], [box(0.36, 0.06, 0.34, 0.38, 0.68, 0.1), W.woodDark]),
  island: () => shape([tube(0.62, 0.66, 0.08, 0, 0.04, 0, 10), look.neptuneDark], [tube(0.45, 0.55, 0.14, 0, 0.13, 0, 9), look.sand], [cone(0.3, 0.4, -0.08, 0.38, -0.05, 6), W.jungle], [tube(0.03, 0.04, 0.45, 0.25, 0.4, 0.12, 5), look.trunk], ...[0, 1, 2, 3].map((i): Part => [box(0.3, 0.03, 0.09).translate(0.15, 0, 0).rotateZ(-0.35).rotateY(i * 1.57).translate(0.25, 0.63, 0.12), W.grass])),
  mountains: () => shape(...peak(0, -0.1, 0.42, 1), ...peak(-0.36, 0.1, 0.32, 0.66), ...peak(0.36, 0.12, 0.34, 0.74)),
  continent: () => shape([tube(0.68, 0.6, 0.12, 0, 0.12, 0, 7).scale(1, 1, 0.8), look.sand], [tube(0.6, 0.66, 0.1, 0.02, 0.23, 0, 7).scale(1, 1, 0.78), look.grass], ...([[-0.25, -0.05], [-0.05, -0.15], [0.12, 0]] as const).map(([x, z]): Part => [cone(0.14, 0.24, x, 0.38, z, 5), W.basaltLight]), [box(0.3, 0.05, 0.2, 0.32, 0.28, 0.18), look.corn], [box(0.2, 0.05, 0.16, -0.2, 0.28, 0.28), W.jungle]),
  moon: () => shape([ball(0.48, 0, 0.5), W.shell], [ball(0.16, 0.2, 0.7, 0.3), look.ashHead], [ball(0.12, -0.24, 0.52, 0.37), look.ashHead], [ball(0.1, 0.05, 0.26, 0.38), look.ashHead]),
  planet: () => shape([ball(0.5, 0, 0.52), look.neptune], [ball(0.24, 0.2, 0.7, 0.26), look.grass], [ball(0.2, -0.26, 0.46, 0.31), look.grass], [ball(0.17, 0, 0.98), W.shell]),
  star: () => shape([ball(0.36, 0, 0.55), look.corn], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Part => [cone(0.12, 0.34, 0, 0.46, 0, 4).rotateZ(i * 0.785).translate(0, 0.55, 0), look.hay])),
  solar: () => shape([ball(0.2, 0, 0.5), look.corn], orbit(0.42, W.shell), orbit(0.64, W.shell), [ball(0.1, 0.42, 0.5), look.mars], [ball(0.12, -0.5, 0.5, 0.4), look.neptune], [ball(0.07, -0.1, 0.5, -0.41), look.grass]),
  galaxy: () => shape([ball(0.2, 0, 0.5), look.corn], ...Array.from({ length: 14 }, (_, i): Part => { const a = i * 0.36 + (i % 2) * Math.PI, r = 0.22 + i * 0.034; return [new THREE.OctahedronGeometry(0.13 - i * 0.004).translate(Math.cos(a) * r, 0.5 + Math.sin(a) * r * 0.25, Math.sin(a) * r), i % 3 ? look.film : W.shell]; })),
  blackhole: () => shape([ball(0.34, 0, 0.55), look.ink], [new THREE.TorusGeometry(0.52, 0.1, 4, 20).scale(1, 1, 0.3).rotateX(1.25).rotateZ(0.2).translate(0, 0.55, 0), look.corn], [new THREE.TorusGeometry(0.66, 0.05, 4, 20).scale(1, 1, 0.3).rotateX(1.25).rotateZ(0.2).translate(0, 0.55, 0), W.shell]),
};
/** The color of each row once it is packed into the pile, lowest first. */
export const LAYER = [look.chicken, W.woodLight, look.grass, W.thatch, W.wood, look.sand, W.basaltLight, W.jungle, W.shell, look.neptune, look.corn, look.film, W.fibre, look.ink];
