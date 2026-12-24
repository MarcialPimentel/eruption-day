/** Life on the island: what grows and piles up, villagers, what the player carries, and the beach. */
import * as R from '../../rules';
import { app } from '../app';
import { beachZ, benchAt, FEED, HELPER, LINE, litterAt, PITCH, plotAt, spotAt, TILE } from '../layout';
import type { Frame } from './frame';
import { beach } from './island';
import { MOST, SIZE, type Models } from './models';
import { noise } from './shapes';

/** Where one of a plot's pile stands. */
export const pileAt = (f: R.Family, i: number, t: number) => {
  if (f === 'quick') return { x: -0.5 + (i % 10) * 0.21, y: 0.1 + Math.floor(i / 30) * 0.2, z: -1.45 + (Math.floor(i / 10) % 3) * 0.28, turn: 0 };
  const slow = t * 0.35 + noise(i + 3) * 9, still = f === 'heavy' ? 0.25 : 1;
  return { x: -0.55 + noise(i * 3 + 1) * 1.95 + Math.sin(slow) * 0.12 * still, y: 0.08 + (f === 'light' ? 0.05 + Math.abs(Math.sin(t * 2 + i)) * 0.1 : Math.abs(Math.sin(t * 5 + i)) * 0.03), z: -1.5 + noise(i * 7 + 2) * 0.95 + Math.cos(slow) * 0.08 * still, turn: (Math.sin(slow) * 1.6 + noise(i) * 6) * still };
};

