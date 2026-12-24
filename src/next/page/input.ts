/** Mouse and finger on the new island. Each family has its own touch: swipe, tap, carry up, or drag feed. */
import * as R from '../rules';
import { app, plant } from './app';
import { beachZ, benchAt, FEED, HELPER, LINE, plotAt, plotUnder, spotAt } from './layout';

type Point = { x: number; z: number };
const near = (a: Point, x: number, z: number, r: number) => Math.hypot(a.x - x, a.z - z) <= r;

/** `ground` turns a screen point into a place on the island. `unit` is how many pixels one step there takes. */
export function listen(canvas: HTMLCanvasElement, ground: (x: number, y: number) => Point | null, unit: () => number, hurry: () => void) {
  let finger = -1, last: Point = { x: 0, z: 0 }, beach = false;
  const under = (at: Point) => plotUnder(at.x, at.z, app.g.plots.length);
  const familyAt = (plot: number) => { const p = plot >= 0 ? app.g.plots[plot] : null; return p && R.family(app.N, p.thing); };
  /** Fingers are bigger than the island on a phone, so reach is never less than about 18 pixels. */
  const reach = (r: number) => Math.max(r, Math.min(1.1, 18 / unit()));

  const nearest = (plot: number, at: Point, r: number) => {
    const p = app.g.plots[plot]!, o = plotAt(plot), f = R.family(app.N, p.thing);
    let best = -1, d = reach(r);
    p.spots.forEach((s, i) => { if (s < 1) return; const q = spotAt(f, i, p.spots.length), dist = Math.hypot(at.x - o.x - q.x, at.z - o.z - q.z); if (dist <= d) { d = dist; best = i; } });
    return best;
  };
  const job = (plot: number, at: Point, r: number, all = false) => {
    for (let n = 0; n < 12; n++) {
      const spot = nearest(plot, at, r);
      if (spot < 0 || !R.work(app.g, app.N, plot, spot)) return n > 0;
      app.done.add(familyAt(plot)!);
      if (!all) return true;
    }
    return true;
  };
  const swipe = (a: Point, b: Point) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25));
    for (let i = 0; i <= steps; i++) { const at = { x: a.x + ((b.x - a.x) * i) / steps, z: a.z + ((b.z - a.z) * i) / steps }, plot = under(at); if (familyAt(plot) === 'quick') job(plot, at, 0.5, true); }
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (finger >= 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (app.show) { hurry(); return; }
    if (R.isOver(app.g, app.N)) return;
    const at = ground(e.clientX, e.clientY);
    if (!at) return;
    const plots = app.g.plots.length, plot = under(at), p = plot >= 0 ? app.g.plots[plot] : null, o = plotAt(Math.max(plot, 0)), f = familyAt(plot);
    const idle = R.waiting(app.g), who = idle.findIndex((_, i) => { const b = benchAt(i, plots); return near(at, b.x, b.z, reach(0.6)); });
    beach = R.beachOpen(app.g, app.N) && at.z > beachZ(plots) - 1.1;
    if (app.picked && who < 0 && !beach) {
      if (plot >= 0 && plant(app.picked, plot)) { app.done.add('build'); if (!app.g.plots.includes(null)) app.picked = null; return; }
      if (plot < 0 || !p) return;
      app.picked = null; // touched a plot that can't take it: go back to working
    }
    finger = e.pointerId; last = at; app.pointer = at;
    canvas.setPointerCapture(finger);
    if (beach) { app.chief.to = at.x; return; }
    if (who >= 0) { app.picked = null; app.carry = { what: 'villager', who: idle[who], from: null }; return; }
    if (!p) return;
    if (p.villager !== null && near(at, o.x + HELPER.x, o.z + HELPER.z, 0.6)) { app.carry = { what: 'villager', who: p.villager, from: plot }; return; }
    if (f === 'quick') swipe(at, at);
    if (f === 'many') job(plot, at, 1);
    if (f === 'light') { const spot = nearest(plot, at, 0.75); if (spot >= 0 && !R.isFull(app.g, app.N, p)) app.carry = { what: 'lift', plot, spot }; }
    if (f === 'heavy' && near(at, o.x + FEED.x, o.z + FEED.z, reach(1.1))) app.carry = { what: 'feed', plot };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger || app.show) return;
    for (const m of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const at = ground(m.clientX, m.clientY);
      if (!at) continue;
      app.pointer = at;
      if (beach) { app.chief.to = at.x; continue; }
      if (!app.carry) swipe(last, at);
      last = at;
      const c = app.carry;
      if (c?.what === 'lift' && under(at) === c.plot && at.z < plotAt(c.plot).z + LINE && R.work(app.g, app.N, c.plot, c.spot)) { app.done.add('light'); app.carry = null; }
      if (c?.what === 'feed') { const plot = under(at); if (familyAt(plot) === 'heavy' && at.z < plotAt(plot).z + 0.75 && job(plot, at, 0.8)) app.carry = null; }
    }
  });
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    finger = -1; beach = false;
    const c = app.carry; app.carry = null;
    if (e.type !== 'pointerup' || c?.what !== 'villager' || app.show) return;
    const plot = under(app.pointer);
    if (plot >= 0 ? app.g.plots[plot]?.villager !== c.who && R.place(app.g, c.who, plot) : c.from !== null && R.place(app.g, c.who, null)) app.done.add('villager');
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  // Without this, phone browsers read a fast swipe as a flick and swallow the next tap.
  for (const t of ['touchstart', 'touchmove', 'touchend'] as const) canvas.addEventListener(t, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
