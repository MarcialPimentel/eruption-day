import * as THREE from 'three';
import * as R from '../core/rules';
import { theme } from '../theme';
import { app } from './app';
import { benchAt, climbHeight, climbY, HAY, HELPER, landingAt, PEN, plotAt, spotAt, TILE, VOLCANO as V } from './layout';
import { GOAL_NAMES } from './hud';
import { height as heightText } from './format';

const C = (c: string) => new THREE.Color(c);
const lit = (c: string) => new THREE.MeshLambertMaterial({ color: c });
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Joins simple shapes, each with its own color, into one that can be drawn many times at once. */
function shape(...parts: [THREE.BufferGeometry, string][]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  for (const [g0, c] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, color = C(c);
    pos.push(...(g.getAttribute('position').array as Float32Array)); nor.push(...(g.getAttribute('normal').array as Float32Array));
    for (let i = 0; i < g.getAttribute('position').count; i++) col.push(color.r, color.g, color.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const ball = (r: number, x = 0, y = 0, z = 0) => new THREE.IcosahedronGeometry(r, 1).translate(x, y, z);
const tube = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 6) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);

export function makeWorld(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
  scene.background = C(theme.sky[0]);
  scene.add(camera, new THREE.HemisphereLight('#ffffff', '#b9a98c', 2.3));
  const sun = new THREE.DirectionalLight('#fff3d9', 1.7); sun.position.set(12, 25, 16); scene.add(sun);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };

  add(new THREE.CircleGeometry(160, 48).rotateX(-Math.PI / 2), lit(theme.sea), 0, -0.9, 0);
  add(new THREE.CylinderGeometry(16.4, 17.4, 0.7, 48), lit(theme.sand), 0, -0.62, -4);
  add(new THREE.CylinderGeometry(15.2, 15.8, 0.6, 48), lit(theme.grass), 0, -0.32, -4);
  const mountain = add(new THREE.CylinderGeometry(V.crater, V.base, V.height, 20, 1, true), lit(theme.rock), V.x, V.height / 2, V.z);
  const lava = add(new THREE.CircleGeometry(V.crater, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: theme.lava }), V.x, V.height - 0.35, V.z);
  const treeAt = [[-8, -6], [-10, -2], [8, -6], [10.5, -3], [-8.5, 2], [9, 2], [-11.5, -8], [11.5, -9], [-7.6, 6], [8, 6.5]];
  const trees = new THREE.InstancedMesh(shape([tube(0.14, 0.2, 1, 0, 0.5), theme.trunk], [new THREE.ConeGeometry(0.9, 2, 7).translate(0, 1.8, 0), theme.leaf]), new THREE.MeshLambertMaterial({ vertexColors: true }), treeAt.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s3 = new THREE.Vector3();
  treeAt.forEach(([x, z], i) => trees.setMatrixAt(i, m4.makeTranslation(x, 0, z))); scene.add(trees);

  // Things you can count. Each kind is one mesh drawn many times.
  const many = (geometry: THREE.BufferGeometry, max: number) => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), max);
    mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
    let n = 0;
    return {
      start() { n = 0; },
      put(x: number, y: number, z: number, size = 1, turn = 0, tall = size) { if (n < max) mesh.setMatrixAt(n++, m4.compose(v.set(x, y, z), q.setFromAxisAngle(up, turn), s3.set(size, tall, size))); },
      end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
    };
  };
  const stalk = many(shape([tube(0.06, 0.09, 0.8, 0, 0.4), theme.stalk], [box(0.34, 0.05, 0.08, 0, 0.45), theme.stalk]), 200);
  const cob = many(shape([tube(0.1, 0.13, 0.42, 0, 0.21), theme.corn]), 4000);
  const egg = many(shape([new THREE.SphereGeometry(0.25, 8, 6).scale(1, 1.3, 1).translate(0, 0.3, 0), theme.egg]), 120);
  const chicken = many(shape([ball(0.24, 0, 0.3), theme.chicken], [ball(0.14, 0, 0.55, 0.16), theme.chicken], [box(0.06, 0.12, 0.12, 0, 0.7, 0.16), theme.comb], [box(0.08, 0.06, 0.12, 0, 0.53, 0.33), theme.corn]), 3000);
  const legs = (c: string): [THREE.BufferGeometry, string][] => [[-0.2, -0.35], [0.2, -0.35], [-0.2, 0.35], [0.2, 0.35]].map(([x, z]) => [box(0.13, 0.4, 0.13, x, 0.2, z), c]);
  const calf = many(shape([box(0.55, 0.45, 0.95, 0, 0.6), theme.calf], [box(0.36, 0.36, 0.36, 0, 0.85, 0.6), theme.calf], ...legs(theme.calf)), 60);
  const cow = many(shape([box(0.7, 0.6, 1.2, 0, 0.7), theme.cow], [box(0.72, 0.3, 0.45, 0, 0.8, -0.1), theme.patch], [box(0.42, 0.42, 0.42, 0, 1, 0.75), theme.cow], [box(0.3, 0.2, 0.1, 0, 0.92, 1), theme.patch], ...legs(theme.cow)), 1500);
  const goat = many(shape([box(0.4, 0.42, 0.75, 0, 0.55), theme.goat], [box(0.28, 0.32, 0.3, 0, 0.88, 0.45), theme.goat], [box(0.05, 0.26, 0.05, -0.09, 1.14, 0.38), theme.horn], [box(0.05, 0.26, 0.05, 0.09, 1.14, 0.38), theme.horn], [box(0.08, 0.16, 0.05, 0, 0.68, 0.6), theme.horn], ...legs(theme.goat)), 1500);
  const fence = many(shape([box(0.09, 0.42, 0.09, 0, 0.21), theme.fence], [box(0.62, 0.07, 0.05, 0.3, 0.3), theme.fence]), 60);
  const crate = many(shape([ball(0.42, 0, 0.42), theme.drop], [tube(0.12, 0.16, 0.5, 0, 0.75), theme.corn]), 20);
  const hay = many(shape([box(0.95, 0.5, 0.6, 0, 0.25), theme.hay]), 40);
  const dot = many(shape([ball(0.13), theme.corn]), 200);
  const villager = many(shape([tube(0.2, 0.36, 0.8, 0, 0.4, 0, 7), theme.ashBody], [ball(0.28, 0, 1), theme.ashHead], [box(0.08, 0.08, 0.06, -0.1, 1.03, 0.25), theme.ember], [box(0.08, 0.08, 0.06, 0.1, 1.03, 0.25), theme.ember]), 20);
  const spark = many(shape([ball(0.55), theme.lava]), 260);
  const puff = many(shape([ball(0.9), theme.smoke]), 80);
  const all = [stalk, cob, egg, chicken, calf, cow, goat, fence, crate, hay, dot, villager, spark, puff];
  const BODY = { farm: cob, coop: chicken, pasture: cow, goat }, SCALE = { farm: 0.9, coop: 0.72, pasture: 0.5, goat: 0.55 };
  /** Every tenth thing is drawn as a giant, once that upgrade is bought. */
  const big = (j: number) => (app.g.up.giants && (j + 1) % app.T.giantEvery === 0 ? 2 : 1);
  const landed = new Map<number, number>();

  const tiles = Array.from({ length: R.PLOTS }, (_, i) => { const p = plotAt(i); return add(new THREE.BoxGeometry(TILE, 0.16, TILE), lit(theme.tileEmpty), p.x, 0, p.z); });
  const shades = { empty: C(theme.tileEmpty), used: C(theme.tile), full: C(theme.tileFull), pick: C(theme.tilePick) };

  // The sky: goals sit at their own height on the climb.
  const column = add(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: theme.lava }), V.x, V.height - 0.5, V.z);
  const heart = add(new THREE.CylinderGeometry(0.55, 0.55, 1, 10, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: theme.lavaHot, side: THREE.BackSide }), V.x, V.height - 0.5, V.z);
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: theme.cloud }), 60);
  for (let i = 0; i < 60; i++) {
    const group = Math.floor(i / 5), side = group % 2 ? 1 : -1, x = side * (4 + noise(group) * 14), y = climbY(700) + noise(group + 40) * 16;
    clouds.setMatrixAt(i, m4.compose(v.set(x + (i % 5) * 1.3 - 2.6, y + noise(i) * 0.7, V.z - 3 - noise(group + 9) * 14), q.identity(), s3.setScalar(0.9 + noise(i + 5) * 0.9)));
  }
  clouds.frustumCulled = false; scene.add(clouds);
  const starAt = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) starAt.set([(noise(i) - 0.5) * 120, climbY(40000) + noise(i + 700) * 145, V.z - 25 - noise(i + 90) * 30], i * 3);
  const starPoints = new THREE.BufferGeometry(); starPoints.setAttribute('position', new THREE.BufferAttribute(starAt, 3));
  const starSkin = new THREE.PointsMaterial({ color: '#ffffff', size: 0.35, transparent: true }); scene.add(new THREE.Points(starPoints, starSkin));

  const moon = new THREE.Group(); camera.add(moon);
  const flat = (c: string) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 });
  moon.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), flat(theme.moon)));
  for (const [x, y, r] of [[-0.35, 0.3, 0.2], [0.3, 0.45, 0.13], [0.25, -0.2, 0.24], [-0.4, -0.35, 0.12]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 14), flat(theme.crater)); c.position.set(x, y, Math.sqrt(1 - x * x - y * y) + 0.02); c.lookAt(c.position.clone().multiplyScalar(2)); moon.add(c); }
  // Once the Moon has been hit, it stays behind as a landmark and the last planet takes its place in the corner.
  const planet = (main: string, dark: string) => {
    const o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), flat(main)));
    for (const [y, r] of [[0.45, 0.07], [0.05, 0.1], [-0.4, 0.06]]) { const band = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(1 - y * y), r, 6, 30).rotateX(Math.PI / 2), flat(dark)); band.position.y = y; o.add(band); }
    return o;
  };
  const neptune = planet(theme.neptune, theme.neptuneDark), mars = planet(theme.mars, theme.marsDark); camera.add(neptune); scene.add(mars);

  function sign(words: string, back: string) {
    const c = document.createElement('canvas'), x = c.getContext('2d')!, font = `700 44px ${theme.font}`;
    x.font = font; const w = Math.ceil(x.measureText(words).width) + 44; c.width = w; c.height = 96; x.font = font;
    x.fillStyle = back; x.beginPath(); x.roundRect(0, 8, w, 80, 20); x.fill(); x.fillStyle = theme.ink; x.textBaseline = 'middle'; x.fillText(words, 22, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); o.userData.wide = w / 80; o.center.set(0, 0.5); scene.add(o); return o;
  }
  const free = (o: THREE.Sprite) => { scene.remove(o); o.material.map?.dispose(); o.material.dispose(); };
  let signs: THREE.Sprite[] = [], signed = '', flag: THREE.Sprite | null = null, flagged = -1;
  function updateSigns() {
    const here = [0, 1, 2, 3, 4], key = here.map((i) => R.goalHeight(app.T, i)).join();
    if (key !== signed) { signed = key; signs.forEach(free); signs = here.map((i) => { const o = sign(`${GOAL_NAMES[i]} · ${heightText(R.goalHeight(app.T, i))}`, theme.paper); o.position.set(1.6, climbY(R.goalHeight(app.T, i)), V.z); return o; }); }
    const best = app.show ? app.show.report.before : app.g.best;
    if (best !== flagged) { flagged = best; if (flag) free(flag); flag = best > 0 ? sign(`🚩 Best ${heightText(best)}`, theme.lavaHot) : null; if (flag) { flag.center.set(1, 0.5); flag.position.set(-1.2, climbY(best), V.z); } }
  }

  // Camera: far enough back that the whole island fits any screen.
  const home = new THREE.Vector3(), look = new THREE.Vector3(0, 0, -2), dir = new THREE.Vector3(0, 0.86, 0.72).normalize();
  let width = 0, tall = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === tall)) return;
    width = w; tall = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const fits = [[-5.8, 0, 8.4], [5.8, 0, 8.4], [-5.8, 0, -4.8], [5.8, 0, -4.8], [0, V.height + 0.6, V.z]], room = 1 - 128 / h;
    for (const z of [3, 2, 1, 0, -1, -2, -3, -4]) for (let d = 16; d < 90; d += 0.5) {
      look.set(0, 0, z); home.copy(look).addScaledVector(dir, d); camera.position.copy(home); camera.lookAt(look); camera.updateMatrixWorld();
      if (fits.every(([x, y, zz]) => { v.set(x, y, zz).project(camera); return Math.abs(v.x) < 0.98 && v.y > -0.93 && v.y < room; })) {
        if (d < best.d) best = { d, z }; break;
      }
    }
    look.set(0, 0, best.z); home.copy(look).addScaledVector(dir, best.d); best = { d: 90, z: 0 };
  }
  let best = { d: 90, z: 0 };

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), hit = new THREE.Vector3();
  function ground(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera);
    return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  function screen(x: number, z: number) {
    const b = canvas.getBoundingClientRect(); v.set(x, 0.2, z).project(camera);
    return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height };
  }

  const pileAt = (kind: R.Kind, i: number, t: number) => {
    if (kind === 'farm') return { x: -0.5 + (i % 10) * 0.21, y: 0.1 + Math.floor(i / 30) * 0.2, z: -1.45 + (Math.floor(i / 10) % 3) * 0.28, turn: 0 };
    const slow = t * 0.35 + noise(i + 3) * 9, turn = Math.sin(slow) * 1.6 + noise(i) * 6;
    return { x: -0.55 + noise(i * 3 + 1) * 1.95 + Math.sin(slow) * 0.12, y: 0.08 + (kind === 'coop' ? Math.abs(Math.sin(t * 5 + i)) * 0.05 : 0), z: -1.5 + noise(i * 7 + 2) * 0.95 + Math.cos(slow) * 0.08, turn };
  };
  const slope = (x: number, z: number) => { const r = Math.hypot(x - V.x, z - V.z); return r >= V.base ? 0.05 : ((V.base - Math.max(r, V.crater)) / (V.base - V.crater)) * V.height; };

  /** Draws one frame. During a show, `run` is how far everyone has run (0 to 1) and `tip` is the top of the eruption in meters. */
  function draw(t: number, stage: { run: number; tip: number; rise: number; hit: number } | null) {
    resize(); updateSigns();
    const { g, T } = app;
    all.forEach((o) => o.start());
    g.plots.forEach((p, i) => {
      const o = plotAt(i), tile = tiles[i].material as THREE.MeshLambertMaterial, full = p && R.isFull(g, T, p);
      const can = app.picked && R.canPlace(g, T, app.picked, i) && !stage;
      tile.color.copy(can ? shades.pick : full ? shades.full : p ? shades.used : shades.empty);
      tiles[i].position.y = can ? 0.06 + Math.sin(t * 5) * 0.05 : 0;
      if (!p) return;
      p.spots.forEach((s, j) => {
        const at = spotAt(p.kind, j), x = o.x + at.x, z = o.z + at.z, ready = s >= 1 && !full, bounce = ready ? Math.abs(Math.sin(t * 4 + j)) * 0.07 : 0;
        if (p.kind === 'farm') { stalk.put(x, 0.08, z, 0.9, j, 0.25 + s * 0.85); if (s >= 1) cob.put(x, 0.62 + bounce, z, 1.35); }
        else if (p.kind === 'coop') { if (s > 0.15) egg.put(x, 0.08 + bounce, z, 0.35 + s * 0.8); if (ready) dot.put(x, 0.95 + bounce, z); }
        else if (p.kind === 'goat') { if (app.carry?.what === 'goat' && app.carry.plot === i && app.carry.spot === j) return; goat.put(x, 0.08 + bounce, z, 0.25 + s * 0.35, noise(j + i) * 6); if (ready) dot.put(x, 1.05 + bounce, z); }
        else { calf.put(x, 0.08 + bounce, z, 0.35 + s * 0.4, 0); if (ready) dot.put(x, 1.15 + bounce, z, 1.2); }
      });
      if (p.kind === 'pasture') hay.put(o.x + HAY.x, 0.08, o.z + HAY.z, 1);
      if (p.kind === 'goat') for (let j = 0; j < 5; j++) fence.put(o.x - 1.5 + j * 0.62, 0.08, o.z + PEN, 1);
      if (!stage) for (let j = 0; j < p.pile; j++) { const at = pileAt(p.kind, j, t); BODY[p.kind].put(o.x + at.x, at.y, o.z + at.z, SCALE[p.kind] * big(j), at.turn); }
      const held = app.carry?.what === 'helper' && app.carry.from === i;
      if (!p.helper && R.helpAt(g, T, i) > 0) villager.put(o.x + HELPER.x, 0.08 + (p.effort > 0 && !full ? Math.abs(Math.sin(t * 6 + i)) * 0.1 : 0), o.z + HELPER.z, 0.5);
      if (p.helper && !held) villager.put(o.x + HELPER.x, 0.08 + (p.effort > 0 && !full ? Math.abs(Math.sin(t * 9)) * 0.16 : 0), o.z + HELPER.z, 0.95);
    });
    const waiting = R.freeHelpers(g) - (app.carry?.what === 'helper' && app.carry.from === null ? 1 : 0);
    for (let i = 0; i < waiting; i++) { const b = benchAt(i); villager.put(b.x, app.done.has('helper') ? 0 : Math.abs(Math.sin(t * 3)) * 0.25, b.z, 1.1); }
    if (app.carry?.what === 'helper') villager.put(app.pointer.x, 0.6, app.pointer.z, 1.2);
    if (app.carry?.what === 'goat') goat.put(app.pointer.x, 0.5 + Math.sin(t * 14) * 0.05, app.pointer.z, 0.75);
    // Things in orbit circle the crater, and what they drop lands on the beach.
    if (!stage) for (let i = 0; i < g.orbit; i++) { const a = i * 2.4 + t * (0.25 + noise(i) * 0.2), r = 2.6 + noise(i + 4) * 2.4, k = R.KINDS[i % 3]; BODY[k].put(V.x + Math.cos(a) * r, V.height + 0.2 + noise(i + 8) * 1.6, V.z + Math.sin(a) * r * 0.6, SCALE[k] * 0.8, t + i); }
    for (const d of [...landed.keys()]) if (!g.drops.includes(d)) landed.delete(d);
    if (!stage) for (const d of g.drops) { if (!landed.has(d)) landed.set(d, t); const l = landingAt(d), fall = clamp(1 - (t - landed.get(d)!) / 0.7); crate.put(l.x, 0.05 + fall * fall * 14 + (fall ? 0 : Math.abs(Math.sin(t * 4 + d)) * 0.12), l.z, 1, t + d); }
    if (app.carry?.what === 'hay') hay.put(app.pointer.x, 0.8, app.pointer.z, 0.7);

    const tipY = stage ? climbY(stage.tip) : 0, rise = stage?.rise ?? 0;
    column.visible = heart.visible = rise > 0;
    if (stage && stage.run < 1) for (const f of app.show!.from) {
      const o = plotAt(f.plot);
      for (let j = 0; j < f.n + f.spots.length; j++) {
        const at = j < f.n ? pileAt(f.kind, j, 0) : spotAt(f.kind, f.spots[j - f.n]), p = clamp(stage.run * 1.6 - noise(j + f.plot * 31) * 0.6), e = p * p * (2 - p);
        if (p >= 1) continue;
        const x = o.x + at.x + (V.x - o.x - at.x) * e + Math.sin(p * 9 + j) * 0.35 * (1 - e), z = o.z + at.z + (V.z - o.z - at.z) * e;
        BODY[f.kind].put(x, slope(x, z) + Math.abs(Math.sin(t * 12 + j)) * 0.4 * (p > 0 ? 1 : 0), z, SCALE[f.kind] * 1.15 * big(j), Math.PI);
      }
    }
    if (stage && rise > 0) {
      const thick = 1.05 + Math.sin(t * 30) * 0.06, tall = Math.max(0.1, tipY - V.height + 0.5);
      column.scale.set(thick, tall, thick); heart.scale.set(thick * 1.4, tall, thick * 1.4);
      for (let i = 0; i < 26; i++) { const a = noise(i) * 6.28 + t * 2, r = 0.5 + noise(i + 60) * 1.6; spark.put(V.x + Math.cos(a) * r, tipY + (noise(i + 20) - 0.6) * 2.2, V.z + Math.sin(a) * r, 0.6 + noise(i + 30) * 1.1); }
      for (let i = 0; i < 18; i++) { const a = noise(i + 7) * 6.28 - t, r = 1.4 + noise(i + 2) * 1.5; puff.put(V.x + Math.cos(a) * r, tipY - 1.5 - noise(i + 3) * 4, V.z + Math.sin(a) * r, 0.5 + noise(i + 8) * 0.8); }
      const flung = app.show!.from; // what you fed rides the top
      for (let i = 0; i < 24; i++) { const f = flung[i % flung.length], a = noise(i + 11) * 6.28 + t * 1.3, r = 1.8 + noise(i + 12) * 1.6; BODY[f.kind].put(V.x + Math.cos(a) * r, tipY + Math.sin(t * 2 + i) * 1.2, V.z + Math.sin(a) * r, SCALE[f.kind] * 1.5 * big(i), t * 4 + i); }
    }
    if (stage?.hit) for (let i = 0; i < 90; i++) { const a = noise(i) * 6.28, r = (2 + noise(i + 50) * 9) * stage.hit; spark.put(V.x + Math.cos(a) * r, tipY + 1 + Math.sin(a) * r * 0.7 + r * 0.3, V.z + 3 + noise(i + 5) * 3, 0.35 + noise(i + 6) * 0.6); }
    if (stage && stage.run > 0.7 && !rise) { mountain.position.x = V.x + Math.sin(t * 60) * 0.06; } else mountain.position.x = V.x;
    lava.scale.setScalar(1 + (g.plots.length && !stage ? Math.sin(t * 2) * 0.03 : 0.05));
    all.forEach((o) => o.end());

    // The camera leaves the island with the eruption, and comes back after.
    const follow = ease(clamp(rise * 2.5)), y = Math.max(tipY, V.height);
    const shake = rise > 0 && rise < 0.25 ? Math.sin(t * 70) * 0.12 : 0;
    camera.position.set(home.x + shake, home.y + (y - 0.5 - home.y) * follow, home.z + (V.z + 26 - home.z) * follow);
    v.set(look.x, look.y + (y - 0.5 - look.y) * follow, look.z + (V.z - look.z) * follow); camera.lookAt(v); camera.updateMatrixWorld();
    const room = 26 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect - 1.8;
    // Which place is ahead: the one this eruption was aiming at, so the Moon is still there while it's being hit.
    const passed = app.show ? g.goals - app.show.report.newGoals.length : g.goals, ahead = passed > R.MOON && !T.moonEnds ? R.PLANET : R.MOON;
    for (const o of flag ? [...signs, flag] : signs) { const at = signs.indexOf(o); o.visible = follow > 0.3 && at < ahead; const k = Math.min(1, room / o.userData.wide); o.scale.set(o.userData.wide * k, 1.2 * k, 1); }

    const altitude = follow * climbHeight(y), moonAt = climbY(R.goalHeight(T, R.MOON)), end = climbY(R.goalHeight(T, ahead)), climbed = clamp((climbY(altitude) - V.height) / (end - V.height)), part = clamp((climbY(altitude) - V.height) / (moonAt - V.height));
    const stops = [0, 0.32, 0.5, 0.62, 1]; let i = 0; while (i < 3 && part > stops[i + 1]) i++;
    (scene.background as THREE.Color).copy(C(theme.sky[i])).lerp(C(theme.sky[i + 1]), clamp((part - stops[i]) / (stops[i + 1] - stops[i])));
    starSkin.opacity = clamp((part - 0.45) * 5);
    // The Moon hangs in the corner from the start, and grows as you climb.
    const half = Math.tan((camera.fov * Math.PI) / 360), near = climbed ** 3, far = 13 + 13 * near, r = 0.4 + 4.6 * near;
    const goal = ahead === R.MOON ? moon : neptune;
    neptune.visible = ahead !== R.MOON;
    if (moon.parent !== (ahead === R.MOON ? camera : scene)) (ahead === R.MOON ? camera : scene).add(moon);
    if (ahead !== R.MOON) { moon.scale.setScalar(2.6); moon.position.set(-5.2, moonAt + 1, V.z - 6); }
    mars.scale.setScalar(2.4); mars.position.set(5, climbY(R.goalHeight(T, 4)) + 2.2, V.z - 6);
    goal.scale.setScalar(r * (1 - (stage?.hit ?? 0) * 0.12));
    const cornerX = far * half * camera.aspect * 0.72, cornerY = far * half * (1 - 230 / Math.max(tall, 400));
    goal.position.set(cornerX * (1 - near) + (stage?.hit ? Math.sin(t * 50) * 0.25 * (1 - stage.hit) : 0), cornerY * (1 - near) + (r + 0.9) * near, -far);
    renderer.render(scene, camera);
  }
  return { draw, ground, screen };
}
