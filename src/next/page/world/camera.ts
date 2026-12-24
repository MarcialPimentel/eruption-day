/** The camera: far enough back that everything to touch fits any screen, and following every eruption up. */
import * as THREE from 'three';
import { beachZ, land, type Mountain } from '../layout';
import type { Frame } from './frame';
import { beach } from './island';
import { clamp, ease } from './shapes';
import { comfort } from './comfort';

export function makeCamera(canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const v = new THREE.Vector3();
  const home = new THREE.Vector3(), aim = new THREE.Vector3(), atHome = new THREE.Vector3(), atAim = new THREE.Vector3(), dir = new THREE.Vector3(0, 0.74, 0.86).normalize(); // low enough to look across the island, so the mountain stands tall
  let width = 0, tall = 0, pixels = 20, first = true;
  function fit(plots: number, M: Mountain) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === tall)) return;
    width = w; tall = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const l = land(plots), front = beach() ? beachZ(plots) + 1 : l.front + 1.6, room = 1 - (w > 760 ? 230 : 200) / h, x = (l.left + l.right) / 2;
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
    ground, screen, unit: () => pixels,
    /** Before the first frame, everything is put in place at once instead of eased. */
    isFirst: () => first, snap() { first = true; }, refit() { width = 0; }, tall: () => tall,
    ease(plots: number, M: Mountain, dt: number) { fit(plots, M); atHome.lerp(home, Math.min(1, dt * 4)); atAim.lerp(aim, Math.min(1, dt * 4)); },
    /** Leaves the island with the eruption, and comes back after. */
    follow({ t, stage, show, rise, tipY, M }: Frame) {
      const follow = ease(clamp(rise * 2.5)), y = Math.max(tipY, M.height), shake = (rise > 0 && rise < 0.25 ? 0.12 : 0) + (stage?.hit ? (show?.report.broke != null ? 0.9 : 0.35) * (1 - stage.hit) : 0), far = stage?.big ? 32 : 26;
      camera.position.set(atHome.x + (M.x - atHome.x) * follow + Math.sin(t * 70) * shake * (stage?.big ? 2 : 1) * comfort.shake, atHome.y + (y - 0.5 - atHome.y) * follow, atHome.z + (M.z + far - atHome.z) * follow);
      v.set(atAim.x + (M.x - atAim.x) * follow, atAim.y + (y - 0.5 - atAim.y) * follow, atAim.z + (M.z - atAim.z) * follow); camera.lookAt(v); camera.updateMatrixWorld();
      return { follow, y, far };
    },
  };
}
