/**
 * Hotter (hotter.html, at /hotter): a volcano can never be hotter than what it is built from. Things walk up a road and burn, what is dug and melted builds the walls, and every eruption buries the mountain and leaves something behind.
 * Like the other versions, it borrows the island, sky, fire, print, sound and settings from src/next/page by giving them a stand-in game. The volcano itself is its own (scene.ts). No other version's save is touched.
 */
import '../../page/look';
import '../../page/base.css';
import '../../page/style.css';
import '../../page/settings.css';
import './hotter.css';
import * as Old from '../../rules';
import { numbers as oldNumbers, type Numbers as OldNumbers } from '../../numbers';
import { app } from '../../page/app';
import { setupFeedback } from '../../page/feedback';
import { climbHeight, climbY } from '../../page/layout';
import { setupSettings } from '../../page/settings';
import { engine, hear, setupSound, strike } from '../../page/sound';
import { setupTitle, titled } from '../../page/title';
import { makeWorld, type Stage } from '../../page/world';
import { RUN_MAX } from '../../../../server/limits.mjs';
import { withChanges } from '../numbers';
import * as R from '../rules';
import { catchUp, load, logText, NUMBERS, play, road, save, step } from './game';
import { openHowto, setupHowto } from './howto';
import * as hud from './hud';
import { makeCast, mountainNow } from './scene';
import { art, SKY, volcanoName } from './words';

/** Marz's own copies have the test scene. The public one doesn't, and always plays by the game's own numbers. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
if (TEST) try { play.N = withChanges(JSON.parse(localStorage.getItem(NUMBERS) ?? '{}')); } catch { /* the saved ones */ }
load();
/** How much land the island has. */
const LAND = 6;
/** The stand-in the shared world draws from: this version's sky, and no plots. */
function stand() {
  const old = oldNumbers(); app.N = { ...old, beach: { ...old.beach, opens: '' }, sky: play.N.sky.map((s) => ({ id: art(s.id), height: s.height, hits: 1, scale: 'village', name: '', villager: 0 })) } as unknown as OldNumbers;
  app.g ??= { ...Old.newGame(old), plots: Array.from({ length: LAND }, () => null) }; app.show = null; play.zoomMost = old.zoom.most;
}
stand();
const clamp = (n: number) => Math.min(1, Math.max(0, n)), canvas = document.getElementById('canvas') as HTMLCanvasElement, { cast, eye } = makeCast(canvas), world = makeWorld(canvas, cast);
hud.setup(eye, world); setupSound(); setupSettings(world); setupHowto();
setupFeedback(() => ({ screen: `Hotter (Eruption v4), ${play.show ? 'eruption' : R.isOver(play.g, play.N) ? 'the end' : 'island'}`, goal: SKY[(R.next(play.g, play.N) ?? play.N.sky.at(-1)!).id].the, eruptions: play.g.eruptions, minutes: Math.floor(play.played / 60), heat: Math.floor(play.g.heat), holds: Math.floor(R.holds(play.g, play.N)), ash: Math.floor(play.g.ash), magma: play.g.magma,
  volcano: `${volcanoName(play.g, play.N)}, ${play.g.courses} courses`, road: road(), tree: play.g.tree.join(', '), build: import.meta.env.VITE_BUILD_ID || 'local', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: play.log.slice(-8).join('; ').slice(-RUN_MAX) }), logText);
setupTitle(world, play.g.eruptions > 0 || play.g.fuel >= 0, { play: 'A volcano can only get as hot as its walls. Build them, burn everything, break a planet.', carry: 'It kept burning while you were away.' }, [{ id: 'howto', label: 'How to play', blurb: 'The short version, whenever you want it.', run: openHowto, stays: true }]);
if (TEST) void import('./panel').then((m) => m.openPanel({ world, stand }));

/** The most things drawn in the air. */
const FLYING = { laptop: 420, phone: 200 };
let shown: typeof play.show = null, struck = false, calmed = 99;
/**
 * The eruption: what is on the road rushes in, the throw, the one thing it breaks, and home in time to see the wreck land. The lava after it is drawn in scene.ts.
 * Feel: Wind-up and follow-through (the charge shakes harder and harder, and the lava is the long way down), and Feel: Impact (the hit, the wreck's thud with a bounce and a ring of cinders).
 */
