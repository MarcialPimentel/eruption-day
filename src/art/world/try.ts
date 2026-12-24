/** A try-out page for the look's parts (art-parts.html): the game's own island shape and camera angle, with a pretend show. Not in any build. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { JUNGLE } from './land';
import { makeEruption, type Show } from './eruption';
import { makeLand } from './land';
import { makeSea } from './sea';
import { makeSky } from './sky';
import type { Ground } from './cut';

// Copies of the game's own island sums (its layout file), so this page loads nothing from the game. When the parts are wired in, the game passes the real ones.
const CELLS = [[1, 0], [2, 0], [1, 1], [2, 1], [0, 0], [3, 0], [0, 1], [3, 1], [1, 2], [2, 2], [0, 2], [3, 2]];
const plotAt = (i: number) => ({ x: ((CELLS[i] ?? [0, 0])[0] - 1.5) * 3.9, z: ((CELLS[i] ?? [0, 0])[1] - 1) * 3.9 + 1 });
const land = (n: number) => { const at = Array.from({ length: n }, (_, i) => plotAt(i)); return { left: Math.min(...at.map((p) => p.x)) - 1.75, right: Math.max(...at.map((p) => p.x)) + 1.75, front: Math.max(...at.map((p) => p.z)) + 1.75 }; };
const mountain = (sizes: number) => { const k = 1 + 0.12 * Math.min(sizes, 8); return { x: 0, z: -4.9 - 4.7 * k, base: 4.7 * k, crater: 1.1 * k, height: 6.6 * k }; };
const climbY = (m: number, top: number) => top + 13 * Math.log10(1 + Math.max(0, m) / 12);

const ask = new URLSearchParams(location.search), plots = Number(ask.get('plots')) || 8, sizes = Number(ask.get('big')) || 0, beach = ask.has('beach');
const canvas = document.querySelector<HTMLCanvasElement>('#c')!, renderer = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 2000);
// The same glow pass as the mock-up: only what is brighter than white glows, so only the fire does.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.6, 1.0)); composer.addPass(new OutputPass());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const l = land(plots), M = mountain(sizes);
const g: Ground = { left: Math.min(l.left - 2.2, -M.base - 1) - JUNGLE, right: Math.max(l.right + 2.2, M.base + 1) + JUNGLE, back: M.z - M.base - 1.5 - JUNGLE, front: l.front + 1.9, beach, x: M.x, z: M.z, base: M.base, crater: M.crater, height: M.height };
const ground = makeLand(scene), sea = makeSea(scene), sky = makeSky(scene), eruption = makeEruption(scene);
ground.cut(g); sea.cut(g);
// Stand-ins for the plots, so the scale is clear.
for (let i = 0; i < plots; i++) { const c = plotAt(i), t = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 3.5), new THREE.MeshLambertMaterial({ color: 0x3b2e22 })); t.position.set(c.x, 0, c.z); t.receiveShadow = true; scene.add(t); }
const dir = new THREE.Vector3(0, 0.95, 0.68).normalize(), aim = new THREE.Vector3(0, 0, 1), eye = new THREE.Vector3();
let held: number | null = ask.has('at') ? Number(ask.get('at')) : null, night = ask.has('night') ? 1 : 0, start = -1;
const showAt = (s: number): { show: Show | null; tipY: number } => {
  if (s < 0 || s > 9) return { show: null, tipY: 0 };
  if (s < 2.5) return { show: { run: s / 2.5, tip: 0, rise: 0, hit: 0, big: false }, tipY: 0 };
  const rise = Math.min(1, (s - 2.5) / 3), tip = 9000 * rise * rise;
  return { show: { run: 1, tip, rise: Math.max(rise, 0.01), hit: s > 5.5 ? Math.min(1, (s - 5.5) / 1.5) : 0, big: false }, tipY: climbY(tip, M.height) };
};
function frame(ms: number) {
  requestAnimationFrame(frame);
  const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== w || canvas.height !== h) { renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const t = ms / 1000; if (start < 0) start = t;
  // The eruption keeps its own clock, so a held moment is reached by playing up to it quickly.
  const s = held ?? ((t - start) % 26) - 3, { show, tipY } = showAt(s), heat = eruption.update(held === null ? t : 100 + s, show, tipY, g);
  const follow = show && show.rise > 0 ? Math.min(1, show.rise * 2.5) : 0, y = Math.max(tipY, M.height);
  eye.copy(aim).addScaledVector(dir, 34); camera.position.set(eye.x, eye.y + (y - 0.5 - eye.y) * follow, eye.z + (M.z + 26 - eye.z) * follow); camera.lookAt(aim.x, (y - 0.5) * follow, aim.z + (M.z - aim.z) * follow);
  sky.update(t, heat, night, follow * Math.min(1, (tipY - M.height) / 60), g, aim); ground.update(t, heat); sea.update(t, heat, sky.seaLight());
  composer.render();
}
requestAnimationFrame(frame);
Object.assign(window, { __parts: { hold(s: number | null) { held = s; }, night(on: boolean) { night = on ? 1 : 0; }, play(seconds: number[]) { for (const s of seconds) eruption.update(100 + s, showAt(s).show, showAt(s).tipY, g); } } });
