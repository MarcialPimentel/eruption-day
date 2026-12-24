/** The eruption: everyone runs up and in, the column climbs, and it hits something. */
import * as THREE from 'three';
import * as R from '../../rules';
import { app } from '../app';
import { plotAt, spotAt } from '../layout';
import { look } from '../look';
import type { Frame } from './frame';
import { slope } from './island';
import { MOST, SIZE, type Models } from './models';
import { clamp, noise } from './shapes';
import { pileAt } from './village';

export function makeEruption(scene: THREE.Scene, { BODY, spark, puff }: Models) {
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M) => { const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  const column = add(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: look.lava })), heart = add(new THREE.CylinderGeometry(0.55, 0.55, 1, 10, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: look.lavaHot, side: THREE.BackSide }));
  return ({ t, stage, show, M, tipY, rise }: Frame) => {
    const { N } = app;
    column.visible = heart.visible = rise > 0;
    if (stage && show && stage.run < 1) for (const f of show.from) {
      const o = plotAt(f.plot), fam = R.family(N, f.thing), piled = Math.min(f.n, MOST[fam]);
      for (let j = 0; j < piled + f.spots.length; j++) {
        const at = j < piled ? pileAt(fam, j, 0) : spotAt(fam, f.spots[j - piled], N.things[f.thing].slots), p = clamp(stage.run * 1.6 - noise(j + f.plot * 31) * 0.6), e = p * p * (2 - p);
        if (p >= 1) continue;
        const x = o.x + at.x + (M.x - o.x - at.x) * e + Math.sin(p * 9 + j) * 0.35 * (1 - e), z = o.z + at.z + (M.z - o.z - at.z) * e;
        BODY[f.thing].put(x, slope(M, x, z) + Math.abs(Math.sin(t * 12 + j)) * 0.4 * (p > 0 ? 1 : 0), z, SIZE[f.thing] * 1.15, Math.PI);
      }
    }
    if (stage && show && rise > 0) {
      const fat = stage.big ? 2 : 1, thick = (1.05 + Math.sin(t * 30) * 0.06) * fat, high = Math.max(0.1, tipY - M.height + 0.5);
      for (const o of [column, heart]) o.position.set(M.x, M.height - 0.5, M.z);
      column.scale.set(thick, high, thick); heart.scale.set(thick * 1.4, high, thick * 1.4);
      for (let i = 0; i < 26 * fat; i++) { const a = noise(i) * 6.28 + t * 2, r = (0.5 + noise(i + 60) * 1.6) * fat; spark.put(M.x + Math.cos(a) * r, tipY + (noise(i + 20) - 0.6) * 2.2 * fat, M.z + Math.sin(a) * r, (0.6 + noise(i + 30) * 1.1) * fat ** 0.5); }
      for (let i = 0; i < 18 * fat; i++) { const a = noise(i + 7) * 6.28 - t, r = (1.4 + noise(i + 2) * 1.5) * fat; puff.put(M.x + Math.cos(a) * r, tipY - 1.5 - noise(i + 3) * 4 * fat, M.z + Math.sin(a) * r, 0.5 + noise(i + 8) * 0.8); }
      if (show.from.length) for (let i = 0; i < 24; i++) { const f = show.from[i % show.from.length], a = noise(i + 11) * 6.28 + t * 1.3, r = (1.8 + noise(i + 12) * 1.6) * fat ** 0.6; BODY[f.thing].put(M.x + Math.cos(a) * r, tipY + Math.sin(t * 2 + i) * 1.2, M.z + Math.sin(a) * r, SIZE[f.thing] * 1.5, t * 4 + i); }
    }
    if (stage?.hit) for (let i = 0; i < 110; i++) { const a = noise(i) * 6.28, r = (2 + noise(i + 50) * 9) * stage.hit; spark.put(M.x + Math.cos(a) * r, tipY + 1 + Math.sin(a) * r * 0.7 + r * 0.3, M.z + 3 + noise(i + 5) * 3, 0.35 + noise(i + 6) * 0.6); }
  };
}
