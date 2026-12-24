/** Everything that is drawn many times at once: what grows, villagers, the chief, what washes up, sparks and smoke. */
import * as THREE from 'three';
import type * as R from '../../rules';
import { look } from '../look';
import { ball, box, cone, shape, tube, type Part } from './shapes';

/** How big one of each looks in the pile, and the most drawn on one plot. The counts on screen are always the real ones. */
export const SIZE: Record<R.Thing, number> = { corn: 0.9, chickens: 0.72, goats: 0.55, cows: 0.5, haystacks: 0.5, chairs: 0.6, balloons: 0.5, pianos: 0.6, barns: 0.5 };
export const MOST: Record<R.Family, number> = { quick: 90, many: 36, light: 30, heavy: 18 };

/** Each kind is drawn in one go. Every frame starts empty, is filled with `put`, then ends. */
export function makeModels(scene: THREE.Scene) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s3 = new THREE.Vector3();
  const all: { start(): void; end(): void }[] = [];
  const many = (geometry: THREE.BufferGeometry, max: number) => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), max);
    mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
    let n = 0;
    const o = {
      start() { n = 0; }, end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
      put(x: number, y: number, z: number, size = 1, turn = 0, tall = size, wide = size) { if (n < max) mesh.setMatrixAt(n++, m4.compose(v.set(x, y, z), q.setFromAxisAngle(up, turn), s3.set(wide, tall, size))); },
    };
    all.push(o); return o;
  };
  const legs = (c: string, w = 0.2, d = 0.35, h = 0.4): Part[] => [[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z]) => [box(0.13, h, 0.13, x, h / 2, z), c]);
  const BODY: Record<R.Thing, ReturnType<typeof many>> = {
    corn: many(shape([tube(0.1, 0.13, 0.42, 0, 0.21, 0, 6), look.corn]), 2600),
    chickens: many(shape([ball(0.24, 0, 0.3), look.chicken], [ball(0.14, 0, 0.55, 0.16), look.chicken], [box(0.06, 0.12, 0.12, 0, 0.7, 0.16), look.comb], [box(0.08, 0.06, 0.12, 0, 0.53, 0.33), look.corn]), 1000),
    goats: many(shape([box(0.4, 0.42, 0.75, 0, 0.55), look.goat], [box(0.28, 0.32, 0.3, 0, 0.88, 0.45), look.goat], [box(0.05, 0.26, 0.05, -0.09, 1.14, 0.38), look.horn], [box(0.05, 0.26, 0.05, 0.09, 1.14, 0.38), look.horn], ...legs(look.goat)), 800),
    cows: many(shape([box(0.7, 0.6, 1.2, 0, 0.7), look.cow], [box(0.72, 0.3, 0.45, 0, 0.8, -0.1), look.patch], [box(0.42, 0.42, 0.42, 0, 1, 0.75), look.cow], [box(0.3, 0.2, 0.1, 0, 0.92, 1), look.patch], ...legs(look.cow)), 500),
    haystacks: many(shape([tube(0.42, 0.5, 0.5, 0, 0.25), look.hay], [cone(0.5, 0.5, 0, 0.72), look.hay]), 2600),
    chairs: many(shape([box(0.5, 0.08, 0.5, 0, 0.45), look.chair], [box(0.5, 0.6, 0.08, 0, 0.8, -0.22), look.chair], ...legs(look.chair, 0.19, 0.19, 0.44)), 1000),
    balloons: many(shape([ball(0.55, 0, 1.35), look.balloon], [box(0.32, 0.26, 0.32, 0, 0.35), look.basket], [box(0.03, 0.5, 0.03, -0.14, 0.7), look.ink], [box(0.03, 0.5, 0.03, 0.14, 0.7), look.ink]), 800),
    pianos: many(shape([box(1.3, 0.35, 1, 0, 0.75), look.piano], [box(1.2, 0.08, 0.3, 0, 0.7, 0.6), look.keys], [box(1.2, 0.05, 0.9, -0.1, 1.2, -0.1), look.piano], ...legs(look.piano, 0.5, 0.35, 0.6)), 400),
    barns: many(shape([box(1.1, 0.8, 1.2, 0, 0.4), look.barn], [new THREE.CylinderGeometry(0.75, 0.75, 1.3, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.98, 0), look.roof], [box(0.4, 0.5, 0.05, 0, 0.25, 0.6), look.patch]), 500),
  };
  const stalk = many(shape([tube(0.06, 0.09, 0.8, 0, 0.4, 0, 6), look.stalk], [box(0.34, 0.05, 0.08, 0, 0.45), look.stalk]), 220), egg = many(shape([new THREE.SphereGeometry(0.25, 8, 6).scale(1, 1.3, 1).translate(0, 0.3, 0), look.egg]), 140);
  const fence = many(shape([box(0.09, 0.42, 0.09, 0, 0.21), look.fence], [box(0.62, 0.07, 0.05, 0.3, 0.3), look.fence]), 90), hay = many(shape([box(0.95, 0.5, 0.6, 0, 0.25), look.hay]), 40), planks = many(shape([box(1, 0.12, 0.25, 0, 0.06, -0.15), look.fence], [box(1, 0.12, 0.25, 0, 0.06, 0.15), look.basket], [box(1, 0.12, 0.25, 0, 0.18), look.fence]), 40);
  const dot = many(shape([ball(0.13), look.corn]), 260), bar = many(shape([box(1, 0.12, 0.12), look.skill]), 40), rail = many(shape([box(1, 0.1, 0.1), look.line]), 40);
  const body = (c: string, head: string): Part[] => [[tube(0.2, 0.36, 0.8, 0, 0.4, 0, 7), c], [ball(0.28, 0, 1), head], [box(0.08, 0.08, 0.06, -0.1, 1.03, 0.25), look.ember], [box(0.08, 0.08, 0.06, 0.1, 1.03, 0.25), look.ember]];
  const villager = many(shape(...body(look.ashBody, look.ashHead)), 40), chief = many(shape(...body(look.chief, look.ashHead), [cone(0.3, 0.55, 0, 1.45), look.chiefHat]), 2);
  const lump = many(shape([ball(0.4, 0, 0.3), look.soot], [ball(0.2, 0.3, 0.2, 0.2), look.ember]), 20), seed = many(shape([ball(0.3, 0, 0.3), look.seed], [cone(0.12, 0.5, 0, 0.75), look.stalk]), 20), find = many(shape([box(0.6, 0.5, 0.45, 0, 0.3), look.find], [box(0.66, 0.12, 0.5, 0, 0.58), look.corn]), 20);
  const spark = many(shape([ball(0.55), look.lava]), 420), puff = many(shape([ball(0.9), look.smoke]), 120), tree = many(shape([tube(0.14, 0.2, 1, 0, 0.5, 0, 6), look.trunk], [cone(0.9, 2, 0, 1.8, 0, 7), look.leaf]), 30);

  return {
    BODY, stalk, egg, fence, hay, planks, dot, bar, rail, villager, chief, lump, seed, find, spark, puff, tree,
    start() { all.forEach((o) => o.start()); }, end() { all.forEach((o) => o.end()); },
  };
}
export type Models = ReturnType<typeof makeModels>;
