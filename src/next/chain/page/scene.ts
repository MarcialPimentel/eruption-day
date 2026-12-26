/** What stands on the island: a heap for each row on the list, the pile of packed rows behind them, and everything hopping one step down the chain into the mountain. */
import * as THREE from 'three';
import { look } from '../../page/look';
import type { Cast } from '../../page/world';
import { clamp, noise } from '../../page/world/shapes';
import * as R from '../rules';
import { play } from './game';
import { LAYER, SHAPES } from './shapes';

export interface V { x: number; y: number; z: number }
/** The most drawn in one heap, and of each row in the air. The counts on screen are always the real ones. */
export const MOST = { heap: 62, air: 12 };
/** Places in a heap, from the middle out and up, so a growing heap only ever adds to itself. */
const HEAP = (() => { const at: (V & { d: number })[] = []; for (let y = 0; y < 6; y++) for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const i = at.length, a = x + (y % 2) * 0.5 + (noise(i) - 0.5) * 0.4, b = z + (y % 2) * 0.5 + (noise(i + 7) - 0.5) * 0.4; at.push({ x: a, y: y * 0.75, z: b, d: Math.hypot(a, b, y * 1.5) }); } return at.sort((p, q) => p.d - q.d).slice(0, MOST.heap); })();
/** A few are drawn one for one; after that a heap fills out with every ten times more. */
export const drawn = (n: number) => (n < 12 ? Math.floor(n) : Math.min(MOST.heap, Math.round(12 + 9 * Math.log10(n / 12))));

let wide = true;
/** Where each place on the list has its heap, lowest row first: from the pile round to the front. */
export function heapAt(i: number): V { const [x, z] = (wide ? [[-6.4, 0.6], [-3.9, 4.9], [3.9, 4.9], [6.4, 0.6]] : [[-2.55, 1.6], [-1.75, 6], [1.75, 6], [2.55, 1.6]])[i]; return { x, y: 0.06, z }; }
/** The middle of the pile of packed rows. */
const pileAt = (): V => (wide ? { x: 0, y: 0.05, z: 0.6 } : { x: 0, y: 0.05, z: -0.6 });
const TALL = 0.42;
/** How far out each step of the pile reaches: the more rows packed, the narrower the steps, so it never outgrows its place. */
const stepOf = (k: number, packed: number) => { const wideAt = wide ? 2.75 : 1.5, top = wide ? 1.15 : 0.7, foot = Math.min(wideAt, top + (packed - 1) * (wide ? 0.62 : 0.36)); return packed < 2 ? top * 1.25 : foot - ((foot - top) * k) / (packed - 1); };
/** Where the pile's count sits. */
export const pileTop = (packed: number): V => { const P = pileAt(); return { x: P.x, y: P.y + packed * TALL + (wide ? 2.1 : 2.3), z: P.z }; };
/** How much bigger than life everything stands, so a heap reads from this far away. */
const BIG = () => (wide ? 1.85 : 1.35);
/** Counts sit over their heaps. */
export const tallOf = (n: number) => (0.8 + 0.34 * drawn(n) ** 0.42) * BIG();
/** What a phone's picture keeps in sight besides the crater. */
export const KEEP = { all: [[-3.4, 0, 1], [3.4, 0, 1], [-2.7, 0, 7.6], [2.7, 0, 7.6]], sheet: [[-3.2, 0, 1], [3.2, 0, 1], [-2.5, 0, 7], [2.5, 0, 7]] };

