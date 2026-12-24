/** One line of help at a time. */
import * as R from '../../rules';
import { app } from '../app';
import { nameOf, ROLE, THING, TOUCH } from '../words';
import { $, Swipe, Tap, text, touch } from './dom';
import { reaches } from './erupt';

/** What the player can grow in a family, by name: they're counted together. */
const kinds = (f: R.Family) => R.thingsOf(app.N).filter((t) => R.family(app.N, t) === f && R.isOpen(app.g, app.N, t)).map((t) => THING[t].name.toLowerCase());
export const bored = (plots: number, names: string[], less: number) => `That makes ${plots} plots of ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}, which the volcano counts as one kind` : names[0]}. It gets bored of too much of one kind: all ${plots} plots would give ${less}% less.`;
/** One short line, and only for something the player hasn't done yet. */
function hint(): string {
  const { g, N, done } = app;
  if (app.show || R.isOver(g, N)) return '';
  if (app.picked) {
    const t = app.picked, f = R.family(N, t), same = R.plotsOf(g, N, f), less = Math.round(100 * (1 - R.interest(N, same + 1)));
    const words = less >= 5 ? bored(same + 1, kinds(f), less) : `${THING[t].name}: ${ROLE[R.family(N, t)]}.`;
    return !g.plots.some(Boolean) ? `${Tap} a patch to plant ${THING[t].name.toLowerCase()}` : g.plots.includes(null) ? `${words} ${Tap} an empty patch` : `${words} ${Tap} a plot to replace it`;
  }
  if (!g.plots.some(Boolean)) return 'Bare land, and a hungry volcano. Pick anything below to grow';
  const idle = R.waiting(g);
  if (idle.length && g.plots.some(Boolean) && (!done.has('villager') || g.plots.some((p) => p && p.villager === null))) return `Drag ${nameOf(idle[0])} onto a plot${done.has('villager') ? '' : '. Slow at first, faster with practice'}`;
  if (!done.has('hire') && R.offers(g, N) && g.ash >= R.hirePrice(g, N)) return `${nameOf(g.villagers.length)} would like a job. Hire them below, for some Ash`;
  if (g.fallout.length && !done.has('beach')) return `Some of it came back! ${touch ? 'Slide' : 'Hold and slide'} along the beach and the chief picks it up`;
  for (const p of g.plots) if (p && R.ready(p) && !R.isFull(g, N, p)) { const f = R.family(N, p.thing); if (!done.has(f)) return TOUCH[f](THING[p.thing].name.toLowerCase(), Tap, Swipe); }
  if (!done.has('erupt')) return reaches() || g.plots.some((p) => p && R.isFull(g, N, p)) ? 'The mountain is rumbling. Feed it: press Erupt!' : '';
  if (!done.has('shop') && g.ash >= R.shopPrice(g, N, 'heat')) return 'A hotter fire throws things higher. Spend Ash below';
  if (!done.has('land') && g.ash >= R.landPrice(g, N)) return 'The sea will give up more land, for some Ash. More land, more to throw in';
  if (!done.has('bigOne') && R.canBigOne(g, N)) return 'Legend says one eruption went higher than any before it, and took everything on the island with it…';
  return '';
}
export function drawHint() {
  const { g, N } = app;
  text($('hint'), hint());
  // The hint sits along the bottom, clear of the crater, unless something to touch is down there.
  $('hint').classList.toggle('up', R.beachOpen(g, N) || R.waiting(g).length > 0);
}
