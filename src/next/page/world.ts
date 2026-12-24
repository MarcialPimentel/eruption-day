/** Draws the new game in plain shapes. Stand-ins only: art direction is step 2. */
import * as THREE from 'three';
import * as R from '../rules';
import { height as heightText } from '../../game/format';
import { app, hangs, plotsNow } from './app';
import { beachZ, benchAt, climbHeight, climbY, FEED, HELPER, land, LINE, litterAt, mountain, plotAt, spotAt, TILE, useWide, type Mountain } from './layout';
import { look } from './look';
import { SKY } from './words';

const C = (c: string) => new THREE.Color(c), lit = (c: string) => new THREE.MeshLambertMaterial({ color: c });
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n)), ease = (t: number) => t * t * (3 - 2 * t);
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
type Part = [THREE.BufferGeometry, string];
/** Joins simple shapes, each with its own color, into one that can be drawn many times at once. */
function shape(...parts: Part[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  for (const [g0, c] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, color = C(c), at = g.getAttribute('position');
    pos.push(...(at.array as Float32Array)); nor.push(...(g.getAttribute('normal').array as Float32Array));
    for (let i = 0; i < at.count; i++) col.push(color.r, color.g, color.b);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const ball = (r: number, x = 0, y = 0, z = 0) => new THREE.IcosahedronGeometry(r, 1).translate(x, y, z);
const tube = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 8) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
const cone = (r: number, h: number, x = 0, y = 0, z = 0, n = 8) => new THREE.ConeGeometry(r, h, n).translate(x, y, z);

/** How big one of each looks in the pile, and the most drawn on one plot. The counts on screen are always the real ones. */
const SIZE: Record<R.Thing, number> = { corn: 0.9, chickens: 0.72, goats: 0.55, cows: 0.5, haystacks: 0.5, chairs: 0.6, balloons: 0.5, pianos: 0.6, barns: 0.5 };
const MOST: Record<R.Family, number> = { quick: 90, many: 36, light: 30, heavy: 18 };

/** The things in the sky, about 4 units wide, drawn where they hang. */
function skyThings(): THREE.Group[] {
  const vc = () => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: look.light, emissiveIntensity: 0.08 }), of = (...p: Part[]) => { const g = new THREE.Group(); g.add(new THREE.Mesh(shape(...p), vc())); return g; };
  const wing = (c: string): Part[] => [[box(2, 0.08, 0.9, -1.9), c], [box(2, 0.08, 0.9, 1.9), c]];
  const film = new THREE.Group(); film.add(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.25, 40), new THREE.MeshBasicMaterial({ color: look.film, transparent: true, opacity: 0.55 })));
  return [
    of(...[-1.4, 0, 1.4].flatMap((x, i): Part[] => [[tube(0.15, 0.2, 1, x, 0.2), look.trunk], [cone(0.9, 2, x, 1.5 + i * 0.2), look.leaf]])),
    of([new THREE.OctahedronGeometry(1.3).scale(0.8, 1.2, 0.1), look.kite], [box(0.05, 2.6, 0.05, 0, -2.4), look.ink], [box(0.5, 0.2, 0.05, 0, -2), look.corn], [box(0.5, 0.2, 0.05, 0, -2.8), look.corn]),
    of([ball(1.3), look.cloud], [ball(1, 1.5, -0.2), look.cloud], [ball(1, -1.5, -0.2), look.cloud], [ball(0.8, 0.6, 0.7), look.cloud]),
    of([cone(2.4, 2.6, 0, 0, 0, 6), look.rock], [cone(0.95, 1.05, 0, 0.85, 0, 6), look.cloud]),
    of([new THREE.CapsuleGeometry(0.45, 3.2, 4, 10).rotateZ(Math.PI / 2), look.cloud], [box(0.9, 0.08, 4.6), look.metal], [box(0.5, 1.1, 0.08, -1.8, 0.7), look.erupt], [box(2.6, 0.14, 0.95, 0.2, 0.1), look.panel]),
    of([ball(1.3, 0, 0.9), look.cloud], [tube(0.03, 0.03, 1.6, 0, -0.9), look.ink], [box(0.6, 0.5, 0.6, 0, -1.8), look.metal]),
    film,
    of([new THREE.CapsuleGeometry(0.5, 2.2, 4, 10).rotateZ(Math.PI / 2), look.metal], [tube(0.4, 0.4, 1.8, 0, 0, 0), look.metal], ...[-2.6, 2.6].flatMap((x): Part[] => [[box(1.1, 2.1, 0.06, x, 1.2), look.panel], [box(1.1, 2.1, 0.06, x, -1.2), look.panel]])),
    of([ball(0.75), look.glove], ...[-0.55, -0.18, 0.18, 0.55].map((x): Part => [new THREE.CapsuleGeometry(0.17, 0.8, 3, 8).translate(x, 1, 0), look.glove]), [new THREE.CapsuleGeometry(0.17, 0.6, 3, 8).rotateZ(1).translate(-0.9, 0.2, 0), look.glove], [tube(0.6, 0.65, 0.5, 0, -0.9), look.erupt]),
    of([tube(0.55, 0.55, 2, 0, 0, 0), look.metal], [cone(0.8, 0.6, 0, -1.3), look.ink], ...wing(look.panel)),
  ];
}

