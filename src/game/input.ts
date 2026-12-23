import * as R from '../core/rules';
import { app, buy } from './app';
import { benchAt, HAY, HELPER, landingAt, PEN, plotAt, plotUnder, spotAt } from './layout';

type Point = { x: number; z: number };
const near = (a: Point, x: number, z: number, r: number) => Math.hypot(a.x - x, a.z - z) <= r;

/** Mouse and finger on the island. `ground` turns a screen point into a place on the island. */
export function listen(canvas: HTMLCanvasElement, ground: (x: number, y: number) => Point | null, hurry: () => void) {
  let finger = -1, last: Point = { x: 0, z: 0 };

  const nearest = (plot: number, at: Point, reach: number) => {
    const p = app.g.plots[plot]!, o = plotAt(plot);
    let best = -1, d = reach;
    p.spots.forEach((s, i) => {
      if (s < 1) return;
      const q = spotAt(p.kind, i), dist = Math.hypot(at.x - o.x - q.x, at.z - o.z - q.z);
      if (dist <= d) { d = dist; best = i; }
    });
    return best;
  };
  const job = (plot: number, at: Point, reach: number, all = false) => {
    for (let n = 0; n < 12; n++) {
      const spot = nearest(plot, at, reach);
      if (spot < 0 || !R.work(app.g, app.T, plot, spot)) return n > 0;
      app.done.add(app.g.plots[plot]!.kind);
      if (!all) return true;
    }
    return true;
  };
  /** Anything from orbit under the pointer is caught. True if something was. */
  const grab = (at: Point) => {
    const under = app.g.drops.filter((d) => { const l = landingAt(d); return near(at, l.x, l.z, 0.85); });
    for (const d of under) if (R.catchDrop(app.g, app.T, d)) app.done.add('drop');
    return under.length > 0;
  };
  const swipe = (a: Point, b: Point) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25));
    for (let i = 0; i <= steps; i++) {
      const at = { x: a.x + ((b.x - a.x) * i) / steps, z: a.z + ((b.z - a.z) * i) / steps }, plot = plotUnder(at.x, at.z);
      grab(at);
      if (plot >= 0 && app.g.plots[plot]?.kind === 'farm') job(plot, at, 0.5, true);
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (finger >= 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (app.show) { hurry(); return; }
    const at = ground(e.clientX, e.clientY);
    if (!at) return;
    const plot = plotUnder(at.x, at.z), p = plot >= 0 ? app.g.plots[plot] : null, o = plotAt(Math.max(plot, 0));
    const waiting = Array.from({ length: R.freeHelpers(app.g) }, (_, i) => benchAt(i)).some((b) => near(at, b.x, b.z, 0.75));
    if (app.picked && !waiting) {
      if (plot >= 0 && buy(app.picked, () => R.build(app.g, app.T, app.picked!, plot))) { app.done.add('build'); app.picked = null; return; }
      if (plot < 0 || !p) return;
      app.picked = null; // tapped a plot that can't take it: go back to working
    }
    finger = e.pointerId; last = at; app.pointer = at;
    canvas.setPointerCapture(finger);
    if (waiting) { app.picked = null; app.carry = { what: 'helper', from: null }; return; }
    if (grab(at) || !p) return;
    if (p.helper && near(at, o.x + HELPER.x, o.z + HELPER.z, 0.6)) { app.carry = { what: 'helper', from: plot }; return; }
    if (p.kind === 'farm') swipe(at, at);
    if (p.kind === 'coop') job(plot, at, 1);
    if (p.kind === 'goat') { const spot = nearest(plot, at, 0.75); if (spot >= 0 && !R.isFull(app.g, app.T, p)) app.carry = { what: 'goat', plot, spot }; }
    if (p.kind === 'pasture' && near(at, o.x + HAY.x, o.z + HAY.z, 1.1)) app.carry = { what: 'hay', plot };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger || app.show) return;
    for (const m of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const at = ground(m.clientX, m.clientY);
      if (!at) continue;
      app.pointer = at;
      if (!app.carry) swipe(last, at);
      last = at;
      if (app.carry?.what === 'goat') {
        const c = app.carry;
        if (plotUnder(at.x, at.z) === c.plot && at.z < plotAt(c.plot).z + PEN && R.work(app.g, app.T, c.plot, c.spot)) { app.done.add('goat'); app.carry = null; }
      }
      if (app.carry?.what === 'hay') {
        const plot = plotUnder(at.x, at.z);
        if (plot >= 0 && app.g.plots[plot]?.kind === 'pasture' && at.z < plotAt(plot).z + 0.75 && job(plot, at, 0.7)) app.carry = null;
      }
    }
  });
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    finger = -1;
    const c = app.carry; app.carry = null;
    if (e.type !== 'pointerup' || c?.what !== 'helper' || app.show) return;
    const plot = plotUnder(app.pointer.x, app.pointer.z);
    if (plot >= 0 ? R.moveHelper(app.g, c.from, plot) : c.from !== null && R.moveHelper(app.g, c.from, null)) app.done.add('helper');
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  // Without this, phone browsers read a fast swipe as a flick and swallow the next tap, so Erupt! could do nothing.
  for (const t of ['touchstart', 'touchmove', 'touchend'] as const) canvas.addEventListener(t, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
