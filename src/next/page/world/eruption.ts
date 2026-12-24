/** The eruption's crowd: everyone runs up and in, and rides the top of the column. The fire, smoke and ash are in fire.ts. */
import * as R from '../../rules';
import { app } from '../app';
import { plotAt, spotAt } from '../layout';
import type { Frame } from './frame';
import { slope } from './island';
import { MOST, SIZE, type Models } from './models';
import { clamp, noise } from './shapes';
import { pileAt } from './village';

export function makeEruption({ BODY, spark }: Models) {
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
      if (show.from.length) for (let i = 0; i < 24; i++) { const f = show.from[i % show.from.length], a = noise(i + 11) * 6.28 + t * 1.3, r = (1.8 + noise(i + 12) * 1.6) * fat ** 0.6; BODY[f.thing].put(M.x + Math.cos(a) * r, tipY + Math.sin(t * 2 + i) * 1.2, M.z + Math.sin(a) * r, SIZE[f.thing] * 1.5, t * 4 + i); }
    }
    if (stage?.hit) for (let i = 0; i < 110; i++) { const a = noise(i) * 6.28, r = (2 + noise(i + 50) * 9) * stage.hit; spark.put(M.x + Math.cos(a) * r, tipY + 1 + Math.sin(a) * r * 0.7 + r * 0.3, M.z + 3 + noise(i + 5) * 3, 0.35 + noise(i + 6) * 0.6); }
  };
}
