/** The island itself: the cut land and the sea (in land.ts and sea.ts), and the plots. */
import * as THREE from 'three';
import * as R from '../../rules';
import { app } from '../app';
import { land, plotAt, TILE, type Mountain } from '../layout';
import { look } from '../look';
import type { Frame } from './frame';
import { type Ground, type Heat } from './cut';
import { JUNGLE, makeLand } from './land';
import { makeSea } from './sea';
import { C, clamp, ease, lit } from './shapes';

export const beach = () => R.beachOpen(app.g, app.N);
/** How high the mountainside is at a place on the ground. */
export const slope = (M: Mountain, x: number, z: number) => { const r = Math.hypot(x - M.x, z - M.z); return r >= M.base ? 0.05 : ((M.base - Math.max(r, M.crater)) / (M.base - M.crater)) * M.height; };
export function makeIsland(scene: THREE.Scene, trees = 220) {
  const ground = makeLand(scene, trees), sea = makeSea(scene);
  let shaped = '', G: Ground | null = null;
  return {
    /** Forgets its shape, so the next frame builds it again. */
    forget() { shaped = ''; },
    /** Cuts the island again when land is bought or the mountain grows. True if it did. The plots stay where the game puts them; the coast and jungle are drawn round them. */
    build(plots: number, M: Mountain, sizes: number): boolean {
      const now = `${plots}|${sizes.toFixed(3)}|${beach()}`;
      if (now === shaped) return false;
      const l = land(plots);
      shaped = now; G = { left: Math.min(l.left - 2.2, -M.base - 1) - JUNGLE, right: Math.max(l.right + 2.2, M.base + 1) + JUNGLE, back: M.z - M.base - 1.5 - JUNGLE, front: l.front + 1.9, beach: beach(), x: M.x, z: M.z, base: M.base, crater: M.crater, height: M.height };
      ground.cut(G); sea.cut(G);
      return true;
    },
    ground: () => G!,
    /** What the mountain is doing reaches the lava channels, the trees and the sea. `light` is how bright the sea is. */
    heat(t: number, h: Heat, light: number) { ground.update(t, h); sea.update(t, h, light); },
  };
}

/** The plots. They're made after everything that stands on them, so where two edges meet the picture stays as it was. */
export function makePlots(scene: THREE.Scene) {
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M) => { const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  const tiles = Array.from({ length: app.N.start.mostPlots }, (_, i) => { const p = plotAt(i), o = add(new THREE.BoxGeometry(TILE, 0.16, TILE), lit(look.tileEmpty)); o.position.set(p.x, 0, p.z); return o; });
  const shades = { empty: C(look.tileEmpty), used: C(look.tile), full: C(look.tileFull), pick: C(look.tilePick) };
  return {
    /** The plots' colors. A lifted, bright one can take what's picked. */
    color({ t, show, plots }: Frame) {
      const { g, N } = app;
      tiles.forEach((o, i) => {
        o.visible = i < plots;
        if (i >= plots) return;
        const p = g.plots[i], c = o.material.color, can = !!app.picked && !show && p?.thing !== app.picked && (!p || !g.plots.includes(null));
        c.copy(can && !p ? shades.pick : p && R.isFull(g, N, p) ? shades.full : p ? shades.used : shades.empty); if (can && p) c.lerp(shades.pick, 0.35);
        o.position.y = can ? 0.06 + Math.sin(t * 5) * 0.05 : 0;
      });
    },
    /** At the Big One the land itself follows everyone in. */
    move({ stage, plots, rise, M }: Frame) {
      if (stage?.big) tiles.forEach((o, i) => { const p = plotAt(i), e = ease(clamp(stage.run * 1.5 - 0.35 - i * 0.01)), gone = rise > 0 || stage.run >= 1; o.visible = i < plots && !gone; o.position.set(p.x + (M.x - p.x) * e, slope(M, p.x + (M.x - p.x) * e, p.z + (M.z - p.z) * e) + Math.sin(e * Math.PI) * 4, p.z + (M.z - p.z) * e); o.rotation.set(e * 7, 0, e * 5); o.scale.setScalar(1 - e * 0.6); });
      else tiles.forEach((o, i) => { const p = plotAt(i); o.position.x = p.x; o.position.z = p.z; o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
    },
  };
}
