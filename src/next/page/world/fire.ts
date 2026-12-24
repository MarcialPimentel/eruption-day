/**
 * The eruption's own drawings: the column of fire, cut boulders of smoke lit from below, sparks, and Ash falling afterwards.
 * It also works out what the mountain is doing (the Heat every other drawing reads), from the show the game is playing.
 * It never changes the game: how high and how long a show runs comes from the rules.
 */
import * as THREE from 'three';
import { world as W } from '../look';
import { C, calm, clamp, glsl, hash, ss, type Ground, type Heat } from './cut';

/** What the page tells the drawing about a show in progress. The same shape the game already passes. */
export interface Show { run: number; tip: number; rise: number; hit: number; big: boolean }

export function makeFire(scene: THREE.Scene, ashCount = 3000) {
  const U = { uTime: { value: 0 }, uHeat: { value: 0 }, uLen: { value: 1 }, uSince: { value: -100 }, uAsh: { value: 0 }, uCrater: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() }, col: { value: C(W.ash) } };
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.5, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime, uHeat, uLen; varying vec2 vUv; varying vec3 vN;
      void main(){ float n = sin(vUv.y * uLen * 1.1 - uTime * 11.0 + sin(vUv.x * 12.566) * 1.6) * 0.5 + 0.5;
        vec3 c = mix(${glsl(W.lavaRed)}, ${glsl(W.lava)}, floor(n * 3.0) / 2.0);
        float core = pow(max(vN.z, 0.0), 2.0); c = mix(c, ${glsl(W.lavaHot)}, smoothstep(0.25, 0.8, core)); c = mix(c, ${glsl(W.core)}, smoothstep(0.8, 1.0, core) * 0.6);
        gl_FragColor = vec4(c * (1.05 + core * 0.45) * uHeat, 1.0); }`,
  }));
  // A soft shell of light round the column, so it glows rather than sits as a stripe.
  const halo = new THREE.Mesh(column.geometry, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uHeat; varying vec3 vN; void main(){ float a = pow(max(vN.z, 0.0), 2.6); gl_FragColor = vec4(${glsl(W.lava)} * a * 0.16 * uHeat, 1.0); }`,
  }));
  // The top of the column is a ragged crown of hot lumps, with rocks thrown out of it.
  const CROWN = 18, crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial(), CROWN);
  const ROCKS = 56, rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: W.basalt, flatShading: true, emissive: C(W.lavaRed).multiplyScalar(0.6) }), ROCKS);
  const SMOKE = 96, smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true, emissive: C(W.smoke).multiplyScalar(0.45) }), SMOKE);
  const puffs = Array.from({ length: SMOKE }, (_, i) => ({ born: i < 6 ? 0 : i < 24 ? hash(i, 1) * 0.7 : hash(i, 1) ** 1.4 * 7, a: hash(i, 2) * 6.283, out: i < 24 ? 0.5 + hash(i, 3) * 0.9 : 0.6 + hash(i, 3) * 3.6, up: i < 24 ? 0.02 + hash(i, 4) * 0.1 : 0.15 + hash(i, 4) * 0.85, size: i < 24 ? 0.6 + hash(i, 5) * 0.7 : 0.9 + hash(i, 5) * 1.1 }));
  const sparkGeo = new THREE.BufferGeometry(), ashGeo = new THREE.BufferGeometry();
  {
    const n = 420, v = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const a = hash(i, 6) * 6.283, o = hash(i, 7) * 4; v.set([Math.cos(a) * o, 6 + hash(i, 8) * 14, Math.sin(a) * o], i * 3); s[i] = hash(i, 9); }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(v, 3)); sparkGeo.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const p = new Float32Array(ashCount * 3); for (let i = 0; i < ashCount; i++) p.set([(hash(i, 10) - 0.5) * 60, hash(i, 11) * 34, (hash(i, 12) - 0.5) * 50], i * 3);
    ashGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  }
  const sparks = new THREE.Points(sparkGeo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aS; uniform float uSince; uniform vec3 uCrater; varying float vA; void main(){ float t = mod(uSince - aS * 4.0, 4.0); float on = step(aS * 4.0, uSince) * step(uSince, 7.5 + aS * 4.0); vec3 p = uCrater + position * t * vec3(0.5, 1.0, 0.5); p.y -= 3.2 * t * t; vA = on * (1.0 - t / 4.0); vec4 mv = viewMatrix * vec4(p, 1.0); gl_PointSize = (1.0 + aS) * 220.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; if (abs(d.x) + abs(d.y) > 0.5) discard; gl_FragColor = vec4(${glsl(W.ember)} * 3.0 * vA, vA); }`,
  }));
  const ashFall = new THREE.Points(ashGeo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'uniform float uTime; uniform vec3 uMid; void main(){ vec3 p = position; p.y = mod(p.y - uTime * (1.6 + fract(position.x * 7.3) * 1.4), 34.0); p.x += sin(uTime * 0.7 + position.z) * 0.8; vec4 mv = viewMatrix * vec4(p + uMid, 1.0); gl_PointSize = (1.2 + fract(position.z * 3.1) * 1.6) * 130.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; uniform float uAsh; void main(){ vec2 d = gl_PointCoord - 0.5; if (abs(d.x) + abs(d.y) > 0.5) discard; gl_FragColor = vec4(col * 1.15, uAsh * 0.85); }',
  }));
  for (const o of [column, halo, crown, rocks, smoke, sparks, ashFall]) { o.frustumCulled = false; scene.add(o); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), hot = new THREE.Color(), cold = C(W.smoke), pale = C(W.ash), tint = new THREE.Color();
  let blast = -1e9, over = -1e9, was = false, peak = 0, fat = 1;
  const h = calm();

  /** `tipY` is how high the top of the eruption is drawn, in the world's own units. */
  function update(t: number, show: Show | null, tipY: number, g: Ground): Heat {
    const up = !!show && show.rise > 0;
    if (up && !was) { blast = t; peak = 0; fat = show!.big ? 2 : 1; }
    if (!up && was) over = t;
    was = up; if (up) peak = Math.max(peak, tipY);
    const since = Math.max(0, t - blast), after = up ? 0 : Math.max(0, t - over), top = g.height;
    h.charge = show && !up ? ss(0.35, 1, show.run) : 0;
    h.heat = up ? 1 : Math.exp(-after / 5.5) * (1 - ss(14, 18, after));
    h.flow = clamp(since / 5); h.glow = up ? 1 : Math.exp(-after / 7) * (1 - ss(14, 18, after));
    h.ash = up ? 0 : ss(0.3, 2.5, after) * (1 - ss(9, 14, after));
    h.storm = show ? Math.max(up ? 1 : 0, ss(0.2, 0.9, show.run)) : 1 - ss(3, 11, after);
    h.shock = since < 8 ? since * 16 : -50; h.shockAmp = since < 8 ? Math.exp(-since * 0.55) : 0;

    U.uTime.value = t; U.uHeat.value = h.heat; U.uSince.value = since; U.uAsh.value = h.ash; U.uCrater.value.set(g.x, top - 0.3, g.z); U.uMid.value.set(g.x, -1, g.z + g.base + 6);
    const len = Math.max(0.01, tipY - top + 0.5), wide = up ? (1.0 + 0.08 * Math.sin(t * 9)) * g.crater * 0.85 * fat : 0;
    column.visible = halo.visible = crown.visible = rocks.visible = up; column.position.set(g.x, top - 0.5, g.z); column.scale.set(wide, len, wide); halo.position.copy(column.position); halo.scale.set(wide * 2.6, len, wide * 2.6); U.uLen.value = len;
    if (up) {
      for (let i = 0; i < CROWN; i++) {
        const a = hash(i, 20) * 6.283 + t * (0.5 + hash(i, 21)), r = wide * (0.25 + hash(i, 22) * 1.0), s = wide * (0.3 + hash(i, 24) * 0.5) * (0.8 + 0.2 * Math.sin(t * 11 + i * 3));
        crown.setMatrixAt(i, M.compose(P.set(g.x + Math.cos(a) * r, tipY + (hash(i, 23) - 0.4) * wide * 1.8 + Math.sin(t * 7 + i) * 0.15 * wide, g.z + Math.sin(a) * r), Q.setFromAxisAngle(UP, a + t), S.set(s * (0.7 + hash(i, 26) * 0.6), s * (0.7 + hash(i, 27) * 0.8), s * (0.7 + hash(i, 28) * 0.6))));
        crown.setColorAt(i, tint.set(W.lava).lerp(hot.set(W.lavaHot), hash(i, 29)).multiplyScalar(1.5));
      }
      for (let i = 0; i < ROCKS; i++) {
        const ph = (t * (0.45 + hash(i, 30) * 0.3) + hash(i, 31)) % 1, a = hash(i, 32) * 6.283, v = wide * (3 + hash(i, 33) * 6), s = wide * (0.1 + hash(i, 35) * 0.16) * (1 - ph * 0.4);
        rocks.setMatrixAt(i, M.compose(P.set(g.x + Math.cos(a) * v * ph, tipY + wide * ((2 + hash(i, 34) * 4) * ph - 9 * ph * ph), g.z + Math.sin(a) * v * ph * 0.7), Q.setFromAxisAngle(UP, t * 5 + i), S.set(s, s * 0.8, s * 1.2)));
      }
      crown.instanceMatrix.needsUpdate = rocks.instanceMatrix.needsUpdate = true; if (crown.instanceColor) crown.instanceColor.needsUpdate = true;
    }
    sparks.visible = since < 12; ashFall.visible = h.ash > 0.001;

    // Smoke climbs with the fire: each boulder is born at the crater, rises part of the way to the top and swells.
    const reach = Math.max(peak, top + 6) - top;
    puffs.forEach((p, i) => {
      const idle = i < 6, age = idle ? ((t * 0.22 + i / 6) % 1) * 7 : since - p.born, alive = idle ? 1 - h.storm : age > 0 && age < 9 ? 1 : 0;
      if (!alive) { smoke.setMatrixAt(i, M.makeScale(0, 0, 0)); return; }
      const out = (idle ? 0.3 : p.out * fat) * (1 - Math.exp(-age * 0.7)), rise = (idle ? 3 : p.up * reach) * (1 - Math.exp(-age * 0.5)), size = (idle ? 0.18 : p.size * g.crater * fat) * (0.6 + age * (idle ? 0.5 : 0.3)) * (1 - ss(idle ? 5 : 6.5, idle ? 7 : 9, age)) * alive * (idle || up ? 1 : 1 - ss(0, 1.2, after));
      smoke.setMatrixAt(i, M.compose(P.set(g.x + Math.cos(p.a) * out, top + 0.6 + rise, g.z + Math.sin(p.a) * out * 0.7), Q.setFromAxisAngle(UP, p.a + age * 0.3), S.set(size * (0.75 + hash(i, 6) * 0.5), size * (0.6 + hash(i, 7) * 0.5), size * (0.75 + hash(i, 8) * 0.5))));
      smoke.setColorAt(i, idle ? tint.copy(pale) : tint.copy(hot.set(W.lava).multiplyScalar(2.6)).lerp(cold, clamp(age * 1.3)));
    });
    smoke.instanceMatrix.needsUpdate = true; if (smoke.instanceColor) smoke.instanceColor.needsUpdate = true;
    return h;
  }
  return { update };
}
