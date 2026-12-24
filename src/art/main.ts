/**
 * The art mock-up: a small playable scene in the proposed look, to say yes or no to. Not the game: it has no rules or save, and every number in it is made up.
 * Every effect of the eruption is worked out from one clock (seconds since the blast), so it can be paused and scrubbed like an animation.
 * Nothing here is in the public build (tools/check-release.mjs looks for it).
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import limits from './limits.json';
import { bands, cssUrl, tile } from './patterns';
import { applyTheme, sky as SKY, ui, world as W, type Mode } from './theme';
import './style.css';

// ---------- helpers ----------
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const C = (c: string) => new THREE.Color(c);
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 below a, 1 above b, smooth between. Works with a above b too. */
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function seeded(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = seeded(7);
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x: number, z: number) { const xi = Math.floor(x), zi = Math.floor(z), u = ss(0, 1, x - xi), v = ss(0, 1, z - zi); return mix(mix(hash(xi, zi), hash(xi + 1, zi), u), mix(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v); }

type Part = [THREE.BufferGeometry, string, [number, number, number]?];
/** Joins simple shapes, each with its own color, into one drawing. A part's third value is when and how it drops into place. */
function shape(...parts: Part[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], drop: number[] = [];
  for (const [g0, c, b] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, color = C(c), at = g.getAttribute('position');
    pos.push(...(at.array as Float32Array)); nor.push(...(g.getAttribute('normal').array as Float32Array));
    for (let i = 0; i < at.count; i++) { col.push(color.r, color.g, color.b); drop.push(...(b ?? [0, 1, 0])); }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col], ['aBuild', drop]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const ball = (r: number, x = 0, y = 0, z = 0, detail = 1) => new THREE.IcosahedronGeometry(r, detail).translate(x, y, z);
const tube = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 7) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
const cone = (r: number, h: number, x = 0, y = 0, z = 0, n = 7) => new THREE.ConeGeometry(r, h, n).translate(x, y, z);
const legs = (w: number, d: number, h: number, c: string): Part[] => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]): Part => [box(0.07, h, 0.07, i * w, h / 2, j * d), c]);

/** Adds lines to one of three.js's own materials, after the named steps, so it keeps its lighting and shadows. */
function patch<M extends THREE.Material>(m: M, key: string, uniforms: Record<string, { value: unknown }>, v: [string, [string, string][]], f?: [string, [string, string][]]) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const edit = (src: string, [head, edits]: [string, [string, string][]]) => edits.reduce((t, [at, code]) => t.replace(`#include <${at}>`, `#include <${at}>\n${code}`), `${head}\n${src}`);
    s.vertexShader = edit(s.vertexShader, v); if (f) s.fragmentShader = edit(s.fragmentShader, f);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// ---------- limits and the machine ----------
const ask = new URLSearchParams(location.search);
type Tier = 'laptop' | 'phone';
const tier: Tier = ask.get('q') === 'phone' || ask.get('q') === 'laptop' ? (ask.get('q') as Tier) : matchMedia('(pointer: coarse)').matches || innerWidth < 720 ? 'phone' : 'laptop';
const L = limits[tier], CROWD = clamp(Number(ask.get('crowd')) || L.crowd, 60, 12000);

// ---------- the clock and what everything reads from it ----------
const START = -2.6, END = 22;
/** Seconds since the blast, or null when the island is calm. */
let eT: number | null = null, held = false, time = 0, mode: Mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day', night = mode === 'night' ? 1 : 0, erupted = false;
const VX = 0, VZ = -9, CRATER = new THREE.Vector3(VX, 9.9, VZ), TOP = 54, RISE = 48;
const TARGETS = [{ name: 'Kite', y: 24, x: -1.2, km: '2 km' }, { name: 'Cloud', y: 38, x: 1.4, km: '5 km' }, { name: 'Weather balloon', y: TOP, x: 0, km: '9 km' }];
const tipAt = (t: number) => (t < 0 ? CRATER.y : Math.min(TOP, CRATER.y + RISE * (1 - Math.exp(-1.2 * t))) * (1 - ss(6, 8.5, t)) + CRATER.y * ss(6, 8.5, t));
const hitAt = TARGETS.map((s) => -Math.log(1 - (s.y - CRATER.y) / RISE) / 1.2);
const now = () => {
  const t = eT ?? -100, calm = eT === null;
  return {
    t, calm, charge: calm ? 0 : ss(START, 0, t) * (1 - ss(0, 0.4, t)), heat: calm || t < 0 ? 0 : t < 6 ? 1 : Math.exp(-(t - 6) / 5.5) * (1 - ss(END - 3, END, t)),
    flow: calm ? 0 : clamp(t / 5), ash: calm ? 0 : ss(3, 6, t) * (1 - ss(15, 20, t)), storm: calm ? 0 : ss(START, -0.3, t) * (1 - ss(12, 20, t)), glow: calm || t < 0 ? 0 : (t < 6 ? 1 : Math.exp(-(t - 6) / 7)) * (1 - ss(END - 3, END, t)),
    tip: tipAt(t), follow: calm ? 0 : ss(0, 1.3, t) * (1 - ss(7, 10, t)), shake: calm ? 0 : t < 0 ? ss(START, 0, t) * 0.07 : Math.exp(-t * 1.1) * 0.9, flash: calm || t < 0 ? 0 : Math.exp(-t * 4.5),
  };
};
const U = { uTime: { value: 0 }, uHeat: { value: 0 }, uCharge: { value: 0 }, uFlow: { value: 0 }, uAsh: { value: 0 }, uShock: { value: -50 }, uShockAmp: { value: 0 }, uT: { value: -100 }, uBuild: { value: 4 }, uV: { value: new THREE.Vector2(VX, VZ) }, uCrater: { value: CRATER } };

// ---------- renderer ----------
const canvas = $<HTMLCanvasElement>('#canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, L.pixelRatio)); renderer.info.autoReset = false;
renderer.shadowMap.enabled = L.shadowMap > 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 900);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: tier === 'laptop' ? 4 : 0 }));
// Only things brighter than white glow, and only the volcano's fire and the night lanterns are that bright.
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.6, 1.0);
composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

// ---------- lights and sky ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1), sun = new THREE.DirectionalLight('#ffffff', 2), heatLight = new THREE.PointLight(W.lava, 0, 0, 1);
sun.position.set(16, 28, 14); sun.castShadow = L.shadowMap > 0;
if (L.shadowMap) { sun.shadow.mapSize.set(L.shadowMap, L.shadowMap); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; }
scene.add(hemi, sun, sun.target, heatLight);
const skyU = { top: { value: C('#000') }, horizon: { value: C('#000') }, glowCol: { value: C(SKY.glow) }, uGlow: { value: 0 } };
const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top, horizon, glowCol; uniform float uGlow; varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0); vec3 c = mix(horizon, top, pow(h, 0.55)); c += glowCol * uGlow * exp(-h * 6.0) * (0.05 + 0.95 * pow(max(-normalize(d.xz).y, 0.0), 14.0)) * 0.3; gl_FragColor = vec4(c, 1.0); }',
}));
const starAt = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = rnd() * 6.283, e = 0.15 + rnd() * 1.3; starAt.set([Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600], i * 3); }
const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(starAt, 3)), new THREE.PointsMaterial({ color: W.shell, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false }));
const clouds = new THREE.InstancedMesh(ball(1, 0, 0, 0, 1), new THREE.MeshLambertMaterial({ color: W.cloud, flatShading: true }), 36);
{ const m = new THREE.Matrix4(); let n = 0; for (let k = 0; k < 9; k++) { const a = 0.2 + k * 0.62 + rnd() * 0.3 + (k > 3 ? 1.1 : 0), r = 230 + rnd() * 160, y = 26 + rnd() * 50; for (let j = 0; j < 4; j++) { const s = 10 + rnd() * 12; m.compose(new THREE.Vector3(Math.cos(a) * r + (j - 1.5) * 15, y + rnd() * 2, Math.sin(a) * r + rnd() * 5), new THREE.Quaternion(), new THREE.Vector3(s * 1.5, s * 0.7, s)); clouds.setMatrixAt(n++, m); } } }
scene.add(dome, stars, clouds);

