/**
 * The one-chain version (chain.html, at /chain): every row makes the row under it, from a black hole down to chickens. Buy, erupt, open the next row. It grows while it is closed.
 * Like the other versions, it borrows the island, sky, fire, print, sound and settings from src/next/page by giving them a stand-in game. No other version's save is touched.
 */
import '../../page/look';
import '../../page/base.css';
import '../../page/style.css';
import '../../page/settings.css';
import './chain.css';
import * as Old from '../../rules';
import { numbers as oldNumbers, type Numbers as OldNumbers } from '../../numbers';
import { app } from '../../page/app';
import { setupFeedback } from '../../page/feedback';
import { climbHeight, climbY, mountain } from '../../page/layout';
import { setupSettings } from '../../page/settings';
import { engine, hear, setupSound, strike } from '../../page/sound';
import { setupTitle, titled } from '../../page/title';
import { makeWorld, type Stage } from '../../page/world';
import { RUN_MAX } from '../../../../server/limits.mjs';
import { withChanges } from '../numbers';
import * as R from '../rules';
import { catchUp, have, LAND, load, logText, NUMBERS, play, save, step } from './game';
import { openHowto, setupHowto } from './howto';
import * as hud from './hud';
import { makeCast } from './scene';
import { SKY } from './words';

/** Marz's own copies have the test scene. The public one doesn't, and always plays by the game's own numbers. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
if (TEST) try { play.N = withChanges(JSON.parse(localStorage.getItem(NUMBERS) ?? '{}')); } catch { /* the saved ones */ }
load();
/** The stand-in the shared world draws from: this version's sky, and no plots. */
function stand() {
  const old = oldNumbers(); app.N = { ...old, beach: { ...old.beach, opens: '' }, sky: play.N.sky.map((s) => ({ id: s.id, height: s.height, hits: 1, scale: 'village', name: '', villager: 0 })) } as unknown as OldNumbers;
  app.g ??= { ...Old.newGame(old), plots: Array.from({ length: LAND }, () => null) }; app.show = null;
}
stand();
const clamp = (n: number) => Math.min(1, Math.max(0, n)), canvas = document.getElementById('canvas') as HTMLCanvasElement, { cast, eye } = makeCast(canvas), world = makeWorld(canvas, cast);
hud.setup(); setupSound(); setupSettings(world); setupHowto();
setupFeedback(() => ({ screen: `One chain, ${play.show ? 'eruption' : R.isOver(play.g, play.N) ? 'the end' : 'island'}`, goal: SKY[(R.next(play.g, play.N) ?? play.N.sky.at(-1)!).id].the, eruptions: play.g.eruptions, minutes: Math.floor(play.played / 60), ash: play.g.ash,
  plots: have(), helpers: play.N.rows.map((r, k) => ({ r, k })).filter(({ k }) => play.g.breed[k] || play.g.keep[k]).map(({ r, k }) => `${r.id} ${play.g.breed[k]}b ${play.g.keep[k]}k`).join(', '), build: import.meta.env.VITE_BUILD_ID || 'local', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: play.log.slice(-8).join('; ').slice(-RUN_MAX) }), logText);
setupTitle(world, play.g.eruptions > 0 || play.g.rows[0] > 0, { play: 'One chicken. Then a coop that makes chickens. Then a farm that makes coops.', carry: 'It kept growing while you were away.' }, [{ id: 'howto', label: 'How to play', blurb: 'The short version, whenever you want it.', run: openHowto, stays: true },
  ...(location.protocol === 'file:' ? [] : [{ id: 'front', label: 'Front page', blurb: 'The Big One. Each version keeps its own save.', run: () => location.assign('/') }])]);
if (TEST) void import('./panel').then((m) => m.openPanel({ world, stand }));

