import './theme';
import './style.css';
import * as R from './core/rules';
import { app, isHit, load, save, step } from './game/app';
import * as hud from './game/hud';
import { setupFeedback } from './game/feedback';
import { listen } from './game/input';
import { climbHeight, climbY, VOLCANO } from './game/layout';
import { makeWorld } from './game/world';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const world = makeWorld(canvas);
hud.setup();
setupFeedback();
if (import.meta.env.DEV) await (await import('./test-scene/panel')).open(world);
load();
listen(canvas, world.ground, () => { if (app.show && app.show.at < app.show.seconds * 0.8) app.show.at = app.show.seconds * 0.8; });

/** Splits the show into: everyone runs in, the eruption climbs, it hangs there a moment, then back home. */
function stage() {
  const s = app.show;
  if (!s) return null;
  const p = s.at / s.seconds, runs = 0.3, big = isHit(s.report), top = big ? 0.64 : 0.72;
  const run = clamp(p / runs), up = clamp((p - runs) / (top - runs)), down = s.report.won ? 0 : clamp((p - 0.87) / 0.13);
  const eased = 1 - (1 - up) ** 2.2, end = climbY(Math.min(s.report.height, R.goalHeight(app.T, R.goalCount(app.T) - 1)));
  const tip = up > 0 ? climbHeight(VOLCANO.height + (end - VOLCANO.height) * eased) : 0;
  const passed = s.report.newGoals.filter((i) => tip >= R.goalHeight(app.T, i) * 0.999).at(-1);
  hud.counts(p < runs + 0.04 ? clamp(run * 1.15) : null);
  const note = passed !== undefined ? `${hud.GOAL_NAMES[passed]}!` : up >= 1 && s.report.height > s.report.before && s.report.before > 0 ? 'New best!' : '';
  hud.climb(up > 0 && down < 0.6 && !(s.report.won && p >= 0.95) ? (up >= 1 && !s.report.won ? s.report.height : tip) : null, note);
  return { run, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit: big ? clamp((p - top) / 0.2) : 0 };
}

let last = 0, clockTime = 0, unsaved = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - last) / 1000); last = now;
  if (!app.paused) { step(real * app.speed); clockTime += real * app.speed; }
  world.draw(clockTime, stage());
  if (!app.show) { hud.counts(null); hud.climb(null); }
  hud.ending(!!app.show && app.show.report.won && app.show.at >= app.show.seconds);
  hud.draw();
  unsaved += real;
  if (unsaved > 3 && !app.show) { unsaved = 0; save(); }
}
requestAnimationFrame(frame);
