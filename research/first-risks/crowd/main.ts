import * as THREE from 'three';
import S from './settings.json';
import { place, rate, summarize, type Timing } from './motion';

type Mode = 'gpu' | 'cpu';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
document.body.prepend(renderer.domElement);
const gl = renderer.getContext();
const info = gl.getExtension('WEBGL_debug_renderer_info');
const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3ea');
const camera = new THREE.PerspectiveCamera(45, 1, 1, 400);
scene.add(new THREE.HemisphereLight('#ffffff', '#7a8a60', 2.4));
const sun = new THREE.DirectionalLight('#fff2d8', 1.6);
sun.position.set(20, 40, 25);
scene.add(sun);
const V = S.volcano;
const island = new THREE.Mesh(new THREE.CylinderGeometry(S.island.outer + 2, S.island.outer + 4, 2, 48), new THREE.MeshLambertMaterial({ color: '#8fbf6a' }));
island.position.y = -1;
const volcano = new THREE.Mesh(new THREE.CylinderGeometry(V.crater, V.base, V.height, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#8a6a58' }));
volcano.position.y = V.height / 2;
const lava = new THREE.Mesh(new THREE.CircleGeometry(V.crater, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff7a2f' }));
lava.position.y = V.height - 0.6;
scene.add(island, volcano, lava);

// One person: a six-sided body and a small round head. All people are drawn in one go.
function personGeometry() {
  const parts = [new THREE.CylinderGeometry(0.22, 0.42, 1, 6).translate(0, 0.5, 0), new THREE.IcosahedronGeometry(0.34, 0).translate(0, 1.25, 0)].map((g) => (g.index ? g.toNonIndexed() : g));
  const g = new THREE.InstancedBufferGeometry();
  for (const name of ['position', 'normal']) {
    const a = parts.map((p) => p.getAttribute(name).array as Float32Array);
    const all = new Float32Array(a[0].length + a[1].length);
    all.set(a[0]); all.set(a[1], a[0].length);
    g.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  return g;
}
const geometry = personGeometry();
const trianglesEach = geometry.getAttribute('position').count / 3;
const max = S.maxPeople;
const home = new Float32Array(max * 3), color = new Float32Array(max * 3), spot = new Float32Array(max * 4);
let a = 7;
const rng = () => ((a = Math.imul(a, 48271) % 2147483647), Math.abs(a) / 2147483647);
const palette = ['#d9583b', '#f0b23e', '#2f7f86', '#f4ead2', '#7b4a86'].map((c) => new THREE.Color(c));
for (let i = 0; i < max; i++) {
  home[i * 3] = rng() * Math.PI * 2;
  home[i * 3 + 1] = Math.sqrt(S.island.inner ** 2 + rng() * (S.island.outer ** 2 - S.island.inner ** 2));
  home[i * 3 + 2] = rng();
  palette[Math.floor(rng() * palette.length)].toArray(color, i * 3);
}
geometry.setAttribute('aHome', new THREE.InstancedBufferAttribute(home, 3));
geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(color, 3));
const spotAttribute = new THREE.InstancedBufferAttribute(spot, 4).setUsage(THREE.DynamicDrawUsage);
geometry.setAttribute('aSpot', spotAttribute);

const f = (n: number) => n.toFixed(4);
const uniforms = { uTime: { value: 0 }, uStampede: { value: 0 }, uCpu: { value: 0 } };
const material = new THREE.ShaderMaterial({
  uniforms,
  vertexShader: `
    attribute vec3 aHome, aColor; attribute vec4 aSpot;
    uniform float uTime, uStampede, uCpu; varying vec3 vColor;
    float ground(float r) { return r >= ${f(V.base)} ? 0.0 : (${f(V.base)} - max(r, ${f(V.crater)})) / ${f(V.base - V.crater)} * ${f(V.height)}; }
    vec4 walk() {
      float a = aHome.x, r = aHome.y, seed = aHome.z, hop;
      if (uStampede > 0.5) {
        float p = fract(uTime / ${f(S.stampedeSeconds)} + seed);
        r = mix(r, ${f(V.crater)}, p); a += sin(p * 9.0 + seed * 40.0) * 0.06;
        hop = abs(sin(uTime * 11.0 + seed * 60.0)) * 0.35;
      } else {
        r += sin(uTime * 0.6 + seed * 50.0) * 0.6; a += cos(uTime * 0.5 + seed * 90.0) * 0.02;
        hop = abs(sin(uTime * 4.0 + seed * 60.0)) * 0.08;
      }
      return vec4(cos(a) * r, ground(r) + hop, sin(a) * r, a);
    }
    void main() {
      vec4 s = uCpu > 0.5 ? aSpot : walk();
      float c = cos(s.w), n = sin(s.w);
      mat3 turn = mat3(c, 0.0, n, 0.0, 1.0, 0.0, -n, 0.0, c);
      vec3 nrm = turn * normal;
      vColor = aColor * (0.62 + 0.5 * max(0.0, dot(nrm, normalize(vec3(0.4, 0.8, 0.5)))));
      gl_Position = projectionMatrix * viewMatrix * vec4(turn * position * ${f(S.personSize)} + s.xyz, 1.0);
    }`,
  fragmentShader: `
    varying vec3 vColor;
    void main() {
      gl_FragColor = vec4(vColor, 1.0);
      #include <colorspace_fragment>
    }`,
});
const crowd = new THREE.Mesh(geometry, material);
crowd.frustumCulled = false;
scene.add(crowd);

let people = 0, stampede = false, mode: Mode = 'gpu', forceFinish = false;
const frames: { at: number; gap: number; work: number }[] = [];

function set(n: number, m: Mode = mode, s = stampede) {
  people = Math.max(0, Math.min(max, Math.round(n))); mode = m; stampede = s;
  geometry.instanceCount = people;
  uniforms.uCpu.value = mode === 'cpu' ? 1 : 0;
  uniforms.uStampede.value = stampede ? 1 : 0;
  spotAttribute.clearUpdateRanges();
  spotAttribute.addUpdateRange(0, people * 4);
  $<HTMLInputElement>('people').value = String(people);
  $('count').textContent = people.toLocaleString('en-US');
  $<HTMLSelectElement>('mode').value = mode;
  $('stampede').textContent = `Stampede: ${stampede ? 'on' : 'off'}`;
  frames.length = 0;
}

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, S.maxPixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  const wide = Math.min(1, camera.aspect / 1.2);
  camera.position.set(0, 52 / wide ** 0.8, 78 / wide ** 0.8);
  camera.lookAt(0, -4, 0);
}
addEventListener('resize', resize);

const pixel = new Uint8Array(4);
let last = 0, shown = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const start = performance.now();
  uniforms.uTime.value = (now / 1000) % 1000;
  if (mode === 'cpu') {
    for (let i = 0; i < people; i++) place(spot, i * 4, home[i * 3], home[i * 3 + 1], home[i * 3 + 2], uniforms.uTime.value, stampede);
    spotAttribute.needsUpdate = true;
  }
  renderer.render(scene, camera);
  if (forceFinish) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // waits until drawing is really done
  if (last) frames.push({ at: now, gap: now - last, work: performance.now() - start });
  last = now;
  if (frames.length > 1200) frames.splice(0, 600);
  if (now - shown > 500) {
    shown = now;
    const recent = frames.filter((x) => x.at > now - 2000);
    const g = summarize(recent.map((x) => x.gap)), w = summarize(recent.map((x) => x.work));
    $('read').textContent = `${g.average ? Math.round(1000 / g.average) : 0} frames a second · ${g.average.toFixed(1)} ms average · ${g.p95.toFixed(1)} slow · ${g.worst.toFixed(1)} worst
Processor work ${w.average.toFixed(1)} ms · ${Math.round((people * trianglesEach) / 1000)}k triangles · ${renderer.domElement.width}×${renderer.domElement.height}
${chip}`;
  }
}

const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
interface Sample { people: number; mode: Mode; stampede: boolean; gap: Timing; work: Timing }
async function sample(seconds = S.secondsPerStep, finish = false): Promise<Sample> {
  forceFinish = finish;
  await wait(S.settleSeconds);
  frames.length = 0;
  await wait(seconds);
  const taken = frames.slice();
  forceFinish = false;
  return { people, mode, stampede, gap: summarize(taken.map((x) => x.gap)), work: summarize(taken.map((x) => x.work)) };
}

async function fullTest() {
  const before = { people, mode, stampede };
  $('panel').style.pointerEvents = 'none';
  const rows: Sample[] = [];
  const steps = (['gpu', 'cpu'] as Mode[]).flatMap((m) => S.counts.map((n) => [n, m] as const));
  for (const [i, [n, m]] of steps.entries()) {
    $('run').textContent = `Testing ${i + 1} of ${steps.length}. Keep the screen on`;
    set(n, m, true);
    rows.push(await sample());
  }
  const best = (m: Mode) => rows.filter((r) => r.mode === m && rate(r.gap) === 'smooth').reduce((x, r) => Math.max(x, r.people), 0).toLocaleString('en-US');
  $('results').innerHTML = `<h2>Take a screenshot of this</h2>
    <p><b>Smooth up to ${best('gpu')} people</b> when the graphics chip moves them, <b>${best('cpu')}</b> when the processor does.</p>
    <table><tr><th>People</th><th>Moved by</th><th>Average ms</th><th>Slow ms</th><th>Worst ms</th><th></th></tr>${rows.map((r) => `<tr><td>${r.people.toLocaleString('en-US')}</td><td>${r.mode === 'gpu' ? 'graphics' : 'processor'}</td><td>${r.gap.average.toFixed(1)}</td><td>${r.gap.p95.toFixed(1)}</td><td>${r.gap.worst.toFixed(1)}</td><td>${rate(r.gap)}</td></tr>`).join('')}</table>
    <p id="device"></p><button id="close">Close</button>`;
  $('device').textContent = `${chip} · ${renderer.domElement.width}×${renderer.domElement.height} · ${navigator.userAgent}`;
  $('results').style.display = 'block';
  $('close').onclick = () => ($('results').style.display = 'none');
  $('panel').style.pointerEvents = '';
  $('run').textContent = 'Run the full test (about 45 seconds)';
  set(before.people, before.mode, before.stampede);
  return rows;
}

const slider = $<HTMLInputElement>('people');
slider.min = '100'; slider.max = String(max); slider.step = '100';
slider.oninput = () => set(Number(slider.value));
$('stampede').onclick = () => set(people, mode, !stampede);
$<HTMLSelectElement>('mode').onchange = (e) => set(people, (e.target as HTMLSelectElement).value as Mode);
$('run').onclick = () => void fullTest();

resize();
set(S.startPeople);
requestAnimationFrame(frame);
const api = { chip, set, sample, fullTest };
declare global { interface Window { crowd: typeof api } }
window.crowd = api;
