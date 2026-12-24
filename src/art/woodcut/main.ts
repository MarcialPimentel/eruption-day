/**
 * The Volcanic Brutalism mock-up: a small playable island in the woodcut look. It is a picture to press buttons on, not the game:
 * no rules, no save, and every number is made up. `npm run art:woodcut` packs it into docs/art/woodcut-mockup.html.
 */
import * as THREE from 'three';
import './style.css';
import { bush, good, goods, grumbler, hut, palm, person, rock, sign, svg, target, targets, torch, type Cut, type Good, type Pose, type Stage } from './cuts';
import { cut } from './letters';
import { coast, finish, geometry, plate, Press, shared } from './plates';
import { menus } from './theme';

const query = new URLSearchParams(location.search), $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const phone = query.get('q') === 'phone' || (query.get('q') !== 'laptop' && matchMedia('(pointer: coarse)').matches), calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $<HTMLCanvasElement>('#view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2)); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
const press = new Press(phone ? 2 : 4), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1.6, 1, 320);
const rand = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(4242), clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

type View = 'low' | 'mid' | 'game';
let time = 0;
const state = { stage: clamp(Number(query.get('stage') ?? 0), 0, 2) as Stage, faces: true, night: false, rough: .5, ash: 620, next: 0, bored: 0, playing: false, view: 'mid' as View, title: true };

/* ------------------------------------------------------------ the land */
const VZ = -9;
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), plate('sky', { seed: .1 })); sky.renderOrder = -2; sky.frustumCulled = false; scene.add(sky);
  const sea = new THREE.Mesh(finish([-260, 0, 160, 260, 0, 160, 260, 0, -190, -260, 0, 160, 260, 0, -190, -260, 0, -190]), plate('sea', { seed: .3 })); sea.position.y = -.9; scene.add(sea);
  const pos: number[] = [], edge: number[] = [], N = 164, rings = [0, .45, .75, .86, .94, 1], e = [0, 0, 0, .35, .75, 1];
  const at = (i: number, k: number) => { const a = i / N * Math.PI * 2, r = coast(a > Math.PI ? a - Math.PI * 2 : a) * k; return [Math.sin(a) * r * 1.18, Math.cos(a) * r]; };
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < rings.length - 1; k++) { const [a, b] = [at(i, rings[k]), at(i + 1, rings[k])], [c, d] = [at(i, rings[k + 1]), at(i + 1, rings[k + 1])]; for (const [p, q] of [[a, 0], [c, 1], [b, 0], [b, 0], [c, 1], [d, 1]] as const) { pos.push(p[0], 0, p[1]); edge.push(e[k + q]); } }
    const c = at(i, 1), d = at(i + 1, 1); pos.push(c[0], 0, c[1], c[0], -1.2, c[1], d[0], 0, d[1], d[0], 0, d[1], c[0], -1.2, c[1], d[0], -1.2, d[1]); for (let k = 0; k < 6; k++) edge.push(0);
  }
  scene.add(new THREE.Mesh(finish(pos, undefined, undefined, edge), plate('ground', { seed: .5 })));
}
const mountain = new THREE.Group(); mountain.position.z = VZ; scene.add(mountain);
{
  const T = (x: number) => Math.abs(x - Math.floor(x) - .5) * 2, N = 90, H = 15, TOP = 14, pos: number[] = [];
  const at = (i: number, j: number) => { const h = j / H, a = i / N, z = a + (T(h * 2.6 + a * 5) - .5) * .014, ridge = T(z * 9 + .2) * .6 + T(z * 23 + .1) * .4, r = (2.1 + 9.4 * (1 - h) ** 1.55) * (1 + (ridge - .5) * (.34 - .1 * h)); const y = h * TOP + (j === H ? (T(a * 17) * .9 + T(a * 7.3) * 1.1) * .9 - .5 : 0) - .2; return [Math.sin(a * Math.PI * 2) * r, y, Math.cos(a * Math.PI * 2) * r]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
  mountain.add(new THREE.Mesh(finish(pos), plate('volcano', { seed: .7 })));
  const mouth: number[] = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = (i + 1) / 18 * Math.PI * 2; mouth.push(0, 0, 0, Math.sin(a) * 2, 0, Math.cos(a) * 2, Math.sin(b) * 2, 0, Math.cos(b) * 2); }
  const m = new THREE.Mesh(finish(mouth), plate('crater', { seed: .7 })); m.position.y = 13.2; mountain.add(m);
}
const column = new THREE.Mesh(finish([-16, 0, 0, 16, 0, 0, 16, 44, 0, -16, 0, 0, 16, 44, 0, -16, 44, 0]), plate('fire', { stands: true, seed: .9 })); column.position.set(0, 13, VZ); column.frustumCulled = false; scene.add(column);

