/**
 * Sends a many-at-once mesh's places and inks to the graphics card only when one of them really changed, and only the stretch that did.
 * Before this every such mesh sent its whole list every frame, used or not: most of a megabyte a frame for heaps that never move.
 */
import type * as THREE from 'three';

/** One list of numbers on its way to the graphics card: which of it has changed since it was last sent. */
function list(attr: () => THREE.InstancedBufferAttribute | null, size: number) {
  let lo = Infinity, hi = -1, hooked: THREE.InstancedBufferAttribute | null = null;
  return {
    /** Writes one entry. True if it was different from what is there. */
    write(i: number, from: ArrayLike<number>): boolean {
      const a = attr()!.array as Float32Array, o = i * size; let changed = false;
      for (let k = 0; k < size; k++) { const v = Math.fround(from[k]); if (a[o + k] !== v) { a[o + k] = v; changed = true; } }
      if (changed) { if (i < lo) lo = i; if (i > hi) hi = i; }
      return changed;
    },
    /** Asks for the changed stretch to be sent. It stays asked for until it has gone, so a mesh that is out of sight for a while loses nothing. */
    send(): number {
      const a = attr(); if (!a || hi < 0) return 0;
      if (hooked !== a) { hooked = a; a.onUpload(() => { lo = Infinity; hi = -1; }); }
      a.clearUpdateRanges(); a.addUpdateRange(lo * size, (hi - lo + 1) * size); a.needsUpdate = true;
      return hi - lo + 1;
    },
  };
}
const INK = [0, 0, 0];
export function sender(mesh: THREE.InstancedMesh) {
  const places = list(() => mesh.instanceMatrix, 16), inks = list(() => mesh.instanceColor, 3);
  return {
    place(i: number, m: THREE.Matrix4) { return places.write(i, m.elements); },
    ink(i: number, c: THREE.Color) { if (!mesh.instanceColor) mesh.setColorAt(i, c); INK[0] = c.r; INK[1] = c.g; INK[2] = c.b; return inks.write(i, INK); },
    /** Once a frame, after everything is placed. Says how many entries were asked to be sent, for the tests. */
    send() { return places.send() + inks.send(); },
  };
}
