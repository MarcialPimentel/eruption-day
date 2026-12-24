/** The village version's page (before.html, at /before): the front page until the ash loop took over. The first game is apart from it, at /old (old.html): neither loads any of the other. */
import './look';
import './base.css';
import './style.css';
import './settings.css';
import * as R from '../rules';
import { app, hurry, load, loadNumbers, save, step } from './app';
import * as hud from './hud';
import { setupFeedback } from './feedback';
import { listen } from './input';
import { hear, setupSound } from './sound';
import { setupSettings } from './settings';
import { climbHeight, climbY, mountain } from './layout';
import { setupZoom } from './zoom';
import { setupTitle, titled } from './title';
import { tellElsewhere, tellSave, tellUnsaved } from './told';
import { skyOf } from './words';
import { makeWorld, type Stage } from './world';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Marz's own copies have the test scene. The public one doesn't, and always plays by the game's own numbers. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
if (TEST) loadNumbers();
const told = load(); hud.setup(); setupFeedback(); tellSave(told);
const world = makeWorld(canvas); setupSound(); setupSettings(world); setupZoom(world);
setupTitle(world, app.g.best > 0 || app.g.bigOnes > 0, undefined, location.protocol === 'file:' ? [] : [{ id: 'newest', label: 'Newest version', blurb: 'Shape animals from ash and fling them in.', run: () => location.assign('/') }]);
if (TEST) void import('./panel').then((m) => m.openPanel(world));
listen(canvas, world.ground, world.unit, hurry, world, hud.meet);

let broke: number | null = null;
/** Splits the show into: everyone runs in, the eruption climbs, it hits or hangs there a moment, then back home. */
function stage(): Stage | null {
  const s = app.show;
  // What broke is told once the show is over, so the words never cover it.
  if (!s) { if (broke !== null) { hud.tell(broke); broke = null; } return null; }
  const { report: r, big } = s, p = s.at / s.seconds, runs = big ? 0.36 : 0.3, top = r.hit !== null ? 0.62 : 0.7;
  const run = clamp(p / runs), up = clamp((p - runs) / (top - runs)), down = clamp((p - 0.88) / 0.12), tall = mountain(app.g.bigOnes - (big && !s.pretend ? 1 : 0)).height;
  const eased = 1 - (1 - up) ** 2.2, tip = up > 0 ? climbHeight(tall + (climbY(r.height, tall) - tall) * eased, tall) : 0, hit = r.hit !== null ? clamp((p - top) / 0.2) : 0;
  hud.counts(p < runs + 0.04 ? clamp(run * 1.15) : null);
  const hits = r.hit !== null ? app.N.sky[r.hit].hits : 0;
  const note = up < 1 ? '' : r.broke !== null ? `Broke ${skyOf(app.N, r.broke).the}!` : r.hit !== null ? `Hit ${skyOf(app.N, r.hit).the}! ${Math.min(hits, s.hits)} of ${hits}` : r.record && s.before > 0 ? 'New best!' : '';
  hud.climb(up > 0 && down < 0.6 ? (up >= 1 ? r.height : tip) : null, note);
  hud.hush();
  if (!s.pretend && r.broke !== null) broke = r.broke;
  return { run, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit, big };
}

let last = 0, clock = 0, unsaved = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - last) / 1000); last = now;
  // Reading the upgrades or a question stops the clock, so nobody is hurried.
  const reading = !!document.querySelector('dialog[open]');
  // The title screen holds the game too, but its island keeps moving.
  if (!app.paused && !reading) { if (!titled()) for (let left = real * app.speed; left > 0; left -= 0.25) step(Math.min(left, 0.25)); clock += real * Math.min(app.speed, 4); }
  const acting = stage(); world.draw(clock, acting); hear(acting, real, app.paused || reading);
  if (!app.show) { hud.counts(null); hud.climb(null); }
  for (const p of app.pops.splice(0)) { const at = world.screen(p.x, p.z); hud.pop(at.x, at.y, p.words); }
  hud.draw(); hud.ending(); hud.drawNews();
  unsaved += real;
  if (unsaved > 3 && !app.show && !R.isOver(app.g, app.N)) { unsaved = 0; save(); }
  tellUnsaved(); tellElsewhere();
}
requestAnimationFrame(frame);
addEventListener('pagehide', () => save());
