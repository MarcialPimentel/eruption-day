/**
 * The island and the mountain, cut in flat faces. Grass where the plots stand, a step down to sand, jungle round the sides and back.
 * The mountain has soft bands round it and channels cut down it; after a blast the lava runs down the channels.
 * The mountain's slope is the same straight cone the game uses to stand things on, so nothing floats or sinks.
 */
import { comfort } from './comfort';
import * as THREE from 'three';
import { world as W } from '../look';
import { C, clamp, glsl, hash, mix, noise, outside, patch, shape, ss, type Ground, type Heat } from './cut';

/** Jungle past the plots: only to look at, nothing to touch. */
export const JUNGLE = 3.2, SAND = 1.4, SHORE = 2.8, SEA = -0.9;
const GRASS = -0.02, BEACH = -0.2;

/** How high the ground is at a point. */
export function height(g: Ground, x: number, z: number) {
  const d = outside(g, x, z), front = sandWidth(g, z), r = Math.hypot(x - g.x, z - g.z);
  let y = d < 0 ? GRASS : d < 0.35 ? mix(GRASS, BEACH, d / 0.35) : d < front ? BEACH : mix(BEACH, SEA - 0.6, clamp((d - front) / 1.6));
  if (d < -0.4 && !plain(g, x, z)) y += (noise(x * 0.6, z * 0.6) - 0.3) * 0.7 * ss(-0.4, -1.6, d);
  if (r < g.base) y = Math.max(y, ((g.base - Math.max(r, g.crater)) / (g.base - g.crater)) * g.height - (r < g.crater ? ss(g.crater, g.crater * 0.3, r) * g.crater * 0.9 : 0));
  return y;
}
/** How wide the sand is: widest at the front, where the beach is. */
export const sandWidth = (g: Ground, z: number) => SAND + (g.beach ? SHORE : 1.2) * ss(g.front - 8, g.front - 1, z);
/** True where plots, villagers and the bench stand: kept flat and clear of trees. */
const plain = (g: Ground, x: number, z: number) => x > g.left + JUNGLE - 0.3 && x < g.right - JUNGLE + 0.3 && z > g.z + g.base * 0.55 && z < g.front + 9;