/* ------------------------------------------------------------ things that stand */
const shade = geometry([{ p: [-34, 4, -8, 10, 38, 34, 96, 74, 62, 26, 88, 22, 40, 2, 4, -8, -30, -6], c: 'ink' }], .02, true), shades: { x: number; z: number; s: number }[] = [];
function stand(cs: Cut[], x: number, z: number, s: number, y = 0, shadow = true, keep = false) { const m = new THREE.Mesh(geometry(cs), plate('cuts', { stands: true, keep })); m.position.set(x, y, z); m.scale.setScalar(s); m.frustumCulled = false; scene.add(m); if (shadow) shades.push({ x, z, s }); return m; }
function crowdOf(cs: Cut[], spots: [number, number, number, number][]) { const m = new THREE.InstancedMesh(geometry(cs), plate('cuts', { stands: true }), spots.length), M = new THREE.Matrix4(); spots.forEach(([x, z, s, f], i) => { M.makeScale(s * f, s, s).setPosition(x, 0, z); m.setMatrixAt(i, M); shades.push({ x, z, s: s * 1.1 }); }); m.frustumCulled = false; scene.add(m); return m; }
{
  // The jungle wraps the back and sides and leaves the village open
  const spots: [number, number, number, number][][] = [[], [], [], [], [], [], []]; let n = 0;
  for (let i = 0; i < 900 && n < (phone ? 110 : 170); i++) {
    const a = rand() * Math.PI * 2, r = coast(a > Math.PI ? a - Math.PI * 2 : a) * (.3 + rand() * .5), x = Math.sin(a) * r * 1.18, z = Math.cos(a) * r;
    if (Math.hypot(x, z - VZ) < 9.6 || (Math.abs(x) < 14.6 - clamp(-z, 0, 9) * .5 && z > -7) || z > 13) continue;
    const k = rand() < .25 ? 4 + Math.floor(rand() * 3) : Math.floor(rand() * 4), s = (k > 3 ? 1.25 : 1.2) + rand() * .55; spots[k].push([x, z, s, rand() < .5 ? -1 : 1]); n++;
  }
  // A few by hand, to frame the picture
  for (const [x, z, s, k] of [[-20.4, 9, 1.75, 4], [-18.6, 11, 1.15, 0], [20.6, 8, 1.85, 5], [18.6, 11.4, 1.2, 1], [-17, 13.6, .8, 3], [16.6, 14, .8, 2], [21, 3, 1.5, 6], [-21.6, 3, 1.5, 6]] as const) spots[k].push([x, z, s, 1]);
  spots.forEach((s, k) => { if (s.length) { s.sort((a, b) => b[1] - a[1]); crowdOf(k < 4 ? bush(k) : palm(k - 4), s); } });
  crowdOf(rock(0), [[-13.6, 14.6, .7, 1], [11.4, 16.4, .6, -1], [23.4, -1, 1, 1]]); crowdOf(rock(1), [[-24, -3, 1.1, 1], [14, 15.6, .7, 1], [-7.6, -2.2, .9, 1], [8, -1.9, 1, -1]]);
}
// Steps up to the mountain, cut into the ground
{ const cs: Cut[] = []; for (let i = 0; i < 5; i++) { const y = i * 38, w = 120 - i * 14; cs.push({ p: [-w - 7, y - 7, w + 9, y - 9, w + 5, y + 26, -w - 4, y + 25], c: 'ink' }, { p: [-w, y, w - 8, y - 2, w - 14, y + 18, -w + 3, y + 19], c: i % 2 ? 'jade' : 'mint' }, { p: [-w + 12, y + 12, -w * .2, y + 9, -w * .3, y + 12], c: 'ink' }); } const m = new THREE.Mesh(geometry(cs, .02, true), plate('cuts')); m.position.set(0, .05, 1.8); scene.add(m); }

const redrawn: { mesh: THREE.Mesh; make: () => Cut[]; at: number }[] = [];
const guards = [-6.6, 6.6].map((x) => { const m = stand([], x, .6, 1.75); redrawn.push({ mesh: m, make: () => grumbler(state.stage, state.faces, awake), at: 0 }); return m; });
([[-12.4, 3.4, 0], [12.6, 3.2, 1], [-12.9, 9.2, 1], [13, 9, 0]] as const).forEach(([x, z, l]) => redrawn.push({ mesh: stand([], x, z, 1.42), make: () => hut(state.stage, l), at: 0 }));
const torches = ([[-9.4, 2.4], [9.4, 2.4], [-9.6, 12], [9.6, 12]] as const).map(([x, z]) => stand([], x, z, 1.5)); let awake = false;

