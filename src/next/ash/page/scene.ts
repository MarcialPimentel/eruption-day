/** What stands on the island in the ash loop: the pile, the hand, everything in the air, the helpers and the slingshot. The land, the sky, the fire and the print are the shared world's (src/next/page/world). */
import * as THREE from 'three';
import { land as edges } from '../../page/layout';
import { look, world as W } from '../../page/look';
import type { Cast } from '../../page/world';
import { ball, box, clamp, cone, noise, shape, tube } from '../../page/world/shapes';
import * as R from '../rules';
import { ashNow, helperAt, LAND, landing, M, MOUTH, PILE, pileSize, play, SLING, type V } from './game';

/** How big each thing is on the island. */
export const SIZE: Record<R.Thing, number> = { chickens: 2.2, goats: 1.6, cows: 1.45, pianos: 1.4 };
export interface Eye { /** Where a place on the island is on the screen. */ spot(v: V): { x: number; y: number }; /** The place under a screen point, on the slope from the pile up to the crater. */ lift(x: number, y: number): V; /** Pixels for one step on the island, at the pile. */ unit(): number; size(): { w: number; h: number } }

/** What the slingshot is being pulled to: set by the hand, drawn here. */
export const aim = { on: false, off: 0, power: 0, back: { x: 0, z: 0 } };
const arc = (from: V, to: V, high: number, p: number): V => ({ x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p + 4 * high * p * (1 - p), z: from.z + (to.z - from.z) * p });

