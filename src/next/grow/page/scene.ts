/**
 * What stands on the island: the volcano itself, built course by course out of what was dug and forged, a heap for each living row, the seams with their diggers, and the hot rocks an eruption leaves.
 * The volcano is this version's own: wide courses push its foot out, tall ones raise it, and each course keeps the ink of its material, the oldest at the bottom.
 */
import * as THREE from 'three';
import { world as W } from '../../page/look';
import type { Mountain } from '../../page/layout';
import type { Cast } from '../../page/world';
import { sender } from '../../page/world/sent';
import { clamp, noise } from '../../page/world/shapes';
import * as R from '../rules';
import { play } from './game';
import { digger, INK, lump, SHAPES } from './shapes';

export interface V { x: number; y: number; z: number }
/** The most drawn in one heap. The counts on screen are always the real ones. */
export const MOST = { heap: 48, ore: 14, courses: 64 };
/** Places in a heap, from the middle out and up, so a growing heap only ever adds to itself. */
const HEAP = (() => { const at: (V & { d: number })[] = []; for (let y = 0; y < 5; y++) for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const i = at.length, a = x + (y % 2) * 0.5 + (noise(i) - 0.5) * 0.4, b = z + (y % 2) * 0.5 + (noise(i + 7) - 0.5) * 0.4; at.push({ x: a, y: y * 0.75, z: b, d: Math.hypot(a, b, y * 1.5) }); } return at.sort((p, q) => p.d - q.d).slice(0, MOST.heap); })();
/** A few are drawn one for one; after that a heap fills out with every ten times more. */
export const drawn = (n: number, most = MOST.heap) => (n < 12 ? Math.floor(n + 1e-6) : Math.min(most, Math.round(12 + 7 * Math.log10(n / 12))));

/** How big the volcano stands for the courses it has. Wide courses push the foot and the crater out, tall ones raise it. Its front foot never moves, so nothing on the island is ever buried. */
export function mountainOf(wide: number, tall: number): Mountain { const base = 1.9 + 0.4 * wide, crater = 0.6 + 0.1 * wide; return { x: 0, z: -4.9 - base, base, crater, height: 1.8 + 0.5 * tall }; }
/** The volcano as it is drawn right now: it grows over a moment, never in a jump. */
const now = { wide: 0, tall: 0, set: false }; let M: Mountain = mountainOf(0, 0), wideLand = true;
export const mountainNow = () => M;
/** The test scene's look at every model: a volcano with a band of every material, every heap, every seam and the diggers. */
const EVERY = { wide: 12, tall: 12 };
/** How much bigger than life everything stands, so a heap reads from this far away. It grows a little with the volcano, as the picture pulls back. */
const BIG = () => (wideLand ? 1.7 : 1.3) * clamp(M.base / 4.7, 1, 2.4) ** 0.5;
/** Where each living row has its heap: chickens nearest the way up, the rest behind and beside them. */
export function heapAt(k: number): V { const [x, z] = (wideLand ? [[-2.3, 0.9], [2.4, 0.9], [-5.3, 2.5], [5.4, 2.5], [-3.1, 5.0], [3.2, 5.0]] : [[-1.55, 0.7], [1.6, 0.7], [-2.5, 3.4], [2.55, 3.4], [-1.55, 6.3], [1.6, 6.3]])[k % 6]; return { x, y: 0.06, z }; }
export const tallOf = (n: number) => (0.75 + 0.3 * drawn(n) ** 0.42) * BIG();
/** Seams lie at the volcano's foot, left and right of the way up. `i` is its place among the seams, in the order they open. */
export function seamAt(i: number): V { const a = ([-0.52, 0.52, -0.9, 0.9][i % 4]) * (wideLand ? 1 : 0.62), r = M.base + (wideLand ? 1.5 : 1.2); return { x: M.x + Math.sin(a) * r, y: 0.06, z: M.z + Math.cos(a) * r }; }
/** Hot rocks lie in front of the volcano. */
export function rockAt(i: number): V { const w = wideLand ? 1 : 0.55; return { x: (((i * 2.3 + 1.2) % 7) - 3.2) * 0.95 * w, y: 0.3, z: -3.5 + (i % 3) * 0.75 }; }
/** What the picture must keep in sight besides the top of the volcano: only as far forward as the heaps that are there, so a new game is all sandcastle. The same list until something moves, so the camera isn't fitted again for nothing. */
let kept: number[][] = [], keptKey = '';
export function keep(sheet: boolean): number[][] {
  const reach = Math.max(wideLand ? 6.6 : 3.3, M.base * 0.82 + 1), far = Math.max(0, play.g.rows.reduce((top, n, k) => (n >= 1 ? k : top), 0)) >> 1, front = wideLand ? [3.4, 4.8, sheet ? 5.6 : 6.4][far] : [3.2, 5.4, sheet ? 6.6 : 7.6][far], key = `${reach.toFixed(2)}|${front}|${M.z.toFixed(2)}`;
  if (key !== keptKey) { keptKey = key; kept = [[-reach, 0, front], [reach, 0, front], [-reach, 0, M.z + M.base * 0.6], [reach, 0, M.z + M.base * 0.6]]; }
  return kept;
}