// ---------- sea ----------
const seaU = { ...U, shallow: { value: C(W.seaShallow) }, mid: { value: C(W.sea) }, deep: { value: C(W.seaDeep) }, foam: { value: C(W.foam) }, glowCol: { value: C(SKY.glow) }, uMul: { value: 1 }, uGlow: { value: 0 } };
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: seaU,
  vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
  fragmentShader: `uniform vec3 shallow, mid, deep, foam, glowCol; uniform float uTime, uMul, uGlow, uShock, uShockAmp; uniform vec2 uV; varying vec3 vP;
    void main(){
      float r = length(vP.xz), a = atan(vP.z, vP.x);
      vec3 c = mix(mix(shallow, mid, smoothstep(17.5, 30.0, r)), deep, smoothstep(28.0, 110.0, r));
      // Facets: flat steps of light that slide, like chisel marks on the water.
      float f = sin(vP.x * 0.55 + uTime * 0.6) * sin(vP.z * 0.7 - uTime * 0.45) + 0.5 * sin((vP.x + vP.z) * 1.3 + uTime);
      c *= 1.0 + 0.07 * floor(f * 2.0 + 0.5) * smoothstep(240.0, 30.0, r);
      c *= uMul;
      // Foam: rings that walk in to the shore.
      float ph = r - 17.9 - 0.35 * sin(a * 7.0 + uTime * 0.5);
      float ring = smoothstep(0.16, 0.06, abs(fract(ph * 0.42 + uTime * 0.14) - 0.5)) * smoothstep(5.5, 0.4, ph) * step(0.0, ph);
      c = mix(c, foam * (0.35 + 0.65 * uMul), ring * 0.8);
      // The eruption on the water: a warm road toward the camera, and the shock ring going out.
      float road = exp(-abs(vP.x - uV.x) * 0.09) * smoothstep(-10.0, 30.0, vP.z) * (0.75 + 0.25 * floor(f * 2.0 + 0.5));
      c += glowCol * uGlow * road * 0.55;
      float sd = length(vP.xz - uV) - uShock;
      c += foam * smoothstep(1.6, 0.0, abs(sd)) * uShockAmp * 0.8;
      gl_FragColor = vec4(c, 1.0);
    }`,
}));
sea.position.y = 0; scene.add(sea);

// ---------- land ----------
/** How high the ground is. Sea level is 0; the village stands on a flat step at 1.2. */
function ground(x: number, z: number) {
  const r = Math.hypot(x, z), d = Math.hypot(x - VX, z - VZ), step = ss(9.4, 7.6, Math.hypot(x * 0.85, z - 8));
  let y = -1.2 + 2.4 * ss(20.5, 15.5, r);
  y += 14 * Math.min(clamp(1 - d / 10.5), 0.78) ** 1.2 * ss(21.5, 18, r) - 2.3 * ss(2.1, 0.5, d);
  y += (noise(x * 0.45, z * 0.45) - 0.4) * 1.1 * (1 - step) * ss(18.5, 15, r) * ss(1.5, 4, d);
  return mix(y, 1.2, step);
}
const isStep = (x: number, z: number) => Math.hypot(x * 0.85, z - 8) < 8.4;
const landGeo = new THREE.PlaneGeometry(46, 46, 132, 132).rotateX(-Math.PI / 2).toNonIndexed();
{
  const p = landGeo.getAttribute('position'), col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  // One color for each flat face, so the land looks cut, not smeared.
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    const r = Math.hypot(x, z), d = Math.hypot(x - VX, z - VZ), n = hash(Math.floor(x * 1.7), Math.floor(z * 1.7)), m = noise(x * 0.3 + 9, z * 0.3);
    if (r > 16.4 || y < 0.75) c.lerpColors(C(W.sandWet), C(W.sand), ss(0, 0.45, y) * (0.85 + n * 0.15));
    else if (d < 9.6 && y > 2.4) c.lerpColors(C(m > 0.5 ? W.jungleDark : W.jungle), C(W.basalt), ss(2.6, 4.6, y + m)).lerp(C(W.basaltLight), n * 0.5 * ss(3.5, 5, y));
    else if (isStep(x, z)) c.lerpColors(C(W.grass), C(W.grassLight), n * 0.6 + 0.2);
    else c.lerpColors(C(W.jungleDark), C(W.leaf), m * 0.7 + n * 0.3);
    for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
  }
  landGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); landGeo.computeVertexNormals();
}
const land = new THREE.Mesh(landGeo, patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'land', U,
  ['varying vec3 vW;', [['begin_vertex', 'vW = (modelMatrix * vec4(transformed, 1.0)).xyz;']]],
  ['varying vec3 vW; uniform float uTime, uHeat, uCharge, uFlow, uAsh; uniform vec2 uV;', [
    // Grooves cut round the mountain, and ash settling on everything.
    ['color_fragment', `vec2 q = vW.xz - uV; float d = length(q); float onCone = smoothstep(10.2, 7.6, d) * step(2.2, vW.y);
      float ang = atan(q.y, q.x); float chan = smoothstep(0.9, 0.985, abs(sin(ang * 5.5 + sin(vW.y * 0.8) * 0.7)));
      diffuseColor.rgb *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 0.1, abs(fract(vW.y * 0.85) - 0.5))) * (1.0 - 0.4 * chan), onCone);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.46, 0.44), uAsh * 0.6);`],
    // Lava runs down cut channels after the blast; the crater's rim always glows a little.
    ['emissivemap_fragment', `float reach = smoothstep(uFlow * 9.8 + 0.2, uFlow * 9.8 - 1.4, d) * step(0.001, uFlow);
      float pulse = 0.7 + 0.3 * sin(d * 2.6 - uTime * 3.5);
      totalEmissiveRadiance += mix(vec3(1.0, 0.1, 0.02), vec3(1.0, 0.5, 0.08), pulse) * 2.8 * chan * onCone * reach * uHeat;
      totalEmissiveRadiance += vec3(1.0, 0.26, 0.05) * smoothstep(3.6, 1.9, d) * step(8.0, vW.y) * (0.22 + uCharge * 1.8 + uHeat * 2.4);`],
  ]]));
