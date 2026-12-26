/** What stands on the island: the coops, pens and barns, the animals on their way out, the growing pile, and the machines. All of it is art the game already had. */
import * as THREE from 'three';
import type { Cast, Stage } from '../../page/world';
import { comfort } from '../../page/world/comfort';
import type { Models } from '../../page/world/models';
import { clamp, noise } from '../../page/world/shapes';
import * as R from '../rules';
import { play } from './game';

export interface V { x: number; y: number; z: number }
/** The most drawn of each. The counts on screen are always the real ones. */
const MOST: Record<R.Animal, number> = { chickens: 260, goats: 90, cows: 44, pianos: 26, balloons: 14, barns: 16 }, SIZE: Record<R.Animal, number> = { chickens: 0.95, goats: 0.72, cows: 0.66, pianos: 0.7, balloons: 0.8, barns: 0.8 }, GAP: Record<R.Animal, number> = { chickens: 0.4, goats: 0.56, cows: 0.82, pianos: 0.9, balloons: 1, barns: 1.05 };
/** Places in a heap, from the middle out and up, so a growing pile only ever adds to itself. */
const HEAP = (() => { const at: (V & { d: number })[] = []; for (let y = 0; y < 9; y++) for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const i = at.length, a = x + (y % 2) * 0.5 + (noise(i) - 0.5) * 0.4, b = z + (y % 2) * 0.5 + (noise(i + 7) - 0.5) * 0.4; at.push({ x: a, y: y * 0.8, z: b, d: Math.hypot(a, b, y * 1.5) }); } return at.sort((p, q) => p.d - q.d).slice(0, 270); })();
/** Few are drawn one for one; a big pile fills out more and more slowly. `share` of the most is drawn: less while everything is flying, so a frame stays inside src/art/limits.json (npm run budget:front). */
export const drawn = (a: R.Animal, n: number, share = 1) => { const most = MOST[a] * share; return Math.min(Math.floor(n), Math.round(most * (1 - Math.exp(-n / most)))); };
/** The share of a pile drawn during an eruption. It starts empty then, so nothing vanishes; afterwards it fills out again. */
const BUSY = 0.5;
const fat = (a: R.Animal, n: number) => 1 + 0.09 * Math.log10(Math.max(1, n / MOST[a]));

let wide = true;
/** Where each pile stands. */
export function heapAt(a: R.Animal): V {
  const [x, z] = (wide ? { chickens: [0, 3.5], goats: [3.1, 1.6], cows: [-3.1, 1.6], pianos: [-4.4, 4.3], balloons: [0.4, -1.4], barns: [4.4, 4.3] } : { chickens: [0, 5.6], goats: [2.5, 2.9], cows: [-2.5, 2.9], pianos: [-2.1, 7.5], balloons: [0, 0.4], barns: [2.1, 7.5] })[a];
  return { x, y: a === 'balloons' ? (wide ? 2.6 : 2.3) : 0.08, z }; // balloons wait in the air
}
/** Counts sit over their piles. */
export const tallOf = (a: R.Animal, n: number) => (a === 'balloons' ? 2.4 : 0.9) + Math.min(2.6, (a === 'chickens' || a === 'goats' || a === 'cows' ? 0.42 : 0.6) * n ** (1 / 3));
/** What a phone's picture keeps in sight besides the crater: the homes, and the whole pile, or only its top while a sheet is out. */
export const KEEP = { all: [[-3.6, 0, 1], [3.6, 0, 1], [-2.4, 0, 7.4], [2.4, 0, 7.4]], sheet: [[-3.4, 0, 1], [3.4, 0, 1], [0, 0, 5.6]] };
const NEW = ['pianos', 'balloons', 'barns'];
function homeAt(a: R.Animal, i: number): V {
  if (NEW.includes(a)) { const k = NEW.indexOf(a); return wide ? { x: [-6.9, 6.9, 5.2][k] + i * [0.9, -0.9, 0.9][k], y: 0, z: [-3.3, -3.3, -3.9][k] - i * 0.35 } : { x: [-3.1, 3.1, 1.9][k] + i * 0.25, y: 0, z: [-3.1, -3.1, -3.5][k] - i * 0.5 }; }
  if (a === 'cows') return { x: (i % 2 ? 1 : -1) * ((wide ? 3.1 : 1.7) + Math.floor(i / 2) * (wide ? 1.9 : 1.15)), y: 0, z: wide ? -3.7 : -2.6 };
  const side = a === 'chickens' ? -1 : 1, col = i % (wide ? 3 : 2), row = Math.floor(i / (wide ? 3 : 2));
  return wide ? { x: side * (6.8 - col * 1.35), y: 0, z: 1.7 - row * 1.75 - col * 0.25 } : { x: side * (3 - col * 1.15), y: 0, z: 1.1 - row * 1.2 };
}