/* ------------------------------------------------------------ plots */
type Plot = { x: number; z: number; kind: Good | null; step: number; since: number; mesh: THREE.InstancedMesh; ripe: THREE.Mesh };
const GAP = 1.5, steps = Object.fromEntries(goods.map((g) => [g, [0, 1, 2, 3].map((s) => geometry(good(g, s)))])) as Record<Good, THREE.BufferGeometry[]>;
const per = 6, sizes: Record<Good, number> = { corn: .98, hen: .86, goat: .76, chair: .86 }, plots: Plot[] = [];
{
  const soil: Cut[] = [{ p: [-122, -78, -40, -82, 30, -77, 124, -82, 118, 0, 123, 79, 30, 76, -50, 82, -121, 78, -118, 10], c: 'ink' }, { p: [-114, -70, 108, -73, 105, 66, -112, 70], c: 'deep' }]; for (let i = 0; i < 7; i++) soil.push({ p: [-108 + i * 4, -58 + i * 19, 40 + (i % 3) * 20, -55 + i * 19, 90 - (i % 2) * 40, -53 + i * 19, -20, -50 + i * 19], c: i % 3 ? 'ink' : 'teal' });
  const bare: Cut[] = [{ p: [-122, -78, 124, -82, 121, 79, -121, 78], c: 'jade' }, { p: [-112, -69, 113, -72, 110, 69, -111, 69], c: 'leaf' }, { p: [-70, -30, 20, -24, -40, -20], c: 'jade' }, { p: [10, 20, 80, 28, 24, 30], c: 'jade' }];
  const corner: Cut[] = []; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) corner.push({ p: [sx * 128, sy * 86, sx * 92, sy * 88, sx * 104, sy * 74, sx * 112, sy * 72, sx * 113, sy * 52, sx * 129, sy * 46], c: 'ripe' });
  const soilG = geometry(soil, .02, true), bareG = geometry(bare, .02, true), ripeG = geometry(corner, .02, true);
  for (let i = 0; i < 6; i++) {
    const x = (i % 3 - 1) * 5.7, z = i < 3 ? 4.9 : 10, base = new THREE.Mesh(bareG, plate('cuts')); base.position.set(x, .06, z); scene.add(base);
    const ripe = new THREE.Mesh(ripeG, plate('cuts')); ripe.position.set(x, .16, z); ripe.visible = false; scene.add(ripe);
    const mesh = new THREE.InstancedMesh(steps.corn[0], plate('cuts', { stands: true }), per); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    plots.push({ x, z, kind: null, step: 0, since: 0, mesh, ripe }); Object.assign(mesh.userData, { base, soil: soilG });
  }
}
function plant(i: number, kind: Good, ripe = false) {
  const p = plots[i], m = new THREE.Matrix4(); p.kind = kind; p.step = ripe ? 3 : 0; p.since = time; (p.mesh.userData.base as THREE.Mesh).geometry = p.mesh.userData.soil as THREE.BufferGeometry;
  for (let k = 0; k < per; k++) { const s = sizes[kind] * (.92 + (k * 7 % 5) * .045), x = p.x - 1.5 + (k % 3) * GAP + (k > 2 ? .22 : -.12), z = p.z + (k > 2 ? 1.05 : -.55); p.mesh.setMatrixAt(k, m.makeScale(kind !== 'corn' && k % 3 === 1 ? -s : s, s, s).setPosition(x, .1, z)); }
  p.mesh.instanceMatrix.needsUpdate = true; p.mesh.visible = true; p.mesh.geometry = steps[kind][p.step];
}

/* ------------------------------------------------------------ the people */
type Folk = { mesh: THREE.Mesh; look: number; chief: boolean; home: [number, number]; to: [number, number]; pose: Pose; shown: string; lag: number; size: number; swap: number; stage: Stage };
const homes: [number, number][] = [[-9.2, 7.6], [9.4, 6.6], [-2.9, 7.4], [3, 7.45], [-9.3, 13.6], [9.2, 14], [-2.85, 12.6], [2.95, 12.7], [-10.6, 5.2], [11.2, 12.2], [-6.1, 14.9], [6.3, 15]], folk: Folk[] = [], drawn = new Map<string, THREE.BufferGeometry>();
homes.forEach((home, i) => folk.push({ mesh: stand([], home[0], home[1], .92, 0, true, true), look: i, chief: false, home, to: home, pose: 'stand', shown: '', lag: rand(), size: .86 + rand() * .2, swap: 0, stage: state.stage }));
folk.push({ mesh: stand([], -3.4, 15.4, 1.2, 0, true, true), look: 0, chief: true, home: [-3.4, 15.4], to: [-3.4, 15.4], pose: 'stand', shown: '', lag: .1, size: 1.2, swap: 0, stage: state.stage });
function dress(f: Folk) { const key = `${f.stage}|${f.pose}|${state.faces}|${f.look % 12}|${f.chief}`; if (key === f.shown) return; f.shown = key; let g = drawn.get(key); if (!g) drawn.set(key, g = geometry(person({ stage: f.stage, pose: f.pose, faces: state.faces, look: f.look, chief: f.chief }))); f.mesh.geometry = g; }

{ const M = new THREE.Matrix4(), m = new THREE.InstancedMesh(shade, plate('shadow'), shades.length); shades.forEach((s, i) => m.setMatrixAt(i, M.makeScale(s.s, 1, s.s).setPosition(s.x, .1 + (i % 9) * .004, s.z))); m.frustumCulled = false; scene.add(m); }