land.receiveShadow = true; land.castShadow = true;
const pool = new THREE.Mesh(new THREE.CircleGeometry(2.0, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
pool.position.set(VX, CRATER.y - 0.55, VZ);
scene.add(land, pool);

// Trees: one drawing, many copies. They lean in the wind and bow when the shock passes.
const trees = new THREE.InstancedMesh(shape([tube(0.1, 0.16, 0.9, 0, 0.45, 0, 5), W.woodDark], [ball(0.8, 0, 1.25, 0, 1).scale(1, 0.78, 1), W.jungle], [ball(0.55, 0.3, 1.75, 0.15, 1).scale(1, 0.8, 1), W.leaf]),
  patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'trees', U, ['uniform float uTime, uShock, uShockAmp; uniform vec2 uV;', [['begin_vertex', `vec3 tw = instanceMatrix[3].xyz; vec2 away = normalize(tw.xz - uV + 0.001);
    float sd = length(tw.xz - uV) - uShock; float bow = exp(-sd * sd * 0.12) * uShockAmp;
    transformed.xz += (vec2(sin(uTime * 1.3 + tw.x * 0.7), cos(uTime * 1.1 + tw.z * 0.6)) * 0.035 + away * bow * 0.55) * position.y;`]]]), L.trees);
{
  const m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0;
  for (let tries = 0; n < L.trees && tries < 9000; tries++) {
    const x = (rnd() - 0.5) * 34, z = (rnd() - 0.5) * 34, y = ground(x, z), d = Math.hypot(x - VX, z - VZ);
    if (Math.hypot(x, z) > 15.6 || y < 1 || y > 4.6 || d < 7 || Math.hypot(x * 0.85, z - 8) < 9.3) continue;
    const s = 0.9 + rnd() * 0.8; m.compose(new THREE.Vector3(x, y - 0.1, z), new THREE.Quaternion(), new THREE.Vector3(s, s * (0.9 + rnd() * 0.4), s));
    trees.setMatrixAt(n, m); trees.setColorAt(n++, c.setScalar(0.8 + rnd() * 0.45));
  }
  trees.count = n; trees.castShadow = true; trees.receiveShadow = true; scene.add(trees);
  const fronds = [0, 1, 2, 3, 4, 5].map((k): Part => [box(1.1, 0.06, 0.3, 0.62, 0, 0).rotateZ(-0.45).rotateY(k * 1.047).translate(0.25, 2.55, 0), k % 2 ? W.leaf : W.grassLight]);
  const palms = new THREE.InstancedMesh(shape([tube(0.07, 0.12, 2.6, 0, 1.3, 0, 5).rotateZ(-0.1), W.woodLight], ...fronds), trees.material, 26); let k = 0;
  for (let tries = 0; k < 26 && tries < 4000; tries++) {
    const a = rnd() * 6.283, r = 15.9 + rnd() * 0.9, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -9 || (Math.abs(x) < 6 && z > 0)) continue;
    const s = 0.9 + rnd() * 0.5; m.compose(new THREE.Vector3(x, ground(x, z) - 0.1, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); palms.setMatrixAt(k, m); palms.setColorAt(k++, c.setScalar(1));
  }
  palms.count = k; palms.castShadow = true; scene.add(palms);
}

// ---------- the village: plots, things, huts, posts, villagers ----------
const KINDS = ['corn', 'chickens', 'goats', 'cows', 'chairs', 'pianos'] as const; type Kind = (typeof KINDS)[number];
const THING: Record<Kind, THREE.BufferGeometry> = {
  corn: shape([tube(0.05, 0.07, 0.8, 0, 0.4, 0, 5), W.leaf], [cone(0.17, 0.5, 0, 0.85, 0, 5), W.ripe], [box(0.34, 0.05, 0.12, 0.1, 0.42, 0), W.grassLight]),
  chickens: shape([ball(0.2, 0, 0.24, 0, 0), W.feather], [ball(0.11, 0.17, 0.44, 0, 0), W.feather], [new THREE.ConeGeometry(0.05, 0.14, 4).rotateZ(-Math.PI / 2).translate(0.3, 0.43, 0), W.beak], [box(0.06, 0.16, 0.2, -0.2, 0.36, 0), W.fibre]),
  goats: shape([box(0.44, 0.24, 0.22, 0, 0.32, 0), W.goat], [box(0.17, 0.17, 0.17, 0.27, 0.46, 0), W.goat], [cone(0.04, 0.16, 0.25, 0.62, 0.06, 4), W.horn], [cone(0.04, 0.16, 0.25, 0.62, -0.06, 4), W.horn], ...legs(0.16, 0.07, 0.2, W.horn)),
  cows: shape([box(0.62, 0.34, 0.32, 0, 0.42, 0), W.hide], [box(0.24, 0.22, 0.33, -0.06, 0.46, 0), W.patch], [box(0.22, 0.24, 0.26, 0.4, 0.52, 0), W.patch], ...legs(0.23, 0.1, 0.26, W.hide)),
  chairs: shape([box(0.32, 0.06, 0.32, 0, 0.26, 0), W.woodLight], [box(0.32, 0.36, 0.06, 0, 0.44, -0.13), W.wood], ...legs(0.12, 0.12, 0.26, W.woodDark)),
  pianos: shape([box(0.62, 0.4, 0.3, 0, 0.42, 0), W.piano], [box(0.58, 0.05, 0.12, 0, 0.46, 0.2), W.shell], ...legs(0.26, 0.1, 0.24, W.piano)),
};
const SPOTS: Record<Kind, number> = { corn: 9, chickens: 5, goats: 4, cows: 2, chairs: 0, pianos: 0 }, BIG: Record<Kind, number> = { corn: 1.35, chickens: 1.6, goats: 1.6, cows: 1.6, chairs: 1.4, pianos: 1.4 };
const PLOTS = Array.from({ length: 12 }, (_, i) => ({ x: ((i % 4) - 1.5) * 3.3, z: 4.2 + Math.floor(i / 4) * 3.3, kind: (['corn', 'corn', 'chickens', 'cows', 'corn', 'goats', 'chickens', 'cows', 'corn', 'chickens', 'goats', null] as (Kind | null)[])[i], grow: 0.35 + rnd() * 0.65, poke: -9 }));
const plotGeo = shape([box(2.4, 0.22, 2.4, 0, 0.11, 0), W.soil], ...[-1, 1].flatMap((s): Part[] => [[box(2.6, 0.34, 0.18, 0, 0.17, s * 1.22), W.woodLight], [box(0.18, 0.34, 2.6, s * 1.22, 0.17, 0), W.woodLight]]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]): Part => [box(0.3, 0.5, 0.3, i * 1.22, 0.25, j * 1.22), W.wood]));
const plots = new THREE.InstancedMesh(plotGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), PLOTS.length); plots.castShadow = plots.receiveShadow = true;
// A ripe plot wears a bright woven band. It is the one "ready" sign in the game, and it is never red.
const ripeMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tile('weave', W.ripe, W.shell)), transparent: true });
ripeMat.map!.colorSpace = THREE.SRGBColorSpace; ripeMat.map!.wrapS = ripeMat.map!.wrapT = THREE.RepeatWrapping; ripeMat.map!.repeat.set(6, 6);
const ripeGeo = new THREE.RingGeometry(1.76, 2.3, 4, 1).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2);
const ripeBands = PLOTS.map((p) => { const m = new THREE.Mesh(ripeGeo, ripeMat); m.position.set(p.x, 1.24, p.z); scene.add(m); return m; });
{ const m = new THREE.Matrix4(); PLOTS.forEach((p, i) => plots.setMatrixAt(i, m.makeTranslation(p.x, 1.18, p.z))); scene.add(plots); }
const ripeCaps = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, 0.5, 4).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: W.ripe }), PLOTS.length * 4); scene.add(ripeCaps);
const grown = Object.fromEntries(KINDS.slice(0, 4).map((k) => { const m = new THREE.InstancedMesh(THING[k], new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 12 * SPOTS[k]); m.castShadow = true; scene.add(m); return [k, m]; })) as unknown as Record<Kind, THREE.InstancedMesh>;

