/**
 * The island and the mountain, cut with a knife: flat inks, solid black shade, and wedge-shaped strokes that open it up.
 * A light clearing where the plots stand, a step down to a beach of bare paper, and jungle round the sides and back.
 * Jagged channels of lava run down the mountain, short ones at rest and all the way after a blast.
 * The mountain's slope is close to the straight cone the game uses to stand things on, so nothing floats or sinks.
 */
import { comfort } from './comfort';
import * as THREE from 'three';
import { world as W } from '../look';
import { clamp, glsl, hash, KNIFE, mix, noise, outside, patch, ss, tri, type Ground, type Heat } from './cut';
import { bushes, palms as palmShapes, rocks } from './plants';

/** Jungle past the plots: only to look at, nothing to touch. */
export const JUNGLE = 3.2, SAND = 1.4, SHORE = 2.8, SEA = -0.9;
const GRASS = -0.02, BEACH = -0.2;

/** How high the ground is at a point, under the mountain. */
function floor(g: Ground, x: number, z: number) {
  const d = outside(g, x, z), front = sandWidth(g, z);
  const y = d < 0 ? GRASS : d < 0.35 ? mix(GRASS, BEACH, d / 0.35) : d < front ? BEACH : mix(BEACH, SEA - 0.6, clamp((d - front) / 1.6));
  return d < -0.4 && !plain(g, x, z) ? y + (noise(x * 0.6, z * 0.6) - 0.3) * 0.7 * ss(-0.4, -1.6, d) : y;
}
/** How high the ground is at a point, mountain and all. */
export function height(g: Ground, x: number, z: number) {
  const y = floor(g, x, z), r = Math.hypot(x - g.x, z - g.z);
  return r < g.base ? Math.max(y, ((g.base - Math.max(r, g.crater)) / (g.base - g.crater)) * g.height) : y;
}
/** The mountain: ridges cut down a cone, a broken rim, and a wall going down inside the crater. */
function cone(g: Ground) {
  const N = 72, H = 14, pos: number[] = [];
  const at = (i: number, j: number) => {
    const h = Math.min(j, H) / H, a = i / N, z = a + (tri(h * 2.6 + a * 5) - 0.5) * 0.014, ridge = tri(z * 9 + 0.2) * 0.6 + tri(z * 23 + 0.1) * 0.4, rim = (tri(a * 17) * 0.55 + tri(a * 7) * 0.45 - 0.35) * g.crater * 0.7;
    const r = j > H ? g.crater * 0.72 : (g.crater + (g.base - g.crater) * (1 - h)) * (1 + (ridge - 0.5) * (0.3 - 0.12 * h)) + (j ? 0 : 0.4), y = j > H ? g.height - g.crater * 0.9 : j === H ? g.height + rim : j ? h * g.height : -0.4;
    return [g.x + Math.sin(a * Math.PI * 2) * r, y, g.z + Math.cos(a * Math.PI * 2) * r];
  };
  for (let i = 0; i < N; i++) for (let j = 0; j <= H; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return geo;
}
/** How wide the sand is: widest at the front, where the beach is. */
export const sandWidth = (g: Ground, z: number) => SAND + (g.beach ? SHORE : 1.2) * ss(g.front - 8, g.front - 1, z);
/** True where plots, villagers and the bench stand: kept flat and clear of trees. */
const plain = (g: Ground, x: number, z: number) => x > g.left + JUNGLE - 0.3 && x < g.right - JUNGLE + 0.3 && z > g.z + g.base * 0.55 && z < g.front + 9;

export function makeLand(scene: THREE.Scene, trees = 220) {
  const U = { uTime: { value: 0 }, uHeat: { value: 0 }, uCharge: { value: 0 }, uFlow: { value: 0 }, uAsh: { value: 0 }, uShock: { value: -50 }, uShockAmp: { value: 0 }, uV: { value: new THREE.Vector4() }, uTop: { value: 1 }, uLava: { value: 0.14 }, uShake: { value: 0 } };
  const inks = `const vec3 inkC = ${glsl(W.ink)} * 0.3, deepC = ${glsl(W.jungleDark)}, leafC = ${glsl(W.jungle)}, tealC = ${glsl(W.leaf)}, jadeC = ${glsl(W.grass)}, mintC = ${glsl(W.grassLight)}, boneC = ${glsl(W.sand)};`;
  // The flat ground. zone is 0 in the clearing, 1 under the trees and 2 on the sand; its edges are broken up by the knife.
  const land = new THREE.Mesh(new THREE.BufferGeometry(), patch(new THREE.MeshLambertMaterial(), 'cut-land', U,
    ['attribute float zone; varying float vZone; varying vec3 vW;', [['begin_vertex', 'vW = transformed; vZone = zone;']]],
    [`varying float vZone; varying vec3 vW; uniform float uAsh; uniform vec4 uV; ${inks} ${KNIFE}`, [['color_fragment', `vec2 p = vW.xz, q = p - uV.xy; float r = length(q), a = atan(q.x, q.y), n = jag(p * 0.12 + 3.0), edge = vZone + (jag(p * 0.45) - 0.5) * 0.7; vec3 c; float ink = 0.0;
        if (edge < 0.5) { c = n > 0.62 ? mix(jadeC, mintC, 0.4) : n < 0.26 ? jadeC : mix(jadeC, mintC, 0.2); c = mix(c, mintC, gouge(r * 0.2, a * 24.0, 0.3 * step(0.46, jag(p * 0.2)))); ink = gouge(r * 0.17 + 0.3, a * 17.0 + 0.3, 0.2 * step(jag(p * 0.15 + 1.0), 0.28)); }
        else if (edge < 1.5) { c = n < 0.45 ? deepC : leafC; c = mix(c, tealC, gouge(r * 0.2, a * 24.0, 0.35)); ink = gouge(r * 0.17 + 0.3, a * 17.0 + 0.3, 0.6 * step(jag(p * 0.15 + 1.0), 0.5)); }
        else { c = mix(boneC, mintC, 0.22); c = mix(c, jadeC, 0.7 * gouge(a * 5.0, r * 1.6, 0.4 * step(0.4, jag(p * 0.2)))); }
        diffuseColor.rgb = mix(mix(c, inkC, ink), ${glsl(W.ash)} * 0.75, uAsh * 0.6);`]]]));
  const hill = new THREE.Mesh(new THREE.BufferGeometry(), patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 'cut-hill', U,
    ['varying vec3 vW; uniform float uShake;', [['begin_vertex', 'vW = transformed; transformed.x += uShake * smoothstep(0.3, 2.5, transformed.y);']]],
    [`varying vec3 vW; uniform float uTime, uCharge, uHeat, uLava, uAsh, uTop; uniform vec4 uV; ${inks} ${KNIFE}`, [
      ['color_fragment', `vec3 cutN = normalize(cross(dFdx(vW), dFdy(vW))); vec2 q = vW.xz - uV.xy; float hh = clamp(vW.y / uTop, 0.0, 1.3), h = hh * 14.0, a = atan(q.x, q.y) / 6.2831853, lit = dot(cutN, normalize(vec3(0.72, 0.42, 0.56)));
        // The side away from the sun is solid black, opened up by strokes that run downhill.
        vec3 c = lit > 0.8 ? jadeC : lit > 0.55 ? tealC : deepC; float ink = 0.0, sh = lit + (jag(vec2(a * 22.0, h * 0.16)) - 0.5) * 0.34;
        if (sh < 0.62) ink = 1.0 - gouge(h * 0.17, a * 72.0, clamp(sh * 1.1 + 0.2, 0.0, 0.85)) * step(0.25, jag(vec2(a * 12.0, h * 0.1 + 2.0)));
        if (sh < 0.26) ink = 1.0 - gouge(h * 0.11, a * 40.0, 0.24);
        if (sh > 0.7) c = mix(c, mintC, gouge(h * 0.17, a * 54.0, 0.4));
        // Lava: a few jagged channels on the side players see. They reach further down the more there is.
        float k = 1000.0; for (int i = 0; i < 7; i++) { float n = float(i), at = -0.29 + n * 0.097 + (h1(n * 3.0) - 0.5) * 0.03 + (tri(h * 0.21 + n * 0.37) - 0.5) * 0.045 * (1.2 - hh), reach = 1.0 - uLava * 1.2 * (0.35 + 0.65 * h1(n * 5.0 + 1.0)), w = (0.012 + 0.014 * uLava) * (1.3 - hh * 0.4) * step(reach, hh) * min(1.0, (hh - reach) * 7.0); if (w > 0.0) k = min(k, abs(a - at) / w); }
        k += (jag(vec2(a * 50.0, h * 0.7)) - 0.5) * 0.55; if (k < 1.75) ink = 1.0;
        float inside = step(length(q), uV.w * 0.93) * step(0.7, hh), rim = h + (tri(a * 17.0) * 0.9 + tri(a * 7.0) * 1.1) * (0.7 + uLava) + inside * 9.0;
        float fire = max(k < 0.3 ? 4.0 : k < 0.66 ? 3.0 : k < 1.0 ? 2.0 : k < 1.35 ? 1.0 : 0.0, rim > 15.1 - uLava ? 3.0 : rim > 14.6 - uLava * 1.2 ? 2.0 : rim > 14.1 - uLava * 1.4 ? 1.0 : 0.0);
        diffuseColor.rgb = fire > 0.0 ? vec3(0.0) : mix(mix(c, inkC, ink), ${glsl(W.ash)} * 0.75, uAsh * 0.5 * (1.0 - ink));`],
      // Brighter than white, so the print gives it the hot inks (press.ts).
      ['emissivemap_fragment', `if (fire > 0.0) totalEmissiveRadiance += (fire > 3.5 ? ${glsl(W.core)} * 2.4 : fire > 2.5 ? ${glsl(W.lavaHot)} * 2.1 : fire > 1.5 ? ${glsl(W.lava)} * 1.9 : ${glsl(W.lavaRed)} * 2.0) * (1.0 + 0.25 * uCharge);`],
    ]]));
  land.receiveShadow = hill.receiveShadow = hill.castShadow = true;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  // Everything that grows is a flat cut shape facing the camera. It sways, and bows away from a blast.
  const leaf = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'cut-trees', U, ['uniform float uTime, uShock, uShockAmp; uniform vec4 uV;', [
    ['begin_vertex', `vec3 tw = instanceMatrix[3].xyz; vec2 away = normalize(tw.xz - uV.xy + 0.001);
      float sd = length(tw.xz - uV.xy) - uShock; float bow = exp(-sd * sd * 0.12) * uShockAmp;
      transformed.xz += (vec2(sin(uTime * 1.3 + tw.x * 0.7), cos(uTime * 1.1 + tw.z * 0.6)) * 0.035 + away * bow * 0.55) * position.y;`]]], /* A mirrored plant shows its back. Both faces are the front, so the light on it is the same. */ ['', [['normal_fragment_begin', 'normal = normalize(vNormal);']]]);
  const crowd = (g: THREE.BufferGeometry, most: number) => { const m = new THREE.InstancedMesh(g, leaf, most); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const wood = bushes().map((g) => crowd(g, trees)), palms = palmShapes().map((g) => crowd(g, 24)), rock = crowd(rocks(), 12);
  land.frustumCulled = hill.frustumCulled = false; scene.add(land, hill, pool);
  let key = '', G: Ground | null = null;

  /** Cuts the island again. Called when land is bought, the beach opens or the mountain grows. */
  function cut(g: Ground) {
    const now = [g.left, g.right, g.back, g.front, g.beach, g.base.toFixed(3), g.height.toFixed(3), g.crater.toFixed(3)].join();
    if (now === key) return; key = now; G = g;
    const x0 = g.left - 7, x1 = g.right + 7, z0 = Math.min(g.back, g.z - g.base) - 6, z1 = g.front + 9, step = 0.5, nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step);
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2).toNonIndexed(), p = geo.getAttribute('position'), zone = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) p.setY(i, floor(g, p.getX(i), p.getZ(i)));
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = outside(g, x, z); zone[i] = d > 0.1 ? 2 : plain(g, x, z) ? 0 : 1; }
    geo.setAttribute('zone', new THREE.BufferAttribute(zone, 1)); geo.computeVertexNormals(); land.geometry.dispose(); land.geometry = geo; hill.geometry.dispose(); hill.geometry = cone(g);
    U.uV.value.set(g.x, g.z, g.base, g.crater); U.uTop.value = g.height;
    pool.scale.setScalar(g.crater * 0.95); pool.position.set(g.x, g.height - g.crater * 0.75, g.z);
    // Trees stand in the jungle belt, never where plots or villagers go. The same spots every time, so the island doesn't flicker when it grows.
    const mat = new THREE.Matrix4(), spot = new THREE.Vector3(), size = new THREE.Vector3(), quat = new THREE.Quaternion(), put = (m: THREE.InstancedMesh, x: number, y: number, z: number, s: number, tall: number, flip: boolean) => { if (m.count < m.instanceMatrix.count) m.setMatrixAt(m.count++, mat.compose(spot.set(x, y, z), quat, size.set(flip ? -s : s, s * tall, s))); };
    for (const m of [...wood, ...palms, rock]) m.count = 0;
    let n = 0;
    for (let i = 0; n < trees && i < trees * 30; i++) {
      const x = x0 + hash(i, 1) * (x1 - x0), z = z0 + hash(i, 2) * (z1 - z0), d = outside(g, x, z), r = Math.hypot(x - g.x, z - g.z);
      if (d > -0.7 || plain(g, x, z) || r < g.base * 0.78) continue;
      put(wood[n++ % wood.length], x, height(g, x, z) - 0.1, z, 0.85 + hash(i, 3) * 0.6, 0.9 + hash(i, 4) * 0.3, hash(i, 5) < 0.5);
    }
    // Palms lean over the sand, away from the middle of the beach where things wash up. A few rocks lie among them.
    let m = 0; const mid = (g.left + g.right) / 2;
    for (let i = 0; m < 24 && i < 900; i++) {
      const x = x0 + hash(i, 7) * (x1 - x0), z = z0 + hash(i, 8) * (z1 - z0), d = outside(g, x, z);
      if (d < 0.25 || d > sandWidth(g, z) - 0.5 || (z > g.front - 1 && Math.abs(x - mid) < (g.right - g.left) / 2 - JUNGLE) || Math.hypot(x - g.x, z - g.z) < g.base) continue;
      m++; if (m % 4 === 0) put(rock, x, height(g, x, z) - 0.05, z, 0.8 + hash(i, 9) * 0.5, 1, hash(i, 10) < 0.5); else put(palms[m % 2], x, height(g, x, z) - 0.05, z, 0.9 + hash(i, 9) * 0.45, 1, hash(i, 10) < 0.5);
    }
    for (const w of [...wood, ...palms, rock]) w.instanceMatrix.needsUpdate = true;
  }
  function update(t: number, h: Heat) {
    U.uTime.value = t; U.uHeat.value = h.heat; U.uCharge.value = h.charge; U.uFlow.value = h.flow; U.uAsh.value = h.ash; U.uShock.value = h.shock; U.uShockAmp.value = h.shockAmp;
    // The mountain trembles harder and harder before a blast: only the raised ground moves, so plots stay put under the finger.
    const shake = Math.sin(t * 60) * 0.09 * h.charge * h.charge * comfort.shake; U.uShake.value = shake; if (G) pool.position.x = G.x + shake;
    U.uLava.value = clamp(0.14 + h.charge * 0.25 + h.flow * h.heat * 0.86);
    (pool.material as THREE.MeshBasicMaterial).color.set(W.lavaHot).multiplyScalar(1.3 + 0.2 * Math.sin(t * 2) + h.charge * 2.5 + h.heat * 3);
  }
  return { cut, update, ground: () => G, bare(on: boolean) { hill.visible = pool.visible = !on; } };
}
