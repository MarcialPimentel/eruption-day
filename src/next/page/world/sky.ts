/** Everything above the island: things to hit and their signs, clouds, stars, and the color of the sky. */
import * as THREE from 'three';
import { app } from '../app';
import { climbHeight, climbY, type Mountain } from '../layout';
import { look, world as W } from '../look';
import { height as heightText } from '../format';
import { clear, type Frame } from './frame';
import { C, clamp, noise } from './shapes';
import { skyThings } from './targets';
import { paint } from '../hud/icons';
import { comfort } from './comfort';

/** The edge of space is a film across the whole sky, not a thing hanging in it. */
const EDGE = 'edge';
export function makeSky(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
  // A few big cut clouds, flat underneath: each is three uneven lumps.
  const cloudAt = (y: number, z: number) => { for (let i = 0; i < 27; i++) { const n = Math.floor(i / 3), k = i % 3, side = n % 2 ? 1 : -1, big = 1.5 + noise(n + 5) * 1.3, s = big * (k === 1 ? 1 : 0.62 + noise(i) * 0.2); clouds.setMatrixAt(i, m4.compose(v.set(side * (6 + noise(n) * 12) + (k - 1) * big * 1.25, y + noise(n + 40) * 14, z - 4 - noise(n + 9) * 14 + noise(i + 2) * 0.8), q.identity(), s3.set(s * 1.5, s * (0.75 + noise(i + 7) * 0.3), s * 1.1))); } clouds.instanceMatrix.needsUpdate = true; };
  const lump = new THREE.DodecahedronGeometry(1, 0); { const p = lump.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.3) p.setY(i, -0.3); lump.computeVertexNormals(); }
  const clouds = new THREE.InstancedMesh(lump, new THREE.MeshLambertMaterial({ color: look.cloud, flatShading: true }), 27); clouds.frustumCulled = false; scene.add(clouds);
  const stars = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) stars.set([(noise(i) - 0.5) * 130, noise(i + 700) * 120, -25 - noise(i + 90) * 30], i * 3);
  const starPoints = new THREE.BufferGeometry(); starPoints.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  const starSkin = new THREE.PointsMaterial({ color: look.star, size: 0.35, transparent: true }), starField = new THREE.Points(starPoints, starSkin); scene.add(starField);
  // A break throws two thin rings across the sky: a pale one, then the village's teal mark. Never brighter than the fire.
  const rings = [W.shell, W.teal].map((c) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.91, 1, 48), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(0.6), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); r.visible = false; r.frustumCulled = false; scene.add(r); return r; });
  let signed = '';
  const inOrder = (all: Record<string, THREE.Group>) => app.N.sky.map((s) => (all[s.id] ??= new THREE.Group())), big = skyThings(), small = skyThings();
  let things = inOrder(big); things.forEach((o) => scene.add(o));
  // The next thing to hit also hangs in the corner of the view, so there's always something to look up at.
  let corner = inOrder(small), hung = app.N.sky.map((s) => s.id).join(); corner.forEach((o) => camera.add(o));
  /** The front page hangs other things in the sky after a Big One. */
  function again(M: Mountain) {
    const now = app.N.sky.map((s) => s.id).join(); if (now === hung) return; hung = now;
    things.forEach((o) => scene.remove(o)); things = inOrder(big); things.forEach((o, i) => { scene.add(o); o.userData.y = climbY(app.N.sky[i].height, M.height); });
    corner.forEach((o) => camera.remove(o)); corner = inOrder(small); corner.forEach((o) => camera.add(o)); signed = '';
  }

  function sign(id: string, words: string, back: string) {
    const c = document.createElement('canvas'), x = c.getContext('2d')!, font = `700 44px ${look.font}`;
    x.font = font; const w = Math.ceil(x.measureText(words).width) + 44 + 66; c.width = w; c.height = 96; x.font = font;
    x.fillStyle = back; x.beginPath(); x.roundRect(0, 8, w, 80, 20); x.fill(); paint(x, id, 18, 20, 56); x.fillStyle = look.ink; x.textBaseline = 'middle'; x.fillText(words, 22 + 66, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); o.userData.wide = w / 80; scene.add(o); return o;
  }
  const free = (o: THREE.Sprite) => { scene.remove(o); o.material.map?.dispose(); o.material.dispose(); };
  let signs: THREE.Sprite[] = [], flag: THREE.Sprite | null = null, flagged = -1;
  return {
    /** Hangs everything at its height again, after the mountain has grown. */
    hang(M: Mountain) {
      const top = (m: number) => climbY(m, M.height);
      things.forEach((o, i) => { o.userData.y = top(app.N.sky[i]?.height ?? 1e12); o.userData.z = M.z; });
      cloudAt(top(700), M.z); starField.position.set(0, top(60000), M.z); signed = '';
    },
    label({ show, M }: Frame) {
      again(M);
      const { g, N } = app;
      const heights = N.sky.map((s) => s.height);
      if (signed !== heights.join()) { signed = heights.join(); signs.forEach(free); things.forEach((o, i) => { o.userData.y = climbY(heights[i] ?? 1e12, M.height); }); signs = heights.map((h, i) => sign(N.sky[i].id, heightText(h), look.paper)); flagged = -1; }
      const best = show ? show.before : g.best;
      if (best !== flagged) { flagged = best; if (flag) free(flag); flag = best > 0 ? sign('flag', `Best ${heightText(best)}`, look.lavaHot) : null; }
    },
    draw({ t, stage, show, M, top, tipY }: Frame, { follow, y, far }: { follow: number; y: number; far: number }, tall: number) {
      const { g, N } = app, best = show ? show.before : g.best;
      // Broken ones have been knocked aside and stay there, scorched and crooked.
      const aimed = show && !show.pretend && show.report.broke !== null ? g.broken - 1 : g.broken, half = Math.tan((camera.fov * Math.PI) / 360), room = far * half * camera.aspect;
      clear.r = 0;
      things.forEach((o, i) => {
        const at = N.sky[i]; o.visible = !!at && follow > 0.3; if (!at) return;
        const breaking = show?.report.broke === i ? (stage?.hit ?? 0) : 0, gone = i < aimed ? 1 : breaking, side = i % 2 ? 1 : -1, wobble = show?.report.hit === i && stage?.hit ? Math.sin(t * 50) * 0.3 * (1 - stage.hit) : 0;
        const wide = at.id === EDGE; // the edge of space is a film across the whole sky
        // Whatever isn't next yet waits off to the side, so two close in height never sit on each other.
        const aside = i > aimed ? side * Math.min(4.5, room * 0.5) : 0;
        o.position.set(M.x + (wide ? 0 : side * gone * Math.min(6, room * 0.6) + aside) + wobble, o.userData.y + 1.6 - gone * 0.8, M.z + (gone ? -2 : 0)); o.rotation.z = gone * side * (wide ? 0.22 : 0.7); o.scale.setScalar(wide ? 1 : breaking ? 1.15 + Math.sin(breaking * Math.PI) * 0.9 : 1.15 - gone * 0.35);
        const struck = show?.report.hit === i && !wide ? (stage?.hit ?? 0) : 0; if (struck > 0 && struck < 1) clear.r = Math.min(1, struck * 8) * Math.min(1, (1 - struck) * 5) * 3.4, clear.x = o.position.x, clear.y = o.position.y;
        if (show?.report.broke === i) rings.forEach((r, k) => { const e = clamp(breaking * 1.5 - k * 0.3); r.visible = e > 0 && e < 1; r.position.set(M.x, o.userData.y + 1.6, M.z + 0.5); r.scale.setScalar(1 + (1 - (1 - e) ** 2) * room * (k ? 1.5 : 2.2)); r.material.opacity = (1 - e) ** 1.5 * comfort.flash; });
        // The thing being broken comes in front of the crowd for that moment, so it is never lost in it.
        if (o.userData.front !== breaking > 0) { o.userData.front = breaking > 0; o.renderOrder = breaking > 0 ? 50 : 0; o.traverse((c) => { const m = (c as THREE.Mesh).material as THREE.Material | undefined; if (m) { c.renderOrder = o.renderOrder; m.depthTest = !(breaking > 0); } }); }
        if (breaking) { o.rotation.x = breaking * 5 * side; o.rotation.y = breaking * 3; } else if (i >= aimed) o.rotation.x = o.rotation.y = 0;
        const s = signs[i]; if (s) { s.visible = o.visible && i >= aimed && !gone; const k = Math.min(1, (room * 0.8) / s.userData.wide); s.scale.set(s.userData.wide * k, 1.2 * k, 1); const under = aside && !wide; /* the next one's own label goes on the side nothing waits on */ s.center.set(under ? 0.5 : side > 0 ? 0 : 1, 0.5); s.position.set(M.x + (under ? aside : side * (gone ? 2 : 3.2) * Math.min(1, room / 8)), o.userData.y + (wide ? 1.4 : under ? -0.4 : 0.4), M.z + 1); }
      });
      if (show?.report.broke == null || !stage?.hit) for (const r of rings) r.visible = false;
      if (flag) { flag.visible = follow > 0.3 && tipY < top(best) + 2; const k = Math.min(1, (room * 0.8) / flag.userData.wide); flag.scale.set(flag.userData.wide * k, 1.2 * k, 1); flag.center.set(1, 1.4); flag.position.set(M.x - 1.6, top(best), M.z + 1); }
      corner.forEach((o, i) => { o.visible = i === g.broken && !!N.sky[i] && follow < 0.05 && !show; if (!o.visible) return; const d = 30; o.position.set(d * half * camera.aspect * 0.8, d * half * (1 - 330 / Math.max(tall, 400)) + Math.sin(t) * 0.15, -d); o.rotation.set(N.sky[i]?.id === EDGE ? 0.4 : 0, N.sky[i]?.id === EDGE ? 0 : Math.sin(t * 0.5) * 0.5, 0); o.scale.setScalar(N.sky[i]?.id === EDGE ? 0.2 : 0.62); });

      const altitude = follow * climbHeight(y, M.height), part = clamp((top(altitude) - M.height) / 60), stops = [0, 0.42, 0.62, 0.85, 1.05]; let i = 0; while (i < 3 && part > stops[i + 1]) i++;
      (scene.background as THREE.Color).copy(C(look.sky[i])).lerp(C(look.sky[i + 1]), clamp((part - stops[i]) / (stops[i + 1] - stops[i])));
      starSkin.opacity = clamp((part - 0.65) * 5);
      return part;
    },
  };
}