// Huts drop into place piece by piece, on one slider (uBuild counts finished huts). The shadow uses the same lines, or it would arrive early.
const HUTS = [[-8.6, 4.2], [8.6, 4.2], [-9, 8.4], [9, 8.4], [-7.8, 12.6], [7.8, 12.6], [5.4, 14.9]];
const hutParts = HUTS.flatMap(([x, z], i): Part[] => {
  const turn = Math.atan2(-x, 8 - z), at = (g: THREE.BufferGeometry) => g.rotateY(turn).translate(x, 1.2, z), when = (s: number, drop: number): [number, number, number] => [i + s, 0.3, drop];
  return [
    [at(box(2.5, 0.28, 2.5, 0, 0.14, 0)), W.wood, when(0, 3)], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k): Part => [at(box(0.2, 1.5, 0.2, a * 1.05, 1.0, b * 1.05)), W.woodDark, when(0.12 + k * 0.04, 5)]),
    ...[0, 1, 2, 3].map((k): Part => [at(box(1.9, 1.05, 0.12, 0, 0.82, 1.0).rotateY(k * Math.PI / 2)), k % 2 ? W.fibre : W.shell, when(0.3 + k * 0.05, 6)]),
    [at(box(0.6, 0.85, 0.14, 0, 0.72, 1.02)), W.woodDark, when(0.5, 6)], [at(new THREE.ConeGeometry(2.15, 1.9, 4).rotateY(Math.PI / 4).translate(0, 2.55, 0)), W.thatch, when(0.52, 9)],
    [at(tube(0.42, 0.66, 0.3, 0, 3.0, 0, 4).rotateY(Math.PI / 4)), W.teal, when(0.62, 11)], [at(cone(0.3, 0.5, 0, 3.4, 0, 4).rotateY(Math.PI / 4)), W.shell, when(0.7, 12)],
  ];
});
const DROP: [string, [string, string][]] = ['attribute vec3 aBuild; uniform float uBuild;', [['begin_vertex', 'float bp = clamp((uBuild - aBuild.x) / aBuild.y, 0.0, 1.0); float be = 1.0 - pow(1.0 - bp, 3.0); transformed.y += (1.0 - be) * aBuild.z - step(bp, 0.0) * 500.0;']]];
const huts = new THREE.Mesh(shape(...hutParts), patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'huts', U, DROP));
huts.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'huts-shadow', U, DROP);
huts.castShadow = huts.receiveShadow = true; huts.frustumCulled = false; scene.add(huts);
// Lanterns are teal, so at night the mountain is still the only warm light.
const lanternMat = new THREE.MeshBasicMaterial(), lanterns = new THREE.InstancedMesh(ball(0.16, 0, 0, 0, 0), lanternMat, HUTS.length);
scene.add(lanterns);

// Posts: the four cuts stacked up a pole. Bands of pattern only: no faces, no figures.
const postTex = new THREE.CanvasTexture(bands([['rise', W.shell, W.tealDark], ['weave', W.woodDark, W.woodLight], ['ring', W.shell, W.wood], ['ash', W.shell, W.tealDark], ['rise', W.woodDark, W.fibre]]));
postTex.colorSpace = THREE.SRGBColorSpace; postTex.wrapS = THREE.RepeatWrapping; postTex.repeat.set(1, 1);
for (const [x, z, h] of [[-1.9, 15.3, 3], [1.9, 15.3, 3], [-6.4, 1.6, 3.8], [6.4, 1.6, 3.8], [9.9, 13.9, 2.6]]) {
  const y = ground(x, z), post = new THREE.Mesh(tube(0.3, 0.36, h, 0, h / 2, 0, 10), new THREE.MeshLambertMaterial({ map: postTex })), cap = new THREE.Mesh(shape([cone(0.42, 0.5, 0, h + 0.25, 0, 6), W.shell], [tube(0.44, 0.44, 0.12, 0, h, 0, 6), W.teal]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  post.position.set(x, y, z); cap.position.set(x, y, z); post.castShadow = cap.castShadow = true; scene.add(post, cap);
}

// Villagers are carved pegs: one wood for every face, a woven hat, and a cape whose color is their job.
const PEOPLE = 12, pegBody = new THREE.InstancedMesh(shape([tube(0.1, 0.24, 0.62, 0, 0.31, 0, 7), '#ffffff']), new THREE.MeshLambertMaterial({ flatShading: true }), PEOPLE + 1);
const pegHead = new THREE.InstancedMesh(shape([ball(0.16, 0, 0.74, 0, 1), W.woodLight], [cone(0.34, 0.2, 0, 0.93, 0, 8), W.fibre], [tube(0.2, 0.26, 0.05, 0, 0.87, 0, 8), W.tealDark]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), PEOPLE + 1);
for (let i = 0; i <= PEOPLE; i++) pegBody.setColorAt(i, C(i === PEOPLE ? W.teal : W.capes[i % W.capes.length]));
pegBody.castShadow = pegHead.castShadow = true; scene.add(pegBody, pegHead);
// The chief's staff carries one ring, the mark the village leaves on the sky.
const staff = new THREE.Mesh(shape([tube(0.05, 0.05, 2.1, 0, 1.05, 0, 5), W.woodDark], [new THREE.TorusGeometry(0.2, 0.06, 5, 10).translate(0, 2.2, 0), W.teal]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); scene.add(staff);

// ---------- the beach ----------
const beachAt = (a: number, r = 17.15) => new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).setY(ground(Math.cos(a) * r, Math.sin(a) * r));
const FINDS = [0.52, 0.68, 0.82, 0.96, 1.1].map((a, i) => {
  const geo = [THING.chairs, shape([box(0.5, 0.4, 0.5, 0, 0.2, 0), W.woodLight], [box(0.52, 0.1, 0.52, 0, 0.22, 0), W.teal]), THING.pianos, shape([cone(0.3, 0.5, 0, 0.2, 0, 6), W.shell], [cone(0.18, 0.3, 0, 0.42, 0, 6), W.fibre]), shape([ball(0.24, 0, 0.2, 0, 0), W.teal], [cone(0.08, 0.3, 0, 0.5, 0, 4), W.grassLight])][i];
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.position.copy(beachAt(a)); m.rotation.set(0.35, i * 1.3, 0.3); m.scale.setScalar(1.5); m.castShadow = true; scene.add(m);
  return { a, m, got: -1, ash: [12, 30, 18, 45, 25][i] };
});
const sailTex = new THREE.CanvasTexture(bands([['rise', W.shell, W.teal], ['rise', W.shell, W.tealDark]])); sailTex.colorSpace = THREE.SRGBColorSpace;
const raft = new THREE.Group();
raft.add(new THREE.Mesh(shape(...[-2, -1, 0, 1, 2].map((i): Part => [new THREE.CylinderGeometry(0.2, 0.2, 2.8, 6).rotateX(Math.PI / 2).translate(i * 0.42, 0.1, 0), i % 2 ? W.wood : W.woodLight]), [tube(0.07, 0.07, 2.6, 0, 1.4, 0, 5), W.woodDark]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
{ const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshLambertMaterial({ map: sailTex, side: THREE.DoubleSide })); sail.position.set(0, 1.6, 0.06); sail.rotation.y = 0.5; raft.add(sail); }
raft.position.set(13.5, 0, 20.5); scene.add(raft);
let combing = -1;

// ---------- the sky's targets ----------
const kiteTex = new THREE.CanvasTexture(tile('rise', W.shell, W.teal)); kiteTex.colorSpace = THREE.SRGBColorSpace;
const targetMeshes = [
  (() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.OctahedronGeometry(1).scale(1.5, 2.1, 0.12), new THREE.MeshLambertMaterial({ map: kiteTex })), new THREE.Mesh(shape([box(0.08, 3, 0.08, 0, -3.4, 0), W.woodDark], [box(0.7, 0.3, 0.08, 0, -2.6, 0), W.shell], [box(0.7, 0.3, 0.08, 0, -3.6, 0), W.ripe], [box(0.7, 0.3, 0.08, 0, -4.6, 0), W.shell]), new THREE.MeshLambertMaterial({ vertexColors: true }))); return g; })(),
  new THREE.Mesh(shape([ball(2, 0, 0, 0), W.cloud], [ball(1.5, 2.2, -0.3, 0), W.cloud], [ball(1.6, -2.3, -0.2, 0.3), W.cloud], [ball(1.2, 0.6, 0.2, 1.3), W.cloud]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })),
  new THREE.Mesh(shape([ball(2.1, 0, 1.2, 0, 2), W.shell], [tube(2.12, 2.12, 0.5, 0, 1.2, 0, 16), W.teal], [tube(0.05, 0.05, 1.8, 0, -1.6, 0, 4), W.woodDark], [box(0.9, 0.7, 0.9, 0, -2.8, 0), W.woodLight]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })),
];
const ringGeo = new THREE.RingGeometry(0.93, 1, 40), marks = TARGETS.map((s, i) => {
  const burst = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })), mark = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.2, 5, 22), new THREE.MeshBasicMaterial({ color: W.teal }));
  targetMeshes[i].position.set(VX + s.x, s.y + 1.5, VZ); burst.position.set(VX + s.x, s.y, VZ + 0.5); mark.position.copy(targetMeshes[i].position); scene.add(targetMeshes[i], burst, mark);
  const tag = document.createElement('div'); tag.className = 'tag'; tag.textContent = `${s.name} · ${s.km}`; $('#tags').append(tag);
  return { burst, mark, tag };
});