/* ------------------------------------------------------------ the sky's targets, thrown things, chips, smoke and ash */
const MARK: Record<string, [number, number]> = { bird: [8.4, 27], kite: [-8.8, 30], cloud: [6.5, 34] }, names: Record<string, [string, string]> = { bird: ['The bird', '40 m'], kite: ['The kite', '120 m'], cloud: ['The cloud', '900 m'] };
const marks = targets.map((t) => { const a = geometry(target(t, 0)), b = geometry(target(t, 1)), m = new THREE.Mesh(a, plate('cuts', { stands: true, keep: true })); m.frustumCulled = false; m.scale.setScalar(t === 'cloud' ? 2.2 : 1.7); scene.add(m); return { t, a, b, m, hit: -1 }; });
const THROWN = phone ? 90 : 200, thrown = goods.map((g) => { const m = new THREE.InstancedMesh(steps[g][3], plate('cuts', { stands: true, keep: true }), THROWN / 4); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
const chipCuts: Cut[] = [{ p: [-10, -6, 9, -9, 14, 5, -4, 11], c: 'bone' }], CHIPS = 240, chips = new THREE.InstancedMesh(geometry(chipCuts), plate('cuts', { stands: true }), CHIPS), chipList: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; s: number }[] = []; chips.frustumCulled = false; scene.add(chips);
const ASH = phone ? 160 : 420, ash = new THREE.InstancedMesh(geometry([{ p: [-7, -4, 6, -7, 9, 5, -3, 8], c: 'bone' }]), plate('cuts', { stands: true }), ASH); ash.frustumCulled = false; ash.visible = false; scene.add(ash);
const puff = (l: number): Cut[] => [{ p: [-40, 0, -52, 26, -30, 52, -6, 60, 26, 54, 48, 34, 44, 6, 14, -10], c: 'ink' }, { p: [-38, 8, -44, 26, -24, 46, -2, 52, 14, 40, -8, 34, -20, 12], c: l % 2 ? 'stoneLit' : 'mint' }, { p: [-16, 22, 20, 30, 6, 18], c: 'ink' }], smoke = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(geometry(puff(i)), plate('cuts', { stands: true })); m.frustumCulled = false; scene.add(m); return m; });
const burst = (x: number, y: number, z: number, n: number, v = 4) => { for (let i = 0; i < n; i++) { const a = rand() * 6.283, u = .4 + rand(); chipList.push({ x, y, z, vx: Math.cos(a) * v * u, vy: (Math.sin(a) * .7 + .7) * v * u, vz: 1 + rand(), t: 0, s: .5 + rand() * 1.1 }); } while (chipList.length > CHIPS) chipList.shift(); };

/* ------------------------------------------------------------ the show */
type Show = { at: number; big: boolean; hits: number; fed: { kind: Good; x: number; z: number }[]; done: boolean; stale: boolean };
let show: Show | null = null, held: number | null = null, heat = 0, fired = 0; const BLAST = 1.5, END = 9.4;
function erupt(big = false) {
  if (show || state.title) return; const ready = plots.filter((p) => p.kind && p.step === 3);
  if (!ready.length && !big) return say('Nothing is ready yet. Give it a moment.');
  const need = [2, 4, 5][state.next] ?? 99, hits = big ? state.next < 3 ? state.next : -1 : ready.length >= need ? state.next : -1;
  state.bored = hits >= 0 || big ? 0 : state.bored + 1;
  show = { at: time, big, hits, done: false, stale: state.bored >= 2, fed: (big ? plots.filter((p) => p.kind) : ready).flatMap((p) => Array.from({ length: per }, (_, k) => ({ kind: p.kind!, x: p.x - 1.5 + (k % 3) * GAP, z: p.z + (k > 2 ? 1 : -.5) }))) };
  for (const p of plots) if (p.kind && (big || p.step === 3)) { p.step = -1; p.mesh.visible = false; p.ripe.visible = false; }
  fired++; hint(''); paint();
}
function finishShow() {
  const s = show!; show = null; heat = 0; state.ash += s.big ? 900 : 60 + s.fed.length * 6;
  for (const p of plots) if (p.kind) { p.step = 0; p.since = time; p.mesh.visible = true; p.mesh.geometry = steps[p.kind][0]; }
  if (s.hits >= 0 && !s.big) { state.next++; say(['Bonk. The bird is fine. The bird is furious.', 'The kite is now several kites.', 'You put a hole in the weather.'][s.hits]); }
  if (s.big) { state.next = 0; marks.forEach((m) => (m.hit = -1)); if (state.stage < 2) { setStage((state.stage + 1) as Stage); say(state.stage === 1 ? 'Something is different. Who found paint?' : 'They remember being mountain.'); } else say('The mountain is out of surprises. In this mock-up.'); }
  else if (state.bored === 1) say('Same height as before. A polite clap.');
  else if (state.bored >= 2) hint(state.next < 3 && plots.some((p) => !p.kind) ? 'They have seen this one. Plant more, or give them something to talk about.' : 'Legend says the mountain once threw everything at once, and nobody yawned.');
  paint();
}
function setStage(n: Stage, now = false) { state.stage = n; folk.forEach((f) => (f.swap = now ? 0 : time + .1 + rand() * 1.4)); redrawn.forEach((r) => (r.at = now ? 0 : time + .2 + rand() * 1.2)); if (now) { folk.forEach((f) => { f.stage = n; dress(f); }); redrawn.forEach((r) => { r.mesh.geometry = geometry(r.make()); r.at = -1; }); } else pending = true; people(); paint(); }
let pending = false;

