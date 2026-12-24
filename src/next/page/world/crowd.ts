/**
 * The flying crowd: everything thrown in, streaming up the column and fanning out past its top.
 * Each thing's whole flight is worked out on the graphics card from one clock, so a thousand cost about the same as ten.
 * How many fly is the real count thrown in, up to a limit for the screen.
 */
import * as THREE from 'three';
import * as R from '../../rules';
import type { Frame } from './frame';
import { patch } from './cut';
import { SIZE, type Models } from './models';

/** The most drawn at once. Set first, then measured (docs/pipeline/03-art.md). */
export const MOST_FLYING = { laptop: 1500, phone: 600 };

export function makeCrowd(scene: THREE.Scene, { BODY }: Models, canvas: HTMLCanvasElement) {
  const clock = { value: -1 }, tipY = { value: 0 }, wide = { value: 1 }, crater = { value: new THREE.Vector3() };
  const things = Object.keys(BODY) as R.Thing[], most = MOST_FLYING.laptop;
  const seeds = new Float32Array(most * 4); for (let i = 0; i < seeds.length; i++) { const s = Math.sin((i + 1) * 91.7) * 43758.5453; seeds[i] = s - Math.floor(s); }
  const flock = Object.fromEntries(things.map((thing) => {
    const geometry = new THREE.InstancedBufferGeometry().copy(BODY[thing].geometry as unknown as THREE.InstancedBufferGeometry); geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4)); geometry.instanceCount = 0;
    const material = patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'flying-crowd', { uS: clock, uTipY: tipY, uWide: wide, uCrater: crater, uSize: { value: SIZE[thing] * 1.25 } },
      ['attribute vec4 aSeed; uniform float uS, uTipY, uWide, uSize; uniform vec3 uCrater;', [['begin_vertex', `
        float life = 2.2 + aSeed.y * 1.4, tt = uS - aSeed.x * life, p = fract(tt / life);
        float on = step(0.0, tt) * smoothstep(0.0, 0.06, p) * smoothstep(1.0, 0.85, p);
        float spin = uS * 4.0 * (aSeed.w + 0.3) + aSeed.z * 9.0, c = cos(spin), s = sin(spin);
        transformed.xy = mat2(c, -s, s, c) * transformed.xy; transformed.yz = mat2(c, -s, s, c) * transformed.yz;
        transformed *= on * uSize * (0.7 + aSeed.w * 0.6);
        float a = aSeed.z * 6.2832 + p * 1.5, up = 1.0 - (1.0 - p) * (1.0 - p), out_ = (0.4 + aSeed.w) * uWide + p * p * (1.5 + aSeed.y * 7.0);
        transformed += vec3(uCrater.x + cos(a) * out_, mix(uCrater.y, uTipY + 1.0 + aSeed.z * 5.0 - p * p * 3.0, up), uCrater.z + sin(a) * out_ * 0.6);`]]]);
    const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    return [thing, mesh];
  })) as unknown as Record<R.Thing, THREE.Mesh<THREE.InstancedBufferGeometry>>;
  let began = 0, flying = false;
  const counts = () => Object.fromEntries(things.map((t) => [t, flock[t].visible ? flock[t].geometry.instanceCount : 0]));

  /** Call once a frame. */
  function draw({ t, stage, show, M, rise, tipY: top }: Frame) {
    const up = !!stage && !!show && rise > 0;
    if (up && !flying) {
      began = t;
      // Share the limit out by how many of each really went in.
      const thrown = new Map<R.Thing, number>(); for (const f of show!.from) thrown.set(f.thing, (thrown.get(f.thing) ?? 0) + f.n + f.spots.length);
      const all = [...thrown.values()].reduce((a, b) => a + b, 0), limit = canvas.clientWidth < 760 ? MOST_FLYING.phone : MOST_FLYING.laptop, k = Math.min(1, limit / Math.max(1, all));
      for (const thing of things) { const n = Math.floor((thrown.get(thing) ?? 0) * k); flock[thing].geometry.instanceCount = n; flock[thing].visible = n > 0; }
    }
    if (!up && flying) for (const thing of things) flock[thing].visible = false;
    flying = up;
    if (up) { clock.value = t - began; tipY.value = top; wide.value = M.crater * 0.85 * (stage!.big ? 2 : 1); crater.value.set(M.x, M.height, M.z); }
  }
  return { draw, counts };
}
