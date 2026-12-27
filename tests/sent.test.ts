/** Many-at-once meshes send the graphics card only what changed (src/next/page/world/sent.ts). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { sender } from '../src/next/page/world/sent';

const make = (n = 100) => { const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), n), to = sender(mesh); return { mesh, to, /** What three.js does once it has sent the list. */ sent: (a: THREE.InstancedBufferAttribute) => { a.clearUpdateRanges(); a.onUploadCallback(); } }; };
const at = (x: number) => new THREE.Matrix4().makeTranslation(x + 1, 0, 0);

describe('sending instances to the graphics card', () => {
  it('sends nothing when nothing moved, and only the stretch that did', () => {
    const { mesh, to, sent } = make(), m = mesh.instanceMatrix;
    for (let i = 0; i < 40; i++) to.place(i, at(i)); expect(to.send()).toBe(40); expect(m.updateRanges).toEqual([{ start: 0, count: 40 * 16 }]); sent(m);
    const version = m.version; for (let i = 0; i < 40; i++) expect(to.place(i, at(i))).toBe(false); expect(to.send()).toBe(0); expect(m.version).toBe(version); expect(m.updateRanges).toEqual([]);
    to.place(7, at(99)); to.place(9, at(98)); for (let i = 10; i < 40; i++) to.place(i, at(i)); expect(to.send()).toBe(3); expect(m.updateRanges).toEqual([{ start: 7 * 16, count: 3 * 16 }]); expect(m.version).toBeGreaterThan(version);
    expect(new THREE.Matrix4().fromArray(m.array, 7 * 16).elements[12]).toBe(100);
  });
  it('keeps asking until it has really gone, so a hidden mesh loses nothing', () => {
    const { mesh, to, sent } = make(), m = mesh.instanceMatrix; for (let i = 0; i < 5; i++) to.place(i, at(i)); to.send(); sent(m);
    to.place(2, at(50)); to.send(); /* not drawn this frame */ to.place(4, at(51)); expect(to.send()).toBe(3); expect(m.updateRanges).toEqual([{ start: 2 * 16, count: 3 * 16 }]); sent(m); expect(to.send()).toBe(0);
  });
  it('does the same for inks', () => {
    const { mesh, to, sent } = make(), red = new THREE.Color(1, 0, 0), blue = new THREE.Color(0, 0, 1);
    for (let i = 0; i < 6; i++) { to.place(i, at(i)); to.ink(i, red); } to.send(); sent(mesh.instanceMatrix); sent(mesh.instanceColor!);
    for (let i = 0; i < 6; i++) { to.place(i, at(i)); to.ink(i, red); } expect(to.send()).toBe(0);
    to.ink(3, blue); expect(to.send()).toBe(1); expect(mesh.instanceColor!.updateRanges).toEqual([{ start: 9, count: 3 }]); expect([...mesh.instanceColor!.array.slice(9, 12)]).toEqual([0, 0, 1]);
  });
});
