/**
 * What stands on the island: the volcano, course by course in the ink of what it is built of, the road with what walks up it, the seams with their diggers, the wrecks where they fell, and the old mountain under the new one.
 * The lines between the courses glow from the bottom up as far as the volcano is full: it is its own gauge.
 * It also draws what the shared world has no picture for: the lava that runs down after an eruption, buries the mountain, and hardens into new ground.
 */
import * as THREE from 'three';
import { world as W } from '../../page/look';
import type { Mountain } from '../../page/layout';
import { comfort } from '../../page/world/comfort';
import type { Cast } from '../../page/world';
import { sender } from '../../page/world/sent';
import { clamp, ease, noise } from '../../page/world/shapes';
import * as R from '../rules';
import { play, wreckLands, type Show } from './game';
import { INK, LAVA, lump, SHAPES, WORKERS, WRECKS } from './shapes';

export interface V { x: number; y: number; z: number }
/** The most drawn of each. The counts on screen are always the real ones. */
export const MOST = { ore: 12, courses: 44, road: 24 };
const HEAP = (() => { const at: (V & { d: number })[] = []; for (let y = 0; y < 3; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const i = at.length, a = x + (y % 2) * 0.5 + (noise(i) - 0.5) * 0.4, b = z + (y % 2) * 0.5 + (noise(i + 7) - 0.5) * 0.4; at.push({ x: a, y: y * 0.75, z: b, d: Math.hypot(a, b, y * 1.5) }); } return at.sort((p, q) => p.d - q.d).slice(0, MOST.ore); })();
/** A few are drawn one for one; after that a heap fills out with every ten times more. */
export const drawn = (n: number, most = MOST.ore) => (n < 4 ? Math.floor(n + 1e-6) : Math.min(most, Math.round(4 + 3 * Math.log10(n / 4))));
/** How big the volcano stands for its courses. Its front foot never moves, so nothing on the island is ever buried by building. */
export function mountainOf(courses: number): Mountain { const base = 1.9 + 0.3 * courses, crater = 0.6 + 0.08 * courses; return { x: 0, z: -4.9 - base, base, crater, height: 1.8 + 0.42 * courses }; }
let now = -1, M: Mountain = mountainOf(0), wideLand = true;
export const mountainNow = () => M;
/** How far through the end of a mountain the show is: the lava running down, the mountain going under, and the new ground cooling. Each 0 to 1. */
export function burial(s: Show, N = play.N) { const p = s.at / s.seconds, L = N.show.lava; return { run: clamp((p - L) / 0.2), sink: ease(clamp((p - L - 0.2) / 0.18)), cool: clamp((p - L - 0.24) / 0.2), new: p > 0.9 }; }
const BIG = () => (wideLand ? 1.6 : 1.25) * clamp(M.base / 4.7, 1, 2.4) ** 0.5;
/** Where each wreck lies, further out under a bigger mountain so the road stays clear, by the place of its thing in the sky. What is dug from a wreck is dug right there. */
const WIDE = [[-5.2, -0.9], [5.3, -0.9], [5.5, 2], [-5.4, 2.1], [-3.4, 4.7], [3.7, 4.7], [-6.2, 5]], TALL = [[-2.5, -1.1], [2.5, -1.1], [2.6, 1.6], [-2.6, 1.6], [-2.6, 4.2], [2.6, 4.2], [-2.4, 6.4]];
export function wreckAt(i: number): V { const [x, z] = (wideLand ? WIDE : TALL)[i % 7]; return { x: x * clamp(M.base / 4.7, 1, wideLand ? 1.5 : 2), y: 0.06, z }; }
/** Sand and rock lie at the volcano's foot, left and right of the road. */
export function seamAt(m: number): V { const from = play.N.sky.findIndex((s) => s.id === play.N.materials[m].opens); if (from >= 0) return wreckAt(from); const a = (m ? 0.62 : -0.62) * (wideLand ? 1 : 0.8), r = M.base + (wideLand ? 1.6 : 1.1); return { x: M.x + Math.sin(a) * r, y: 0.06, z: M.z + Math.cos(a) * r }; }
/** The road: in from the front, winding to the volcano's foot, then straight up its side into the crater. */
let road = new THREE.CatmullRomCurve3(), roadKey = '';
const FOOT = 0.7;
function layRoad() {
  const key = `${wideLand}`; if (key === roadKey) return; roadKey = key; const w = wideLand ? 1 : 0.62;
  road = new THREE.CatmullRomCurve3([[0.8, 9.5], [1.4, 5.6], [-1.7, 2.6], [1.3, -0.8], [0, -4.9]].map(([x, z]) => new THREE.Vector3(x * w, 0.06, z)));
}
const at = new THREE.Vector3();
export function roadAt(p: number): V { if (p < FOOT) { road.getPoint(p / FOOT, at); return { x: at.x, y: at.y, z: at.z }; } const k = (p - FOOT) / (1 - FOOT); return { x: M.x, y: 0.06 + (M.height + 0.2) * k, z: M.z + M.base + (M.crater * 0.5 - M.base) * k }; }
/** What the picture must keep in sight besides the top of the volcano. The same list until something moves, so the camera isn't fitted again for nothing. */
let kept: number[][] = [], keptKey = '';
export function keep(): number[][] {
  const reach = Math.max(wideLand ? 6.4 : 3.2, M.base * 0.82 + 1), front = play.g.broken > 4 ? (wideLand ? 5.8 : 5.4) : wideLand ? 3.4 : 3, key = `${reach.toFixed(2)}|${front}|${M.z.toFixed(2)}`;
  if (key !== keptKey) { keptKey = key; kept = [[-reach, 0, front], [reach, 0, front], [-reach, 0, M.z + M.base * 0.6], [reach, 0, M.z + M.base * 0.6]]; } return kept;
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
    camera = eyeOf; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), turned = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), skin = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), tint = new THREE.Color(), cold = new THREE.Color(), mixed = new THREE.Color();
    const many = (geometry: THREE.BufferGeometry, max: number, material: THREE.Material = skin, shadow = true) => {
      const mesh = new THREE.InstancedMesh(geometry, material, max); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = shadow; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh); mesh.count = 0; const to = sender(mesh);
      return { mesh, /** Sends what changed this frame, and nothing if nothing did. */ send: () => to.send(), put(x: number, y: number, z: number, size: number, turn = 0, tall = size, tip = 0, ink?: string | THREE.Color) { if (mesh.count >= max) return; if (ink) to.ink(mesh.count, tint.set(ink)); to.place(mesh.count++, m4.compose(p3.set(x, y, z), q.setFromEuler(turned.set(tip, turn, tip * 0.7)), s3.set(size, tall, size))); } };
    };
    const N0 = play.N, walkers = N0.fuels.map((f) => many(SHAPES[f.id](), MOST.road)), men = N0.diggers.map((d) => many(WORKERS[d.id](), 8)), wrecks = N0.sky.map((s) => (WRECKS[s.id] ? many(WRECKS[s.id](), 1) : null));
    const ring = () => new THREE.CylinderGeometry(0.88, 1, 1, 14).translate(0, 0.5, 0), flat = () => new THREE.MeshLambertMaterial({ flatShading: true });
    const course = many(ring(), MOST.courses, flat()), line = many(new THREE.CylinderGeometry(1, 1, 1, 14), MOST.courses, new THREE.MeshLambertMaterial({ color: W.ink })), ore = many(lump(), 60), dirt = many(new THREE.CylinderGeometry(1, 1.1, 1, 9), 40, flat(), false);
    // Lava glows, so it is brighter than white: the lines between the courses, and everything that runs down.
    const glow = new THREE.MeshBasicMaterial(); glow.color.setScalar(1.45); const flow = many(ring(), MOST.courses * 3, glow, false), field = many(new THREE.CylinderGeometry(0.94, 1, 1, 18).translate(0, 0.5, 0), 1, flat(), false);
    const lava = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); scene.add(lava);
    const all = [...walkers, ...men, ...wrecks.filter((x) => x !== null), course, line, ore, dirt, flow, field]; let spread = 0;
    return { wideFrom: 1.2, bare: true,
      /** The world asks once a frame how big the volcano is. It stands as it was until the lava has it, then goes under. */
      mountain(dt) {
        const { g, show } = play, to = show ? show.courses + (show.next - show.courses) * burial(show).sink : play.shapes ? R.mostCourses(play.N) : g.courses;
        now = now < 0 || show ? to : Math.abs(to - now) < 0.004 ? to : now + (to - now) * Math.min(1, dt * 4); return (M = mountainOf(now));
      },
      draw(models, { t, stage, edge, rise, night }) {
        const { g, N, show, fresh } = play, every = play.shapes && !show; wideLand = edge.right > 5; layRoad(); for (const r of all) r.mesh.count = 0;
        const p = show ? show.at / show.seconds : 1, end = show ? burial(show) : null, rush = show ? clamp(p / N.show.charge) : 0, hop = (what: string) => (fresh.what === what && fresh.at < 0.45 ? 1 + Math.sin((fresh.at / 0.45) * Math.PI) * 0.22 : 1), over = R.isOver(g, N) && !show, B = BIG(), full = show ? (rise > 0 ? 1 : p < 0.4 ? 1 : 0) : over ? 0 : g.heat / R.holds(g, N);
        // The volcano: two courses of sand it starts as, then every course built, each in its material's ink. The lines under them glow as far up as it is full.
        const built = show && !end!.new ? Math.round(now) : every ? R.mostCourses(N) : show ? show.next : g.courses, n = Math.min(MOST.courses, 2 + built), top = M.crater / 0.88, each = M.height / n, running = !!show && end!.run > 0 && !end!.new;
        // Bands of brighter and darker lava slide down it, then all of it goes red, and dark.
        const flowInk = (band: number) => { const b = ((Math.floor(band) % 4) + 4) % 4; cold.set(b === 0 ? W.core : b === 2 ? W.lava : b === 3 ? LAVA.warm : LAVA.hot); if (end) cold.lerp(mixed.set(LAVA.warm), clamp(end.cool * 2)).lerp(mixed.set(LAVA.cold), clamp(end.cool * 2 - 1)); return cold; };
        for (let j = 0; j < n; j++) {
          const m = N.materials[Math.max(0, R.materialOf(N, Math.max(0, j - 2)).m)].id, r = n > 1 ? M.base + (top - M.base) * (j / (n - 1)) : M.base, pop = j === n - 1 ? hop('body') * hop('stoke') ** 0.4 : 1, hot = j / n < full;
          if (running && j / n >= 1 - end!.run) flow.put(M.x, j * each, M.z, r * (1.03 + 0.03 * Math.sin(t * 5 + j)), j * 0.37, each * 1.02, 0, flowInk(j + t * 5)); else course.put(M.x, j * each, M.z, r * pop, j * 0.37, each * pop, 0, INK[m]);
          if (!running) (hot ? flow : line).put(M.x, j * each + (hot ? 0 : 0.02), M.z, r * 1.015, j * 0.37, hot ? 0.09 : 0.05, 0, hot ? (full > 0.98 ? LAVA.hot : W.lava) : undefined);
        }
        // Tongues of lava run ahead of the rest, down to the ground and out over it.
        if (end && end.run > 0 && end.sink < 1) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + noise(i) * 0.5, far = clamp(end.run * (1.1 + noise(i + 3) * 0.5)); for (let k = 0; k < 5; k++) { const d = far * (1 - k * 0.08), r = M.crater + (M.base + 1.4 - M.crater) * d, y = Math.max(0.05, M.height * (1 - d * 1.06)); flow.put(M.x + Math.sin(a) * r, y, M.z + Math.cos(a) * r, (0.55 - k * 0.05) * B, a, 0.3 * B, 0, flowInk(i * 1.7 - k + t * 6)); } }
        // The ground it leaves: dark and hard, with the old mountain sticking out of it for as long as any is left.
        const left = g.old.reduce((a, b) => a + b, 0), out = show ? (end!.run > 0 ? M.base + 2.6 * end!.run + (mountainOf(show.courses).base - M.base) * 0.5 * end!.sink : 0) : left > 0.5 ? M.base + 1 + 0.35 * drawn(left) : 0;
        spread = show ? out : spread + (out - spread) * 0.06; if (spread > 0.5) { if (running && end!.cool < 0.98) flow.put(M.x, 0.02, M.z, spread, 0.2, 0.12, 0, flowInk(2)), flow.put(M.x, 0.05, M.z, spread * (0.72 + 0.06 * Math.sin(t * 2)), 1, 0.13, 0, flowInk(1)); else field.put(M.x, 0.02, M.z, spread, 0.2, 0.13, 0, LAVA.cold); }
        if (!show || end!.new) g.old.forEach((x, m) => { for (let i = 0; i < Math.min(4, drawn(x)); i++) { const a = -1.15 + ((m * 4 + i) / (N.materials.length * 4)) * 2.3 + (noise(i + m * 5) - 0.5) * 0.1, r = M.base + 0.5 + noise(m + i * 7) * 0.7; ore.put(M.x + Math.sin(a) * r, 0.05, M.z + Math.cos(a) * r, 0.8 * B, noise(i * 3 + m) * 6, 0.95 * B, 0.3, INK[N.materials[m].id]); } });
        const hot = over || stage ? 0 : full; lava.visible = !running; lava.position.set(M.x, M.height + 0.03, M.z); lava.scale.setScalar(M.crater * 0.82); (lava.material as THREE.MeshBasicMaterial).color.set(W.lavaHot).multiplyScalar(0.7 + 0.15 * Math.sin(t * 2) + hot * 1.8 + (stage ? stage.run * 2.5 : 0));
        // The road, and what walks up it: one for one what is burning now, with a few of the older kinds along for the company.
        for (let i = 0; i <= 22; i++) { const a = roadAt((i / 22) * FOOT); dirt.put(a.x, 0.03, a.z, (0.5 + 0.1 * noise(i)) * (wideLand ? 1 : 0.8), i, 0.05, 0, W.wood); }
        const walk = (k: number, i: number, of: number, size: number, side: number) => {
          const at0 = (t * 0.075 + i / of + noise(k * 3) * 0.5) % 1, d = rush ? at0 + (1.02 - at0) * rush ** 1.6 : at0, a = roadAt(Math.min(1, d)), b = roadAt(Math.min(1, d + 0.02)), step = t * 7 + i * 1.9; if (show && p > N.show.charge) return;
          const s = size * B * clamp((1 - d) * 14, 0, 1) * clamp(d * 20 + 0.2, 0, 1); walkers[k].put(a.x + side, a.y + Math.abs(Math.sin(step)) * 0.16 * size, a.z, s, Math.atan2(b.x - a.x, b.z - a.z), s, Math.sin(step) * 0.09);
          if (d > 0.93 && !stage) models.ember.put(M.x + (noise(i + k) - 0.5) * M.crater, M.height + 0.3 + (d - 0.93) * 22, M.z, 0.26 * B * (1 - (d - 0.93) / 0.07));
        };
        const kind = show ? show.fuel : g.fuel, count = show ? show.on : g.on; if (!over) { if (every) N.fuels.forEach((_, k) => walk(k, k, N.fuels.length, 1, 0)); else if (kind >= 0) { for (let i = 0; i < count; i++) walk(kind, i, count, hop('fuel') ** 0.5, 0); for (let k = Math.max(0, kind - 2); k < kind; k++) for (let i = 0; i < 2; i++) walk(k, i, 2, 0.5, k % 2 ? 0.75 : -0.75); } }
        // What was broken lies where it came down. The newest is still on its way at first.
        for (let i = 0; i < (every ? N.sky.length - 1 : g.broken); i++) {
          const w = wrecks[i]; if (!w) continue; const a = wreckAt(i), s = (wideLand ? 0.78 : 0.62) * B; if (!show || show.report.broke !== i) { w.put(a.x, a.y, a.z - 0.5, s, i % 2 ? -0.4 : 0.4); continue; }
          const from = N.show.top + N.show.hit * 0.7, to = wreckLands(N); if (p < from) continue; const k = clamp((p - from) / (to - from)), after = clamp((p - to) * 12), bounce = k >= 1 ? 0.7 * Math.abs(Math.sin(after * 6.3)) * (1 - after) : 0, y = 24 * (1 - k * k);
          w.put(a.x + (M.x - a.x) * (1 - k) * 0.7, a.y + y + bounce, a.z - 0.5 + (M.z - a.z) * (1 - k) * 0.6, s * (k >= 1 ? 1 + 0.25 * Math.sin(after * 3.14) : 1), (i % 2 ? -0.4 : 0.4) + (1 - k) * 7, undefined, (1 - k) * 5);
          if (k < 1) for (let j = 1; j < 7; j++) models.ember.put(a.x + (M.x - a.x) * (1 - k) * 0.7 + (noise(j) - 0.5) * 0.6, a.y + y + j * 0.9, a.z - 0.5 + (M.z - a.z) * (1 - k) * 0.6, 0.5 * (1 - j / 8)); else if (after < 1) for (let j = 0; j < 10; j++) { const c = (j / 10) * 6.28; models.cinder.put(a.x + Math.cos(c) * after * 2.6, 0.2 + Math.sin(after * 3.14) * 1.3, a.z - 0.5 + Math.sin(c) * after * 2.6, 0.34 * (1 - after) * (comfort.flash > 0.5 ? 1 : 0.6), j); }
        }
        // The seams: a heap of what has been dug, and the diggers at work on it.
        const open = every ? N.materials.map((_, m) => m).filter((m) => !N.materials[m].from) : show ? [] : R.seams(g, N);
        for (const m of open) {
          const c = seamAt(m), w = every ? MOST.ore : Math.max(3, drawn(g.ore[m])), pop = hop(`seam.${m}`), near = N.materials[m].opens ? 0.9 * B : 0;
          for (let j = 0; j < w; j++) { const a = HEAP[j]; ore.put(c.x + a.x * 0.36 * B, c.y + a.y * 0.32 * B, c.z + near + a.z * 0.36 * B, 0.56 * B * pop * (j < 3 ? 1.25 : 1), noise(j + m * 9) * 6.3, undefined, 0, INK[N.materials[m].id]); }
          N.diggers.forEach((_, k) => { if (g.dig[k] || every) for (let j = 0; j < (k ? 1 : Math.min(2, every ? 2 : g.dig[0])); j++) { const a = 0.7 + (k + 2 * j) * 1.35 + m, beat = t * 4 + j * 2.1 + k + m; men[k].put(c.x + Math.cos(a) * 1.05 * B, 0.05 + Math.abs(Math.sin(beat)) * 0.1, c.z + near + Math.sin(a) * 1.05 * B, 1.05 * B, -a + Math.PI / 2, undefined, k === 1 ? 0 : Math.sin(beat) * 0.22); } });
        }
        if (hot > 0.03) models.spark.put(M.x, M.height + 0.2 + 0.6 * hot ** 0.5, M.z, (0.4 + hot * 0.9) * Math.max(1, M.crater), t, 0.7);
        if (!stage) models.pool.skin.opacity = 0.5 * night;
        for (const r of all) { r.mesh.visible = r.mesh.count > 0; r.send(); }
      },
    };
  };
  return { cast, eye };
}