export function makeCast(canvas: HTMLCanvasElement) {
  let camera: THREE.PerspectiveCamera; const v = new THREE.Vector3();
  const spot = (p: V) => { const b = canvas.getBoundingClientRect(); v.set(p.x, p.y, p.z).project(camera); return { x: ((v.x + 1) / 2) * b.width, y: ((1 - v.y) / 2) * b.height }; };
  const eye = {
    spot,
    /** The volcano on the page: its top, the two ends of its foot, and whether a press lands on it. */
    volcano() { const top = spot({ x: M.x, y: M.height, z: M.z }), l = spot({ x: M.x - M.base, y: 0, z: M.z + M.base * 0.35 }), r = spot({ x: M.x + M.base, y: 0, z: M.z + M.base * 0.35 }), foot = spot({ x: M.x, y: 0, z: M.z + M.base }); return { top, left: l.x, right: r.x, bottom: Math.max(l.y, foot.y) }; },
    onVolcano(x: number, y: number) { const b = canvas.getBoundingClientRect(), o = eye.volcano(), px = x - b.left, py = y - b.top, pad = 22, mid = (o.left + o.right) / 2, h = Math.max(1, o.bottom - o.top.y), k = clamp((py - o.top.y + pad) / h); return py > o.top.y - pad && py < o.bottom + pad && Math.abs(px - mid) < pad + ((o.right - o.left) / 2) * (0.28 + 0.72 * k); },
  };
  const cast = (scene: THREE.Scene, eyeOf: THREE.PerspectiveCamera): Cast => {
    camera = eyeOf; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), turned = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), skin = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), tint = new THREE.Color();
    const many = (geometry: THREE.BufferGeometry, max: number, material: THREE.Material = skin) => {
      const mesh = new THREE.InstancedMesh(geometry, material, max); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh); mesh.count = 0; const to = sender(mesh);
      return { mesh, /** Sends what changed this frame, and nothing if nothing did. */ send: () => to.send(), put(x: number, y: number, z: number, size: number, turn = 0, tall = size, tip = 0, ink?: string) { if (mesh.count >= max) return; if (ink) to.ink(mesh.count, tint.set(ink)); to.place(mesh.count++, m4.compose(p3.set(x, y, z), q.setFromEuler(turned.set(tip, turn, tip * 0.7)), s3.set(size, tall, size))); } };
    };
    const rows = play.N.rows.map((r) => many(SHAPES[r.id](), MOST.heap + 46)), men = many(digger(), 24);
    // The courses: one cut ring each, a little narrower at its top than its foot, so the whole stands in steps like a castle of sand. A dark line lies under each.
    const course = many(new THREE.CylinderGeometry(0.88, 1, 1, 14).translate(0, 0.5, 0), MOST.courses, new THREE.MeshLambertMaterial({ flatShading: true })), line = many(new THREE.CylinderGeometry(1, 1, 1, 14), MOST.courses, new THREE.MeshLambertMaterial({ color: W.ink })), ore = many(lump(), 80);
    const lava = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); scene.add(lava);
    return { wideFrom: 1.2, bare: true,
      /** The world asks once a frame how big the volcano is. During a Big One it stands as it was, and melts down after. */
      mountain(dt) {
        const { g, show } = play, to = show?.report.big ? show : play.shapes ? EVERY : g;
        if (!now.set) { now.set = true; now.wide = to.wide; now.tall = to.tall; } else for (const k of ['wide', 'tall'] as const) { const far = to[k] - now[k]; now[k] = Math.abs(far) < 0.004 ? to[k] : now[k] + far * Math.min(1, dt * 3); }
        return (M = mountainOf(now.wide, now.tall));
      },
      draw(models, { t, stage, edge, rise, tipY, night }) {
        const { g, N, show, fresh } = play, all = play.shapes && !show; wideLand = edge.right > 5; for (const r of [...rows, men, course, line, ore]) r.mesh.count = 0;
        const run = show ? show.at / show.seconds / N.show.charge : 1, big = !!show?.report.big, hop = (what: string) => (fresh.what === what && fresh.at < 0.45 ? 1 + Math.sin((fresh.at / 0.45) * Math.PI) * 0.22 : 1), over = R.isOver(g, N);
        // The volcano. Two courses of sand it starts with, then every course built, each in its material's ink.
        const built = show && big ? show.wide + show.tall : all ? N.body.each * N.materials.length : R.courses(g), n = Math.min(MOST.courses, 2 + built), top = M.crater / 0.88, each = M.height / n, lines = n <= 16;
        for (let j = 0; j < n; j++) {
          const c = Math.round((j * (2 + built)) / n) - 2, m = N.materials[Math.min(N.materials.length - 1, Math.max(0, Math.floor(c / N.body.each)))].id, r = n > 1 ? M.base + (top - M.base) * (j / (n - 1)) : M.base, pop = j === n - 1 ? hop('body') : 1;
          course.put(M.x, j * each, M.z, r * pop, j * 0.37, each * pop, 0, INK[m]);
          if (lines || c % N.body.each === 0) line.put(M.x, j * each + 0.02, M.z, r * 1.015, j * 0.37, lines ? 0.05 : 0.09);
        }
        const hot = over || stage ? 0 : R.along(g, N) ** 3; lava.position.set(M.x, M.height + 0.03, M.z); lava.scale.setScalar(M.crater * 0.82); (lava.material as THREE.MeshBasicMaterial).color.set(W.lavaHot).multiplyScalar(1.2 + 0.2 * Math.sin(t * 2) + hot * 1.6 + (stage ? stage.run * 2.5 : 0));
        // The living rows, each a heap, and a few of each on their way to the row they make.
        const B = BIG();
        for (let k = 0; k < N.rows.length; k++) {
          const count = big && show ? 0 : all ? 40 : g.rows[k], w = drawn(count), h = heapAt(k), gap = (k ? 0.6 : 0.4) * B, s = (k ? 0.74 : 0.92) * B, pop = hop(`rows.${k}`);
          for (let i = 0; i < w; i++) { const a = HEAP[i]; rows[k].put(h.x + a.x * gap, h.y + a.y * gap + (i > w - 5 && !k ? Math.abs(Math.sin(t * 5 + i * 1.7)) * 0.12 : 0), h.z + a.z * gap, s * pop, noise(i + 2 + k) * 6.3); }
          if (w && night > 0.02 && !stage) models.pool.put(h.x, 0.075, h.z + 0.4, 1.6 * B);
          if (k && !stage && count >= 1) { const a = h, b = heapAt(k - 1); for (let i = 0; i < 2; i++) { const p = (t * 0.4 + i / 2 + noise(k)) % 1; rows[k - 1].put(a.x + (b.x - a.x) * p, 0.5 + 2.6 * p * (1 - p), a.z + (b.z - a.z) * p, 0.7 * B * Math.min(1, 6 * p, 6 * (1 - p)), t * 3 + i); } }
        }
        // The seams: a heap of what has been dug, and the diggers at work on it.
        const open = all ? N.materials.map((_, m) => m).filter((m) => !N.materials[m].from) : R.seams(g, N), crew = all ? 4 : g.dig.reduce((a, b) => a + (b >= 1 ? 1 : 0), 0) + (g.dig[0] >= 10 ? 1 : 0);
        open.forEach((m, i) => {
          const at = seamAt(i), ink = INK[N.materials[m].id], w = all ? 14 : Math.max(3, drawn(g.ore[m], MOST.ore)), pop = hop(`seam.${m}`);
          for (let j = 0; j < w; j++) { const a = HEAP[j]; ore.put(at.x + a.x * 0.42 * B, at.y + a.y * 0.34 * B, at.z + a.z * 0.42 * B, 0.62 * B * pop * (j < 3 ? 1.25 : 1), noise(j + m * 9) * 6.3, undefined, 0, ink); }
          for (let j = 0; j < Math.min(4, crew); j++) { const a = 0.9 + j * 1.5 + i; men.put(at.x + Math.cos(a) * 1.15 * B, 0.05 + Math.abs(Math.sin(t * 4 + j * 2.1 + i)) * 0.1, at.z + Math.sin(a) * 1.15 * B, 1.15 * B, -a + Math.PI / 2, undefined, Math.sin(t * 4 + j * 2.1 + i) * 0.25); }
        });
        // Hot rocks, still glowing.
        if (!stage) g.bombs.forEach((_, i) => { const p = rockAt(i); models.cinder.put(p.x, p.y, p.z, 0.75 * B, i * 1.3); models.ember.put(p.x, p.y + 0.25 * B + Math.sin(t * 3 + i) * 0.05, p.z, 0.34 * B); });
        // An eruption: the chickens that fit pour up into the crater. At a Big One everything alive goes.
        if (show && run < 1) for (let k = 0; k < (big ? N.rows.length : 1); k++) {
          const had = k ? show.rows[k] : Math.max(show.rows[0], show.report.load); if (had < 1) continue; const w = Math.min(40, drawn(had)), a = heapAt(k);
          for (let i = 0; i < w; i++) { const c = HEAP[i], p = clamp(run * 1.9 - 0.9 * (1 - i / w)), e = p * p * (3 - 2 * p), x = a.x + c.x * 0.5 * B, y = a.y + c.y * 0.5 * B, z = a.z + c.z * 0.5 * B; if (p < 1) rows[k].put(x + (M.x - x) * e, y + (M.height - y) * e + (4 + M.height * 0.5) * e * (1 - e), z + (M.z - z) * e, 0.75 * B * (1 - 0.4 * e), i + p * 9); }
        }
        if (show && big && rise > 0) for (let k = 1; k < N.rows.length; k++) for (let i = 0; i < Math.min(10, Math.floor(show.rows[k])); i++) {
          const s = noise(k * 31 + i), s2 = noise(k * 17 + i * 3 + 5), p = (t * (0.24 + s * 0.16) + s2) % 1, a = noise(i * 7 + k) * 6.28 + p * 1.4, out = 0.8 + p ** 1.1 * (0.25 + s * 0.7) * 12, up = 1 - (1 - p) ** 2, y0 = Math.max(M.height, tipY - 11), y1 = tipY + (s2 - 0.45) * 9;
          rows[k].put(M.x + Math.cos(a) * out, y0 + (y1 - y0) * up, M.z + Math.sin(a) * out * 0.4, (0.9 + s * 0.6) * B * Math.min(1, 8 * p, 7 * (1 - p)), t * (1 + s) + i, undefined, t * (0.6 + s2));
        }
        // Heat: sparks run from the chickens up into the crater, and it glows as the next thing comes within reach.
        if (hot > 0.03) models.spark.put(M.x, M.height + 0.2 + 0.6 * hot ** 0.5, M.z, (0.5 + hot * 0.9) * Math.max(1, M.crater), t, 0.7);
        if (!stage && g.rows[0] >= 1) { const a = heapAt(0), w = Math.min(12, 2 + Math.round(1.3 * Math.log10(1 + g.rows[0]))); for (let i = 0; i < w; i++) { const p = (t * 0.3 + noise(i + 11)) % 1, side = (noise(i) - 0.5) * 1.6; models.ember.put(a.x + side + (M.x - a.x) * p, 0.4 + p * p * (M.height - 0.2), a.z + (M.z + M.base * 0.3 - a.z) * p, 0.14 * Math.min(1, 7 * p, 7 * (1 - p)) + 0.03); } }
        if (!stage) models.pool.skin.opacity = 0.5 * night;
        for (const r of [...rows, men, course, line, ore]) { r.mesh.visible = r.mesh.count > 0; r.send(); }
      },
    };
  };
  return { cast, eye };
}