export interface Stage { run: number; tip: number; rise: number; hit: number; big: boolean }
export function makeWorld(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 500);
  scene.background = C(look.sky[0]);
  scene.add(camera, new THREE.HemisphereLight(look.light, look.bounce, 2.3));
  const sun = new THREE.DirectionalLight(look.sun, 1.7); sun.position.set(12, 25, 16); scene.add(sun);
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M) => { const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  add(new THREE.CircleGeometry(260, 48).rotateX(-Math.PI / 2), lit(look.sea)).position.y = -0.9;
  const sand = add(new THREE.BufferGeometry(), lit(look.sand)), grass = add(new THREE.BufferGeometry(), lit(look.grass));
  const rock = add(new THREE.CylinderGeometry(1.1, 4.7, 6.6, 20, 1, true), lit(look.rock)), lava = add(new THREE.CircleGeometry(1.1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: look.lava }));

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s3 = new THREE.Vector3();
  const all: { start(): void; end(): void }[] = [];
  const many = (geometry: THREE.BufferGeometry, max: number) => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), max);
    mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
    let n = 0;
    const o = {
      start() { n = 0; }, end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
      put(x: number, y: number, z: number, size = 1, turn = 0, tall = size, wide = size) { if (n < max) mesh.setMatrixAt(n++, m4.compose(v.set(x, y, z), q.setFromAxisAngle(up, turn), s3.set(wide, tall, size))); },
    };
    all.push(o); return o;
  };
  const legs = (c: string, w = 0.2, d = 0.35, h = 0.4): Part[] => [[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z]) => [box(0.13, h, 0.13, x, h / 2, z), c]);
  const BODY: Record<R.Thing, ReturnType<typeof many>> = {
    corn: many(shape([tube(0.1, 0.13, 0.42, 0, 0.21, 0, 6), look.corn]), 2600),
    chickens: many(shape([ball(0.24, 0, 0.3), look.chicken], [ball(0.14, 0, 0.55, 0.16), look.chicken], [box(0.06, 0.12, 0.12, 0, 0.7, 0.16), look.comb], [box(0.08, 0.06, 0.12, 0, 0.53, 0.33), look.corn]), 1000),
    goats: many(shape([box(0.4, 0.42, 0.75, 0, 0.55), look.goat], [box(0.28, 0.32, 0.3, 0, 0.88, 0.45), look.goat], [box(0.05, 0.26, 0.05, -0.09, 1.14, 0.38), look.horn], [box(0.05, 0.26, 0.05, 0.09, 1.14, 0.38), look.horn], ...legs(look.goat)), 800),
    cows: many(shape([box(0.7, 0.6, 1.2, 0, 0.7), look.cow], [box(0.72, 0.3, 0.45, 0, 0.8, -0.1), look.patch], [box(0.42, 0.42, 0.42, 0, 1, 0.75), look.cow], [box(0.3, 0.2, 0.1, 0, 0.92, 1), look.patch], ...legs(look.cow)), 500),
    haystacks: many(shape([tube(0.42, 0.5, 0.5, 0, 0.25), look.hay], [cone(0.5, 0.5, 0, 0.72), look.hay]), 2600),
    chairs: many(shape([box(0.5, 0.08, 0.5, 0, 0.45), look.chair], [box(0.5, 0.6, 0.08, 0, 0.8, -0.22), look.chair], ...legs(look.chair, 0.19, 0.19, 0.44)), 1000),
    balloons: many(shape([ball(0.55, 0, 1.35), look.balloon], [box(0.32, 0.26, 0.32, 0, 0.35), look.basket], [box(0.03, 0.5, 0.03, -0.14, 0.7), look.ink], [box(0.03, 0.5, 0.03, 0.14, 0.7), look.ink]), 800),
    pianos: many(shape([box(1.3, 0.35, 1, 0, 0.75), look.piano], [box(1.2, 0.08, 0.3, 0, 0.7, 0.6), look.keys], [box(1.2, 0.05, 0.9, -0.1, 1.2, -0.1), look.piano], ...legs(look.piano, 0.5, 0.35, 0.6)), 400),
    barns: many(shape([box(1.1, 0.8, 1.2, 0, 0.4), look.barn], [new THREE.CylinderGeometry(0.75, 0.75, 1.3, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.98, 0), look.roof], [box(0.4, 0.5, 0.05, 0, 0.25, 0.6), look.patch]), 500),
  };
  const stalk = many(shape([tube(0.06, 0.09, 0.8, 0, 0.4, 0, 6), look.stalk], [box(0.34, 0.05, 0.08, 0, 0.45), look.stalk]), 220), egg = many(shape([new THREE.SphereGeometry(0.25, 8, 6).scale(1, 1.3, 1).translate(0, 0.3, 0), look.egg]), 140);
  const fence = many(shape([box(0.09, 0.42, 0.09, 0, 0.21), look.fence], [box(0.62, 0.07, 0.05, 0.3, 0.3), look.fence]), 90), hay = many(shape([box(0.95, 0.5, 0.6, 0, 0.25), look.hay]), 40), planks = many(shape([box(1, 0.12, 0.25, 0, 0.06, -0.15), look.fence], [box(1, 0.12, 0.25, 0, 0.06, 0.15), look.basket], [box(1, 0.12, 0.25, 0, 0.18), look.fence]), 40);
  const dot = many(shape([ball(0.13), look.corn]), 260), bar = many(shape([box(1, 0.12, 0.12), look.skill]), 40), rail = many(shape([box(1, 0.1, 0.1), look.line]), 40);
  const body = (c: string, head: string): Part[] => [[tube(0.2, 0.36, 0.8, 0, 0.4, 0, 7), c], [ball(0.28, 0, 1), head], [box(0.08, 0.08, 0.06, -0.1, 1.03, 0.25), look.ember], [box(0.08, 0.08, 0.06, 0.1, 1.03, 0.25), look.ember]];
  const villager = many(shape(...body(look.ashBody, look.ashHead)), 40), chief = many(shape(...body(look.chief, look.ashHead), [cone(0.3, 0.55, 0, 1.45), look.chiefHat]), 2);
  const lump = many(shape([ball(0.4, 0, 0.3), look.soot], [ball(0.2, 0.3, 0.2, 0.2), look.ember]), 20), seed = many(shape([ball(0.3, 0, 0.3), look.seed], [cone(0.12, 0.5, 0, 0.75), look.stalk]), 20), find = many(shape([box(0.6, 0.5, 0.45, 0, 0.3), look.find], [box(0.66, 0.12, 0.5, 0, 0.58), look.corn]), 20);
  const spark = many(shape([ball(0.55), look.lava]), 420), puff = many(shape([ball(0.9), look.smoke]), 120), tree = many(shape([tube(0.14, 0.2, 1, 0, 0.5, 0, 6), look.trunk], [cone(0.9, 2, 0, 1.8, 0, 7), look.leaf]), 30);

  const tiles = Array.from({ length: app.N.start.mostPlots }, (_, i) => { const p = plotAt(i), o = add(new THREE.BoxGeometry(TILE, 0.16, TILE), lit(look.tileEmpty)); o.position.set(p.x, 0, p.z); return o; });
  const shades = { empty: C(look.tileEmpty), used: C(look.tile), full: C(look.tileFull), pick: C(look.tilePick) };

  const column = add(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: look.lava })), heart = add(new THREE.CylinderGeometry(0.55, 0.55, 1, 10, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: look.lavaHot, side: THREE.BackSide }));
  const cloudAt = (y: number, z: number) => { for (let i = 0; i < 60; i++) { const n = Math.floor(i / 5), side = n % 2 ? 1 : -1; clouds.setMatrixAt(i, m4.compose(v.set(side * (5 + noise(n) * 13) + (i % 5) * 1.3 - 2.6, y + noise(n + 40) * 14 + noise(i) * 0.7, z - 4 - noise(n + 9) * 14), q.identity(), s3.setScalar(0.9 + noise(i + 5) * 0.9))); } clouds.instanceMatrix.needsUpdate = true; };
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lit(look.cloud), 60); clouds.frustumCulled = false; scene.add(clouds);
  const stars = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) stars.set([(noise(i) - 0.5) * 130, noise(i + 700) * 120, -25 - noise(i + 90) * 30], i * 3);
  const starPoints = new THREE.BufferGeometry(); starPoints.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  const starSkin = new THREE.PointsMaterial({ color: look.star, size: 0.35, transparent: true }), starField = new THREE.Points(starPoints, starSkin); scene.add(starField);
  const things = skyThings(); things.forEach((o) => scene.add(o));
  // The next thing to hit also hangs in the corner of the view, so there's always something to look up at.
  const corner = skyThings(); corner.forEach((o) => camera.add(o));

  function sign(words: string, back: string) {
    const c = document.createElement('canvas'), x = c.getContext('2d')!, font = `700 44px ${look.font}`;
    x.font = font; const w = Math.ceil(x.measureText(words).width) + 44; c.width = w; c.height = 96; x.font = font;
    x.fillStyle = back; x.beginPath(); x.roundRect(0, 8, w, 80, 20); x.fill(); x.fillStyle = look.ink; x.textBaseline = 'middle'; x.fillText(words, 22, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); o.userData.wide = w / 80; scene.add(o); return o;
  }
  const free = (o: THREE.Sprite) => { scene.remove(o); o.material.map?.dispose(); o.material.dispose(); };
  let signs: THREE.Sprite[] = [], signed = '', flag: THREE.Sprite | null = null, flagged = -1;

  /** The island is rebuilt when land is bought or the mountain grows. */
  let M: Mountain = mountain(0), sizes = 0, shaped = '';
  const cape = (l: number, r: number, back: number, front: number, deep: number) => {
    const s = new THREE.Shape(), c = 5; s.moveTo(l + c, -front); s.lineTo(r - c, -front); s.quadraticCurveTo(r, -front, r, -front + c); s.lineTo(r, -back - c); s.quadraticCurveTo(r, -back, r - c, -back); s.lineTo(l + c, -back); s.quadraticCurveTo(l, -back, l, -back - c); s.lineTo(l, -front + c); s.quadraticCurveTo(l, -front, l + c, -front);
    return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
  };
  const beach = () => R.beachOpen(app.g, app.N);
  function island(plots: number) {
    const now = `${plots}|${sizes.toFixed(3)}|${beach()}`;
    if (now === shaped) return;
    const l = land(plots), left = Math.min(l.left - 2.2, -M.base - 1), right = Math.max(l.right + 2.2, M.base + 1), back = M.z - M.base - 1.5, front = l.front + 1.9;
    shaped = now; width = 0; // fit the camera again
    grass.geometry.dispose(); grass.geometry = cape(left, right, back, front, 0.6); grass.position.y = -0.62;
    sand.geometry.dispose(); sand.geometry = cape(left - 1.2, right + 1.2, back - 1, front + 2.8, 0.6); sand.position.y = -0.92 + 0.12;
    rock.scale.setScalar(M.base / 4.7); rock.position.set(M.x, M.height / 2, M.z); lava.scale.setScalar(M.crater / 1.1);
    const top = (m: number) => climbY(m, M.height);
    things.forEach((o, i) => { o.userData.y = top(app.N.sky[i]?.height ?? 1e12); o.userData.z = M.z; });
    cloudAt(top(700), M.z); starField.position.set(0, top(60000), M.z); signed = '';
  }

  // Camera: far enough back that everything to touch fits any screen. It eases when the island grows.
  const home = new THREE.Vector3(), aim = new THREE.Vector3(), atHome = new THREE.Vector3(), atAim = new THREE.Vector3(), dir = new THREE.Vector3(0, 0.95, 0.68).normalize();
  let width = 0, tall = 0, pixels = 20, first = true;
  function fit(plots: number) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === tall)) return;
    width = w; tall = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const l = land(plots), front = beach() ? beachZ(plots) + 1 : l.front + 1.6, room = 1 - (w > 760 ? 130 : 180) / h, x = (l.left + l.right) / 2;
    const points = [[l.left, 0, front], [l.right, 0, front], [l.left, 0, -4.8], [l.right, 0, -4.8], [M.x, M.height + 0.5, M.z]];
    let best = 200;
    for (let z = front - 1; z > -8; z -= 0.7) for (let d = 14; d < best; d += 0.5) {
      const look = v.set(x, 0, z).clone(); camera.position.copy(look).addScaledVector(dir, d); camera.lookAt(look); camera.updateMatrixWorld();
      if (points.every(([a, b, c]) => { v.set(a, b, c).project(camera); return Math.abs(v.x) < 0.98 && v.y > -0.95 && v.y < room; })) { best = d; aim.copy(look); home.copy(camera.position); break; }
    }
    pixels = (h / 2) / (Math.tan((camera.fov * Math.PI) / 360) * Math.max(best, 1));
    if (first) { atHome.copy(home); atAim.copy(aim); first = false; }
  }

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), hit = new THREE.Vector3();
  function ground(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera);
    return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  function screen(x: number, z: number) { const b = canvas.getBoundingClientRect(); v.set(x, 0.2, z).project(camera); return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height }; }

  const pileAt = (f: R.Family, i: number, t: number) => {
    if (f === 'quick') return { x: -0.5 + (i % 10) * 0.21, y: 0.1 + Math.floor(i / 30) * 0.2, z: -1.45 + (Math.floor(i / 10) % 3) * 0.28, turn: 0 };
    const slow = t * 0.35 + noise(i + 3) * 9, still = f === 'heavy' ? 0.25 : 1;
    return { x: -0.55 + noise(i * 3 + 1) * 1.95 + Math.sin(slow) * 0.12 * still, y: 0.08 + (f === 'light' ? 0.05 + Math.abs(Math.sin(t * 2 + i)) * 0.1 : Math.abs(Math.sin(t * 5 + i)) * 0.03), z: -1.5 + noise(i * 7 + 2) * 0.95 + Math.cos(slow) * 0.08 * still, turn: (Math.sin(slow) * 1.6 + noise(i) * 6) * still };
  };
  const slope = (x: number, z: number) => { const r = Math.hypot(x - M.x, z - M.z); return r >= M.base ? 0.05 : ((M.base - Math.max(r, M.crater)) / (M.base - M.crater)) * M.height; };
  const treeAt = [[-1, 0.2], [-1, 0.5], [1, 0.3], [1, 0.6], [-1, 0.85], [1, 0.9]];
  let before = 0;

  /** Draws one frame. During a show, `run` is how far everyone has run (0 to 1) and `tip` is the top of the eruption in meters. */
  function draw(t: number, stage: Stage | null) {
    const { g, N, show, carry, pointer } = app, plots = plotsNow(), dt = clamp(t - before, 0, 0.1); before = t;
    // The mountain grows once the Big One has played out.
    const grownTo = g.bigOnes - (show?.big && !show.pretend ? 1 : 0); sizes = Math.abs(grownTo - sizes) < 0.01 || first ? grownTo : sizes + (grownTo - sizes) * Math.min(1, dt * 2.5); M = mountain(sizes);
    if (useWide(canvas.clientWidth > canvas.clientHeight * 1.2)) { shaped = ''; first = true; }
    island(plots); fit(plots); atHome.lerp(home, Math.min(1, dt * 4)); atAim.lerp(aim, Math.min(1, dt * 4));
    const top = (m: number) => climbY(m, M.height), edge = land(plots);
    const heights = N.sky.map((_, i) => hangs(i));
    if (signed !== heights.join()) { signed = heights.join(); signs.forEach(free); signs = heights.map((h, i) => sign(`${SKY[i].icon} ${heightText(h)}`, look.paper)); flagged = -1; }
    const best = show ? show.before : g.best;
    if (best !== flagged) { flagged = best; if (flag) free(flag); flag = best > 0 ? sign(`🚩 Best ${heightText(best)}`, look.lavaHot) : null; }

    all.forEach((o) => o.start());
    treeAt.forEach(([side, k], i) => tree.put(side < 0 ? Math.min(edge.left, -M.base) - 1.1 : Math.max(edge.right, M.base) + 1.1, 0, M.z + (edge.front - M.z) * k, 0.8 + noise(i) * 0.4, i));
    tiles.forEach((o, i) => {
      o.visible = i < plots;
      if (i >= plots) return;
      const p = g.plots[i], c = o.material.color, can = !!app.picked && !show && p?.thing !== app.picked && (!p || !g.plots.includes(null));
      c.copy(can && !p ? shades.pick : p && R.isFull(g, N, p) ? shades.full : p ? shades.used : shades.empty); if (can && p) c.lerp(shades.pick, 0.35);
      o.position.y = can ? 0.06 + Math.sin(t * 5) * 0.05 : 0;
    });
    const helper = (i: number, x: number, z: number, y = 0, size = 0.95) => { villager.put(x, 0.08 + y, z, size); const s = g.villagers[i]?.skill ?? 0; rail.put(x, 1.55 * size + 0.1, z, 0.9, 0, 0.9, 0.8); if (s > 0.02) bar.put(x - 0.4 * (1 - s), 1.55 * size + 0.12, z + 0.03, 1, 0, 1, 0.8 * s); };
    g.plots.forEach((p, i) => {
      if (!p) return;
      const o = plotAt(i), f = R.family(N, p.thing), full = R.isFull(g, N, p), b = BODY[p.thing];
      p.spots.forEach((s, j) => {
        const at = spotAt(f, j, p.spots.length), x = o.x + at.x, z = o.z + at.z, ripe = s >= 1 && !full, bounce = ripe ? Math.abs(Math.sin(t * 4 + j)) * 0.08 : 0;
        if (carry?.what === 'lift' && carry.plot === i && carry.spot === j) return;
        if (p.thing === 'corn') { stalk.put(x, 0.08, z, 0.9, j, 0.25 + s * 0.85); if (s >= 1) b.put(x, 0.62 + bounce, z, 1.35); return; }
        if (p.thing === 'chickens') { if (s > 0.15) egg.put(x, 0.08 + bounce, z, 0.35 + s * 0.8); } else b.put(x, 0.08 + bounce, z, SIZE[p.thing] * (0.3 + s * (f === 'heavy' && p.spots.length === 1 ? 1.1 : 0.75)), f === 'light' ? noise(j + i) * 6 : 0);
        if (ripe && f !== 'quick') dot.put(x, (f === 'heavy' ? 1.25 : 1.05) + bounce, z);
      });
      if (f === 'heavy') (p.thing === 'cows' ? hay : planks).put(o.x + FEED.x, 0.08, o.z + FEED.z, 1);
      if (f === 'light') for (let j = 0; j < 5; j++) fence.put(o.x - 1.5 + j * 0.62, 0.08, o.z + LINE, 1);
      if (!stage) for (let j = 0, n = Math.min(p.pile, MOST[f]); j < n; j++) { const at = pileAt(f, j, t); b.put(o.x + at.x, at.y, o.z + at.z, SIZE[p.thing], at.turn); }
      if (p.villager !== null && !(carry?.what === 'villager' && carry.who === p.villager)) helper(p.villager, o.x + HELPER.x, o.z + HELPER.z, p.effort > 0 && !full && !stage ? Math.abs(Math.sin(t * 9)) * 0.16 : 0);
    });
    let seat = 0;
    if (!show?.big) for (const i of R.waiting(g)) { if (carry?.what === 'villager' && carry.who === i) { seat++; continue; } const b = benchAt(seat++, plots); helper(i, b.x, b.z, app.done.has('villager') ? 0 : Math.abs(Math.sin(t * 3)) * 0.25, 1.05); }
    if (carry?.what === 'villager') helper(carry.who, pointer.x, pointer.z, 0.5, 1.15);
    if (carry?.what === 'lift') { const p = g.plots[carry.plot]; if (p) BODY[p.thing].put(pointer.x, 0.5 + Math.sin(t * 14) * 0.05, pointer.z, SIZE[p.thing] * 1.3); }
    if (carry?.what === 'feed') (g.plots[carry.plot]?.thing === 'cows' ? hay : planks).put(pointer.x, 0.8, pointer.z, 0.7);
    if (beach()) {
      const z = beachZ(plots), walking = Math.abs(app.chief.to - app.chief.x) > 0.05;
      if (!stage) for (const f of g.fallout) { const at = litterAt(f.spot, plots); (f.what === 'ash' ? lump : f.what === 'seed' ? seed : find).put(at.x, -0.18 + (f.what === 'ash' ? 0 : Math.abs(Math.sin(t * 3 + f.spot)) * 0.14), at.z, 1, f.spot * 1.7); }
      chief.put(app.chief.x, -0.18 + (walking ? Math.abs(Math.sin(t * 11)) * 0.18 : 0), z, 1.05, walking ? Math.sign(app.chief.to - app.chief.x) * 1.2 : 0);
    }

    const tipY = stage ? top(stage.tip) : 0, rise = stage?.rise ?? 0;
    // Light things still up there circle the crater.
    if (!stage) g.orbit.forEach((o, lot) => { for (let i = 0, n = Math.min(12, 3 + Math.floor(Math.log2(1 + o.size))); i < n; i++) { const a = i * 2.4 + lot * 0.8 + t * (0.25 + noise(i) * 0.2), r = M.crater + 1.5 + noise(i + 4) * 2.4; BODY[g.broken >= N.things.balloons.opens ? 'balloons' : 'goats'].put(M.x + Math.cos(a) * r, M.height + 0.2 + lot * 0.5 + noise(i + 8), M.z + Math.sin(a) * r * 0.6, 0.45, t + i); } });
    column.visible = heart.visible = rise > 0;
    if (stage && show && stage.run < 1) for (const f of show.from) {
      const o = plotAt(f.plot), fam = R.family(N, f.thing), piled = Math.min(f.n, MOST[fam]);
      for (let j = 0; j < piled + f.spots.length; j++) {
        const at = j < piled ? pileAt(fam, j, 0) : spotAt(fam, f.spots[j - piled], N.things[f.thing].slots), p = clamp(stage.run * 1.6 - noise(j + f.plot * 31) * 0.6), e = p * p * (2 - p);
        if (p >= 1) continue;
        const x = o.x + at.x + (M.x - o.x - at.x) * e + Math.sin(p * 9 + j) * 0.35 * (1 - e), z = o.z + at.z + (M.z - o.z - at.z) * e;
        BODY[f.thing].put(x, slope(x, z) + Math.abs(Math.sin(t * 12 + j)) * 0.4 * (p > 0 ? 1 : 0), z, SIZE[f.thing] * 1.15, Math.PI);
      }
    }
    // At the Big One the land itself follows everyone in.
    if (stage?.big) tiles.forEach((o, i) => { const p = plotAt(i), e = ease(clamp(stage.run * 1.5 - 0.35 - i * 0.01)), gone = rise > 0 || stage.run >= 1; o.visible = i < plots && !gone; o.position.set(p.x + (M.x - p.x) * e, slope(p.x + (M.x - p.x) * e, p.z + (M.z - p.z) * e) + Math.sin(e * Math.PI) * 4, p.z + (M.z - p.z) * e); o.rotation.set(e * 7, 0, e * 5); o.scale.setScalar(1 - e * 0.6); });
    else tiles.forEach((o, i) => { const p = plotAt(i); o.position.x = p.x; o.position.z = p.z; o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
    if (stage && show && rise > 0) {
      const fat = stage.big ? 2 : 1, thick = (1.05 + Math.sin(t * 30) * 0.06) * fat, high = Math.max(0.1, tipY - M.height + 0.5);
      for (const o of [column, heart]) o.position.set(M.x, M.height - 0.5, M.z);
      column.scale.set(thick, high, thick); heart.scale.set(thick * 1.4, high, thick * 1.4);
      for (let i = 0; i < 26 * fat; i++) { const a = noise(i) * 6.28 + t * 2, r = (0.5 + noise(i + 60) * 1.6) * fat; spark.put(M.x + Math.cos(a) * r, tipY + (noise(i + 20) - 0.6) * 2.2 * fat, M.z + Math.sin(a) * r, (0.6 + noise(i + 30) * 1.1) * fat ** 0.5); }
      for (let i = 0; i < 18 * fat; i++) { const a = noise(i + 7) * 6.28 - t, r = (1.4 + noise(i + 2) * 1.5) * fat; puff.put(M.x + Math.cos(a) * r, tipY - 1.5 - noise(i + 3) * 4 * fat, M.z + Math.sin(a) * r, 0.5 + noise(i + 8) * 0.8); }
      if (show.from.length) for (let i = 0; i < 24; i++) { const f = show.from[i % show.from.length], a = noise(i + 11) * 6.28 + t * 1.3, r = (1.8 + noise(i + 12) * 1.6) * fat ** 0.6; BODY[f.thing].put(M.x + Math.cos(a) * r, tipY + Math.sin(t * 2 + i) * 1.2, M.z + Math.sin(a) * r, SIZE[f.thing] * 1.5, t * 4 + i); }
    }
    if (stage?.hit) for (let i = 0; i < 110; i++) { const a = noise(i) * 6.28, r = (2 + noise(i + 50) * 9) * stage.hit; spark.put(M.x + Math.cos(a) * r, tipY + 1 + Math.sin(a) * r * 0.7 + r * 0.3, M.z + 3 + noise(i + 5) * 3, 0.35 + noise(i + 6) * 0.6); }
    rock.position.x = M.x + (stage && stage.run > 0.6 && !rise ? Math.sin(t * 60) * (stage.big ? 0.16 : 0.06) : 0);
    lava.position.set(M.x, M.height - 0.35, M.z);
    all.forEach((o) => o.end());

    // The camera leaves the island with the eruption, and comes back after.
    const follow = ease(clamp(rise * 2.5)), y = Math.max(tipY, M.height), shake = (rise > 0 && rise < 0.25 ? 0.12 : 0) + (stage?.hit ? 0.35 * (1 - stage.hit) : 0), far = stage?.big ? 32 : 26;
    camera.position.set(atHome.x + (M.x - atHome.x) * follow + Math.sin(t * 70) * shake * (stage?.big ? 2 : 1), atHome.y + (y - 0.5 - atHome.y) * follow, atHome.z + (M.z + far - atHome.z) * follow);
    v.set(atAim.x + (M.x - atAim.x) * follow, atAim.y + (y - 0.5 - atAim.y) * follow, atAim.z + (M.z - atAim.z) * follow); camera.lookAt(v); camera.updateMatrixWorld();

    // Things in the sky. Broken ones have been knocked aside and stay there, scorched and crooked.
    const aimed = show && !show.pretend && show.report.broke !== null ? g.broken - 1 : g.broken, half = Math.tan((camera.fov * Math.PI) / 360), room = far * half * camera.aspect;
    things.forEach((o, i) => {
      const at = N.sky[i]; o.visible = !!at && follow > 0.3; if (!at) return;
      // A near miss knocks the next thing lower, while everyone watches.
      if (i === g.broken) { const drop = clamp(((show?.at ?? 0) / (show?.seconds ?? 1) - 0.72) / 0.1), was = top(hangs(i, false)); o.userData.y = was + (top(hangs(i, true)) - was) * (show ? drop * drop : 1); }
      const breaking = show?.report.broke === i ? (stage?.hit ?? 0) : 0, gone = i < aimed ? 1 : breaking, side = i % 2 ? 1 : -1, wobble = show?.report.hit === i && stage?.hit ? Math.sin(t * 50) * 0.3 * (1 - stage.hit) : 0;
      const wide = i === 6; // the edge of space is a film across the whole sky
      // Whatever isn't next yet waits off to the side, so two close in height never sit on each other.
      const aside = i > aimed ? side * Math.min(4.5, room * 0.5) : 0;
      o.position.set(M.x + (wide ? 0 : side * gone * Math.min(6, room * 0.6) + aside) + wobble, o.userData.y + 1.6 - gone * 0.8, M.z + (gone ? -2 : 0)); o.rotation.z = gone * side * (wide ? 0.22 : 0.7); o.scale.setScalar(wide ? 1 : 1.15 - gone * 0.35);
      const s = signs[i]; if (s) { s.visible = o.visible && i >= aimed && !gone; const k = Math.min(1, (room * 0.8) / s.userData.wide); s.scale.set(s.userData.wide * k, 1.2 * k, 1); const under = aside && !wide; /* the next one's own label goes on the side nothing waits on */ s.center.set(under ? 0.5 : side > 0 ? 0 : 1, 0.5); s.position.set(M.x + (under ? aside : side * (gone ? 2 : 3.2) * Math.min(1, room / 8)), o.userData.y + (wide ? 1.4 : under ? -0.4 : 0.4), M.z + 1); }
    });
    if (flag) { flag.visible = follow > 0.3 && tipY < top(best) + 2; const k = Math.min(1, (room * 0.8) / flag.userData.wide); flag.scale.set(flag.userData.wide * k, 1.2 * k, 1); flag.center.set(1, 1.4); flag.position.set(M.x - 1.6, top(best), M.z + 1); }
    corner.forEach((o, i) => { o.visible = i === g.broken && !!N.sky[i] && follow < 0.05 && !show; if (!o.visible) return; const d = 30; o.position.set(d * half * camera.aspect * 0.8, d * half * (1 - 330 / Math.max(tall, 400)) + Math.sin(t) * 0.15, -d); o.rotation.set(i === 6 ? 0.4 : 0, i === 6 ? 0 : Math.sin(t * 0.5) * 0.5, 0); o.scale.setScalar(i === 6 ? 0.2 : 0.62); });

    const altitude = follow * climbHeight(y, M.height), part = clamp((top(altitude) - M.height) / 60), stops = [0, 0.42, 0.62, 0.85, 1.05]; let i = 0; while (i < 3 && part > stops[i + 1]) i++;
    (scene.background as THREE.Color).copy(C(look.sky[i])).lerp(C(look.sky[i + 1]), clamp((part - stops[i]) / (stops[i + 1] - stops[i])));
    starSkin.opacity = clamp((part - 0.65) * 5);
    renderer.render(scene, camera);
  }
  return { draw, ground, screen, unit: () => pixels };
}
