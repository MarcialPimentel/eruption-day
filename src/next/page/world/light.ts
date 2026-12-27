/**
 * The sky and all the light: day or night, pulled toward a green-black storm while the mountain is busy, and thinning to space as an eruption climbs.
 * The only warm light is the mountain's. Lanterns and the moon are teal.
 */
import * as THREE from 'three';
import { sky as SKY, world as W } from '../look';
import { C, clamp, hash, KNIFE, mix, type Ground, type Heat } from './cut';

export function makeLight(scene: THREE.Scene, shadowMap = 2048) {
  const hemi = new THREE.HemisphereLight(W.shell, W.shell, 1), sun = new THREE.DirectionalLight(W.shell, 2), fire = new THREE.PointLight(W.lava, 0, 0, 2);
  sun.castShadow = shadowMap > 0;
  if (shadowMap) { sun.shadow.mapSize.set(shadowMap, shadowMap); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 100 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; }
  const U = { top: { value: C(SKY.space) }, horizon: { value: C(SKY.space) }, glowCol: { value: C(SKY.glow) }, uGlow: { value: 0 }, uSpace: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    // Slabs swing out from behind the mountain, like the strokes behind a woodcut sun. They thin out toward space.
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, horizon, glowCol; uniform float uGlow, uSpace; varying vec3 vD; ' + KNIFE + ' void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0); vec2 s = vec2(d.x, d.y + 0.25); float r = length(s), a = atan(s.x, s.y) / 6.2831853, keep = 1.0 - uSpace; vec3 c = mix(horizon, top, floor(pow(h, 0.55) * 5.0 + jag(vec2(a * 9.0, r * 2.0))) / 5.0); float n = tri(a * 9.0 + jag(vec2(r * 1.4, a * 3.0)) * 0.32); c *= 1.0 + keep * (n > 0.66 ? 0.3 : n < 0.24 ? -0.22 : 0.0); c = mix(c, c * 1.7, keep * gouge(r * 2.4, a * 64.0, 0.34 * step(0.45, jag(vec2(a * 9.0, r * 2.0))))); c += glowCol * uGlow * exp(-h * 7.0) * (0.012 + 0.988 * pow(max(-normalize(d.xz).y, 0.0), 14.0)) * 0.3; gl_FragColor = vec4(c, 1.0); }',
  }));
  const at = new Float32Array(1200); for (let i = 0; i < 400; i++) { const a = hash(i, 1) * 6.283, e = 0.12 + hash(i, 2) * 1.35; at.set([Math.cos(a) * Math.cos(e) * 800, Math.sin(e) * 800, Math.sin(a) * Math.cos(e) * 800], i * 3); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)), new THREE.PointsMaterial({ color: W.shell, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false }));
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: W.cloud, flatShading: true }), 36);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0; for (let k = 0; k < 9; k++) { const a = 0.2 + k * 0.62 + hash(k, 3) * 0.3 + (k > 3 ? 1.1 : 0), r = 260 + hash(k, 4) * 160, y = 30 + hash(k, 5) * 50; for (let j = 0; j < 4; j++) { const s = 10 + hash(k * 4 + j, 6) * 12; m.compose(new THREE.Vector3(Math.cos(a) * r + (j - 1.5) * 15, y + hash(k, j) * 2, Math.sin(a) * r), q, new THREE.Vector3(s * 1.5, s * 0.7, s)); clouds.setMatrixAt(n++, m); } } }
  dome.frustumCulled = stars.frustumCulled = clouds.frustumCulled = false;
  scene.add(hemi, sun, sun.target, fire, dome, stars, clouds);
  const a = new THREE.Color(), b = new THREE.Color();
  let light = 1;

  /**
   * `night` is 0 by day and 1 at night. `high` is 0 on the ground and 1 at the edge of space, so the sky darkens and the stars come out as an eruption climbs.
   * `eye` is where the camera looks, so the sun's shadow follows the view.
   */
  function update(t: number, h: Heat, night: number, high: number, g: Ground, eye: THREE.Vector3) {
    const d = SKY.day, n = SKY.night, st = SKY.storm, k = h.storm * 0.92, up = clamp(high);
    const tone = (key: 'top' | 'horizon' | 'hemiSky' | 'hemiGround' | 'sun', into: THREE.Color) => into.lerpColors(a.set(d[key]), b.set(n[key]), night).lerp(a.set(st[key]), k);
    // The sky goes all the way to the storm's green-black, so the fire is the brightest thing in view.
    tone('top', U.top.value).lerp(a.set(st.top), h.storm).lerp(a.set(SKY.space), up); tone('horizon', U.horizon.value).lerp(a.set(st.horizon), h.storm).lerp(a.set(SKY.space), up * up);
    tone('hemiSky', hemi.color); tone('hemiGround', hemi.groundColor); tone('sun', sun.color);
    const num = (key: 'hemi' | 'sunPower' | 'sea') => mix(mix(d[key], n[key], night), st[key], k);
    hemi.intensity = num('hemi'); sun.intensity = num('sunPower'); light = num('sea'); U.uSpace.value = up; U.uGlow.value = (h.glow + h.charge * 0.3) * (1 - up) ** 2;
    sun.position.set(eye.x + 16, 28, eye.z + 14); sun.target.position.set(eye.x, 0, eye.z);
    (stars.material as THREE.PointsMaterial).opacity = Math.max(night, k, up) * 0.9; clouds.rotation.y = t * 0.004; clouds.visible = up < 0.6;
    fire.position.set(g.x, g.height + 3 + h.heat * 6, g.z + g.crater + 1); // The fire's light falls off with distance, so the mountain and the nearest trees take it and the beach barely does.
    fire.intensity = h.charge * 90 + h.heat * 380;
  }
  return { update, seaLight: () => light, /** A smaller or bigger shadow map, when the drawing eases off (pace.ts). The old one is given back. */ shadows(size: number) { if (!sun.castShadow || sun.shadow.mapSize.x === size) return; sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; } };
}