/* ------------------------------------------------------------ camera */
const eye = { yaw: 0, pitch: .27, dist: 45, ty: 4 }, want = { yaw: 0, pitch: .27, dist: 45 }; let upright = false;
function frame() { const v = state.title ? 'low' : state.view; want.pitch = state.title ? .13 : { low: .27, mid: .46, game: .74 }[v]; want.dist = { low: 45, mid: 50, game: 44 }[v] * (upright ? 1.5 : 1); want.yaw = 0; }
function resize() { const w = innerWidth, h = innerHeight, was = upright; upright = h > w; renderer.setSize(w, h, false); const r = renderer.getPixelRatio(); press.size(Math.floor(w * r), Math.floor(h * r)); camera.aspect = w / h; camera.updateProjectionMatrix(); if (was !== upright) { frame(); eye.dist = want.dist; } }
addEventListener('resize', resize);
{
  let down: [number, number, number] | null = null; const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(); canvas.style.touchAction = 'none';
  canvas.onpointerdown = (e) => { down = [e.clientX, e.clientY, performance.now()]; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (!down || state.title) return; want.yaw = clamp(want.yaw - e.movementX * .003, -.42, .42); want.pitch = clamp(want.pitch + e.movementY * .002, .2, .85); };
  canvas.onpointerup = (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 9) { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); if (ray.ray.intersectPlane(floor, hit)) tap(hit.x, hit.z); } down = null; };
  canvas.onwheel = (e) => { want.dist = clamp(want.dist + e.deltaY * .02, 26, 64); };
}
let hand: Good = 'corn';
function tap(x: number, z: number) {
  if (state.title || show) return; const f = folk.find((f) => Math.hypot(f.mesh.position.x - x, f.mesh.position.z - 1 - z) < 1.3), i = plots.findIndex((p) => Math.abs(p.x - x) < 2.5 && Math.abs(p.z - z) < 1.7);
  if (f) { f.pose = 'cheer'; f.lag = -time - 1.2; burst(f.mesh.position.x, 2.4, f.mesh.position.z, 8, 2); say(f.chief ? 'The chief. That is you, looking pleased.' : ['Good at corn. Bad at secrets.', 'Afraid of the kite, not the lava.', 'Has a favourite rock. It is a cousin.'][f.look % 3]); }
  else if (i >= 0) put(hand, i);
}
function put(kind: Good, i = plots.findIndex((p) => !p.kind)) { hand = kind; if (show) return; if (i < 0) i = plots.findIndex((p) => p.kind !== kind); if (i < 0) return; plant(i, kind); burst(plots[i].x, .8, plots[i].z, 16, 3); state.ash = Math.max(0, state.ash - 40); paint(); }

