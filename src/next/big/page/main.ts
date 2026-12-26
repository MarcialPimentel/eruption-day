/**
 * The front page (index.html): the Big One. Put your people to work while the pile grows, erupt when you like, and in the end throw in everything.
 * Like the versions before it, it borrows the island, sky, fire, print, sound and settings from src/next/page by giving them a stand-in game. No other version's save is touched.
 */
import '../../page/look';
import '../../page/base.css';
import '../../page/style.css';
import '../../page/settings.css';
import '../../ash/page/ash.css';
import './big.css';
import * as Old from '../../rules';
import { numbers as oldNumbers, type Numbers as OldNumbers } from '../../numbers';
import { app } from '../../page/app';
import { setupFeedback } from '../../page/feedback';
import * as F from '../../page/format';
import { climbHeight, climbY, mountain } from '../../page/layout';
import { setupSettings } from '../../page/settings';
import { engine, hear, setupSound, strike } from '../../page/sound';
import { setupTitle, titled } from '../../page/title';
import { makeWorld, type Stage } from '../../page/world';
import { RUN_MAX } from '../../../../server/limits.mjs';
import { withChanges } from '../numbers';
import * as R from '../rules';
import { LAND, load, logText, NUMBERS, play, save, step } from './game';
import { openHowto, setupHowto } from './howto';
import * as hud from './hud';
import { SKY } from './words';
import { makeCast } from './scene';

/** Marz's own copies have the test scene. The public one doesn't, and always plays by the game's own numbers. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
if (TEST) try { play.N = withChanges(JSON.parse(localStorage.getItem(NUMBERS) ?? '{}')); } catch { /* the saved ones */ }
load();
/** What hangs in the sky for the borrowed picture: this version's goals, which change with every Big One. During a show it stays as it was when it began. */
let sky = ''; function hang() { const goals = play.show?.goals ?? R.goals(play.g, play.N), now = goals.map((s) => s.id + s.height).join(); if (now === sky) return; sky = now; app.N.sky = goals.map((s) => ({ id: s.id, height: s.height, hits: 1, scale: 'village', name: '', villager: 0 })) as unknown as OldNumbers['sky']; }
function stand() {
  const old = oldNumbers(); sky = '';
  app.N = { ...old, beach: { ...old.beach, opens: '' } } as OldNumbers; hang(); app.g ??= { ...Old.newGame(old), plots: Array.from({ length: LAND }, () => null) }; app.show = null;
}
stand();
const clamp = (n: number) => Math.min(1, Math.max(0, n)), canvas = document.getElementById('canvas') as HTMLCanvasElement, { cast, eye } = makeCast(canvas), world = makeWorld(canvas, cast);
hud.setup(); setupSound(); setupSettings(world); setupHowto();
setupFeedback(() => ({ screen: `Big One version, ${play.show ? 'eruption' : R.isOver(play.g, play.N) ? 'the end' : 'island'}`, goal: SKY[(R.next(play.g, play.N) ?? play.N.sky.at(-1)!).id].the, eruptions: play.g.eruptions, minutes: Math.floor(play.played / 60), ash: Math.round(play.g.ash),
  plots: `${R.thingsOf(play.N).filter((t) => R.owned(play.g, play.N, t)).map((t) => `${t} ${R.owned(play.g, play.N, t)}`).join(', ')}; stone ${Math.round(play.g.stone)}, magma ${play.g.magma}, ${play.g.bigs} Big Ones`, helpers: R.jobsOf(play.N).map((j) => `${play.g.jobs[j]} ${j}`).join(', '), build: import.meta.env.VITE_BUILD_ID || 'local', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: play.log.slice(-8).join('; ').slice(-RUN_MAX) }), logText);
setupTitle(world, play.g.eruptions > 0 || play.g.homes.chickens > 0, { play: 'Put your people to work. Let it pile up. One day, throw in everything.', carry: 'Back to your people, just as you left them.' }, [{ id: 'howto', label: 'How to play', blurb: 'The short version, whenever you want it.', run: openHowto, stays: true },
  ...(location.protocol === 'file:' ? [] : [{ id: 'people', label: 'Last version', blurb: 'Before the Big One. Your save there is safe.', run: () => location.assign('/people') }, { id: 'chain', label: 'One chain', blurb: 'A new version to try: everything makes the thing below it. It has its own save.', run: () => location.assign('/chain') }, { id: 'grow', label: 'Grow the volcano', blurb: 'The newest version to try: a sandcastle you build into a planet-breaker. It has its own save.', run: () => location.assign('/grow') }])]);
if (TEST) void import('./panel').then((m) => m.openPanel({ world, stand }));