function stage(dt: number): { draw: Stage | null; hear: Stage | null } {
  const { show: s, N, g } = play; app.g.broken = s ? s.broken : g.broken; app.g.best = g.best;
  if (!s) {
    if (shown) { shown = null; app.show = null; hud.climb(null); calmed = 0; } calmed += dt;
    // Holding the Erupt button shakes the volcano harder and harder.
    if (play.hold > 0) { const at: Stage = { run: 0.35 + 0.6 * play.hold, tip: 0, rise: 0, hit: 0, big: false }; return { draw: at, hear: at }; }
    const hot = R.isOver(g, N) ? 0 : (g.heat / R.holds(g, N)) ** 2 * Math.min(1, g.courses / 6); return { draw: calmed > 8 && hot > 0.3 ? { run: 0.15 + 0.2 * hot, tip: 0, rise: 0, hit: 0, big: false } : null, hear: null };
  }
  const { report: r } = s, p = s.at / s.seconds, { charge, top, hit, lava } = N.show, M = mountainNow(), last = r.broke === N.sky.length - 1, home = top + hit, big = last;
  if (shown !== s) { shown = s; struck = false; app.show = { big, pretend: false, before: r.before, at: 0, seconds: s.seconds, from: [], plots: LAND, hits: 0, report: { hit: null, broke: null, height: r.height, ash: 0, magma: 0, size: 0, record: r.height > r.before } as never }; }
  const show = app.show!, up = clamp((p - charge) / (top - charge)), down = clamp((p - home) / (lava - 0.05 - home)), y = (climbY(r.height, M.height) - M.height) * (1 - (1 - up) ** 2.2);
  show.at = s.at; if (up > 0 && !show.from.length) show.from = [{ thing: s.fuel >= 1 ? 'cows' : 'haystacks', plot: 0, n: Math.ceil(Math.min(canvas.clientWidth < 760 ? FLYING.phone : FLYING.laptop, 30 + 40 * s.courses * 0.5)), spots: [] }];
  if (up >= 1 && r.broke !== null) { app.g.broken = r.broke + 1; show.report.hit = show.report.broke = r.broke; if (!struck) { struck = true; strike(r.broke, true); } }
  const over = up >= 1 && r.broke !== null ? clamp((p - top) / hit) : 0, tip = up > 0 ? climbHeight(M.height + y, M.height) : 0;
  hud.climb(up > 0 && p < lava + 0.38 ? (up >= 1 ? r.height : tip) : null, up < 1 ? '' : r.broke !== null && p < lava ? `Broke ${SKY[N.sky[r.broke].id].the}!` : `+${r.ash} Ash  +${r.magma} Magma`);
  if (down >= 1) return { draw: null, hear: null };
  const at: Stage = { run: up > 0 ? 1 : clamp(p / charge) * 0.99, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit: over, big };
  return { draw: at, hear: { ...at, hit: 0 } };
}
let last = 0, clock = 0, unsaved = 0, notes = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  // The page may have been hidden, or the computer asleep: whatever the clock says went by, went by.
  const wall = Date.now(), gone = (wall - play.wall) / 1000, real = Math.min(0.1, (now - last) / 1000); last = now; const still = play.paused;
  if (still) play.wall = wall; else if (gone > 2 || gone < 0) catchUp(wall); else { step(Math.max(0, gone) * play.speed); play.wall = wall; }
  hud.holding(still ? 0 : real);
  if (!still) clock += real * Math.min(play.speed, 4); const s = stage(still ? 0 : real * play.speed); world.draw(clock, s.draw); hear(s.hear, real, still);
  // A frame plays a few sounds and shows a few numbers at most, however many presses it held.
  for (const x of play.sounds.splice(0).slice(-4)) {
    if (titled()) continue; notes = (notes + 1) % 5; const lift = 1 + notes * 0.03; // never the same knock twice in a row
    if (x === 'buy') { engine.take('knock', 0.32, 1.35 * lift); engine.take('plank', 0.22, 1.3 * lift, { at: 0.04 }); }
    if (x === 'new') { engine.take('plank', 0.5, 1); engine.take('knock', 0.4, 1.2, { at: 0.07 }); app.cues.push({ what: 'learn' }); }
    if (x === 'stoke') { engine.take('tap', 0.3, 0.8 * lift); engine.hiss('bandpass', 500, 1400, 0.12, 0.2, { q: 1.5, attack: 0.01 }); }
    if (x === 'dig') { engine.take('soil', 0.4, 1.1 * lift); engine.take('tap', 0.2, 1.5 * lift, { at: 0.03 }); }
    if (x === 'build') { engine.take('thud', 0.5, 0.9); engine.take('plank', 0.4, 0.8, { at: 0.06 }); engine.take('knock', 0.3, 1.1, { at: 0.14 }); }
    if (x === 'forge') { engine.hiss('highpass', 2400, 900, 0.5, 0.35, { attack: 0.02 }); engine.take('knock', 0.4, 0.7, { at: 0.05 }); engine.bar(330, 0.2, { at: 0.08 }); }
    if (x === 'tree') { app.cues.push({ what: 'learn' }); engine.bar(220, 0.25, {}, 0.9); }
    if (x === 'erupt') { engine.hiss('bandpass', 200, 1800, 1.4, 1, { q: 0.9, attack: 0.6 }); engine.take('thud', 0.8, 0.6); }
    if (x === 'wreck') { engine.take('thud', 0.9, 0.55); engine.take('plank', 0.6, 0.5, { at: 0.05 }); engine.take('knock', 0.5, 0.6, { at: 0.16 }); engine.take('tap', 0.4, 0.7, { at: 0.34 }); }
    if (x === 'lava') engine.hiss('bandpass', 700, 160, 4.5, 0.7, { q: 0.8, attack: 1.2 });
    if (x === 'hard') { engine.hiss('highpass', 3200, 1200, 1, 0.3, { attack: 0.05 }); engine.take('soil', 0.6, 0.6, { at: 0.1 }); }
  }
  for (const x of play.pops.splice(0).slice(-6)) hud.pop(x.at, x.words, eye);
  hud.draw(eye); world.cover(...hud.covers()); unsaved += real; if (unsaved > 3) { unsaved = 0; save(); }
}
requestAnimationFrame(frame); addEventListener('pagehide', () => save()); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