/* ------------------------------------------------------------ menus: slabs of print */
document.documentElement.style.cssText = Object.entries(menus).flatMap(([k, v]) => Object.entries(v).map(([n, c]) => `--${k}-${n}:${c}`)).join(';');
const labels: Record<Good, [string, number]> = { corn: ['Corn', 40], hen: ['Chickens', 76], goat: ['Goats', 120], chair: ['Chairs', 260] };
$('#ui').innerHTML = `
<div id="title"><div class="name">${cut('Eruption', { fill: '#101E20', back: '#F05A24', off: [.34, .3], gouge: .8 })}${cut('Day', { fill: '#101E20', back: '#F05A24', off: [.34, .3], gouge: .8 })}</div><button id="play" class="slab hot">${cut('Play', { fill: '#101E20', gouge: .4 })}</button><p class="slab small">Art mock-up. No rules, no save, made-up numbers.</p></div>
<div id="hud" hidden>
  <div class="top"><div class="slab ash"><i id="ashart"></i><b id="ash"></b><span>Ash</span></div><div class="slab goal"><i id="goalart"></i><div><span id="goal"></span><em id="dots"></em></div></div></div>
  <div class="side"><button id="night" class="slab">Night</button><button id="who" class="slab">The people</button><button id="tools" class="slab" aria-expanded="false">Try the look</button></div>
  <div id="panel" class="slab" hidden></div>
  <div id="say" role="status"></div><div id="hint" hidden></div>
  <div class="bar"><div class="fire"><button id="erupt" class="slab hot" aria-label="Erupt">${cut('Erupt!', { fill: '#101E20', back: '#F05A24', off: [.2, .2] })}</button><button id="big" class="slab big" aria-label="The Big One">${cut('The Big One', { fill: '#FFD27A', gouge: .3 })}</button></div>
  <div class="tray">${goods.map((g) => `<button class="slab card" data-g="${g}">${svg(good(g, 3))}<span>${labels[g][0]}</span><b>${labels[g][1]}</b></button>`).join('')}</div></div>
</div>
<div id="sheet" hidden></div>`;
const seg = (id: string, name: string, list: [string, string][], now: string) => `<fieldset><legend>${name}</legend><div class="seg" data-seg="${id}">${list.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div></fieldset>`;
function panel() {
  $('#panel').innerHTML = `<p class="fake">Mock-up tools, not part of the game</p>${seg('stage', 'How far the story has got', [['0', 'Carved'], ['1', 'Painted'], ['2', 'Awake']], String(state.stage))}${seg('faces', 'Faces', [['1', 'On'], ['0', 'Off']], state.faces ? '1' : '0')}${seg('rough', 'Print', [['0', 'Clean'], ['0.5', 'Between'], ['1', 'Printed']], String(state.rough))}${seg('view', 'Camera', [['low', 'Low'], ['mid', 'Middle'], ['game', 'Today']], state.view)}`;
  document.querySelectorAll<HTMLElement>('#panel .seg button').forEach((b) => (b.onclick = () => { const v = b.dataset.v!; ({ stage: () => setStage(Number(v) as Stage), faces: () => { state.faces = v === '1'; setStage(state.stage, true); }, rough: () => (state.rough = Number(v)), view: () => { state.view = v as View; frame(); } })[b.parentElement!.dataset.seg!]!(); panel(); }));
}
function people() {
  if ($('#sheet').hidden) return; const sized = (t: string) => t.replace(/viewBox="(\S+) (\S+) (\S+) (\S+)"/, (m, _x, _y, w, h) => `${m} style="--w:${Number(w).toFixed(0)};--h:${Number(h).toFixed(0)}"`), row = (s: Stage, name: string, words: string) => `<section class="${s === state.stage ? 'now' : ''}"><div class="line">${sized(svg(person({ stage: s, pose: s === 2 ? 'cheer' : 'stand', faces: state.faces, look: 0 })))}${sized(svg(person({ stage: s, pose: 'stand', faces: state.faces, look: 1, chief: true })))}${sized(svg(grumbler(s, state.faces, s === 2)))}</div>${cut(name, { fill: 'currentColor', gouge: .4 })}<p>${words}</p></section>`;
  $('#sheet').innerHTML = `<div class="slab paper"><button id="shut" aria-label="Close">Close</button><div class="cols">${row(0, 'Carved', 'Cut from the mountain. One grey-green, no ornament. Everyone wears a small volcano.')}${row(1, 'Painted', 'After the first Big One they find paint: bone and teal bands, stepped collars.')}${row(2, 'Awake', 'The rock wakes. Cracks glow, and every hat goes off. The only people allowed any red.')}</div></div>`; $('#shut').onclick = () => { $('#sheet').hidden = true; };
}
let sayT = 0; function say(t: string) { const e = $('#say'); e.textContent = t; e.className = 'on'; clearTimeout(sayT); sayT = window.setTimeout(() => (e.className = ''), 4200); }
function hint(t: string) { const e = $('#hint'); e.hidden = !t; e.textContent = t; }
function paint() {
  $('#ash').innerHTML = cut(String(Math.round(state.ash)), { fill: 'currentColor', gouge: .3 }); const t = targets[state.next];
  const own = sign(state.night ? 'bone' : 'ink'); $('#ashart').innerHTML = svg(own); $('#goalart').innerHTML = svg(t ? target(t, 1) : own); $('#goal').innerHTML = t ? `<b>${names[t][0]}</b> ${names[t][1]}` : '<b>Clear sky.</b> Try the Big One';
  $('#dots').innerHTML = targets.map((_, i) => `<i class="${i < state.next ? 'done' : ''}"></i>`).join('');
  document.body.dataset.night = String(state.night); $('#night').textContent = state.night ? 'Day' : 'Night'; ($('#erupt') as HTMLButtonElement).disabled = !!show; ($('#big') as HTMLButtonElement).disabled = !!show; document.body.classList.toggle('show', !!show);
  if (!$('#panel').hidden) panel();
}
function start() { state.title = false; $('#title').hidden = true; $('#hud').hidden = false; frame(); hint('Feed the mountain. It gets ideas.'); }
$('#play').onclick = start; $('#erupt').onclick = () => erupt(); $('#big').onclick = () => erupt(true);
$('#night').onclick = () => { state.night = !state.night; light(); paint(); }; $('#who').onclick = () => { $('#sheet').hidden = !$('#sheet').hidden; people(); };
$('#tools').onclick = () => { const p = $('#panel'); p.hidden = !p.hidden; $('#tools').setAttribute('aria-expanded', String(!p.hidden)); panel(); };
document.querySelectorAll<HTMLElement>('.card').forEach((b) => (b.onclick = () => put(b.dataset.g as Good)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#sheet').hidden = true; $('#panel').hidden = true; } });
function light() { for (const t of torches) t.geometry = geometry(torch(state.night)); }

/* ------------------------------------------------------------ every frame */
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), ZX = new THREE.Vector3(0, 0, 1), P = new THREE.Vector3(), S = new THREE.Vector3(), crater = new THREE.Vector3(), spot = (i: number, k: number) => { const s = Math.sin(i * 91.7 + k * 17.3) * 43758.5; return s - Math.floor(s); };
let nightNow = 0, wasAwake = false;
function draw(dt: number) {
  time += dt; const T = held ?? (show ? time - show.at : -1), S0 = show, big = !!S0?.big, on = !!S0, b = T - BLAST;
  if (S0 && held === null && T > END + (big ? 1 : 0)) { finishShow(); return draw(0); }
  const beat = Math.floor(time * 8), open = on && b > 0 ? ease(b / .35) * (1 - ease((b - 4.1) / 1.6)) * (big ? 1.25 : S0!.stale ? .72 : 1) : 0;
  heat = on ? clamp(ease((T - .5) / 1) * .22 + (b > 0 ? ease(b / .5) : 0) * (1 - ease((b - 4.4) / 2.6)), 0, 1) * (S0!.stale ? .8 : 1) : 0;
  shared.uTime.value = time; shared.uHeat.value = Math.floor(heat * 24) / 24; shared.uBlast.value = open; shared.uLava.value = on && b > 0 ? .12 + .88 * ease(b / 1.6) * (1 - ease((b - 5.6) / 2)) : .12 + state.stage * .1 + .03 * Math.sin(Math.floor(time * 3)); shared.uShock.value = on && b > .1 && b < 3 ? b * 16 : -1; shared.uStage.value = state.stage;
  nightNow += ((state.night ? 1 : 0) - nightNow) * Math.min(1, dt * 3 + (held !== null ? 1 : 0)); shared.uNight.value = nightNow;
  press.uniforms.uRough.value = state.rough; press.uniforms.uBoil.value = on && !calmMotion ? 1 : 0; press.uniforms.uFlash.value = on && !calmMotion && b > 0 && b < .09 ? 1 : 0;

  // Camera: climbs with the fire, comes home with the ash
  const climb = on ? ease((b - .15) / 1.3) * (1 - ease((b - 4.2) / 2.4)) * (S0!.stale ? .38 : 1) : 0, shake = calmMotion ? 0 : on ? (b < 0 ? T * .05 : Math.max(0, .5 - b * .12)) * (big ? 1.5 : 1) : 0, k = held !== null ? 1 : Math.min(1, dt * 4);
  if (state.title) { want.yaw = Math.sin(time * .12) * .16; }
  eye.yaw += (want.yaw - eye.yaw) * k; eye.pitch += (want.pitch - eye.pitch) * k; eye.dist += (want.dist - eye.dist) * k;
  const pitch = eye.pitch * (1 - climb * .75), dist = eye.dist + climb * 13, ty = (eye.ty += ((state.title ? (upright ? 13 : 10.6) : { low: 3.6, mid: 3, game: 0 }[state.view]) - eye.ty) * k) + climb * 12, tz = state.view === 'game' ? 1.6 : 0;
  camera.position.set(Math.sin(eye.yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(eye.yaw) * Math.cos(pitch) * dist);
  camera.lookAt((spot(beat, 1) - .5) * shake, ty + (spot(beat, 2) - .5) * shake, tz); camera.updateMatrixWorld();
  shared.uBill.value.setFromMatrix4(M.makeRotationY(eye.yaw).multiply(new THREE.Matrix4().makeRotationX(-pitch * .55)));
  crater.set(0, 14, VZ).project(camera); shared.uCrater.value.set(crater.x * .5 + .5, crater.y * .5 + .5);

  // Plots grow in four prints, never by stretching
  for (const p of plots) { if (p.kind && p.step >= 0 && p.step < 3 && time - p.since > .55 + p.step * .75) { p.step++; p.mesh.geometry = steps[p.kind][p.step]; if (p.kind === 'chair') burst(p.x, 1, p.z, 5, 2); } p.ripe.visible = p.step === 3 && !!p.kind; }

  // People
  if (pending) { pending = false; for (const r of redrawn) if (r.at > 0) { if (time > r.at) { r.at = -1; r.mesh.geometry = geometry(r.make()); burst(r.mesh.position.x, 2.6, r.mesh.position.z + .5, 26, 4); } else pending = true; } for (const f of folk) if (f.swap > 0) { if (time > f.swap) { f.swap = 0; f.stage = state.stage; burst(f.mesh.position.x, 1.6, f.mesh.position.z + .3, 12, 3); f.pose = 'cheer'; f.lag = -time - 1; } else pending = true; } }
  folk.forEach((f, i) => {
    let pose: Pose = 'stand'; const flip2 = (beat + i * 3) % 4 < 2;
    if (on) {
      if (S0!.stale) pose = T < BLAST * .8 ? 'throw' : i % 3 === 0 ? 'away' : i % 4 === 1 ? 'shift' : 'bored';
      else if (T < BLAST - .15) pose = flip2 ? 'throw' : 'shift'; else if (b < 1.5 + f.lag * .5) pose = 'awe'; else if (b < 6.4) pose = flip2 ? 'cheer' : 'cheer2'; else pose = 'shift';
    } else if (f.lag < 0) { if (time > -f.lag) f.lag = rand(); pose = flip2 ? 'cheer' : 'cheer2'; }
    else pose = state.bored >= 2 && i % 2 ? 'bored' : (beat + i * 5) % 26 < 5 ? 'shift' : 'stand';
    f.pose = pose; dress(f); const hop = pose === 'cheer' && !S0?.stale ? .35 : 0; f.mesh.position.y = hop; f.mesh.scale.set(f.size * (f.look % 2 && !f.chief ? -1 : 1), f.size, f.size);
  });
  awake = on && b > 0 && b < 6; if (awake !== wasAwake) { wasAwake = awake; redrawn.slice(0, 2).forEach((r) => (r.mesh.geometry = geometry(r.make()))); }
  guards.forEach((g, i) => { g.position.y = awake ? (beat + i) % 2 * .12 : 0; });

  // Smoke, cut fresh a few times a second
  smoke.forEach((m, i) => { const u = (Math.floor(time * 6) / 6 * .11 + i / 5) % 1; m.position.set(Math.sin(i * 2 + u * 3) * .9 + u * 3.4, 14 + u * 8, VZ - .5 - i * .1); m.scale.setScalar((.6 + u * 1.5) * (u > .82 ? (1 - u) / .18 : 1)); m.visible = !on || T < BLAST; });

  // The sky's targets
  marks.forEach((m, i) => {
    const [x, y] = MARK[m.t], home = upright ? -x * .5 : x, now = on && S0!.hits === i, hitAt = 1.55, gone = i < state.next || (m.hit > 0 && !on); m.m.visible = !state.title && !gone && (i === state.next || now) && (state.view !== 'game' || on); if (!m.m.visible) return;
    const calmY = 15.6, u = now ? ease((b - .2) / 1) : 0; let px = home + (i === 2 ? 0 : Math.sin(time * .7) * .8), py = calmY + (y - 7 - calmY) * u + Math.sin(time * 1.7) * .25, r = 0; if (now && b > hitAt) { const v = b - hitAt; px += Math.sign(home) * v * 9; py += v * 7 - v * v * 3.2; r = -Math.sign(home) * Math.floor(v * 10) * .7; }
    m.m.geometry = beat % 4 < 2 ? m.a : m.b; m.m.position.set(px, py, VZ + 5); m.m.rotation.z = r; if (now && b > hitAt && m.hit !== fired && held === null) { m.hit = fired; burst(home, y - 7, VZ + 7, 60, 9); }
  });

  // Everything fed goes in, then comes out
  const showing = on && T < 7; thrown.forEach((m, g) => {
    m.visible = showing && (S0!.fed.length > 0 || big); if (!m.visible) return; const fed = S0!.fed.filter((f) => f.kind === goods[g]), n = THROWN / 4;
    for (let i = 0; i < n; i++) {
      let s = 0, x = 0, y = 0, z = VZ + 2, r = 0; const f = fed[i % Math.max(1, fed.length)];
      if (f) {
        if (T < BLAST) { if (i < fed.length) { const u = ease((T - .1 - spot(i, g) * .45) / .85); x = f.x * (1 - u); z = f.z + (VZ - f.z) * u; y = .1 + u * 14 + Math.sin(u * Math.PI) * 5; s = u >= 1 ? 0 : 1; r = Math.floor(u * 9) * .7; } }
        else { const v = Math.floor((b - spot(i, g + 4) * 2.3) * 24) / 24; if (v > 0) { const q = spot(i, g + 8) * 2 - 1, a = Math.sign(q) * (.16 + Math.abs(q) * (big ? 1 : .85)), p = 17 + spot(i, g + 12) * 13; x = Math.sin(a) * p * v * .74; y = 14 + Math.cos(a) * p * v * 1.15 - 4.6 * v * v; z = VZ + 2 + spot(i, g + 16) * 9 * v; s = y < 0 ? 0 : 1.15 + spot(i, 3) * .8; r = Math.floor(v * 9) * (spot(i, 5) - .5) * 2.2; } }
      }
      s *= sizes[goods[g]]; m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(ZX, r), S.set(s, s, s)));
    } m.instanceMatrix.needsUpdate = true;
  });

  // Chips fly when the knife slips; ash drifts down after
  for (let i = 0; i < CHIPS; i++) { const c = chipList[i]; let s = 0; if (c && c.t < 1.1) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy -= 13 * dt; s = c.y < 0 ? 0 : c.s; } M.compose(P.set(c?.x ?? 0, c?.y ?? 0, c?.z ?? 0), Q.setFromAxisAngle(ZX, Math.floor((c?.t ?? 0) * 12) * (c?.vx ?? 0)), S.set(s, s, s)); chips.setMatrixAt(i, M); } chips.instanceMatrix.needsUpdate = true;
  ash.visible = on && b > 3.4; if (ash.visible) { const v = Math.floor((b - 3.4) * 10) / 10; for (let i = 0; i < ASH; i++) { const y = 34 + spot(i, 1) * 22 - v * (6.5 + spot(i, 2) * 4), s = y < .2 ? 0 : .5 + spot(i, 3) * .9; ash.setMatrixAt(i, M.compose(P.set((spot(i, 4) - .5) * 52 + Math.sin(v * 2 + i) * .6, y, (spot(i, 5) - .5) * 32), Q.setFromAxisAngle(ZX, v * 3 + i), S.set(s, s, s))); } ash.instanceMatrix.needsUpdate = true; }

  renderer.info.reset(); press.pull(renderer, scene, camera);
}

