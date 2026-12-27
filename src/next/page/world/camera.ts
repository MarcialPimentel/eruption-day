/** The camera: far enough back that everything to touch fits any screen, and following every eruption up. */
import * as THREE from 'three';
import { app } from '../app';
import { beachZ, keepIn, land, zoomTo, type Mountain, type Zoom } from '../layout';
import type { Frame } from './frame';
import { beach } from './island';
import { clamp, ease } from './shapes';
import { comfort } from './comfort';
import { drawn } from './pace';

export function makeCamera(canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const v = new THREE.Vector3();
  const home = new THREE.Vector3(), aim = new THREE.Vector3(), atHome = new THREE.Vector3(), atAim = new THREE.Vector3(), dir = new THREE.Vector3(0, 0.74, 0.86).normalize(); // low enough to look across the island, so the mountain stands tall
  let width = 0, tall = 0, pixels = 20, first = true;
  // How much of the bottom of the picture a panel lies over, and how tall the part above it is on its way there. The island is fitted into that part; the picture goes on underneath.
  let covered = 0, above = 0, keep: number[][] | null = null, stale = false, full = 0, lens = 0;
  function shape(to: number) { lens = to; camera.aspect = width / to; if (to < full) camera.setViewOffset(width, to, 0, 0, width, full); else { camera.clearViewOffset(); camera.updateProjectionMatrix(); } }
  // What the player asked for, and where the view is on its way there. During an eruption it goes back to the whole island.
  const WHOLE: Zoom = { by: 1, x: 0, z: 0 }, half = { x: 8, z: 6 }; let want = WHOLE, now = { ...WHOLE };
  function fit(plots: number, M: Mountain) {
    const w = canvas.clientWidth, all = canvas.clientHeight, h = all - Math.min(covered, all * 0.7);
    if (!w || !all || (w === width && h === tall && all === full && !stale)) return;
    const was = lens, same = w === width && all === full; if (!same) { renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * drawn.sharp); renderer.setSize(w, all, false); }
    width = w; tall = h; full = all; stale = false; camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); // fitted to the part in sight
    const l = land(plots), front = beach() ? beachZ(plots) + 1 : l.front + 1.6; half.x = (l.right - l.left) / 2 + 1; half.z = (front + 4.8) / 2;
    const room = 1 - (above ? above * 2 + 8 : w > 760 ? 230 : 200) / h, x = (l.left + l.right) / 2;
    const points = keep ? [...keep, [M.x, M.height + 1.4, M.z]] : [[l.left, 0, front], [l.right, 0, front], [l.left, 0, -4.8], [l.right, 0, -4.8], [M.x, M.height + 1, M.z]];
    let best = 200;
    for (let z = front - 1; z > (keep ? -30 : -8); z -= 0.7) for (let d = 14; d < best; d += 0.5) {
      const look = v.set(x, 0, z).clone(); camera.position.copy(look).addScaledVector(dir, d); camera.lookAt(look); camera.updateMatrixWorld();
      if (points.every(([a, b, c]) => { v.set(a, b, c).project(camera); return v.z < 1 && Math.abs(v.x) < 0.98 && v.y > -0.95 && v.y < room; })) { best = d; aim.copy(look); home.copy(camera.position); break; }
    }
    pixels = (h / 2) / (Math.tan((camera.fov * Math.PI) / 360) * Math.max(best, 1));
    if (first) { atHome.copy(home); atAim.copy(aim); first = false; shape(h); } else shape(same ? was : h); // a panel came or went: ease() takes the picture there
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), hit = new THREE.Vector3();
  function ground(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera);
    return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  function screen(x: number, z: number) { const b = canvas.getBoundingClientRect(); v.set(x, 0.2, z).project(camera); return { x: b.left + ((v.x + 1) / 2) * b.width, y: b.top + ((1 - v.y) / 2) * b.height }; }
  return {
    ground, screen, unit: () => pixels * now.by, zoomed: () => want.by,
    /** Closer or further, round a place on the screen (the middle if none is given). */
    zoom(by: number, x?: number, y?: number) { const at = (x !== undefined && y !== undefined && ground(x, y)) || { x: aim.x + want.x, z: aim.z + want.z }; want = zoomTo(want, by, app.N.zoom.most, at, aim, half); },
    /** Drags the view along with the pointer, while it's zoomed in. */
    pan(fromX: number, fromY: number, x: number, y: number) { const a = ground(fromX, fromY), b = ground(x, y); if (a && b) { want = keepIn({ by: want.by, x: want.x + a.x - b.x, z: want.z + a.z - b.z }, half); now.x = want.x; now.z = want.z; } },
    whole() { want = WHOLE; },
    /** Before the first frame, everything is put in place at once instead of eased. */
    isFirst: () => first, snap() { first = true; }, refit() { width = 0; }, tall: () => tall,
    /** Panels lie over this many pixels at the bottom and the top. What must stay in sight between them can be named; otherwise it's the whole island. */
    cover(bottom: number, top = 0, points: number[][] | null = null) { if (bottom === covered && top === above && points === keep) return; covered = bottom; above = top; keep = points; stale = true; },
    ease(plots: number, M: Mountain, dt: number) { fit(plots, M); const pace = Math.min(1, dt * (covered ? 9 : 4)); atHome.lerp(home, pace); atAim.lerp(aim, pace); if (lens !== tall) shape(Math.abs(tall - lens) < 0.5 ? tall : lens + (tall - lens) * pace); const to = app.show ? WHOLE : want, k = Math.min(1, dt * 12); for (const i of ['by', 'x', 'z'] as const) now[i] += (to[i] - now[i]) * k; },
    /** Leaves the island with the eruption, and comes back after. */
    follow({ t, stage, show, rise, tipY, M }: Frame) {
      const follow = ease(clamp(rise * 2.5)), y = Math.max(tipY, M.height), shake = (rise > 0 && rise < 0.25 ? 0.12 : 0) + (stage?.hit ? (show?.report.broke != null ? 0.9 : 0.35) * (1 - stage.hit) : 0), far = stage?.big ? 32 : 26;
      const ax = atAim.x + now.x, az = atAim.z + now.z, hx = ax + (atHome.x - atAim.x) / now.by, hy = atAim.y + (atHome.y - atAim.y) / now.by, hz = az + (atHome.z - atAim.z) / now.by;
      camera.position.set(hx + (M.x - hx) * follow + Math.sin(t * 70) * shake * (stage?.big ? 2 : 1) * comfort.shake, hy + (y - 0.5 - hy) * follow, hz + (M.z + far - hz) * follow);
      v.set(ax + (M.x - ax) * follow, atAim.y + (y - 0.5 - atAim.y) * follow, az + (M.z - az) * follow); camera.lookAt(v); camera.updateMatrixWorld();
      return { follow, y, far };
    },
  };
}