// ---------- the eruption's own drawings ----------
const column = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.5, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
  uniforms: { ...U, uLen: { value: 1 } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uTime, uHeat, uLen; varying vec2 vUv; varying vec3 vN;
    void main(){ float n = sin(vUv.y * uLen * 1.1 - uTime * 11.0 + sin(vUv.x * 12.566) * 1.6) * 0.5 + 0.5;
      vec3 c = mix(vec3(1.0, 0.09, 0.02), vec3(1.0, 0.5, 0.08), floor(n * 3.0) / 2.0);
      float core = pow(max(vN.z, 0.0), 1.6); c = mix(c, vec3(1.0, 0.62, 0.2), core * core * 0.8);
      gl_FragColor = vec4(c * (0.95 + core * 0.7) * uHeat, 1.0); }`,
}));
column.position.copy(CRATER); column.frustumCulled = false; scene.add(column);
const head = new THREE.Mesh(ball(1, 0, 0, 0, 1), new THREE.MeshBasicMaterial()); scene.add(head);

// The crowd: every thrown thing is moved by the graphics card from one number, the clock. One draw for each kind of thing.
const FLY: [string, [string, string][]] = [`attribute vec3 aFrom, aVel; attribute vec4 aSeed; uniform float uT; uniform vec3 uCrater;
  mat3 turnX(float a){ float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
  mat3 turnY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }`, [
  ['beginnormal_vertex', 'mat3 spin = turnY(aSeed.w) * turnX(aSeed.y * (uT + 10.0)); objectNormal = spin * objectNormal;'],
  // Before the blast each thing hops from its plot into the crater. After it, each flies its own arc and falls back.
  ['begin_vertex', `float tin = -2.35 + aSeed.x * 1.85, hop = clamp((uT - tin) / 0.5, 0.0, 1.0), tb = uT - aSeed.x * 0.7; vec3 at; float big;
    if (tb < 0.0) { at = mix(aFrom, uCrater, hop); at.y += sin(hop * 3.1416) * 3.6; big = step(tin, uT) * step(hop, 0.999); }
    else { at = uCrater + aVel * tb; at.y -= 3.0 * tb * tb; float life = aVel.y / 3.0; big = smoothstep(0.0, 0.25, tb) * (1.0 - smoothstep(life - 1.0, life, tb)); }
    transformed = spin * transformed * (big * aSeed.z) + at;`],
]];
const flyMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'fly', U, FLY);
KINDS.forEach((k, ki) => {
  const n = Math.ceil(CROWD * [0.34, 0.24, 0.16, 0.12, 0.08, 0.06][ki]), g = new THREE.InstancedBufferGeometry(), from = new Float32Array(n * 3), vel = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  for (const a of ['position', 'normal', 'color']) g.setAttribute(a, THING[k].getAttribute(a));
  for (let i = 0; i < n; i++) {
    const p = PLOTS[Math.floor(rnd() * PLOTS.length)], a = rnd() * 6.283, out = 1.5 + rnd() ** 0.8 * 11;
    from.set([p.x + rnd() * 1.6 - 0.8, 1.5, p.z + rnd() * 1.6 - 0.8], i * 3); vel.set([Math.cos(a) * out, 20 + rnd() * 17, Math.sin(a) * out * 0.5], i * 3); seed.set([rnd(), 2 + rnd() * 5, (1.0 + rnd() * 0.7) * BIG[k], rnd() * 6.283], i * 4);
  }
  g.setAttribute('aFrom', new THREE.InstancedBufferAttribute(from, 3)); g.setAttribute('aVel', new THREE.InstancedBufferAttribute(vel, 3)); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, flyMat); m.frustumCulled = false; scene.add(m);
});

// Smoke: cut boulders of it, lit from below by the fire.
const SMOKE = 96, smoke = new THREE.InstancedMesh(ball(1, 0, 0, 0, 1), new THREE.MeshLambertMaterial({ flatShading: true, emissive: '#191d1e' }), SMOKE), puffs = Array.from({ length: SMOKE }, (_, i) => ({ born: i < 6 ? 0 : rnd() ** 1.4 * 7, a: rnd() * 6.283, out: 1.5 + rnd() * 8.5, up: 6 + rnd() * 40, size: 0.9 + rnd() * 1.5 }));
smoke.frustumCulled = false; scene.add(smoke);

// Sparks and ash: points moved by the graphics card.
const sparkGeo = new THREE.BufferGeometry(), ashGeo = new THREE.BufferGeometry();
{
  const n = 420, v = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, o = rnd() * 7; v.set([Math.cos(a) * o, 9 + rnd() * 22, Math.sin(a) * o], i * 3); s[i] = rnd(); }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(v, 3)); sparkGeo.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = L.ash, p = new Float32Array(m * 3); for (let i = 0; i < m; i++) p.set([(rnd() - 0.5) * 70, rnd() * 46, (rnd() - 0.5) * 60 + 4], i * 3);
  ashGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
}
const sparks = new THREE.Points(sparkGeo, new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float aS; uniform float uT; uniform vec3 uCrater; varying float vA; void main(){ float t = mod(uT - aS * 6.0, 6.0); float on = step(aS * 6.0, uT) * step(uT, 7.5 + aS * 4.0); vec3 p = uCrater + position * t * vec3(0.5, 1.0, 0.5); p.y -= 3.2 * t * t; vA = on * (1.0 - t / 6.0); vec4 mv = viewMatrix * vec4(p, 1.0); gl_PointSize = (1.0 + aS) * 260.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; if (abs(d.x) + abs(d.y) > 0.5) discard; gl_FragColor = vec4(vec3(1.0, 0.45, 0.08) * 3.0 * vA, vA); }',
}));
const ashFall = new THREE.Points(ashGeo, new THREE.ShaderMaterial({
  uniforms: { ...U, col: { value: C(W.ash) } }, transparent: true, depthWrite: false,
  vertexShader: 'uniform float uTime; void main(){ vec3 p = position; p.y = mod(p.y - uTime * (1.6 + fract(position.x * 7.3) * 1.4), 46.0); p.x += sin(uTime * 0.7 + position.z) * 0.8; vec4 mv = viewMatrix * vec4(p, 1.0); gl_PointSize = (1.2 + fract(position.z * 3.1) * 1.6) * 150.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 col; uniform float uAsh; void main(){ vec2 d = gl_PointCoord - 0.5; if (abs(d.x) + abs(d.y) > 0.5) discard; gl_FragColor = vec4(col * 1.15, uAsh * 0.85); }',
}));
sparks.frustumCulled = ashFall.frustumCulled = false; scene.add(sparks, ashFall);

// ---------- camera rig ----------
const VIEWS = { village: { x: 0, y: 4.2, z: 4, yaw: 0, pitch: 0.25, dist: 37 }, beach: { x: 12.4, y: 0.9, z: 13.4, yaw: 0.78, pitch: 0.36, dist: 15 } };
let view: keyof typeof VIEWS = 'village'; const cam = { ...VIEWS.village }, nudge = { yaw: 0, pitch: 0, zoom: 1 };
function placeCamera(dt: number, s: ReturnType<typeof now>) {
  const goal = VIEWS[view], k = dt >= 1 ? 1 : 1 - Math.exp(-dt * 3.2), tall = Math.max(1, 1.18 / camera.aspect);
  for (const key of ['x', 'y', 'z', 'yaw', 'pitch', 'dist'] as const) cam[key] = mix(cam[key], goal[key], k);
  const rise = (s.tip - CRATER.y) * s.follow, yaw = cam.yaw + nudge.yaw + (document.body.classList.contains('titled') ? Math.sin(time * 0.15) * 0.25 : 0), pitch = clamp(mix(cam.pitch + (tall - 1) * 0.2, 0.06, s.follow * 0.85) + nudge.pitch, 0.03, 1.2), dist = (cam.dist * tall + rise * 0.62 * Math.sqrt(tall)) * nudge.zoom;
  const tx = cam.x, ty = cam.y + rise * 0.6, tz = cam.z, shake = s.shake;
  camera.position.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist + Math.sin(time * 71) * shake, ty + Math.sin(pitch) * dist + Math.sin(time * 93) * shake, tz + Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(tx, ty, tz);
}

// ---------- drawing one moment ----------
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), a3 = new THREE.Color(), b3 = new THREE.Color();
const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, turn: number, sx: number, sy = sx) => m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, turn), S.set(sx, sy, sx)));
function draw(dt: number) {
  const s = now(), t = s.t;
  Object.assign(U.uTime, { value: time }); U.uHeat.value = s.heat; U.uCharge.value = s.charge; U.uFlow.value = s.flow; U.uAsh.value = s.ash; U.uT.value = t;
  U.uShock.value = t > 0 ? t * 16 : -50; U.uShockAmp.value = t > 0 ? Math.exp(-t * 0.55) : 0;

  // Sky and light: day or night, pulled toward the storm while the mountain is busy.
  const d = SKY.day, n = SKY.night, st = SKY.storm, k = s.storm * 0.9, tone = (key: 'top' | 'horizon' | 'hemiSky' | 'hemiGround' | 'sun', into: THREE.Color) => into.lerpColors(a3.set(d[key]), b3.set(n[key]), night).lerp(a3.set(st[key]), k), num = (key: 'hemi' | 'sunPower' | 'sea') => mix(mix(d[key], n[key], night), st[key], k);
  tone('top', skyU.top.value); tone('horizon', skyU.horizon.value); tone('hemiSky', hemi.color); tone('hemiGround', hemi.groundColor); tone('sun', sun.color);
  hemi.intensity = num('hemi'); sun.intensity = num('sunPower'); seaU.uMul.value = num('sea'); skyU.uGlow.value = seaU.uGlow.value = s.glow + s.charge * 0.3;
  (stars.material as THREE.PointsMaterial).opacity = Math.max(night, k) * 0.9; (clouds.material as THREE.MeshLambertMaterial).emissive.set(SKY.glow).multiplyScalar(s.glow * 0.06); clouds.rotation.y = time * 0.004;
  heatLight.position.set(VX, mix(11, 20, s.follow), VZ + 2); heatLight.intensity = s.charge * 14 + s.heat * 70;
  (pool.material as THREE.MeshBasicMaterial).color.setRGB(1.5, 0.3, 0.05).multiplyScalar(0.85 + 0.15 * Math.sin(time * 2) + s.charge * 2.5 + s.heat * 3);
  lanternMat.color.set(W.lantern).multiplyScalar(0.25 + night * 2.4);

  // Plots, and what grows on them.
  const count: Record<string, number> = { corn: 0, chickens: 0, goats: 0, cows: 0 }, leaving = s.calm ? 0 : t < 0 ? ss(START + 0.2, -0.5, t) : 1;
  PLOTS.forEach((p, i) => {
    if (s.calm || t > 8) p.grow = Math.min(1, p.grow + dt * (p.kind === 'corn' ? 0.3 : 0.16)); else if (t >= 0) p.grow = 0;
    const ripe = !!p.kind && p.grow >= 1 && s.calm, poke = Math.max(0, 1 - (time - p.poke) * 2.2);
    ripeBands[i].visible = ripe; ripeBands[i].scale.setScalar(1 + 0.04 * Math.sin(time * 4 + i));
    for (let c = 0; c < 4; c++) put(ripeCaps, i * 4 + c, p.x + (c % 2 ? 1.22 : -1.22), 1.95 + 0.08 * Math.sin(time * 4 + i), p.z + (c < 2 ? 1.22 : -1.22), time, ripe ? 1 : 0);
    if (!p.kind) return;
    const n = SPOTS[p.kind], side = Math.ceil(Math.sqrt(n)), g = ss(0, 1, p.grow) * (1 - leaving);
    for (let j = 0; j < n; j++) {
      const hop = ripe || poke ? Math.abs(Math.sin(time * 5 + i + j * 1.7)) * (0.1 + poke * 0.4) : 0;
      put(grown[p.kind], count[p.kind]++, p.x + ((j % side) - (side - 1) / 2) * (1.9 / side), 1.4 + hop, p.z + (Math.floor(j / side) - (Math.ceil(n / side) - 1) / 2) * (1.9 / side), i + j * 2.4, g * BIG[p.kind], g * BIG[p.kind] * (1 + poke * 0.2));
    }
  });
  for (const key of Object.keys(count) as Kind[]) { grown[key].count = count[key]; grown[key].instanceMatrix.needsUpdate = true; }
  ripeMat.opacity = 0.75 + 0.25 * Math.sin(time * 4); ripeCaps.instanceMatrix.needsUpdate = true;

  // Villagers walk their plot; when the mountain rumbles they stop, face it and jump.
  const busy = s.calm ? 0 : ss(START, START + 0.5, t) * (1 - ss(10, 13, t));
  for (let i = 0; i < PEOPLE; i++) {
    const p = PLOTS[i % PLOTS.length], a = time * 0.45 + i * 2.1, x = p.x + Math.cos(a) * 1.55 * (i % 2 ? 1 : -1), z = p.z + Math.sin(a) * 1.55;
    const y = 1.2 + Math.abs(Math.sin(time * (6 + busy * 5) + i)) * (0.1 + busy * 0.35 + (t > 0 && t < 1.5 ? 0.6 : 0)), turn = mix(-a * (i % 2 ? 1 : -1), Math.atan2(VX - x, VZ - z) + Math.PI / 2, busy);
    put(pegBody, i, x, y, z, turn, 1.6); put(pegHead, i, x, y, z, turn, 1.6);
  }
  // The chief combs the beach.
  const walk = combing < 0 ? 0 : clamp((time - combing) / 4.5), ca = mix(0.42, 1.16, walk), cp = beachAt(ca, 16.7), cy = cp.y + Math.abs(Math.sin(time * 7)) * (combing < 0 ? 0.03 : 0.16);
  put(pegBody, PEOPLE, cp.x, cy, cp.z, -ca, 2.1); put(pegHead, PEOPLE, cp.x, cy, cp.z, -ca, 2.1, 2.5); staff.position.set(cp.x + 0.5, cy, cp.z + 0.3);
  pegBody.instanceMatrix.needsUpdate = pegHead.instanceMatrix.needsUpdate = true;
  for (const f of FINDS) {
    if (combing >= 0 && f.got < 0 && ca >= f.a) { f.got = time; ashBase += f.ash; pop(`+${f.ash} Ash`, f.m.position); }
    if (f.got >= 0 && erupted && t > 12 && !s.calm) f.got = -1;
    const g = f.got < 0 ? 1 : Math.max(0, 1 - (time - f.got) * 2.5); f.m.scale.setScalar(1.5 * g); f.m.position.y = beachAt(f.a).y - 0.12 + (f.got < 0 ? 0 : (1 - g) * 1.4);
  }
  if (combing >= 0 && walk >= 1) { combing = -1; toast('The beach is clear until the next eruption.'); }
  raft.position.y = Math.sin(time * 1.1) * 0.08 - 0.02; raft.rotation.z = Math.sin(time * 0.9) * 0.04;
  for (let i = 0; i < HUTS.length; i++) put(lanterns, i, HUTS[i][0] * 0.86, 2.75, HUTS[i][1] + (8 - HUTS[i][1]) * 0.14, 0, U.uBuild.value >= i + 1 ? 1 : 0); lanterns.instanceMatrix.needsUpdate = true;

  // The column of fire, and its head.
  const len = Math.max(0.01, s.tip - CRATER.y), wide = t < 0 ? 0 : (2.5 + 0.2 * Math.sin(time * 9)) * (1 - ss(6, 8.5, t));
  column.visible = head.visible = t >= 0 && wide > 0.01; column.scale.set(wide, len, wide); (column.material as THREE.ShaderMaterial).uniforms.uLen.value = len;
  head.position.set(VX, s.tip, VZ); head.scale.setScalar(wide * 1.25); (head.material as THREE.MeshBasicMaterial).color.setRGB(2.0, 0.8, 0.2);

  // Smoke.
  puffs.forEach((p, i) => {
    const idle = i < 6, age = idle ? ((time * 0.22 + i / 6) % 1) * 7 : t - p.born, alive = idle ? 1 - s.storm : age > 0 && age < 9 && !s.calm ? 1 : 0;
    if (!alive) { smoke.setMatrixAt(i, M.makeScale(0, 0, 0)); return; }
    const out = (idle ? 0.8 : p.out) * (1 - Math.exp(-age * 0.7)), up = (idle ? 5 : p.up) * (1 - Math.exp(-age * 0.5)), size = (idle ? 0.22 : p.size * 1.25) * (0.6 + age * (idle ? 0.5 : 0.34)) * (1 - ss(idle ? 5 : 6.5, idle ? 7 : 9, age)) * alive;
    put(smoke, i, VX + Math.cos(p.a) * out, CRATER.y + 1 + up, VZ + Math.sin(p.a) * out * 0.7, p.a + age * 0.3, size);
    smoke.setColorAt(i, idle ? col.set(W.ash) : col.setRGB(2.8, 0.75, 0.12).lerp(a3.set(W.smoke), clamp(age * 1.3)));
  });
  smoke.instanceMatrix.needsUpdate = true; if (smoke.instanceColor) smoke.instanceColor.needsUpdate = true;

  // The sky's targets: a jolt and a ring of light when the fire reaches them, and a teal ring left behind as the village's mark.
  marks.forEach((m, i) => {
    const since = t - hitAt[i], hit = !s.calm && since >= 0, tm = targetMeshes[i];
    tm.scale.setScalar(1 + (hit ? 0.45 * Math.exp(-since * 4) : 0)); tm.rotation.z = (hit ? Math.sin(since * 30) * 0.3 * Math.exp(-since * 3) : 0) + Math.sin(time * 0.8 + i) * 0.05;
    m.burst.visible = hit && since < 1.6; m.burst.scale.setScalar(2 + since * (i === 2 ? 26 : 14)); m.burst.quaternion.copy(camera.quaternion);
    (m.burst.material as THREE.MeshBasicMaterial).color.setRGB(1.6, 1.5, 1.2); (m.burst.material as THREE.MeshBasicMaterial).opacity = Math.exp(-since * 2.6);
    m.mark.visible = hit || erupted; m.mark.scale.setScalar(hit ? Math.min(1, since * 3) : 1); m.mark.quaternion.copy(camera.quaternion);
    P.copy(tm.position).project(camera); const on = P.z < 1 && Math.abs(P.x) < 0.95 && P.y < 0.9 && P.y > -1;
    m.tag.hidden = !on; m.tag.classList.toggle('hit', hit || erupted); m.tag.style.left = `${(P.x * 0.5 + 0.5) * 100}%`; m.tag.style.top = `${(-P.y * 0.5 + 0.5) * 100}%`;
    document.querySelector(`#pole span[data-at='${i}']`)!.classList.toggle('hit', hit);
  });
  sparks.visible = !s.calm && t >= 0 && t < 12; ashFall.visible = s.ash > 0.001;

  // The menus.
  const high = (s.tip - CRATER.y) / (TOP - CRATER.y), showing = !s.calm && t > START && t < 8.4;
  $('#pole').classList.toggle('on', showing); $('#pole-fill').style.height = `${high * 100}%`; $('#pole-height').textContent = t >= 0 && showing ? `${(high * 9).toFixed(1)} km` : '';
  $('#flash').style.opacity = String(s.flash * 0.75); $('#track-fill').style.width = `${(s.calm ? (erupted ? 1 : 0.62) : Math.max(0.62, high)) * 100}%`;
  $('#ash-count').textContent = String(ashBase + (s.calm ? 0 : Math.floor(860 * ss(5, 14, t))));
  $<HTMLButtonElement>('#erupt').disabled = !s.calm;
  placeCamera(dt, s);
}