type Coop = (at: V, size: number, turn: number) => void;
/** How many homes of each are drawn. */
const shownOf = (a: R.Animal, g: { homes: Record<R.Animal, number> }) => (NEW.includes(a) ? (wide ? 3 : 2) : a === 'cows' ? (wide ? 6 : 4) : wide ? 9 : NEW.some((x) => g.homes[x as R.Animal]) ? 6 : 8);
function home(models: Models, coop: Coop, a: R.Animal, at: V, size: number, turn: number, t: number, i: number) {
  const y = at.y;
  if (a === 'chickens') coop(at, (wide ? 0.82 : 0.66) * size, turn); if (a === 'cows') models.BODY.barns.put(at.x, y + 0.02, at.z, (wide ? 1.05 : 0.72) * size, turn * 0.4);
  if (a === 'goats') { models.hay.put(at.x, y + 0.05, at.z - 0.3, 0.62 * size, 0.3); for (const s of [-1, 0]) models.fence.put(at.x + s * 0.62 * size, y + 0.05, at.z + 0.42, size); models.BODY.goats.put(at.x - 0.1, y + 0.05 + Math.abs(Math.sin(t * 3 + i)) * 0.04, at.z + 0.05, 0.6 * size, Math.sin(t * 0.7 + i) * 1.2); }
  // The piano maker's bench, the balloonist's mooring and the barn raisers' yard.
  if (a === 'pianos') { for (const s of [-1, 1]) models.planks.put(at.x + s * 0.45 * size, y + 0.05, at.z, 0.5 * size, 1.57); models.BODY.pianos.put(at.x, y + 0.15, at.z, 0.62 * size, turn); models.totem.put(at.x - 0.75 * size, y, at.z - 0.2, 0.7 * size); }
  if (a === 'balloons') { models.planks.put(at.x, y + 0.05, at.z, 0.8 * size, 0.4); models.BODY.balloons.put(at.x, y + 0.35 + Math.sin(t * 1.1 + i) * 0.1, at.z, 0.85 * size, t * 0.2); }
  if (a === 'barns') { for (let k = 0; k < 3; k++) models.planks.put(at.x - 0.7 * size, y + 0.05 + k * 0.2, at.z + 0.5, 0.6 * size, 0.2); models.BODY.barns.put(at.x, y + 0.02, at.z, 0.8 * size, turn * 0.3); }
}
/** A Big One: everything that stood on the island tears loose, one after the other, and is sucked into the crater. Everyone is down on the shore, watching. */
function pour(models: Models, coop: Coop, stage: Stage | null, M: { x: number; z: number; height: number }, t: number) {
  const { show, N, g } = play, had = show!.report.had!, run = stage ? show!.at / show!.seconds / N.show.charge : 0, all: ((k: number, at: V, size: number) => void)[] = [], from: V[] = [], add = (at: V, draw: (at: V, size: number, spin: number) => void) => { from.push(at); all.push((k, p, size) => draw(p, size, k * 9)); };
  for (const a of R.animalsOf(N)) {
    for (let i = 0; i < Math.min(had.homes[a], shownOf(a, had)); i++) add(homeAt(a, i), (p, s, spin) => home(models, coop, a, p, s, spin, t, i));
    const heap = heapAt(a), w = Math.min(60, drawn(a, show!.report.went[a], BUSY)); for (let i = 0; i < w; i++) { const s = HEAP[i]; add({ x: heap.x + s.x * GAP[a], y: heap.y + s.y * GAP[a], z: heap.z + s.z * GAP[a] }, (p, k, spin) => models.BODY[a].put(p.x, p.y, p.z, SIZE[a] * k, spin + i)); }
  }
  for (let i = 0; i < Math.min(4, had.huts); i++) { const s = i % 2 ? 1 : -1, row = i >> 1; add(wide ? { x: s * (6.6 - row * 1.7), y: 0, z: 3.7 } : { x: s * 3, y: 0, z: 4.7 + row * 1.35 }, (p, k, spin) => coop(p, (wide ? 1.05 : 0.8) * k, spin)); }
  const works = had.machines.feeder + had.machines.bellows + had.machines.sieve; for (let i = 0; i < Math.min(10, works); i++) add({ x: (i % 2 ? 1 : -1) * (1 + (i >> 1) * 0.4), y: 0, z: 1.2 - (i >> 1) * 0.5 }, (p, k, spin) => (i % 2 ? models.hay : models.planks).put(p.x, p.y, p.z, 0.8 * k, spin));
  // Far things first, so the island empties toward the player.
  const order = from.map((_, i) => i).sort((a, b) => from[a].z - from[b].z);
  if (run < 1) order.forEach((i, n) => {
    const at = from[i], k = clamp(run * 1.75 - 0.75 * (n / order.length)), e = k * k * (3 - 2 * k), shiver = run > 0 && k < 0.1 ? Math.sin(t * 40 + i) * 0.05 * comfort.shake : 0; if (k >= 1) return;
    all[i](k, { x: at.x + (M.x - at.x) * e + shiver, y: at.y + (M.height - at.y) * e + 5.5 * e * (1 - e) * 1.6, z: at.z + (M.z - at.z) * e }, 1 - 0.45 * e);
  });
  const n = Math.min(27, R.people(g, N)); for (let i = 0; i < n; i++) { const col = i % 9, row = Math.floor(i / 9); models.villager.put((col - 4) * (wide ? 0.95 : 0.72) + (row % 2) * 0.3, Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.18, (wide ? 4.6 : 7.4) + row * 0.6, 0.9, Math.PI); }
}

