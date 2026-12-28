/** One shape for everything that walks up the road, every digger and every wreck, cut like the rest of the island, and the ink each material is cut from. One without a shape here fails a test. */
import * as THREE from 'three';
import { look, world as W } from '../../page/look';
import { ball, box, cone, shape, tube, type Part } from '../../page/world/shapes';

const hut = (x: number, z: number, s: number): Part[] => [[tube(0.2 * s, 0.22 * s, 0.24 * s, x, 0.2 + 0.12 * s, z, 6), W.woodLight], [cone(0.32 * s, 0.32 * s, x, 0.2 + 0.4 * s, z, 6), W.thatch]];
/** Two feet, so that anything can walk. */
const feet = (x: number, c: string = look.ink): Part[] => [-x, x].map((at) => [box(0.12, 0.14, 0.2, at, 0.05, 0.05), c]);
const lift = (y: number, parts: Part[]): Part[] => parts.map(([g, c]) => [g.translate(0, y, 0), c]);
/** Each about one unit wide, standing on the ground and facing +z, the way it walks. */
export const SHAPES: Record<string, () => THREE.BufferGeometry> = {
  hay: () => shape(...feet(0.2), [tube(0.34, 0.34, 0.6).rotateZ(Math.PI / 2).translate(0, 0.44, 0), look.hay], [tube(0.355, 0.355, 0.07).rotateZ(Math.PI / 2).translate(-0.16, 0.44, 0), W.woodDark], [tube(0.355, 0.355, 0.07).rotateZ(Math.PI / 2).translate(0.16, 0.44, 0), W.woodDark]),
  cow: () => shape(...[-0.17, 0.17].flatMap((x): Part[] => [[box(0.1, 0.26, 0.1, x, 0.13, 0.26), look.cow], [box(0.1, 0.26, 0.1, x, 0.13, -0.26), look.cow]]), [box(0.5, 0.42, 0.82, 0, 0.45, 0), look.cow], [box(0.52, 0.24, 0.3, 0, 0.5, -0.12), look.patch], [box(0.32, 0.32, 0.28, 0, 0.72, 0.5), look.cow], [box(0.24, 0.14, 0.1, 0, 0.64, 0.67), look.patch], [box(0.5, 0.06, 0.06, 0, 0.9, 0.48), look.patch]),
  barn: () => shape(...feet(0.25), ...lift(0.1, [[box(0.8, 0.5, 0.7, 0, 0.27), look.barn], [new THREE.CylinderGeometry(0.52, 0.52, 0.76, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.66, 0), look.marsDark], [box(0.3, 0.36, 0.04, 0, 0.2, 0.36), look.patch]])),
  village: () => shape(...feet(0.3), ...lift(0.1, [[tube(0.6, 0.5, 0.2, 0, 0.1, 0, 10), look.grass], ...hut(-0.22, -0.15, 1), ...hut(0.24, -0.1, 0.9), ...hut(0.02, 0.28, 0.85)])),
  town: () => shape(...feet(0.35), ...lift(0.1, [[box(1.1, 0.12, 0.9, 0, 0.06), W.thatch], [box(0.26, 0.85, 0.26, 0.05, 0.5, -0.15), W.shell], [cone(0.22, 0.3, 0.05, 1.05, -0.15, 4), W.teal], [box(0.28, 0.45, 0.3, -0.34, 0.32, 0.05), W.woodLight], [box(0.3, 0.55, 0.28, 0.38, 0.38, 0.1), W.wood], [box(0.3, 0.28, 0.24, 0, 0.24, 0.28), W.fibre], [box(0.34, 0.06, 0.36, -0.34, 0.57, 0.05), W.woodDark], [box(0.36, 0.06, 0.34, 0.38, 0.68, 0.1), W.woodDark]])),
  mountain: () => shape(...feet(0.3), ...lift(0.1, [[cone(0.62, 1, 0, 0.5, 0, 6), W.basaltLight], [cone(0.4, 0.46, 0.3, 0.23, 0.25, 6), W.jungle], [cone(0.24, 0.4, 0, 0.83, 0, 6), W.shell]])),
  moon: () => shape(...feet(0.22), ...lift(0.1, [[new THREE.DodecahedronGeometry(0.52, 0).translate(0, 0.5, 0), W.shell], [ball(0.17, 0.2, 0.66, 0.34), look.ashHead], [ball(0.13, -0.24, 0.4, 0.38), look.ashHead]])),
  mars: () => shape(...feet(0.22), ...lift(0.1, [[new THREE.DodecahedronGeometry(0.54, 0).translate(0, 0.52, 0), look.mars], [ball(0.2, 0.2, 0.6, 0.34), look.marsDark], [ball(0.17, 0, 0.98), W.shell]])),
};
/** Those hired, at each seam. */
const man = (): Part[] => [[tube(0.14, 0.18, 0.42, 0, 0.21, 0, 6), W.teal], [ball(0.13, 0, 0.55), W.shell], [cone(0.17, 0.12, 0, 0.7, 0, 6), W.woodLight]];
export const WORKERS: Record<string, () => THREE.BufferGeometry> = {
  digger: () => shape(...man(), [box(0.05, 0.5, 0.05).rotateZ(-0.9).translate(0.26, 0.45, 0), W.woodDark], [box(0.3, 0.06, 0.06).rotateZ(0.6).translate(0.46, 0.62, 0), look.metal]),
  lift: () => shape([ball(0.42, 0, 1.55), look.cloud], [tube(0.32, 0.18, 0.3, 0, 1.2), look.mars], [tube(0.02, 0.02, 0.7, 0, 0.75), look.ink], [box(0.34, 0.26, 0.34, 0, 0.35), W.thatch]),
  drill: () => shape([box(0.5, 0.36, 0.7, 0, 0.42), W.thatch], [box(1.1, 0.05, 0.34, 0, 0.66, -0.1), W.seaDeep], [cone(0.2, 0.6).rotateX(Math.PI / 2 + 0.5).translate(0, 0.3, 0.6), look.metal], [box(0.6, 0.14, 0.16, 0, 0.12, 0.2), look.ink], [box(0.6, 0.14, 0.16, 0, 0.12, -0.2), look.ink]),
};
/** What came down, lying where it fell. About three units wide. The materials among them are dug right here. */
export const WRECKS: Record<string, () => THREE.BufferGeometry> = {
  plane: () => shape([new THREE.CapsuleGeometry(0.42, 1.7, 3, 8).rotateZ(Math.PI / 2 - 0.35).translate(-0.4, 0.6, 0), look.cloud], [box(2.2, 0.09, 0.7).rotateY(0.6).rotateZ(0.16).translate(0.7, 0.3, 0.5), W.shell], [box(0.5, 1, 0.09).rotateZ(-0.5).translate(1.3, 0.55, -0.5), look.mars], [box(0.5, 0.1, 0.06, -1.15, 0.45, 0.38), look.ink]),
  balloon: () => shape([ball(0.9).scale(1.4, 0.4, 1).translate(0, 0.25, 0), look.cloud], [ball(0.5).scale(1.5, 0.5, 1).translate(0.9, 0.2, 0.4), look.mars], [box(0.5, 0.42, 0.5).rotateZ(0.5).translate(-1.1, 0.28, 0.4), W.thatch]),
  spy: () => shape([tube(0.42, 0.42, 1.5).rotateZ(1.2).translate(0, 0.45, 0), W.thatch], [box(1.5, 0.07, 0.75).rotateZ(0.35).translate(1.1, 0.42, 0.2), W.seaDeep], [box(1.2, 0.07, 0.75).rotateZ(-0.7).rotateY(0.5).translate(-1, 0.4, 0.4), W.seaDeep], [cone(0.5, 0.4, -0.2, 0.9, -0.2), look.ink]),
  station: () => shape([new THREE.CapsuleGeometry(0.45, 1.5, 3, 8).rotateZ(Math.PI / 2 + 0.25).translate(0, 0.5, 0), W.shell], [tube(0.36, 0.36, 1.3).rotateX(0.6).translate(0.3, 0.7, 0), W.thatch], [box(0.95, 1.7, 0.07).rotateX(-1.1).rotateZ(0.3).translate(1.3, 0.4, 0.4), W.seaDeep], [box(0.95, 1.5, 0.07).rotateX(-0.4).rotateZ(-0.3).translate(-1.3, 0.6, -0.2), W.seaDeep]),
  moon: () => shape([new THREE.DodecahedronGeometry(0.95, 0).scale(1, 0.8, 1).translate(0, 0.6, 0), W.shell], [new THREE.DodecahedronGeometry(0.45, 0).translate(1.15, 0.28, 0.4), look.ashHead], [ball(0.28, 0.3, 0.9, 0.7), look.ashHead]),
  comet: () => shape([new THREE.DodecahedronGeometry(0.85, 0).translate(0, 0.6, 0), look.neptune], [cone(0.4, 1.4).rotateZ(1).translate(-1, 0.7, 0), look.film], [new THREE.DodecahedronGeometry(0.4, 0).translate(1, 0.25, 0.4), look.neptuneDark]),
  mars: () => shape([new THREE.DodecahedronGeometry(1, 0).scale(1, 0.8, 1).translate(0, 0.62, 0), look.mars], [new THREE.DodecahedronGeometry(0.5, 0).translate(-1.15, 0.3, 0.4), look.marsDark], [ball(0.4, 0.1, 1.2, 0.1), W.shell]),
};
/** A lump of what comes out of a seam. */
export const lump = () => shape([new THREE.DodecahedronGeometry(0.5, 0).scale(1, 0.75, 1).translate(0, 0.32, 0), look.light]);
/** What each material is cut from, by its id in numbers.json. The volcano's courses, its seam and its blocks all wear it. */
export const INK: Record<string, string> = { sand: look.sand, rock: W.thatch, basalt: look.rock, iron: W.wood, steel: W.basaltLight, comet: look.neptune };
/** Lava as it cools, and the ground it leaves. */
export const LAVA = { hot: W.lavaHot, warm: W.lavaRed, cold: look.rock };