// ---------- menus and hands ----------
let ashBase = 120, toastTimer = 0;
function toast(text: string) { const el = $('#toast'); el.textContent = text; el.hidden = false; clearTimeout(toastTimer); toastTimer = window.setTimeout(() => { el.hidden = true; }, 2600); }
function pop(text: string, at: THREE.Vector3) { P.copy(at).project(camera); const el = document.createElement('div'); el.className = 'pop'; el.textContent = text; el.style.left = `${(P.x * 0.5 + 0.5) * 100}%`; el.style.top = `${(-P.y * 0.5 + 0.5) * 100}%`; $('#tags').append(el); setTimeout(() => el.remove(), 1700); }
function setMode(m: Mode) { mode = m; applyTheme(m); $('#night').setAttribute('aria-pressed', String(m === 'night')); const u = ui[m]; for (const [k, c] of [['weave', tile('weave', u.line, u.paper)], ['rise', tile('rise', u.onAccent, u.accent)], ['ring', tile('ring', u.line, u.paper2)]] as const) document.documentElement.style.setProperty(`--cut-${k}`, cssUrl(c)); }
function setView(v: keyof typeof VIEWS) { view = v; nudge.yaw = nudge.pitch = 0; nudge.zoom = 1; for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.view === v)); }
function erupt() { if (eT !== null && !held) return; held = false; setView('village'); eT = START; $<HTMLInputElement>('#scrub').value = String(START); }
function finish() { eT = null; erupted = true; ashBase += 860; toast('The balloon is marked. One more like that and it breaks.'); }
let pulse = 0;
function grow(kind: Kind) { const p = PLOTS.find((q) => !q.kind) ?? PLOTS[pulse++ % PLOTS.length]; p.kind = kind; p.grow = 0; p.poke = time; toast(`${kind[0].toUpperCase()}${kind.slice(1)} planted.`); }
let building = 0;
function buildHut() { if (U.uBuild.value >= HUTS.length) return toast('The village is full. The Island comes next.'); if (building) return; building = U.uBuild.value + 1; ashBase = Math.max(0, ashBase - 40); setView('village'); }