export function makeLand(scene: THREE.Scene, trees = 220) {
  const U = { uTime: { value: 0 }, uHeat: { value: 0 }, uCharge: { value: 0 }, uFlow: { value: 0 }, uAsh: { value: 0 }, uShock: { value: -50 }, uShockAmp: { value: 0 }, uV: { value: new THREE.Vector4() }, uTop: { value: 1 }, uShake: { value: 0 } };
  const land = new THREE.Mesh(new THREE.BufferGeometry(), patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'cut-land', U,
    ['varying vec3 vW; uniform float uShake;', [['begin_vertex', 'vW = (modelMatrix * vec4(transformed, 1.0)).xyz; transformed.x += uShake * smoothstep(0.3, 2.5, transformed.y);']]],
    ['varying vec3 vW; uniform float uTime, uHeat, uCharge, uFlow, uAsh, uTop; uniform vec4 uV;', [
      ['color_fragment', `vec2 q = vW.xz - uV.xy; float d = length(q); float onCone = smoothstep(uV.z, uV.z * 0.86, d) * step(0.35, vW.y);
        float ang = atan(q.y, q.x); float chan = smoothstep(0.9, 0.985, abs(sin(ang * 5.5 + sin(vW.y * 0.8) * 0.7)));
        diffuseColor.rgb *= mix(1.0, mix(0.9, 1.0, smoothstep(0.0, 0.4, abs(fract(vW.y * 1.1) - 0.5))) * (1.0 - 0.4 * chan), onCone);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(W.ash)} * 0.75, uAsh * 0.6);`],
      ['emissivemap_fragment', `float reach = smoothstep(uFlow * uV.z + 0.2, uFlow * uV.z - 1.2, d) * step(0.001, uFlow);
        float pulse = 0.7 + 0.3 * sin(d * 2.6 - uTime * 3.5);
        totalEmissiveRadiance += mix(${glsl(W.lavaRed)}, ${glsl(W.lava)}, pulse) * 3.2 * chan * onCone * reach * uHeat;
        totalEmissiveRadiance += ${glsl(W.lava)} * step(d, uV.w * (1.16 + 0.2 * sin(ang * 9.0) + 0.12 * sin(ang * 23.0 + 1.0))) * step(uTop * 0.6, vW.y) * (1.3 + uCharge * 1.6 + uHeat * 1.8);`],
    ]]));
  land.receiveShadow = land.castShadow = true;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  const ball = (r: number, x: number, y: number, z: number) => new THREE.IcosahedronGeometry(r, 1).scale(1, 0.78, 1).translate(x, y, z);
  const wood = new THREE.InstancedMesh(shape([new THREE.CylinderGeometry(0.1, 0.16, 0.9, 5).translate(0, 0.45, 0), W.woodDark], [ball(0.8, 0, 1.25, 0), W.jungle], [ball(0.55, 0.3, 1.75, 0.15), W.leaf]),
    patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'cut-trees', U, ['uniform float uTime, uShock, uShockAmp; uniform vec4 uV;', [['begin_vertex', `vec3 tw = instanceMatrix[3].xyz; vec2 away = normalize(tw.xz - uV.xy + 0.001);
      float sd = length(tw.xz - uV.xy) - uShock; float bow = exp(-sd * sd * 0.12) * uShockAmp;
      transformed.xz += (vec2(sin(uTime * 1.3 + tw.x * 0.7), cos(uTime * 1.1 + tw.z * 0.6)) * 0.035 + away * bow * 0.55) * position.y;`]]]), trees);
  const frond = (j: number) => new THREE.ConeGeometry(0.2, 1.5, 4).scale(1, 1, 0.35).rotateZ(-Math.PI / 2 - 0.55).translate(0.6, -0.3, 0).rotateY(j * 1.047 + 0.3).translate(0.5, 2.75, 0);
  const palms = new THREE.InstancedMesh(shape(...[0, 1, 2, 3].map((k): [THREE.BufferGeometry, string] => [new THREE.CylinderGeometry(0.09, 0.12, 0.72, 5).rotateZ(-0.1 * k).translate(0.045 * k * k, 0.34 + 0.68 * k, 0), W.wood]), ...[0, 1, 2, 3, 4, 5].map((j): [THREE.BufferGeometry, string] => [frond(j), j % 2 ? W.leaf : W.jungle])), wood.material, 24);
  wood.castShadow = wood.receiveShadow = palms.castShadow = true; wood.frustumCulled = land.frustumCulled = palms.frustumCulled = false;
  scene.add(land, pool, wood, palms);
  let key = '', G: Ground | null = null;

  /** Cuts the island again. Called when land is bought, the beach opens or the mountain grows. */
  function cut(g: Ground) {
    const now = [g.left, g.right, g.back, g.front, g.beach, g.base.toFixed(3)].join();
    if (now === key) return; key = now; G = g;
    const x0 = g.left - 7, x1 = g.right + 7, z0 = Math.min(g.back, g.z - g.base) - 6, z1 = g.front + 9, step = 0.5, nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step);
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2).toNonIndexed(), p = geo.getAttribute('position'), col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) p.setY(i, height(g, p.getX(i), p.getZ(i)));
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const d = outside(g, x, z), r = Math.hypot(x - g.x, z - g.z), n = hash(Math.floor(x * 1.7), Math.floor(z * 1.7)), m = noise(x * 0.3 + 9, z * 0.3);
      if (r < g.base && y > 0.4) c.lerpColors(C(m > 0.5 ? W.jungleDark : W.jungle), C(W.basalt), ss(0.1, 0.3, y / g.height + m * 0.08)).lerp(C(W.basaltLight), n * 0.5 * ss(0.3, 0.5, y / g.height));
      else if (d > 0.1) c.lerpColors(C(W.sandWet), C(W.sand), ss(SEA, BEACH - 0.05, y) * (0.85 + n * 0.15));
      else if (plain(g, x, z)) c.lerpColors(C(W.grass), C(W.grassLight), n * 0.6 + 0.2);
      else c.lerpColors(C(W.jungleDark), C(W.leaf), m * 0.7 + n * 0.3);
      for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); land.geometry.dispose(); land.geometry = geo;
    U.uV.value.set(g.x, g.z, g.base, g.crater); U.uTop.value = g.height;
    pool.scale.setScalar(g.crater * 0.95); pool.position.set(g.x, g.height - g.crater * 0.75, g.z);
    // Trees stand in the jungle belt, never where plots or villagers go. The same spots every time, so the island doesn't flicker when it grows.
    const mat = new THREE.Matrix4(), tint = new THREE.Color(), quat = new THREE.Quaternion(); let n = 0;
    for (let i = 0; n < trees && i < trees * 30; i++) {
      const x = x0 + hash(i, 1) * (x1 - x0), z = z0 + hash(i, 2) * (z1 - z0), d = outside(g, x, z), r = Math.hypot(x - g.x, z - g.z);
      if (d > -0.7 || plain(g, x, z) || r < g.base * 0.62) continue;
      const s = 0.8 + hash(i, 3) * 0.7; mat.compose(new THREE.Vector3(x, height(g, x, z) - 0.1, z), quat, new THREE.Vector3(s, s * (0.9 + hash(i, 4) * 0.4), s)); wood.setMatrixAt(n, mat); wood.setColorAt(n++, tint.setScalar(0.8 + hash(i, 5) * 0.45));
    }
    // Palms lean over the sand, away from the middle of the beach where things wash up.
    let m = 0; const mid = (g.left + g.right) / 2;
    for (let i = 0; m < 24 && i < 900; i++) {
      const x = x0 + hash(i, 7) * (x1 - x0), z = z0 + hash(i, 8) * (z1 - z0), d = outside(g, x, z);
      if (d < 0.25 || d > sandWidth(g, z) - 0.5 || (z > g.front - 1 && Math.abs(x - mid) < (g.right - g.left) / 2 - JUNGLE) || Math.hypot(x - g.x, z - g.z) < g.base) continue;
      const s = 0.85 + hash(i, 9) * 0.5; mat.compose(new THREE.Vector3(x, height(g, x, z) - 0.05, z), quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), hash(i, 10) * 6.283), new THREE.Vector3(s, s, s)); palms.setMatrixAt(m, mat); palms.setColorAt(m++, tint.setScalar(0.9 + hash(i, 11) * 0.3));
    }
    quat.identity(); palms.count = m; palms.instanceMatrix.needsUpdate = true; if (palms.instanceColor) palms.instanceColor.needsUpdate = true;
    wood.count = n; wood.instanceMatrix.needsUpdate = true; if (wood.instanceColor) wood.instanceColor.needsUpdate = true;
  }
  function update(t: number, h: Heat) {
    U.uTime.value = t; U.uHeat.value = h.heat; U.uCharge.value = h.charge; U.uFlow.value = h.flow; U.uAsh.value = h.ash; U.uShock.value = h.shock; U.uShockAmp.value = h.shockAmp;
    // The mountain trembles harder and harder before a blast: only the raised ground moves, so plots stay put under the finger.
    const shake = Math.sin(t * 60) * 0.09 * h.charge * h.charge * comfort.shake; U.uShake.value = shake; if (G) pool.position.x = G.x + shake;
    (pool.material as THREE.MeshBasicMaterial).color.set(W.lava).multiplyScalar(1.3 + 0.2 * Math.sin(t * 2) + h.charge * 2.5 + h.heat * 3);
  }
  return { cut, update, ground: () => G };
}