export function makeCast(canvas: HTMLCanvasElement) {
  let camera: THREE.PerspectiveCamera; const v = new THREE.Vector3();
  const eye = { spot(p: V) { const b = canvas.getBoundingClientRect(); v.set(p.x, p.y, p.z).project(camera); return { x: ((v.x + 1) / 2) * b.width, y: ((1 - v.y) / 2) * b.height }; } };
  const cast = (scene: THREE.Scene, eyeOf: THREE.PerspectiveCamera): Cast => {
    camera = eyeOf; let coops: THREE.InstancedMesh | null = null, share = 1, before = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
    // A small phone's picture is a little wider than tall late in the game. It keeps the tall island, so nothing moves between tabs.
    return { wideFrom: 1.5, draw(models, { t, stage, edge, M, night }) {
      const { g, N, show, fresh } = play, big = !!show?.report.big; wide = edge.right > 5; share = show ? BUSY : Math.min(1, share + clamp(t - before, 0, 0.1) * 0.35); before = t;
      if (!coops) { coops = new THREE.InstancedMesh(models.hut.geometry, models.hut.skin, 30); coops.frustumCulled = false; coops.castShadow = coops.receiveShadow = true; scene.add(coops); }
      coops.count = 0; const coop = (at: V, size: number, turn: number) => { coops!.setMatrixAt(coops!.count++, m4.compose(p3.set(at.x, at.y, at.z), q.setFromAxisAngle(up, turn), s3.set(size, size, size))); };
      const hop = (thing: R.Thing, last: boolean) => (last && fresh.thing === thing && fresh.at < 0.5 ? 1 + Math.sin((fresh.at / 0.5) * Math.PI) * 0.35 : 1);
      const boat = (a: R.Animal, at: V, size: number, turn: number, i: number) => home(models, coop, a, at, size, turn, t, i);
      if (big) return pour(models, coop, stage, M, t), void (coops.instanceMatrix.needsUpdate = true);
      for (const a of R.animalsOf(N)) {
        const has = g.homes[a], n = Math.min(has, shownOf(a, g)), heap = heapAt(a), body = models.BODY[a], more = 1 + Math.min(0.3, (has - n) * 0.012), lit = night * (stage ? 0 : 1);
        for (let i = 0; i < n; i++) {
          const at = homeAt(a, i), size = more * hop(a, i === n - 1), face = Math.atan2(heap.x - at.x, heap.z - at.z);
          boat(a, at, size, face, i);
          if (lit > 0.02 && a === 'chickens') models.pool.put(at.x + 0.4, 0.075, at.z + 0.7, 1.4);
          // One on its way from every home to the pile, faster with a better feeder.
          const pace = 0.26 * (1 + 0.35 * g.machines.feeder), k = (t * pace + noise(i * 5 + a.length)) % 1, x = at.x + (heap.x - at.x) * k, z = at.z + 0.5 + (heap.z - at.z - 0.5) * k;
          if (k > 0.08 && (!NEW.includes(a) || i === 0)) body.put(x, a === 'balloons' ? 0.3 + k * heap.y : 0.06 + Math.abs(Math.sin(k * 26)) * 0.22, z, SIZE[a] * (NEW.includes(a) ? 0.8 : 1), Math.atan2(heap.x - at.x, heap.z - at.z));
        }
        // The pile, and at an eruption the whole of it pouring up into the crater.
        const count = g.pile[a], m = drawn(a, count, share), f = fat(a, count);
        for (let i = 0; i < m; i++) { const s = HEAP[i], late = a === 'balloons' ? Math.sin(t * 0.9 + i * 1.7) * 0.16 : i > m - 4 && a !== 'pianos' && a !== 'barns' ? Math.abs(Math.sin(t * 7 + i)) * 0.14 : 0; body.put(heap.x + s.x * GAP[a] * f, heap.y + s.y * GAP[a] * f + late, heap.z + s.z * GAP[a] * f, SIZE[a] * f, noise(i + 2) * 6.3 + (a === 'pianos' || a === 'barns' ? 0 : Math.sin(t * 0.8 + i) * 0.25)); }
        const run = show ? show.at / show.seconds / N.show.charge : 1;
        if (show && run < 1) { const w = drawn(a, show.report.went[a]); for (let i = 0; i < w; i++) { const k = clamp(run * 1.9 - 0.9 * (1 - i / w)), s = HEAP[i], e = k * k * (3 - 2 * k), x = heap.x + s.x * GAP[a], z = heap.z + s.z * GAP[a], y = heap.y + s.y * GAP[a]; if (k < 1) body.put(x + (M.x - x) * e, y + (M.height - y) * e + 4.5 * e * (1 - e) * 1.6, z + (M.z - z) * e, SIZE[a] * (1 - 0.35 * e), i + k * 9); } }
      }
      // The machines, one more for every step.
      const foot = wide ? -4.1 : -4.3;
      for (let i = 0; i < Math.min(5, g.machines.feeder); i++) { const at = wide ? { x: -2.3 + (i % 2) * 0.7, z: 0.4 - i * 0.55 } : { x: -0.9 + (i % 2) * 0.7, z: 2.6 - i * 0.5 }; models.hay.put(at.x, 0.05, at.z, 0.7 * hop('feeder', i === g.machines.feeder - 1), 0.4); models.BODY.corn.put(at.x, 0.4, at.z, 1.3, t); models.BODY.corn.put(at.x + 0.2, 0.36, at.z + 0.1, 1.1, 1); }
      for (let i = 0; i < Math.min(5, g.machines.bellows); i++) { const x = (i % 2 ? 1 : -1) * (0.75 + Math.floor(i / 2) * 0.62), puff = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.7), s = hop('bellows', i === g.machines.bellows - 1); for (let j = 0; j < 4; j++) models.planks.put(x, 0.08 + j * (0.13 + puff * 0.12), foot + 0.5, 0.62 * s, 0, 0.62 * s, 0.5 * s); models.ember.put(x, 0.35 + puff * 0.4, foot - 0.1 - puff * 0.5, 0.1 + puff * 0.12); }
      for (let i = 0; i < Math.min(5, g.machines.sieve); i++) { const at = wide ? { x: 2.2 + (i % 2) * 0.75, z: 0.3 - i * 0.55 } : { x: 0.5 + (i % 2) * 0.7, z: 2.6 - i * 0.5 }, shake = Math.sin(t * 11 + i) * 0.05; models.fence.put(at.x - 0.3, 0.05, at.z, 0.9); models.planks.put(at.x + shake, 0.45, at.z, 0.7 * hop('sieve', i === g.machines.sieve - 1)); models.lump.put(at.x + shake, 0.62, at.z, 0.6); }
      for (const side of [-1, 1]) { const x = side * (wide ? 2.5 : 1.35); models.totem.put(x, 0, foot - 0.4, 2); if (night > 0.02 && !stage) { models.flame.put(x, 4.15, foot - 0.4, 2.3 * night); models.pool.put(x, 0.075, foot + 0.2, 2.2); } }
      if (!stage) models.pool.skin.opacity = 0.5 * night;
      // The mountain warms with what's waiting for it.
      const aim = R.next(g, N), warm = Math.max(play.hold, stage || !aim ? 0 : clamp(R.heightOf(g, N) / aim.height)); if (warm > 0.02) models.spark.put(M.x, M.height - 1.5 + 1.1 * warm ** 0.5, M.z, 1.1 + warm * 1.1, t, 0.7);
      // Where people live, and what each of them is doing: herding, digging for stone, or stoking the mountain.
      for (let i = 0; i < Math.min(4, g.huts); i++) { const side = i % 2 ? 1 : -1, row = i >> 1, at = wide ? { x: side * (6.6 - row * 1.7), z: 3.7 } : { x: side * 3, z: 4.7 + row * 1.35 }; coop({ x: at.x, y: 0, z: at.z }, (wide ? 1.05 : 0.8) * hop('huts', i === Math.min(4, g.huts) - 1) * (1 + Math.max(0, g.huts - 4) * 0.02), -side * 0.7); if (night > 0.02 && !stage) models.pool.put(at.x, 0.075, at.z + 0.9, 1.6); }
      const most = 9, main = heapAt('chickens');
      for (let i = 0; i < Math.min(most, g.jobs.herd); i++) { const a = t * 0.25 + (i / Math.min(most, g.jobs.herd)) * 6.28, far = wide ? 2.7 : 2.1; models.villager.put(main.x + Math.cos(a) * far, Math.abs(Math.sin(t * 5 + i)) * 0.08, main.z + Math.sin(a) * far * 0.55, 0.9, -a); }
      for (let i = 0; i < Math.min(most, g.jobs.dig); i++) { const swing = Math.abs(Math.sin(t * 4 + i * 1.3)); models.villager.put(-1.5 - (i % 3) * 0.55, swing * 0.16, foot + 1.5 + Math.floor(i / 3) * 0.6, 0.9, 2.6 + swing * 0.3); if (swing > 0.9) models.cinder.put(-1.6 - (i % 3) * 0.55, 0.5, foot + 1.1 + Math.floor(i / 3) * 0.6, 0.18); }
      const stones = Math.min(34, Math.round(4 * Math.log2(1 + g.stone / 25))); for (let i = 0; i < stones; i++) { const s = HEAP[i]; models.cinder.put(-1 + s.x * 0.32, 0.12 + s.y * 0.3, foot + 2.4 + s.z * 0.28, 0.4 + noise(i) * 0.15, i); }
      for (let i = 0; i < Math.min(most, g.jobs.stoke); i++) { const k = (t * 0.35 + noise(i + 3)) % 1, out = k < 0.5 ? k * 2 : 2 - k * 2; models.villager.put(0.8 + (i % 3) * 0.5, Math.abs(Math.sin(t * 6 + i)) * 0.07, foot + 0.7 + out * 1.4 + Math.floor(i / 3) * 0.35, 0.9, k < 0.5 ? 0 : 3.14); if (k > 0.5 && !stage) models.ember.put(0.8 + (i % 3) * 0.5, 1.45, foot + 0.6 + out * 1.4 + Math.floor(i / 3) * 0.35, 0.16); }
      if (g.heat > 1 && !stage) for (let i = 0; i < Math.min(12, 2 + Math.log2(1 + g.heat / 15) * 2); i++) models.ember.put(M.x + Math.cos(i * 2.4) * 1.1, 0.4 + ((t * 0.8 + noise(i)) % 1) * M.height, M.z + 1.5 - ((t * 0.8 + noise(i)) % 1) * 1.2, 0.13 + noise(i) * 0.1);
      // Everyone a hut brought and who has none now sleeps round a fire on the shore.
      if (g.bigs && !g.huts && !stage) { const at = wide ? { x: 6.4, z: 3.9 } : { x: 3.1, z: 5.2 }; for (let i = 0; i < 3; i++) models.planks.put(at.x, 0.06 + i * 0.08, at.z, 0.4, i * 1.05, 0.5, 0.55); models.ember.put(at.x, 0.45 + Math.sin(t * 7) * 0.05, at.z, 0.42); models.spark.put(at.x + 0.08, 0.62, at.z, 0.28 + Math.sin(t * 9) * 0.05); if (night > 0.02) models.pool.put(at.x, 0.075, at.z, 2.2 * night); }
      // What Magma has done to the mountain stays in sight on it.
      const side = (turn: number, up: number): V => { const r = M.base + (M.crater - M.base) * up; return { x: M.x + Math.sin(turn) * r, y: M.height * up, z: M.z + Math.cos(turn) * r }; };
      if (g.gifts.vent) { const v = side(0.75, 0.5), beat = (t * 0.55) % 1; models.spark.put(v.x, v.y, v.z, 0.75 + (1 - beat) * 0.3); for (let i = 0; i < 4; i++) { const k = (beat + i * 0.25) % 1; (i % 2 ? models.cinder : models.ember).put(v.x + k * 1.3 + Math.sin(i * 5) * 0.2, v.y + 2.6 * k * (1.5 - k), v.z + k * 0.9, 0.3 * (1 - k * 0.7)); } }
      if (g.gifts.lake) for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.1; models.ember.put(M.x + Math.cos(a) * M.crater * 0.62, M.height - 0.12 + Math.sin(t * 2 + i) * 0.05, M.z + Math.sin(a) * M.crater * 0.62, 0.72); }
      if (g.gifts.embers) for (let i = 0; i < 6; i++) { const v = side(-0.95 + i * 0.13, 0.2 + (i % 3) * 0.12); models.ember.put(v.x, v.y + 0.08, v.z + 0.05, 0.2 + 0.07 * Math.sin(t * 2.4 + i * 2)); }
      if (g.gifts.quiet && !stage) { const slow = g.gifts.breath ? 1.5 : 1, k = (t * 0.16) % 1; for (let i = 0; i < 3; i++) { const p = (k + i / 3) % 1; models.cinder.put(M.x + Math.sin(p * 5 + i) * 0.5, M.height + 0.6 + p * 4, M.z, (0.25 + p * 0.6) * slow * Math.sin(p * Math.PI)); } }
      if (g.gifts.cellar) { const v = side(1.25, 0.06); models.BODY.barns.put(v.x, v.y - 0.15, v.z + 0.4, 0.75, 0.5); models.planks.put(v.x + 0.35, v.y + 0.02, v.z + 1.1, 0.7, 0.5); }
      coops.instanceMatrix.needsUpdate = true;
    } };
  };
  return { cast, eye };
}
