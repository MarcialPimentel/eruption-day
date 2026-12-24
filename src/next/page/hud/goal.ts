/** The top of the screen: Ash, Magma and the thing to hit next. */
import { icon } from './icons';
import * as F from '../format';
import * as R from '../../rules';
import { app, hangs } from '../app';
import { PLACE, SKY } from '../words';
import { $, cap, text } from './dom';

export function drawGoal() {
  const { g, N, show } = app, over = R.isOver(g, N);
  // While the show runs, what it pays is still in the air, and the thing ahead is the one it's aimed at.
  const landed = !show || show.at > show.seconds * 0.8 || !!show.pretend, ahead = Math.min(N.sky.length - 1, landed ? g.broken : g.broken - (show!.report.broke !== null ? 1 : 0));
  text($('ash-count'), F.count(landed || show!.big ? g.ash : g.ash - show!.report.ash));
  $('magma-box').hidden = !g.bigOnes; text($('magma-count'), F.count(landed ? g.magma : g.magma - show!.report.magma));
  const s = N.sky[ahead], from = ahead ? N.sky[ahead - 1].height : 1, up = over && landed ? s.height : hangs(ahead), best = landed ? g.best : show!.before, hits = landed && !over ? g.hits : 0;
  const fill = over && landed ? 100 : Math.min(100, Math.max(0, (100 * Math.log(Math.max(1, Math.max(best, 1) / from))) / Math.log(up / from)));
  const small = innerWidth <= 500, label = `${small}|${up}|${ahead}|${fill.toFixed(1)}|${hits}|${over}|${landed}`;
  if ($('goal').dataset.now !== label) {
    $('goal').dataset.now = label;
    const place = PLACE[s.scale];
    $('goal-text').innerHTML = `<b><i>${place}: </i>${icon(s.id, SKY[s.id].icon)} ${cap(small ? SKY[s.id].the.replace(/^the /, '') : SKY[s.id].the)}</b><span>${F.height(up)}${s.hits > 1 ? ` · ${Math.min(hits, s.hits)}/${s.hits}` : ''}</span>`;
    $('track-fill').style.width = `${fill}%`;
    $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || (over && landed) ? 'broken' : i === ahead ? 'next' : ''}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${i <= ahead ? icon(x.id, SKY[x.id].icon) : '·'}</i>`).join('');
  }
}
