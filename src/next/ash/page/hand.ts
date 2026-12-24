/** Mouse and finger: pull a thing out of the pile and fling it, or draw the slingshot back and let go. */
import { drop, fling, hurry, MOUTH, PILE, pick, pileSize, play, pull, SLING } from './game';
import { aim, type Eye } from './scene';

type P = { x: number; y: number };
/** Which way a flick goes, from where the hand was over the last moment. */
export interface Flick { at: P; v: P }
/** Turns a flick into a throw: how far to the side of the crater it comes down, and how hard it was. Null means it was only let go. */
export function throwOf(f: Flick, crater: P, unit: number, h: number, N: typeof play.N): { off: number; power: number } | null {
  const near = { x: (f.at.x - crater.x) / unit, y: (f.at.y - crater.y) / unit }, speed = Math.hypot(f.v.x, f.v.y) / h;
  // Carried all the way there: it drops straight in.
  if (Math.hypot(near.x, near.y) < 1.7) return { off: near.x * 0.5, power: 1 };
  if (speed < N.throw.slow || f.v.y >= 0) return null;
  const x = f.at.y <= crater.y ? f.at.x : f.at.x + (f.v.x * (crater.y - f.at.y)) / f.v.y;
  return { off: ((x - crater.x) / unit) * N.throw.assist, power: Math.min(1, speed / N.throw.full) };
}
/** Turns a pull on the slingshot into a throw. It goes the other way from the pull. Null if it wasn't pulled back. */
export function slingOf(d: P, sling: P, crater: P, unit: number, h: number, N: typeof play.N): { off: number; power: number } | null {
  if (d.y < h * 0.02) return null;
  const x = sling.x + (d.x * (crater.y - sling.y)) / d.y;
  return { off: ((x - crater.x) / unit) * N.slingshot.assist, power: Math.min(1, Math.hypot(d.x, d.y) / h / N.slingshot.full) };
}

export function listen(canvas: HTMLCanvasElement, eye: Eye) {
  let finger = -1, start: P = { x: 0, y: 0 }, trail: (P & { t: number })[] = [];
  const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
  /** What can be picked up here. The pile is easy to hit: never smaller than a fingertip. */
  const under = (p: P) => {
    const u = eye.unit(), reach = Math.max(26, u * 0.75), l = play.loose.filter((l) => l.at >= l.seconds).map((l) => ({ l, d: far(p, eye.spot({ x: l.x, y: 0.4, z: l.z })) })).sort((a, b) => a.d - b.d)[0], size = pileSize(play.g.ash), pile = far(p, eye.spot({ ...PILE, y: size * 0.4 }));
    if (l && l.d < reach && l.d < pile) return l.l;
    return pile < Math.max(44, u * (size + 0.7)) || (play.N.things.pianos.sling && play.hand === null && far(p, eye.spot(SLING)) < u * 0.9) ? 'pile' : null;
  };
  const end = (e: PointerEvent, cancel: boolean) => {
    if (e.pointerId !== finger) return;
    finger = -1; canvas.style.cursor = ''; const h = play.hand; if (!h) return;
    const { h: high } = eye.size(), unit = eye.unit(), crater = eye.spot(MOUTH), now = { x: e.clientX, y: e.clientY };
    aim.on = false; aim.back = { x: 0, z: 0 };
    if (cancel) { drop(); return; }
    if (h.sling) { const s = slingOf({ x: now.x - start.x, y: now.y - start.y }, eye.spot(SLING), crater, unit, high, play.N); if (s) fling(s.off, s.power); else { play.misses++; drop(); } return; }
    // The last tenth of a second says how it was flicked, by when the finger moved and not when a slow phone got round to it. A hand that stopped first isn't throwing.
    const t = e.timeStamp, from = trail.find((p) => t - p.t < 100) ?? trail.at(-1)!, dt = Math.max(0.016, (t - from.t) / 1000), t0 = throwOf({ at: now, v: { x: (now.x - from.x) / dt, y: (now.y - from.y) / dt } }, crater, unit, high, play.N);
    if (t0) fling(t0.off, t0.power); else { if (!h.loose) play.misses++; drop(); }
  };
  // Phone browsers take a flick for a scroll that's still gliding, and swallow the next tap: Erupt would need pressing twice.
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || finger >= 0) return;
    if (play.show) { hurry(); return; }
    const p = { x: e.clientX, y: e.clientY }, on = under(p); if (!on) return;
    if (!(on === 'pile' ? pull(eye.lift(p.x, p.y)) : pick(on))) return;
    finger = e.pointerId; start = p; trail = [{ ...p, t: e.timeStamp }]; canvas.setPointerCapture(finger); canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = { x: e.clientX, y: e.clientY };
    if (e.pointerId !== finger) { if (finger < 0 && e.pointerType === 'mouse') canvas.style.cursor = !play.show && under(p) ? 'grab' : ''; return; }
    trail.push({ ...p, t: e.timeStamp }); if (trail.length > 40) trail.shift();
    const h = play.hand; if (!h) return;
    if (!h.sling) { h.at = eye.lift(p.x, p.y); return; }
    const d = { x: p.x - start.x, y: p.y - start.y }, { h: high } = eye.size(), s = slingOf(d, eye.spot(SLING), eye.spot(MOUTH), eye.unit(), high, play.N), long = Math.min(1, Math.hypot(d.x, d.y) / high / play.N.slingshot.full) * 1.9, n = Math.hypot(d.x, d.y) || 1;
    aim.back = d.y > 0 ? { x: (d.x / n) * long, z: (d.y / n) * long } : { x: 0, z: 0 }; aim.on = !!s; if (s) { aim.off = s.off; aim.power = s.power; }
  });
  canvas.addEventListener('pointerup', (e) => end(e, false)); canvas.addEventListener('pointercancel', (e) => end(e, true));
}
