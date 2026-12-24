/**
 * The flying crowd: everything thrown in, streaming up the column and fanning out past its top.
 * Each thing's whole flight is worked out on the graphics card from one clock, so a thousand cost about the same as ten.
 * How many fly is the real count thrown in, up to a limit for the screen.
 */
import * as THREE from 'three';
import * as R from '../../rules';
import { clear, type Frame } from './frame';
import { patch } from './cut';
import { SIZE, type Models } from './models';

/** The most drawn at once. Set first, then measured (docs/pipeline/03-art.md). */
export const MOST_FLYING = { laptop: 1500, phone: 600 };

/** How many of each kind pass close to the camera. */
const HEROES = 3;
/** A frame longer than this many thousandths of a second is slow: under 30 frames a second. */
const SLOW_FRAME = 34;

export function makeCrowd(scene: THREE.Scene, { BODY }: Models, canvas: HTMLCanvasElement) {
  const room = { value: new THREE.Vector3() };
  const clock = { value: -1 }, tipY = { value: 0 }, wide = { value: 1 }, crater = { value: new THREE.Vector3() }, half = { value: new THREE.Vector2(8, 9) }, far = { value: 26 }, near = { value: 1 };
  const things = Object.keys(BODY) as R.Thing[], most = MOST_FLYING.laptop;
  const seeds = new Float32Array(most * 4); for (let i = 0; i < seeds.length; i++) { const s = Math.sin((i + 1) * 91.7) * 43758.5453; seeds[i] = s - Math.floor(s); }
  const flock = Object.fromEntries(things.map((thing, kind) => {
    const geometry = new THREE.InstancedBufferGeometry().copy(BODY[thing].geometry as unknown as THREE.InstancedBufferGeometry); geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4)); geometry.instanceCount = 0;
    // The crowd fans out to fill the screen it is on. The first few of each kind tumble past close to the camera, big enough to know.
    const material = patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'flying-crowd', { uS: clock, uTipY: tipY, uWide: wide, uCrater: crater, uHalf: half, uFar: far, uNear: near, uKind: { value: kind }, uSize: { value: SIZE[thing] * 1.5 }, uClear: room },
      ['attribute vec4 aSeed; uniform float uS, uTipY, uWide, uSize, uFar, uKind, uNear; uniform vec3 uCrater, uClear; uniform vec2 uHalf;', [['begin_vertex', `
        vec4 sd = fract(aSeed + uKind * vec4(0.37, 0.61, 0.13, 0.79));
        float hero = step(float(gl_InstanceID), ${HEROES - 0.5}) * uNear;
        float life = mix(2.2 + sd.y * 1.4, 5.5 + sd.y * 2.5, hero), tt = uS - sd.x * life * (1.0 - hero * 0.7), p = fract(tt / life);
        float on = step(0.0, tt) * smoothstep(0.0, 0.06, p) * smoothstep(1.0, 0.85, p);
        float spin = uS * mix(4.0, 1.4, hero) * (sd.w + 0.3) + sd.z * 9.0, c = cos(spin), s = sin(spin);
        transformed.xy = mat2(c, -s, s, c) * transformed.xy; transformed.yz = mat2(c, -s, s, c) * transformed.yz;
        transformed *= on * uSize * (0.7 + sd.w * 0.6);
        float a = sd.z * 6.2832 + p * 1.5, up = 1.0 - (1.0 - p) * (1.0 - p), out_ = (0.5 + sd.w * 1.5) * uWide + pow(p, 1.1) * (0.2 + sd.y * 0.75) * uHalf.x;
        vec3 flock = vec3(uCrater.x + cos(a) * out_, mix(max(uCrater.y, uTipY - uHalf.y * 1.3), uTipY + (fract(sd.z * 7.3 + sd.x) - 0.45) * uHalf.y * 0.9, up), uCrater.z + sin(a) * out_ * 0.5);
        float lane = (floor(fract(sd.x * 3.1 + uKind * 0.29) * 6.0) + 0.5) / 3.0 - 1.0;
        vec3 near = vec3(uCrater.x + lane * uHalf.x * 0.42 + sin(uS * 0.7 + sd.z * 6.0) * 0.4, uTipY + (p - 0.5) * uHalf.y * 0.95, uCrater.z + uFar * 0.5);
        vec3 where = mix(flock, near, hero); vec2 off = where.xy - uClear.xy + vec2(0.001, 0.0); // nothing flies across the thing being hit
        where.xy += normalize(off) * max(0.0, uClear.z - length(off));
        transformed += where;`]]],
      // Lit from below by the fire, with a pale rim, so nothing turns into a black shape.
      ['', [['emissivemap_fragment', `
        float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
        totalEmissiveRadiance += diffuseColor.rgb * 0.42 + vec3(1.0, 0.92, 0.75) * rim * 0.28 + vec3(1.0, 0.45, 0.15) * max(0.0, -normal.y) * 0.3;`]]]);
    const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    return [thing, mesh];
  })) as unknown as Record<R.Thing, THREE.Mesh<THREE.InstancedBufferGeometry>>;
  let began = 0, flying = false;
  // If frames run slow for about a second, the crowd lowers itself: the close-up ones go first, then its size. It never comes back up during that eruption.
  let level = 0, bad = 0, last = 0; const full = new Map<R.Thing, number>(), SHARE = [1, 1, 0.6, 0.35];
  const lower = () => { near.value = level ? 0 : 1; for (const thing of things) { const n = Math.ceil((full.get(thing) ?? 0) * SHARE[level]); flock[thing].geometry.instanceCount = n; flock[thing].visible = n > 0; } };
  function pace(up: boolean) {
    const now = performance.now(), ms = now - last; last = now;
    if (!up || ms > 250) return; // a hidden tab is not a slow one
    bad = ms > SLOW_FRAME ? bad + ms : Math.max(0, bad - ms * 2);
    if (bad > 1000 && level < SHARE.length - 1) { level++; bad = 0; lower(); }
  }
  const counts = () => Object.fromEntries(things.map((t) => [t, flock[t].visible ? flock[t].geometry.instanceCount : 0]));

  /** Call once a frame. */
  function draw({ t, stage, show, M, rise, tipY: top }: Frame) {
    const up = !!stage && !!show && rise > 0;
    if (up && !flying) {
      began = t;
      // Share the limit out by how many of each really went in.
      const thrown = new Map<R.Thing, number>(); for (const f of show!.from) thrown.set(f.thing, (thrown.get(f.thing) ?? 0) + f.n + f.spots.length);
      const all = [...thrown.values()].reduce((a, b) => a + b, 0), limit = canvas.clientWidth < 760 ? MOST_FLYING.phone : MOST_FLYING.laptop, k = Math.min(1, limit / Math.max(1, all));
      for (const thing of things) { const had = thrown.get(thing) ?? 0; full.set(thing, Math.max(Math.min(had, HEROES), Math.floor(had * k))); }
      // Each eruption tries one step better than the last one ended.
      level = Math.max(0, level - 1); bad = 0; lower();
    }
    if (!up && flying) for (const thing of things) flock[thing].visible = false;
    flying = up; pace(up);
    room.value.set(clear.x, clear.y, clear.r);
    if (up) { clock.value = t - began; tipY.value = top; wide.value = M.crater * 0.85 * (stage!.big ? 2 : 1); crater.value.set(M.x, M.height, M.z); far.value = stage!.big ? 32 : 26; half.value.set(far.value * 0.364 * Math.min(2.2, canvas.clientWidth / Math.max(1, canvas.clientHeight)), far.value * 0.364); }
  }
  return { draw, counts, /** How far the crowd has lowered itself: 0 is everything, 3 the least. */ level: () => level };
}