export function makeCast(canvas: HTMLCanvasElement) {
  let camera: THREE.PerspectiveCamera; const v = new THREE.Vector3();
  const eye: Eye = {
    spot(p) { const b = canvas.getBoundingClientRect(); v.set(p.x, p.y, p.z).project(camera); return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height }; },
    lift(x, y) {
      const b = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera);
      // A plane through the pile and the crater, so dragging up the screen brings the thing toward the mountain.
      const up = new THREE.Vector3(0, MOUTH.y + 1.5 - PILE.y, MOUTH.z - PILE.z), plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(1, 0, 0).cross(up).normalize(), new THREE.Vector3(PILE.x, PILE.y, PILE.z)), hit = new THREE.Vector3();
      return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, y: Math.max(0.3, hit.y), z: Math.min(PILE.z + 1, hit.z) } : { ...PILE };
    },
    unit() { const a = eye.spot(PILE), b = eye.spot({ ...PILE, x: PILE.x + 1 }); return Math.max(4, Math.abs(b.x - a.x)); },
    size() { const b = canvas.getBoundingClientRect(); return { w: b.width, h: b.height }; },
  };

  const cast = (scene: THREE.Scene, eyeOf: THREE.PerspectiveCamera): Cast => {
    camera = eyeOf;
    const skin = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const own = (g: THREE.BufferGeometry, most: number, mat: THREE.Material = skin()) => { const m = new THREE.InstancedMesh(g, mat, most); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; scene.add(m); return m; };
    // A heap of cut lumps. It is one lump of a mesh, scaled, so every purchase makes it smaller.
    const lumps = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, r = 0.55 + noise(i) * 0.42; return [new THREE.DodecahedronGeometry(0.2 + noise(i + 5) * 0.14, 0).translate(Math.cos(a) * r, 0.1 + (1 - r) * 0.5, Math.sin(a) * r), i % 4 ? look.ashHead : look.soot] as [THREE.BufferGeometry, string]; });
    const heap = own(shape([cone(1, 0.95, 0, 0.47, 0, 9), look.ashHead], [cone(0.62, 0.7, 0.12, 0.62, 0.08, 7), W.shell], ...lumps, [ball(0.09, 0.5, 0.42, 0.55), look.ember], [ball(0.07, -0.42, 0.5, 0.5), look.lava]), 1);
    // It is what everything is made from, so it stays easy to see under the ashfall and at night.
    { const mat = heap.material as THREE.MeshLambertMaterial; mat.emissive.set(look.ashHead); mat.emissiveIntensity = 0.28; }
    const grain = own(shape([new THREE.DodecahedronGeometry(0.16, 0), look.ashHead]), 60), dot = own(shape([ball(0.13), look.paper]), 20, new THREE.MeshBasicMaterial({ vertexColors: true }));
    const sling = own(shape([tube(0.13, 0.2, 2.3, -0.95, 0.95, 0, 6), W.woodDark], [tube(0.13, 0.2, 2.3, 0.95, 0.95, 0, 6), W.woodDark], [tube(0.17, 0.17, 0.2, -0.95, 1.95, 0, 6), W.teal], [tube(0.17, 0.17, 0.2, 0.95, 1.95, 0, 6), W.teal], [box(2.2, 0.18, 0.18, 0, 0.25), W.wood]), 1), band = own(shape([box(0.1, 0.1, 1, 0, 0, 0.5), W.fibre]), 2);
    // Fresh from the pile: their own shapes, dusted with ash. They get their colors back when they come out of the mountain.
    const bodies: Partial<Record<R.Thing, THREE.InstancedMesh>> = {}, dusty = new THREE.Color(look.ashHead).lerp(new THREE.Color(1, 1, 1), 0.8);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), to = new THREE.Vector3();
    const all: THREE.InstancedMesh[] = [heap, grain, dot, sling, band];
    const put = (m: THREE.InstancedMesh, at: V, size: number | [number, number, number] = 1, x = 0, y = 0, z = 0) => { if (m.count >= m.instanceMatrix.count) return; s3.set(...(typeof size === 'number' ? [size, size, size] as const : size)); m.setMatrixAt(m.count++, m4.compose(p3.set(at.x, at.y, at.z), q.setFromEuler(e.set(x, y, z)), s3)); };
    let shown = 0, squash = 0, wasHand = false;

    return { draw(models, { t, stage, night }) {
      const { g, N, hand } = play, up = !!stage && stage.rise > 0;
      for (const m of all) m.count = 0;
      const body = (thing: R.Thing, at: V, size = 1, x = 0, y = 0, z = 0) => {
        let m = bodies[thing]; if (!m) { const mat = skin(); mat.color.copy(dusty); m = bodies[thing] = own(models.BODY[thing].geometry, 90, mat); all.push(m); m.count = 0; }
        put(m, at, SIZE[thing] * size, x, y, z);
      };
      // The heap follows the ash it stands for, and gives a little when something is pulled out of it.
      const size = pileSize(ashNow()); shown = shown ? shown + (size - shown) * 0.14 : size; if (!!hand && !wasHand) squash = 1; wasHand = !!hand; squash *= 0.88;
      put(heap, { x: PILE.x, y: -0.2, z: PILE.z }, [shown * (1 + squash * 0.12), shown * (1 - squash * 0.2), shown * (1 + squash * 0.12)], 0, 0.4);
      if (play.fall) for (let i = 0; i < 46; i++) { const k = (play.fall.at / N.show.fall) * 1.5 - noise(i) * 0.6; if (k <= 0 || k >= 1) continue; const a = i * 2.4, r = (1 - k) * 2.2 + noise(i + 9) * shown * 0.8; put(grain, { x: PILE.x + Math.cos(a) * r, y: 11 * (1 - k * k) + shown * 0.5, z: PILE.z + Math.sin(a) * r }, 0.8 + noise(i + 3), t * 5 + i, i); }

      for (const l of play.loose) { const k = l.seconds ? l.at / l.seconds : 1, hop = Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 1.6; body(l.thing, { x: l.from.x + (l.x - l.from.x) * k, y: (l.from.y + 0.18) * (1 - k) ** 1.4 - 0.18 + hop, z: l.from.z + (l.z - l.from.z) * k }, 0.9, k < 1 ? k * 14 : 0, k < 1 ? k * 3 : noise(l.x * 9) * 6, k < 1 ? 0 : 0); }
      for (const f of play.flying) { if (f.at < 0) { body(f.thing, f.from); continue; } const k = f.at / f.seconds, at = arc(f.from, f.to, f.high, k); body(f.thing, at, (f.free ? 0.6 : 1) * (f.in && k > 0.88 ? 1 - (k - 0.88) * 5 : 1), 0.3 - k * 7, 0.7 + k * 2, k * 3); }

      const slinging = !!N.things[R.newest(g, N)].sling || play.loose.some((l) => N.things[l.thing].sling);
      if (slinging) {
        const held = hand?.sling ? { x: SLING.x + aim.back.x, y: SLING.y - Math.hypot(aim.back.x, aim.back.z) * 0.28, z: SLING.z + aim.back.z } : { x: SLING.x, y: SLING.y + 0.4, z: SLING.z + 0.1 };
        put(sling, { x: SLING.x, y: 0, z: SLING.z });
        for (const s of [-0.95, 0.95]) { const from = p3.set(SLING.x + s, 1.95, SLING.z).clone(); to.set(held.x, held.y + 0.3, held.z); const long = from.distanceTo(to); if (band.count < 2) { q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), to.clone().sub(from).normalize()); band.setMatrixAt(band.count++, m4.compose(from, q, s3.set(1, 1, long))); } }
        if (hand?.sling) hand.things.forEach((thing, i) => body(thing, { x: held.x + (i - (hand.things.length - 1) / 2) * 0.95, y: held.y - 0.35 + (i % 2) * 0.5, z: held.z }, 0.85, -0.3, 0.2 * i));
        if (hand?.sling && aim.on) { hand.at = { ...held }; const l = landing(aim.off, aim.power, true, held), from = held; for (let i = 1; i <= 16; i++) put(dot, arc(from, { ...l.to, y: l.in ? MOUTH.y + 0.2 : l.to.y }, N.slingshot.high, i / 16), l.in ? 1.25 : 0.75); }
      }
      if (hand && !hand.sling) hand.things.forEach((thing, i) => body(thing, { x: hand.at.x + (i - (hand.things.length - 1) / 2) * 1.1, y: hand.at.y + Math.sin(t * 16 + i) * 0.05, z: hand.at.z }, 1.25, 0.35 + Math.sin(t * 13) * 0.15, 0.6 + Math.sin(t * 9 + i) * 0.4, Math.sin(t * 21 + i) * 0.12));

      // The mountain answers every one that goes in: lava rises, and it flares.
      const next = R.next(g, N), k = up || !next ? 0 : clamp(R.heightNow(g, N) / next.height), flare = Math.max(0, 1 - play.flare.at / 0.55);
      if (!up && (k > 0 || flare)) { models.spark.put(M.x, M.height - 1.5 + 1.1 * k ** 0.5 + flare * 0.25, M.z, 1.1 + k * 1.1 + flare * 0.7, t, 0.7); }
      if (flare) for (let i = 0, n = play.flare.great ? 26 : 11; i < n; i++) { const a = noise(i + 2) * 6.28, r = (1 - flare) * (0.6 + noise(i) * (play.flare.great ? 2.6 : 1.4)); models.ember.put(M.x + Math.cos(a) * r, M.height + (1 - flare) * (1 + noise(i + 6) * (play.flare.great ? 4 : 2)), M.z + Math.sin(a) * r, 0.2 * flare + 0.05); }

      // The village: huts at the sides, posts by the way up, and whoever has been hired.
      const l = edges(LAND), lit = night * (stage ? 0 : 1); models.pool.skin.opacity = 0.5 * lit;
      for (const side of [-1, 1]) {
        const x = side * (Math.abs(l.right) + 1.3), z = 0.4, turn = -side * 1.1; models.hut.put(x, 0, z, 1, turn); models.lantern.put(x - side, 1.05, z + 0.6); models.totem.put(side * 1.35, 0, -4.6, 2);
        if (lit > 0.02) { models.doorway.put(x + Math.sin(turn) * 0.83, 0.27, z + Math.cos(turn) * 0.83, lit, turn); models.pool.put(x - side, 0.075, z + 0.8, 2.6); models.flame.put(side * 1.35, 4.15, -4.6, 2.3 * lit); models.pool.put(side * 1.35, 0.075, -4, 2.2); }
      }
      const full = R.helped(g, N);
      R.thingsOf(N).forEach((thing, i) => {
        if (!full[thing]) return;
        const h = play.helpers[thing]?.up ?? 0, at = helperAt(i, h), moving = h > 0 && h < 1, left = g.baskets[thing], side = i ? 1 : -1;
        models.villager.put(at.x, at.y + (moving ? Math.abs(Math.sin(t * 11)) * 0.18 : 0), at.z, 1.05, h > 0 ? Math.PI : 0);
        if (left) body(thing, { x: at.x, y: at.y + 1.45, z: at.z }, 0.42, 0, t);
        // What's still to go waits by the pile, so the basket can be counted.
        for (let j = 0; j < Math.min(left, 24); j++) body(thing, { x: side * (2.5 + (j % 4) * 0.5), y: 0.05 + Math.abs(Math.sin(t * 4 + j)) * 0.05, z: 1.3 + Math.floor(j / 4) * 0.42 }, 0.36, 0, noise(j) * 6);
      });
      for (const m of all) { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; }
    } };
  };
  return { cast, eye };
}