$('#play').onclick = () => document.body.classList.remove('titled');
$('#erupt').onclick = erupt; $('#hut').onclick = buildHut;
$('#comb').onclick = () => { setView('beach'); if (FINDS.every((f) => f.got >= 0)) return toast('Nothing has washed up. Erupt first.'); if (combing < 0) combing = time; };
$('#night').onclick = () => setMode(mode === 'night' ? 'day' : 'night');
$('#feedback-key').onclick = () => toast('In the game this opens a note to Marz.');
for (const b of document.querySelectorAll<HTMLElement>('[data-grow]')) b.onclick = () => grow(b.dataset.grow as Kind);
for (const b of document.querySelectorAll<HTMLElement>('[data-view]')) b.onclick = () => setView(b.dataset.view as keyof typeof VIEWS);
$<HTMLSelectElement>('#quality').value = tier; $<HTMLSelectElement>('#crowd').value = String(CROWD);
const reopen = () => { location.search = `?q=${$<HTMLSelectElement>('#quality').value}&crowd=${$<HTMLSelectElement>('#crowd').value}&go=1`; };
$('#quality').onchange = () => { $<HTMLSelectElement>('#crowd').value = String(limits[$<HTMLSelectElement>('#quality').value as Tier].crowd); reopen(); }; $('#crowd').onchange = reopen;
$('#scrub').oninput = () => { eT = Number($<HTMLInputElement>('#scrub').value); held = true; setView('village'); };
$('#resume').onclick = () => { held = false; };