/** The most chickens drawn in the air. The rest of the chain flies among them (scene.ts). */
const FLYING = { laptop: 620, phone: 260 };
let shown: typeof play.show = null, struck = false, heat = 0, sinceShow = 99;
/** The eruption: everything pours in, the climb, the one thing it breaks, and home. */
function stage(dt: number): { draw: Stage | null; hear: Stage | null } {
  const { show: s, N, g } = play; app.g.broken = s ? s.broken : g.broken; app.g.best = g.best;
  if (!s) {
    if (shown) { shown = null; app.show = null; sinceShow = 0; hud.climb(null); } sinceShow += dt; heat += ((R.isOver(g, N) ? 0 : R.along(g, N) ** 3) - heat) * Math.min(1, dt * 2);
    return { draw: sinceShow > 11 && heat > 0.05 ? { run: 0.2 + 0.3 * heat, tip: 0, rise: 0, hit: 0, big: false } : null, hear: null };
  }
  const { report: r } = s, p = s.at / s.seconds, { charge, top, hit } = N.show, M = mountain(0), last = r.broke === N.sky.length - 1;
  if (shown !== s) { shown = s; struck = false; heat = 0; app.show = { big: last, pretend: false, before: r.before, at: 0, seconds: s.seconds, from: [], plots: LAND, hits: 0, report: { hit: null, broke: null, height: r.height, ash: 0, magma: 0, size: 0, record: r.height > r.before } as never }; }
  const show = app.show!, up = clamp((p - charge) / (top - charge)), down = clamp((p - 0.88) / 0.12), y = (climbY(r.height, M.height) - M.height) * (1 - (1 - up) ** 2.2);
  show.at = s.at; if (up > 0 && !show.from.length) show.from = [{ thing: 'chickens', plot: 0, n: Math.ceil(Math.min(canvas.clientWidth < 760 ? FLYING.phone : FLYING.laptop, Math.max(1, r.went[0]))), spots: [] }];
  if (up >= 1 && r.broke !== null) { app.g.broken = r.broke + 1; show.report.hit = show.report.broke = r.broke; if (!struck) { struck = true; strike(r.broke, true); } }
  const over = up >= 1 && r.broke !== null ? clamp((p - top) / hit) : 0, tip = up > 0 ? climbHeight(M.height + y, M.height) : 0;
  hud.climb(up > 0 && down < 0.6 ? (up >= 1 ? r.height : tip) : null, up < 1 ? '' : r.broke !== null && over < 1 ? `Broke ${SKY[N.sky[r.broke].id].the}!` : `+${r.ash} Ash`);
  const at: Stage = { run: up > 0 ? 1 : clamp(p / charge) * 0.99, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit: over, big: false };
  return { draw: at, hear: { ...at, hit: 0 } };
}
let last = 0, clock = 0, unsaved = 0, notes = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  // The page may have been hidden, or the computer asleep: whatever the clock says went by, went by.
  const wall = Date.now(), gone = (wall - play.wall) / 1000, real = Math.min(0.1, (now - last) / 1000); last = now; const still = play.paused;
  if (still) play.wall = wall; else if (gone > 2 || gone < 0) catchUp(wall); else { step(Math.max(0, gone) * play.speed); play.wall = wall; }
  if (!still) clock += real * Math.min(play.speed, 4); const s = stage(still ? 0 : real * play.speed); world.draw(clock, s.draw); hear(s.hear, real, still);
  for (const x of play.sounds.splice(0)) {
    if (titled()) continue; notes = (notes + 1) % 5; const lift = 1 + notes * 0.03; // never the same knock twice in a row
    if (x === 'buy') { engine.take('knock', 0.32, 1.35 * lift); engine.take('plank', 0.22, 1.3 * lift, { at: 0.04 }); }
    if (x === 'new') { engine.take('plank', 0.5, 1); engine.take('knock', 0.4, 1.2, { at: 0.07 }); app.cues.push({ what: 'learn' }); }
    if (x === 'fast') { engine.take('knock', 0.3, 1.5); engine.take('knock', 0.3, 1.9, { at: 0.08 }); } if (x === 'gift') app.cues.push({ what: 'learn' }); if (x === 'erupt') engine.hiss('bandpass', 400, 1600, 0.5, 0.9, { q: 1.2, attack: 0.3 });
  }
  for (const x of play.pops.splice(0)) hud.pop(x.k, x.words, eye.spot);
  hud.draw(eye.spot); world.cover(...hud.covers()); unsaved += real; if (unsaved > 3) { unsaved = 0; save(); }
}
requestAnimationFrame(frame); addEventListener('pagehide', () => save()); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
