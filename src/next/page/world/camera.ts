/** The camera: far enough back that everything to touch fits any screen, and following every eruption up. */
import * as THREE from 'three';
import { app } from '../app';
import { beachZ, keepIn, land, zoomTo, type Mountain, type Zoom } from '../layout';
import type { Frame } from './frame';
import { beach } from './island';
import { clamp, ease } from './shapes';
import { comfort } from './comfort';

export function makeCamera(canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const v = new THREE.Vector3();
  const home = new THREE.Vector3(), aim = new THREE.Vector3(), atHome = new THREE.Vector3(), atAim = new THREE.Vector3(), dir = new THREE.Vector3(0, 0.74, 0.86).normalize(); // low enough to look across the island, so the mountain stands tall
  let width = 0, tall = 0, pixels = 20, first = true;
  // What the player asked for, and where the view is on its way there. During an eruption it goes back to the whole island.
  const WHOLE: Zoom = { by: 1, x: 0, z: 0 }, half = { x: 8, z: 6 }; let want = WHOLE, now = { ...WHOLE };
  function fit(plots: number, M: Mountain) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === tall)) return;
    width = w; tall = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const l = land(plots), front = beach() ? beachZ(plots) + 1 : l.front + 1.6; half.x = (l.right - l.left) / 2 + 1; half.z = (front + 4.8) / 2;
    const room = 1 - (w > 760 ? 230 : 200) / h, x = (l.left + l.right) / 2;
    const points = [[l.left, 0, front], [l.right, 0, front], [l.left, 0, -4.8], [l.right, 0, -4.8], [M.x, M.height + 1, M.z]];
    let best = 200;
    for (let z = front - 1; z > -8; z -= 0.7) for (let d = 14; d < best; d += 0.5) {
      const look = v.set(x, 0, z).clone(); camera.position.copy(look).addScaledVector(dir, d); camera.lookAt(look); camera.updateMatrixWorld();
      if (points.every(([a, b, c]) => { v.set(a, b, c).project(camera); return Math.abs(v.x) < 0.98 && v.y > -0.95 && v.y < room; })) { best = d; aim.copy(look); home.copy(camera.position); break; }
    }
    pixels = (h / 2) / (Math.tan((camera.fov * Math.PI) / 360) * Math.max(best, 1));
    if (first) { atHome.copy(home); atAim.copy(aim); first = false; }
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
    ease(plots: number, M: Mountain, dt: number) { fit(plots, M); atHome.lerp(home, Math.min(1, dt * 4)); atAim.lerp(aim, Math.min(1, dt * 4)); const to = app.show ? WHOLE : want, k = Math.min(1, dt * 12); for (const i of ['by', 'x', 'z'] as const) now[i] += (to[i] - now[i]) * k; },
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
