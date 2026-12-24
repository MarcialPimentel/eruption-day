/** Plain shapes and small sums that every part of the picture uses. */
import * as THREE from 'three';

export const C = (c: string) => new THREE.Color(c), lit = (c: string) => new THREE.MeshLambertMaterial({ color: c });
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n)), ease = (t: number) => t * t * (3 - 2 * t);
export const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export type Part = [THREE.BufferGeometry, string];
/** Joins simple shapes, each with its own color, into one that can be drawn many times at once. */
export function shape(...parts: Part[]) {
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
export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const ball = (r: number, x = 0, y = 0, z = 0) => new THREE.IcosahedronGeometry(r, 1).translate(x, y, z);
export const tube = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 8) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
export const cone = (r: number, h: number, x = 0, y = 0, z = 0, n = 8) => new THREE.ConeGeometry(r, h, n).translate(x, y, z);
