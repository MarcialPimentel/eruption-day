/**
 * The jungle, the palms and the rocks, as flat shapes cut with a knife: a black block, then its color printed a little smaller on top.
 * The camera always looks from the front, so each stands up leaning back to face it. x goes right, y goes up, feet at 0, and 50 units are 1 in the world.
 */
import * as THREE from 'three';
import { world as W } from '../look';
import { C } from './cut';

type Cut = { p: number[]; c: string };
const dice = (seed: number) => () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
/** One leaf: widest low down, with a point. `lit` adds the thin bright cut along one side. */
function blade(x: number, y: number, deg: number, len: number, w: number, c: string, r: () => number, lit?: string): Cut[] {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), chip = () => (r() - 0.5) * w * 0.22;
  const turn = (p: number[]) => { const o: number[] = []; for (let i = 0; i < p.length; i += 2) o.push(x + p[i] * co - p[i + 1] * si, y + p[i] * si + p[i + 1] * co); return o; };
  const out = [{ p: turn([-w * 0.2, 0, -w / 2 + chip(), len * 0.36, -w * 0.42 + chip(), len * 0.56, -w * 0.26 + chip(), len * 0.76, 0, len, w * 0.3 + chip(), len * 0.68, w * 0.4 + chip(), len * 0.5, w / 2 + chip(), len * 0.28, w * 0.2, 0]), c }];
  if (lit) out.push({ p: turn([-w * 0.05, len * 0.1, -w * 0.36, len * 0.4, -w * 0.2, len * 0.7, 0, len * 0.93, -w * 0.05, len * 0.5]), c: lit });
  return out;
}
/** A fan of broad leaves. */
function bush(look: number): Cut[] {
  const r = dice(look * 77 + 5), n = 8 + (look % 3), inks = [[W.jungle, W.grass], [W.leaf, W.grass], [W.jungle, W.leaf], [W.leaf, W.grassLight]], out: Cut[] = [];
  for (let i = 0; i < n; i++) { const t = (i % 2 ? 1 : -1) * (1 - Math.floor(i / 2) / (n / 2)), len = 92 - Math.abs(t) * 26 + r() * 22, a = -t * 84 + r() * 10, k = inks[(look + i) % 4]; out.push(...blade(t * 6, 0, a, len, 37, W.ink, r), ...blade(t * 6, 2, a, len * 0.87, 24, k[0], r, k[1])); }
  return out;
}
function palm(look: number): Cut[] {
  const r = dice(look * 31 + 9), lean = look % 2 ? 18 : -15, top = 122 + look * 14, out: Cut[] = [{ p: [-9, 0, 10, 0, 6 + lean * 0.6, top * 0.55, 5 + lean, top, -6 + lean, top, -6 + lean * 0.5, top * 0.5], c: W.ink }, { p: [-6, 2, 1, 2, 1 + lean * 0.6, top * 0.55, 1 + lean, top, -4 + lean, top, -4 + lean * 0.5, top * 0.5], c: W.wood }];
  for (let i = 0; i < 9; i++) { const t = i / 4 - 1, a = -t * 122 + r() * 12, len = 70 + r() * 18, odd = i % 2; out.push(...blade(lean, top, a, len, 29, W.ink, r), ...blade(lean, top, a, len * 0.9, 17, odd ? W.leaf : W.grass, r, odd ? W.grass : W.grassLight)); }
  return out;
}
const rock = (): Cut[] => [{ p: [-42, 0, 40, 0, 31, 31, 8, 50, -4, 44, -24, 40, -35, 20], c: W.ink }, { p: [-37, 4, 14, 3, 8, 24, 2, 43, -8, 38, -22, 35, -31, 18], c: W.leaf }, { p: [-24, 14, -8, 33, -14, 32, -25, 24], c: W.grassLight }];

/** Turns cut shapes into one flat mesh, each plate a hair in front of the last. All of it faces the sun, so the light stays flat. */
function stand(cuts: Cut[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  cuts.forEach(({ p, c }, i) => {
    const pts: THREE.Vector2[] = [], color = C(c); for (let k = 0; k < p.length; k += 2) pts.push(new THREE.Vector2(p[k] / 50, p[k + 1] / 50));
    if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    for (const f of THREE.ShapeUtils.triangulateShape(pts, [])) for (const j of f) { pos.push(pts[j].x, pts[j].y, i * 0.008); nor.push(0.3, 0.8, 0.52); col.push(color.r, color.g, color.b); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.rotateX(-0.5);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export const bushes = () => [0, 1, 2].map((k) => stand(bush(k))), palms = () => [0, 1].map((k) => stand(palm(k))), rocks = () => stand(rock());