export function makeCast(canvas: HTMLCanvasElement) {
  let camera: THREE.PerspectiveCamera; const v = new THREE.Vector3();
  const eye = { spot(p: V) { const b = canvas.getBoundingClientRect(); v.set(p.x, p.y, p.z).project(camera); return { x: ((v.x + 1) / 2) * b.width, y: ((1 - v.y) / 2) * b.height }; } };
  const cast = (scene: THREE.Scene, eyeOf: THREE.PerspectiveCamera): Cast => {
    camera = eyeOf; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), turned = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), skin = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const many = (geometry: THREE.BufferGeometry, max: number, material: THREE.Material = skin) => {
      const mesh = new THREE.InstancedMesh(geometry, material, max); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh); mesh.count = 0;
      return { mesh, put(x: number, y: number, z: number, size: number, turn = 0, tall = size, tip = 0) { if (mesh.count < max) mesh.setMatrixAt(mesh.count++, m4.compose(p3.set(x, y, z), q.setFromEuler(turned.set(tip, turn, tip * 0.7)), s3.set(size, tall, size))); } };
    };
    const rows = play.N.rows.map((r) => many(SHAPES[r.id](), 110)), slab = many(new THREE.CylinderGeometry(1, 1.06, 1, 14), 14, new THREE.MeshLambertMaterial({ flatShading: true })), line = many(new THREE.CylinderGeometry(1, 1, 1, 14), 14, new THREE.MeshLambertMaterial({ color: look.ink })), tint = new THREE.Color(); LAYER.forEach((c, i) => slab.mesh.setColorAt(i, tint.set(c)));
    return { wideFrom: 1.2, draw(models, { t, stage, edge, M, tipY, rise, night }) {
      const { g, N, show, fresh } = play, lo = show && show.at / show.seconds < 0.5 ? show.bottom : R.bottom(g, N), hi = Math.min(R.size(N), lo + N.window.rows); wide = edge.right > 5; for (const r of rows) r.mesh.count = 0; slab.mesh.count = line.mesh.count = 0;
      const P = pileAt(), from = (k: number): V => (k < lo ? { ...P, y: P.y + (k + 1) * TALL } : heapAt(k - lo)), run = show ? show.at / show.seconds / N.show.charge : 1;
      if (play.shapes) { N.rows.forEach((_, k) => rows[k].put(((k % 7) - 3) * (wide ? 1.7 : 0.95), 0.3, k < 7 ? 2 : 5, wide ? 1.35 : 0.8, t * 0.7)); }
      else {
        // The pile: a step for each packed row, the oldest at the bottom, with its own things standing along the step and a dark line under each. The newest is heaped on top.
        for (let k = 0; k < lo; k++) {
          const r = stepOf(k, lo), y = P.y + k * TALL, s = wide ? 0.95 : 0.62, top = k === lo - 1; slab.put(P.x, y + TALL / 2, P.z, r, 0.2 * k, TALL); line.put(P.x, y + 0.03, P.z, r * 1.03, 0.2 * k, 0.07);
          if (top) { for (let i = 0; i < 16; i++) { const a = HEAP[i]; rows[k].put(P.x + a.x * r * 0.36, y + TALL + a.y * r * 0.3, P.z + a.z * r * 0.36, s * 1.25, noise(i + 2) * 6.3); } continue; }
          const on = (r + stepOf(k + 1, lo)) / 2, n = Math.max(3, Math.floor((on * 3.5) / (s * 0.95))); for (let i = 0; i < n; i++) { const a = -0.18 + ((i + 0.5) / n) * 3.5; rows[k].put(P.x + Math.cos(a) * on, y + TALL, P.z + Math.sin(a) * on, s, Math.PI / 2 - a); }
        }
        for (let k = lo; k < hi; k++) {
          const n = drawn(g.rows[k]), h = heapAt(k - lo), pop = fresh.k === k && fresh.at < 0.45 ? 1 + Math.sin((fresh.at / 0.45) * Math.PI) * 0.22 : 1, gap = (k ? 0.62 : 0.4) * BIG(), s = (k ? 0.76 : 0.95) * BIG();
          const still = k ? 0 : 0.12, quick = 1 + g.fast[k] * 0.8;
          for (let i = 0; i < n; i++) { const a = HEAP[i]; rows[k].put(h.x + a.x * gap, h.y + a.y * gap + (i > n - 5 ? Math.abs(Math.sin(t * 5 * quick + i * 1.7)) * (still || (k > 7 ? 0.1 : 0.03)) : 0), h.z + a.z * gap, s * pop, noise(i + 2) * 6.3 + (k > 7 ? t * 0.35 : 0)); }
          if (n && night > 0.02 && !stage) models.pool.put(h.x, 0.075, h.z + 0.4, 1.7 * BIG());
        }
        // Each row makes the row under it, so a few of those are always on their way down the chain.
        if (!stage) for (let k = Math.max(1, lo); k < hi; k++) if (g.rows[k] >= 1) { const a = from(k), b = from(k - 1), pace = 0.4 * Math.min(2.2, 1 + g.fast[k] * 0.4); for (let i = 0; i < 2; i++) { const p = (t * pace + i / 2 + noise(k)) % 1; rows[k - 1].put(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p + 0.5 + 5.2 * p * (1 - p) * 0.55, a.z + (b.z - a.z) * p, 0.7 * BIG() * Math.min(1, 6 * p, 6 * (1 - p)), t * 3 + i); } }
      }
      // An eruption: every heap pours up into the crater, and then the whole chain is in the air.
      if (show && run < 1) for (let k = 0; k < show.report.went.length; k++) {
        const had = show.report.went[k]; if (had < 1) continue; const packed = k < show.bottom, w = packed ? 6 : Math.min(40, drawn(had)), a = packed ? { ...P, y: P.y + k * TALL } : heapAt(k - show.bottom);
        for (let i = 0; i < w; i++) { const c = HEAP[i], p = clamp(run * 1.9 - 0.9 * (1 - i / w)), e = p * p * (3 - 2 * p), x = a.x + c.x * 0.6 * BIG(), y = a.y + c.y * 0.6 * BIG(), z = a.z + c.z * 0.6 * BIG(); if (p < 1) rows[k].put(x + (M.x - x) * e, y + (M.height - y) * e + 7 * e * (1 - e), z + (M.z - z) * e, 0.75 * BIG() * (1 - 0.4 * e), i + p * 9); }
      }
      if (show && rise > 0) {
        const half = 9.4, across = half * Math.min(1.7, camera.aspect), has = show.report.went.map((n, k) => ({ n, k })).filter((x) => x.n >= 1 && x.k);
        for (const { n, k } of has) for (let i = 0; i < Math.min(MOST.air, Math.floor(n)); i++) {
          const s = noise(k * 31 + i), s2 = noise(k * 17 + i * 3 + 5), p = (t * (0.24 + s * 0.16) + s2) % 1, a = noise(i * 7 + k) * 6.28 + p * 1.4, out = 0.8 + p ** 1.1 * (0.25 + s * 0.7) * across, up = 1 - (1 - p) ** 2, y0 = Math.max(M.height, tipY - half * 1.2), y1 = tipY + (s2 - 0.45) * half;
          rows[k].put(M.x + Math.cos(a) * out, y0 + (y1 - y0) * up, M.z + Math.sin(a) * out * 0.4 + (i ? 0 : 6), (0.75 + s * 0.5) * (i ? 1 : 1.25) * Math.min(1, 8 * p, 7 * (1 - p)), t * (1 + s) + i, undefined, t * (0.6 + s2));
        }
      }
      // Heat: sparks run from the chickens up into the mountain, and it warms as the launch gets strong enough.
      const near = R.isOver(g, N) || stage ? 0 : R.along(g, N) ** 3; if (near > 0.03) models.spark.put(M.x, M.height - 1.5 + 1.1 * near ** 0.5, M.z, 1.1 + near * 1.1, t, 0.7);
      if (!stage && g.rows[0] >= 1) { const a = from(0), w = Math.min(14, 2 + Math.round(1.3 * Math.log10(1 + g.rows[0]))); for (let i = 0; i < w; i++) { const p = (t * 0.3 + noise(i + 11)) % 1, side = (noise(i) - 0.5) * 1.6; models.ember.put(a.x + side + (M.x - a.x) * p, 0.4 + p * p * (M.height - 0.6), a.z + (M.z + 1.2 - a.z) * p, 0.14 * Math.min(1, 7 * p, 7 * (1 - p)) + 0.03); } }
      const foot = wide ? -4.1 : -3.6; for (const side of [-1, 1]) { const x = side * (wide ? 3.6 : 2.6); models.totem.put(x, 0, foot + 0.3, 1.9); if (night > 0.02 && !stage) { models.flame.put(x, 3.95, foot + 0.3, 2.3 * night); models.pool.put(x, 0.075, foot + 0.9, 2.2); } }
      if (!stage) models.pool.skin.opacity = 0.5 * night;
      for (const r of [...rows, slab, line]) { r.mesh.visible = r.mesh.count > 0; r.mesh.instanceMatrix.needsUpdate = true; }
    } };
  };
  return { cast, eye };
}