export function drawVillage({ BODY, stalk, egg, fence, hay, planks, dot, bar, rail, villager, chief, lump, seed, find, post, cap, hut, totem, lantern, flame, doorway, pool }: Models, { t, stage, show, plots, edge, M, night }: Frame) {
  const { g, N, carry, pointer } = app;
  // The village round the plots. At the Big One it has gone in with everything else.
  if (!(stage?.big && stage.run > 0.35)) {
    const h = TILE / 2 - 0.1, lit = night * (1 - (stage ? Math.min(1, stage.run * 3) : 0));
    pool.skin.opacity = 0.5 * lit;
    for (let i = 0; i < plots; i++) {
      const o = plotAt(i), p = g.plots[i], ready = !!p && (R.isFull(g, N, p) || p.spots.some((s) => s >= 1));
      for (const [a, b] of [[-h, -h], [h, -h], [-h, h], [h, h]]) { post.put(o.x + a, 0.06, o.z + b); if (lit > 0.02) { flame.put(o.x + a, 0.62, o.z + b, lit); if ((a < 0) === (b < 0)) pool.put(o.x + a, 0.075, o.z + b, 1.5); } if (ready) cap.put(o.x + a, 0.06 + Math.abs(Math.sin(t * 3 + i)) * 0.05, o.z + b); }
    }
    // Huts stand at the sides, never in front where the bar would cut them off. A few villagers only stand, sit or wander by them: looks only.
    for (let k = 0, n = plots >= 6 ? 4 : 2; k < n; k++) {
      const side = k % 2 ? 1 : -1, x = side < 0 ? edge.left - 1.5 : edge.right + 1.5, z = k < 2 ? 1 : -2.7;
      const big = 1 + noise(k) * 0.15, turn = -side * 1.25; hut.put(x, 0, z, big, turn); lantern.put(x - side * 0.95, 1.05, z + 0.55);
      if (lit > 0.02) { doorway.put(x + Math.sin(turn) * 0.83 * big, 0.27 * big, z + Math.cos(turn) * 0.83 * big, big * lit, turn); pool.put(x - side * 1.1, 0.075, z + 0.7, 2.6); }
      const a = t * 0.22 + k * 1.9, walk = Math.sin(a * 0.37 + k) > -0.3;
      const w = walk ? a : Math.floor(a) + k;
      villager.put(x + side * 0.25 + Math.cos(w) * 0.75, 0.04 + (walk ? Math.abs(Math.sin(t * 7 + k)) * 0.07 : 0), z + 1.55 + Math.sin(w * 1.3) * 0.35, 0.8, w);
      villager.put(x + side * 1.05, -0.02, z + 0.95 + k * 0.05, 0.78, -side * 0.6, 0.5 + Math.sin(t * 1.3 + k) * 0.02);
    }
    // The two tall banded posts stand clear at the foot of the mountain, either side of the way up.
    const back = 1 - PITCH - TILE / 2 - 0.35;
    for (const side of [-1, 1]) { totem.put(side * 1.15, 0, back, 2.1); if (lit > 0.02) { flame.put(side * 1.15, 4.35, back, 2.4 * lit); pool.put(side * 1.15, 0.075, back + 0.6, 2.2); } }
  }
  const helper = (i: number, x: number, z: number, y = 0, size = 0.95) => { villager.put(x, 0.08 + y, z, size); const s = g.villagers[i]?.skill ?? 0; rail.put(x, 1.55 * size + 0.1, z, 0.9, 0, 0.9, 0.8); if (s > 0.02) bar.put(x - 0.4 * (1 - s), 1.55 * size + 0.12, z + 0.03, 1, 0, 1, 0.8 * s); };
  g.plots.forEach((p, i) => {
    if (!p) return;
    const o = plotAt(i), f = R.family(N, p.thing), full = R.isFull(g, N, p), b = BODY[p.thing];
    p.spots.forEach((s, j) => {
      const at = spotAt(f, j, p.spots.length), x = o.x + at.x, z = o.z + at.z, ripe = s >= 1 && !full, bounce = ripe ? Math.abs(Math.sin(t * 4 + j)) * 0.08 : 0;
      if (carry?.what === 'lift' && carry.plot === i && carry.spot === j) return;
      if (p.thing === 'corn') { stalk.put(x, 0.08, z, 0.9, j, 0.25 + s * 0.85); if (s >= 1) b.put(x, 0.62 + bounce, z, 1.35); return; }
      if (p.thing === 'chickens') { if (s > 0.15) egg.put(x, 0.08 + bounce, z, 0.35 + s * 0.8); } else b.put(x, 0.08 + bounce, z, SIZE[p.thing] * (0.3 + s * (f === 'heavy' && p.spots.length === 1 ? 1.1 : 0.75)), f === 'light' ? noise(j + i) * 6 : 0);
      if (ripe && f !== 'quick') dot.put(x, (f === 'heavy' ? 1.25 : 1.05) + bounce, z);
    });
    if (f === 'heavy') (p.thing === 'cows' ? hay : planks).put(o.x + FEED.x, 0.08, o.z + FEED.z, 1);
    if (f === 'light') for (let j = 0; j < 5; j++) fence.put(o.x - 1.5 + j * 0.62, 0.08, o.z + LINE, 1);
    if (!stage) for (let j = 0, n = Math.min(p.pile, MOST[f]); j < n; j++) { const at = pileAt(f, j, t); b.put(o.x + at.x, at.y, o.z + at.z, SIZE[p.thing], at.turn); }
    if (p.villager !== null && !(carry?.what === 'villager' && carry.who === p.villager)) helper(p.villager, o.x + HELPER.x, o.z + HELPER.z, p.effort > 0 && !full && !stage ? Math.abs(Math.sin(t * 9)) * 0.16 : 0);
  });
  let seat = 0;
  if (!show?.big) for (const i of R.waiting(g)) { if (carry?.what === 'villager' && carry.who === i) { seat++; continue; } const b = benchAt(seat++, plots); helper(i, b.x, b.z, app.done.has('villager') ? 0 : Math.abs(Math.sin(t * 3)) * 0.25, 1.05); }
  if (carry?.what === 'villager') helper(carry.who, pointer.x, pointer.z, 0.5, 1.15);
  if (carry?.what === 'lift') { const p = g.plots[carry.plot]; if (p) BODY[p.thing].put(pointer.x, 0.5 + Math.sin(t * 14) * 0.05, pointer.z, SIZE[p.thing] * 1.3); }
  if (carry?.what === 'feed') (g.plots[carry.plot]?.thing === 'cows' ? hay : planks).put(pointer.x, 0.8, pointer.z, 0.7);
  if (beach()) {
    const z = beachZ(plots), walking = Math.abs(app.chief.to - app.chief.x) > 0.05;
    if (!stage) for (const f of g.fallout) { const at = litterAt(f.spot, plots); (f.what === 'ash' ? lump : f.what === 'seed' ? seed : find).put(at.x, -0.18 + (f.what === 'ash' ? 0 : Math.abs(Math.sin(t * 3 + f.spot)) * 0.14), at.z, 1, f.spot * 1.7); }
    chief.put(app.chief.x, -0.18 + (walking ? Math.abs(Math.sin(t * 11)) * 0.18 : 0), z, 1.05, walking ? Math.sign(app.chief.to - app.chief.x) * 1.2 : 0);
  }
  // Light things still up there circle the crater.
  if (!stage) g.orbit.forEach((o, lot) => { for (let i = 0, n = Math.min(12, 3 + Math.floor(Math.log2(1 + o.size))); i < n; i++) { const a = i * 2.4 + lot * 0.8 + t * (0.25 + noise(i) * 0.2), r = M.crater + 1.5 + noise(i + 4) * 2.4; BODY[R.isOpen(g, N, 'balloons') ? 'balloons' : 'goats'].put(M.x + Math.cos(a) * r, M.height + 0.2 + lot * 0.5 + noise(i + 8), M.z + Math.sin(a) * r * 0.6, 0.45, t + i); } });
}
