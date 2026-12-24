/** The island itself: sea, sand, grass, the plots and the volcano. */
import * as THREE from 'three';
import * as R from '../../rules';
import { app } from '../app';
import { land, plotAt, TILE, type Mountain } from '../layout';
import { look } from '../look';
import type { Frame } from './frame';
import { C, clamp, ease, lit } from './shapes';

export const beach = () => R.beachOpen(app.g, app.N);
/** How high the mountainside is at a place on the ground. */
export const slope = (M: Mountain, x: number, z: number) => { const r = Math.hypot(x - M.x, z - M.z); return r >= M.base ? 0.05 : ((M.base - Math.max(r, M.crater)) / (M.base - M.crater)) * M.height; };
const cape = (l: number, r: number, back: number, front: number, deep: number) => {
  const s = new THREE.Shape(), c = 5; s.moveTo(l + c, -front); s.lineTo(r - c, -front); s.quadraticCurveTo(r, -front, r, -front + c); s.lineTo(r, -back - c); s.quadraticCurveTo(r, -back, r - c, -back); s.lineTo(l + c, -back); s.quadraticCurveTo(l, -back, l, -back - c); s.lineTo(l, -front + c); s.quadraticCurveTo(l, -front, l + c, -front);
  return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
};

export function makeIsland(scene: THREE.Scene) {
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M) => { const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  add(new THREE.CircleGeometry(260, 48).rotateX(-Math.PI / 2), lit(look.sea)).position.y = -0.9;
  const sand = add(new THREE.BufferGeometry(), lit(look.sand)), grass = add(new THREE.BufferGeometry(), lit(look.grass));
  const rock = add(new THREE.CylinderGeometry(1.1, 4.7, 6.6, 20, 1, true), lit(look.rock)), lava = add(new THREE.CircleGeometry(1.1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: look.lava }));
  let shaped = '';
  return {
    /** Forgets its shape, so the next frame builds it again. */
    forget() { shaped = ''; },
    /** Rebuilds the island when land is bought or the mountain grows. True if it did. */
    build(plots: number, M: Mountain, sizes: number): boolean {
      const now = `${plots}|${sizes.toFixed(3)}|${beach()}`;
      if (now === shaped) return false;
      const l = land(plots), left = Math.min(l.left - 2.2, -M.base - 1), right = Math.max(l.right + 2.2, M.base + 1), back = M.z - M.base - 1.5, front = l.front + 1.9;
      shaped = now;
      grass.geometry.dispose(); grass.geometry = cape(left, right, back, front, 0.6); grass.position.y = -0.62;
      sand.geometry.dispose(); sand.geometry = cape(left - 1.2, right + 1.2, back - 1, front + 2.8, 0.6); sand.position.y = -0.92 + 0.12;
      rock.scale.setScalar(M.base / 4.7); rock.position.set(M.x, M.height / 2, M.z); lava.scale.setScalar(M.crater / 1.1);
      return true;
    },
    /** The mountain shakes before every eruption. */
    shake({ t, stage, rise, M }: Frame) {
      rock.position.x = M.x + (stage && stage.run > 0.6 && !rise ? Math.sin(t * 60) * (stage.big ? 0.16 : 0.06) : 0);
      lava.position.set(M.x, M.height - 0.35, M.z);
    },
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
