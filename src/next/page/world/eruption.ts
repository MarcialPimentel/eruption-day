/** The eruption's crowd: everyone runs up and in, and rides the top of the column. The fire, smoke and ash are in fire.ts. */
import * as R from '../../rules';
import { app } from '../app';
import { plotAt, spotAt } from '../layout';
import type { Frame } from './frame';
import { slope } from './island';
import { MOST, SIZE, type Models } from './models';
import { clamp, noise } from './shapes';
import { pileAt } from './village';

export function makeEruption({ BODY, spark, ember, cinder }: Models) {
  return ({ t, stage, show, M, tipY, rise }: Frame) => {
    const { N } = app;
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
      const fat = stage.big ? 2 : 1;
      for (let i = 0; i < 26 * fat; i++) { const a = noise(i) * 6.28 + t * 2, r = (0.5 + noise(i + 60) * 1.6) * fat; spark.put(M.x + Math.cos(a) * r, tipY + (noise(i + 20) - 0.6) * 2.2 * fat, M.z + Math.sin(a) * r, (0.6 + noise(i + 30) * 1.1) * fat ** 0.5); }
    }
    // The burst: a few small hot pieces, yellow then orange, cooling to ash as they fall. They fly behind the crowd, never in front of it.
    if (stage?.hit) {
      const broke = show?.report.broke != null, h = stage.hit;
      for (let i = 0, n = broke ? 64 : 36; i < n; i++) {
        const a = noise(i) * 6.28, r = (2 + noise(i + 50) * 7) * h * (broke ? 2 : 1), cool = 0.4 + noise(i + 7) * 0.4, fall = h * h * 5 * (0.4 + noise(i + 9));
        (h < cool * 0.5 ? ember : h < cool ? spark : cinder).put(M.x + Math.cos(a) * r, tipY + 1 + Math.sin(a) * r * 0.7 + r * 0.3 - fall, M.z - 3 + noise(i + 5) * 2.5, (0.2 + noise(i + 6) * 0.28) * (1 - h * 0.35));
      }
    }
  };
}
