/** One line of help at a time. */
import * as R from '../../rules';
import { app } from '../app';
import { nameOf, ROLE, THING, TOUCH } from '../words';
import { $, Swipe, Tap, text, touch } from './dom';
import { reaches } from './erupt';
import { telling } from './news';

/** One short line, and only for something the player hasn't done yet. */
function hint(): string {
  const { g, N, done } = app;
  if (app.show || R.isOver(g, N) || telling()) return '';
  if (app.picked) {
    const t = app.picked, same = R.plotsOf(g, N, R.family(N, t)), less = Math.round(100 * (1 - R.interest(N, same + 1)));
    const words = less >= 5 ? `The volcano is getting bored of these: with ${same + 1} plots, each counts ${less}% less.` : `${THING[t].name}: ${ROLE[R.family(N, t)]}.`;
    return !g.plots.some(Boolean) ? `${Tap} a patch to plant corn` : g.plots.includes(null) ? `${words} ${Tap} an empty patch` : `${words} ${Tap} a plot to replace it`;
  }
  const idle = R.waiting(g);
  if (idle.length && g.plots.some(Boolean) && (!done.has('villager') || g.plots.some((p) => p && p.villager === null))) return `Drag ${nameOf(idle[0])} onto a plot${done.has('villager') ? '' : '. Slow at first, faster with practice'}`;
  if (g.fallout.length && !done.has('beach')) return `Some of it came back! ${touch ? 'Slide' : 'Hold and slide'} along the beach and the chief picks it up`;
  for (const p of g.plots) if (p && R.ready(p) && !R.isFull(g, N, p)) { const f = R.family(N, p.thing); if (!done.has(f)) return TOUCH[f](THING[p.thing].name.toLowerCase(), Tap, Swipe); }
  if (!done.has('erupt')) return reaches() || g.plots.some((p) => p && R.isFull(g, N, p)) ? 'Feed the volcano: press Erupt!' : '';
  if (!done.has('shop') && g.ash >= R.shopPrice(g, N, 'heat')) return 'Spend Ash below to go higher';
  if (!done.has('land') && g.ash >= R.landPrice(g, N)) return 'More land means more to throw in';
  if (!done.has('bigOne') && R.canBigOne(g, N)) return 'When the climb slows down, try the Big One';
  return '';
}
export function drawHint() {
  const { g, N } = app;
  text($('hint'), hint());
  // The hint sits along the bottom, clear of the crater, unless something to touch is down there.
  $('hint').classList.toggle('up', R.beachOpen(g, N) || R.waiting(g).length > 0);
}
