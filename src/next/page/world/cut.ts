/** Small tools the carved look's drawings share. No colors live here: they come from the look file. */
import * as THREE from 'three';

export const C = (c: string) => new THREE.Color(c);
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 below a, 1 above b, smooth between. Works with a above b too. */
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x: number, z: number) { const xi = Math.floor(x), zi = Math.floor(z), u = ss(0, 1, x - xi), v = ss(0, 1, z - zi); return mix(mix(hash(xi, zi), hash(xi + 1, zi), u), mix(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v); }
/** A color as three shader numbers. */
export const glsl = (c: string) => { const k = C(c); return `vec3(${k.r.toFixed(4)}, ${k.g.toFixed(4)}, ${k.b.toFixed(4)})`; };

export type Part = [THREE.BufferGeometry, string];
/** Joins simple shapes, each with its own color, into one drawing with flat faces. */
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

type Edits = [head: string, after: [chunk: string, code: string][]];
/** Adds lines to one of three.js's own materials, after the named steps, so it keeps its lighting and shadows. */
export function patch<M extends THREE.Material>(m: M, key: string, uniforms: Record<string, { value: unknown }>, v: Edits, f?: Edits) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const edit = (src: string, [head, edits]: Edits) => edits.reduce((t, [at, code]) => t.replace(`#include <${at}>`, `#include <${at}>\n${code}`), `${head}\n${src}`);
    s.vertexShader = edit(s.vertexShader, v); if (f) s.fragmentShader = edit(s.fragmentShader, f);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

/** The edges of the land the plots stand on, and the mountain behind it. */
export interface Ground { left: number; right: number; back: number; front: number; beach: boolean; x: number; z: number; base: number; crater: number; height: number }
/** What the mountain is doing, from 0 to 1 each. Every drawing reads the same one, so they stay in step. */
export interface Heat { charge: number; heat: number; flow: number; ash: number; storm: number; glow: number; shock: number; shockAmp: number }
export const calm = (): Heat => ({ charge: 0, heat: 0, flow: 0, ash: 0, storm: 0, glow: 0, shock: -50, shockAmp: 0 });
/** How far a point is outside the land's rounded edge. Below zero is on the land. */
export const outside = (g: Ground, x: number, z: number) => {
  const cx = (g.left + g.right) / 2, cz = (g.back + g.front) / 2, round = corner(g), dx = Math.abs(x - cx) - ((g.right - g.left) / 2 - round), dz = Math.abs(z - cz) - ((g.front - g.back) / 2 - round);
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - round - bulge(Math.atan2(z - cz, x - cx));
};
/** The coast is a natural curve: wide round corners, and bays and points that only ever add land, so nothing to touch ends up in the sea. The sea draws the same sums. */
export const corner = (g: Ground) => Math.min(7, (g.right - g.left) / 2 - 1, (g.front - g.back) / 2 - 1);
export const bulge = (a: number) => 1.1 * (0.5 + 0.5 * Math.sin(3 * a + 1.3)) + 0.8 * (0.5 + 0.5 * Math.sin(5 * a + 4.1)) + 0.6 * (0.5 + 0.5 * Math.sin(2 * a + 0.4));
export const BULGE = 'float bulge(float a){ return 1.1 * (0.5 + 0.5 * sin(3.0 * a + 1.3)) + 0.8 * (0.5 + 0.5 * sin(5.0 * a + 4.1)) + 0.6 * (0.5 + 0.5 * sin(2.0 * a + 0.4)); }';

/** The knife, for the drawings made in the shaders. `tri` and `jag` are noise made of straight lines, so every edge is an angular cut. `gouge` is rows of wedge-shaped strokes: u runs along them, v across, and w is how much is cut away. */
export const KNIFE = `float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } float tri(float x){ return abs(fract(x) - 0.5) * 2.0; }
  float jag(vec2 p){ return tri(p.x + tri(p.y * 0.73) * 0.6) * 0.5 + tri(p.x * 1.7 - p.y * 1.3 + tri(p.x * 0.9) * 0.5) * 0.32 + tri(p.y * 2.9 + p.x * 2.1) * 0.18; }
  float gouge(float u, float v, float w){ float i = floor(v), r = h1(i + 3.0), s = fract(u + r * 7.0); return step(abs(fract(v) - 0.5) * 2.0, w * (s < 0.3 ? s / 0.3 : (1.0 - s) / 0.7) * (0.55 + 0.9 * h1(i * 1.7 + floor(u + r * 7.0)))); }`;
/** The same `tri`, for shapes built here. */
export const tri = (x: number) => Math.abs(x - Math.floor(x) - 0.5) * 2;