/* ------------------------------------------------------------ go */
resize(); frame(); Object.assign(eye, want); light();
([['corn', 0], ['hen', 1], ['corn', 2]] as [Good, number][]).forEach(([k, i]) => plant(i, k, true)); setStage(state.stage, true); paint();
if (query.has('go')) start();
let last = performance.now(), frames = 0; let slowest: number[] = [];
renderer.setAnimationLoop((t) => { const dt = Math.min(.05, (t - last) / 1000); if (t > last) slowest.push(t - last); last = t; frames++; draw(dt); });
const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
Object.assign(window, { __art: {
  card: info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'unknown', state, erupt, show: () => !!show, hint,
  hold(t: number | null) { if (t !== null && !show) { for (const p of plots) if (p.kind) p.step = 3; erupt(false); } held = t; if (t === null && show) show.at = -1e3; },
  stage: (n: Stage) => setStage(n, true), faces(on: boolean) { state.faces = on; setStage(state.stage, true); }, night(on: boolean) { state.night = on; nightNow = on ? 1 : 0; light(); paint(); }, print(n: number) { state.rough = n; }, view(v: View) { state.view = v; frame(); Object.assign(eye, want); }, fill() { (['corn', 'hen', 'corn', 'goat', 'chair', 'goat'] as Good[]).forEach((k, i) => plant(i, k, true)); }, mood(n: number) { state.bored = n; },
  async sample(s: number) { frames = 0; slowest = []; const a = performance.now(); await new Promise((r) => setTimeout(r, s * 1000)); slowest.sort((x, y) => y - x); return { fps: frames / ((performance.now() - a) / 1000), slowest1in100: 1000 / (slowest[Math.floor(slowest.length / 100)] ?? 1), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
} });
