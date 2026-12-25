/**
 * The ash loop (ash.html, at /ash): the front page until the people version took over. Shape a thing from ash, fling it in, erupt, spend what comes back.
 * The island, sky, fire, print, sound and settings are the ones the village version (/before) uses, from src/next/page. They read that page's
 * `app`, so this page gives them a stand-in game: five things in the sky and no plots. It is never saved, and the village version's save is never touched.
 */
import '../../page/look';
import '../../page/base.css';
import '../../page/style.css';
import '../../page/settings.css';
import './ash.css';
import * as Old from '../../rules';
import { numbers as oldNumbers, type Numbers as OldNumbers } from '../../numbers';
import { app } from '../../page/app';
import { setupFeedback } from '../../page/feedback';
import * as F from '../../page/format';
import { climbHeight, climbY } from '../../page/layout';
import { setupSettings } from '../../page/settings';
import { hear, setupSound, strike } from '../../page/sound';
import { setupTitle, titled } from '../../page/title';
import { SKY } from '../../page/words';
import { makeWorld, type Stage } from '../../page/world';
import { RUN_MAX } from '../../../../server/limits.mjs';
import * as R from '../rules';
import { withChanges } from '../numbers';
import { LAND, load, logText, M, play, save, step } from './game';
import { listen } from './hand';
import * as hud from './hud';
import { makeCast } from './scene';
import { hearHand } from './sfx';
import { NUMBERS } from './store';

/** Marz's own copies have the test scene. The public one doesn't, and always plays by the game's own numbers. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
if (TEST) try { play.N = withChanges(JSON.parse(localStorage.getItem(NUMBERS) ?? '{}')); } catch { /* the saved ones */ }
load();

/** The stand-in the shared world draws from. */
function stand() {
  const old = oldNumbers(), sky = play.N.sky.map((s) => ({ ...old.sky.find((o) => o.id === s.id)!, height: s.height, hits: 1 }));
  app.N = { ...old, beach: { ...old.beach, opens: '' }, sky } as OldNumbers;
  app.g ??= { ...Old.newGame(old), plots: Array.from({ length: LAND }, () => null) }; app.show = null;
}
stand();

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const canvas = document.getElementById('canvas') as HTMLCanvasElement, { cast, eye } = makeCast(canvas), world = makeWorld(canvas, cast);
hud.setup(); setupSound(); setupSettings(world); listen(canvas, eye);
setupFeedback(() => ({
  screen: `ash version, ${play.show ? 'eruption' : R.calm(play.g, play.N) ? 'calm' : 'round'}`, goal: SKY[(R.next(play.g, play.N) ?? play.N.sky.at(-1)!).id].the, eruptions: play.g.eruptions, minutes: Math.floor(play.played / 60), ash: play.g.ash,
  plots: R.trunksOf(play.N).map((t) => `${t} ${play.g.bought[t]}`).join(', '), build: import.meta.env.VITE_BUILD_ID || 'local', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: play.log.slice(-10).join('; ').slice(-RUN_MAX),
}), logText);
setupTitle(world, play.g.eruptions > 0, { play: 'Shape animals from ash. Fling them in. See how high it goes.', carry: 'Back to your volcano, just as you left it.' }, location.protocol === 'file:' ? [] : [{ id: 'newest', label: 'Newest version', blurb: 'Put people to work, and choose when to erupt.', run: () => location.assign('/') }, { id: 'before', label: 'Last version', blurb: 'The village game. Your save there is safe.', run: () => location.assign('/before') }]);
if (TEST) void import('./panel').then((m) => m.openPanel({ world, eye, stand }));

let shown: typeof play.show = null, struck = -1, heat = 0, sinceShow = 99;
/** The eruption: a held breath, the climb through everything it breaks, a moment at the top, and home. */
function stage(dt: number): { draw: Stage | null; hear: Stage | null } {
  const { show: s, N, g } = play;
  app.g.broken = s ? s.broken : g.broken; app.g.best = g.best;
  if (!s) {
    if (shown) { shown = null; app.show = null; sinceShow = 0; hud.climb(null); }
    sinceShow += dt;
    // Between eruptions the mountain warms with the heat in it, once the last storm has cleared.
    const t = R.next(g, N), k = t ? clamp(R.heightNow(g, N) / t.height) : 0; heat += (k - heat) * Math.min(1, dt * 2);
    return { draw: sinceShow > 11 && heat > 0.01 ? { run: 0.2 + 0.3 * heat, tip: 0, rise: 0, hit: 0, big: false } : null, hear: null };
  }
  const { report: r } = s, p = s.at / s.seconds, { charge, top, hit } = N.show, big = false;
  if (shown !== s) { shown = s; struck = -1; heat = 0; app.show = { big, before: r.before, at: 0, seconds: s.seconds, from: [], plots: LAND, hits: 0, report: { hit: null, broke: null, height: r.height, ash: 0, magma: 0, size: 0, record: r.height > r.before } as never }; }
  const show = app.show!, up = clamp((p - charge) / (top - charge)), down = clamp((p - 0.88) / 0.12), full = climbY(r.height, M.height) - M.height, y = full * (1 - (1 - up) ** 2.2);
  show.at = s.at; if (up > 0 && !show.from.length) show.from = R.thingsOf(N).filter((t) => r.went[t]).map((thing) => ({ thing, plot: 0, n: r.went[thing], spots: [] }));
  // Everything it passes breaks as the top reaches it.
  const when = r.broke.map((i) => { const at = Math.min(1, (climbY(N.sky[i].height, M.height) - M.height) / full); return charge + (1 - (1 - at) ** (1 / 2.2)) * (top - charge); });
  let now = -1; when.forEach((w, i) => { if (p >= w) now = i; });
  if (now >= 0) { const i = r.broke[now]; app.g.broken = i + 1; show.report.hit = show.report.broke = i; if (struck < now) { struck = now; strike(i, true); } }
  const over = now >= 0 ? clamp((p - when[now]) / hit) : 0, tip = up > 0 ? climbHeight(M.height + y, M.height) : 0, next = N.sky[s.broken + r.broke.length];
  const note = now >= 0 && (over < 1 || up >= 1) ? `Broke ${SKY[N.sky[r.broke[now]].id].the}!` : up >= 1 && next ? `${F.height(next.height - r.height)} short of ${SKY[next.id].the}` : '';
  hud.climb(up > 0 && down < 0.6 ? (up >= 1 ? r.height : tip) : null, note);
  const at: Stage = { run: up > 0 ? 1 : clamp(p / charge) * 0.99, tip, rise: up > 0 ? Math.max(0.001, up * (1 - down)) : 0, hit: over, big };
  return { draw: at, hear: { ...at, hit: 0 } };
}

let last = 0, clock = 0, unsaved = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - last) / 1000); last = now;
  // Reading a window stops the clock, so nobody is hurried.
  const still = play.paused || !!document.querySelector('dialog[open]');
  if (!still) { if (!titled()) for (let left = real * play.speed; left > 0; left -= 0.05) step(Math.min(left, 0.05)); clock += real * Math.min(play.speed, 4); }
  const s = stage(still ? 0 : real * play.speed); world.draw(clock, s.draw); hear(s.hear, real, still);
  for (const x of play.sounds.splice(0)) hearHand(x.what, x.n);
  for (const p of play.pops.splice(0)) { const at = eye.spot(p.at); hud.pop(at.x, at.y, p.words); }
  hud.draw(); unsaved += real; if (unsaved > 3 && !play.show) { unsaved = 0; save(); }
}
requestAnimationFrame(frame);
addEventListener('pagehide', () => save());