// Drag to look around, pinch or wheel to zoom, tap a plot to poke it.
{
  const touches = new Map<number, { x: number; y: number }>(), ray = new THREE.Raycaster(); let down = { x: 0, y: 0, at: 0 }, spread = 0;
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { x: e.clientX, y: e.clientY, at: performance.now() }; spread = 0; };
  canvas.onpointermove = (e) => {
    const was = touches.get(e.pointerId); if (!was) return; touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) { const [p, q] = [...touches.values()], sp = Math.hypot(p.x - q.x, p.y - q.y); if (spread) nudge.zoom = clamp(nudge.zoom * spread / sp, 0.5, 1.6); spread = sp; return; }
    nudge.yaw = clamp(nudge.yaw - (e.clientX - was.x) * 0.005, -1.4, 1.4); nudge.pitch = clamp(nudge.pitch + (e.clientY - was.y) * 0.004, -0.25, 0.6);
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    touches.delete(e.pointerId); if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9 || performance.now() - down.at > 500) return;
    const box = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    const hit = ray.intersectObject(plots)[0]; if (hit?.instanceId === undefined) return;
    const p = PLOTS[hit.instanceId]; p.poke = time; toast(p.kind ? `${p.kind[0].toUpperCase()}${p.kind.slice(1)}: ${p.grow >= 1 ? 'ripe' : 'growing'}` : 'An empty plot. Pick something to grow.');
  };
  canvas.onwheel = (e) => { e.preventDefault(); nudge.zoom = clamp(nudge.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.5, 1.6); };
}

// ---------- loop ----------
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight, pr = renderer.getPixelRatio(); if (!w || !h) return;
  renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h); bloom.setSize(w * pr * L.bloomScale * 2, h * pr * L.bloomScale * 2);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);
const frames: number[] = []; let last = performance.now(), shown = 0, info = { calls: 0, triangles: 0 };
function frame(at: number) {
  requestAnimationFrame(frame);
  const real = (at - last) / 1000, dt = Math.min(0.05, real); last = at; time += dt; frames.push(real * 1000); if (frames.length > 600) frames.shift();
  if (eT !== null && !held) { eT += dt; $<HTMLInputElement>('#scrub').value = String(eT); if (eT >= END) finish(); }
  if (building) { U.uBuild.value = Math.min(building, U.uBuild.value + dt / 1.5); if (U.uBuild.value >= building) { building = 0; toast('A hut. A villager can live here.'); } }
  draw(dt);
  renderer.info.reset(); composer.render(); info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  if (at - shown > 500) { shown = at; const recent = frames.slice(-30), ms = recent.reduce((a, b) => a + b, 0) / recent.length; $('#fps').textContent = `${Math.round(1000 / ms)} frames a second · ${info.calls} draws · ${Math.round(info.triangles / 1000)}k triangles · ${CROWD} flying`; }
}

// Every shader is built now, while the title is up, so the first blast doesn't stutter.
setMode(mode); document.body.classList.toggle('titled', !ask.has('go')); resize(); renderer.compile(scene, camera); draw(1); requestAnimationFrame(frame);

/** For the measuring tool and the pictures (tools/measure-art.ts). */
const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
Object.assign(window, { __art: {
  tier, crowd: CROWD, limits: L, card: dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : 'unknown',
  hold(t: number | null) { eT = t; held = t !== null; cam.x = VIEWS[view].x; draw(1); }, erupt, view: (v: keyof typeof VIEWS) => { setView(v); draw(1); }, night: (on: boolean) => { setMode(on ? 'night' : 'day'); night = on ? 1 : 0; },
  ripen() { for (const p of PLOTS) p.grow = 1; }, build() { U.uBuild.value = HUTS.length; }, clock: () => eT, info: () => info,
  /** Counts real frames for a while and says how fast they came. */
  sample: (seconds: number) => new Promise((done) => { frames.length = 0; setTimeout(() => { const f = [...frames, ...(frames.length ? [] : [1e6])].sort((a, b) => a - b), avg = f.reduce((a, b) => a + b, 0) / f.length; done({ frames: f.length, fps: 1000 / avg, slowest1in100: 1000 / f[Math.min(f.length - 1, Math.floor(f.length * 0.99))], ...info }); }, seconds * 1000); }),
} });
// Day and night fade into each other.
setInterval(() => { const want = mode === 'night' ? 1 : 0; night = Math.abs(want - night) < 0.03 ? want : mix(night, want, 0.12); }, 30);