/** The most drawn in the air at once here. The piles on the ground cost some of the frame too (npm run budget:front). */
const FLYING = { laptop: 1250, phone: 560 };
let shown: typeof play.show = null, struck = -1, heat = 0, sinceShow = 99;
/** The eruption: everything pours in, the climb through all it breaks, and home. */
function stage(dt: number): { draw: Stage | null; hear: Stage | null } {
  const { show: s, N, g } = play; hang(); app.g.broken = s ? s.broken : R.passed(g); app.g.bigOnes = g.bigs; app.g.best = g.best;
  if (!s) {
    if (shown) { shown = null; app.show = null; sinceShow = 0; hud.climb(null); } sinceShow += dt;
    const t = R.next(g, N), k = t ? clamp(R.heightOf(g, N) / t.height) : 0; heat += (k - heat) * Math.min(1, dt * 2);
    if (play.hold > 0) return { draw: { run: 0.35 + 0.6 * play.hold, tip: 0, rise: 0, hit: 0, big: true }, hear: { run: 0.35 + 0.6 * play.hold, tip: 0, rise: 0, hit: 0, big: true } };
    return { draw: sinceShow > 11 && heat > 0.01 ? { run: 0.2 + 0.3 * heat, tip: 0, rise: 0, hit: 0, big: false } : null, hear: null };
  }
  const { report: r } = s, p = s.at / s.seconds, { charge, top, hit } = N.show, { big } = r, M = mountain(g.bigs - (big ? 1 : 0));
  if (shown !== s) { shown = s; struck = -1; heat = 0; app.show = { big, before: r.before, at: 0, seconds: s.seconds, from: [], plots: LAND, hits: 0, report: { hit: null, broke: null, height: r.height, ash: 0, magma: 0, size: 0, record: r.height > r.before } as never }; }
  const show = app.show!, up = clamp((p - charge) / (top - charge)), down = clamp((p - 0.88) / 0.12), full = climbY(r.height, M.height) - M.height, y = full * (1 - (1 - up) ** 2.2);
  show.at = s.at; if (up > 0 && !show.from.length) { const most = canvas.clientWidth < 760 ? FLYING.phone : FLYING.laptop, k = Math.min(1, most / R.animalsOf(N).reduce((n, a) => n + r.went[a], 0)); show.from = R.animalsOf(N).filter((a) => r.went[a]).map((thing) => ({ thing, plot: 0, n: Math.ceil(r.went[thing] * k), spots: [] })); if (big) show.from = show.from.map((f) => ({ ...f, n: Math.ceil(f.n * 0.8) })).concat((['barns', 'haystacks', 'chairs', 'pianos'] as const).map((thing, i) => ({ thing, plot: 0, n: Math.round(most * [0.09, 0.07, 0.07, 0.03][i]), spots: [] })) as never); }
  const when = r.broke.map((i) => { const at = Math.min(1, (climbY(s.goals[i].height, M.height) - M.height) / full); return charge + (1 - (1 - at) ** (1 / 2.2)) * (top - charge); });
  let now = -1; when.forEach((w, i) => { if (p >= w) now = i; });
  if (now >= 0) { const i = r.broke[now]; app.g.broken = i + 1; show.report.hit = show.report.broke = i; if (struck < now) { struck = now; strike(i, true); } }
  const over = now >= 0 ? clamp((p - when[now]) / hit) : 0, tip = up > 0 ? climbHeight(M.height + y, M.height) : 0;
  hud.climb(up > 0 && down < 0.6 ? (up >= 1 ? r.height : tip) : null, now >= 0 && (over < 1 || up >= 1) ? `Broke ${SKY[s.goals[r.broke[now]].id].the}!` : up >= 1 ? big ? `+${r.magma} Magma` : `+${F.count(r.back)} Ash${r.stone ? `, +${F.count(r.stone)} Stone` : ''}` : '');
  const at: Stage = { run: up > 0 ? 1 : clamp(p / charge) * 0.99, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit: over, big };
  return { draw: at, hear: { ...at, hit: 0 } };
}
let last = 0, clock = 0, unsaved = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - last) / 1000); last = now; const still = play.paused || !!document.querySelector('dialog[open]');
  if (!still) { if (!titled()) for (let left = real * play.speed; left > 0; left -= 0.05) step(Math.min(left, 0.05)); clock += real * Math.min(play.speed, 4); }
  const s = stage(still ? 0 : real * play.speed); world.draw(clock, s.draw); hear(s.hear, real, still);
  for (const x of play.sounds.splice(0)) { if (x === 'home') { engine.take('plank', 0.5, 1.1); engine.take('knock', 0.35, 1.2, { at: 0.06 }); } if (x === 'move') engine.take('knock', 0.3, 1.5); if (x === 'machine') app.cues.push({ what: 'learn' }); if (x === 'big') { engine.take('thud', 0.9, 0.5); engine.take('plank', 0.7, 0.7, { at: 0.15 }); engine.take('plank', 0.7, 0.6, { at: 0.55, pan: 0.5 }); engine.take('plank', 0.6, 0.8, { at: 0.95, pan: -0.5 }); engine.take('plank', 0.6, 0.55, { at: 1.5 }); engine.tone(48, 90, 2.4, 0.5, { attack: 1.8 }); } if (x === 'erupt') engine.hiss('bandpass', 400, 1600, 0.5, 0.9, { q: 1.2, attack: 0.3 }); }
  for (const x of play.pops.splice(0)) hud.pop(x);
  hud.holding(still ? 0 : real); hud.draw(eye.spot); world.cover(...hud.covers()); unsaved += real; if (unsaved > 3) { unsaved = 0; save(); }
}
requestAnimationFrame(frame); addEventListener('pagehide', () => save());
