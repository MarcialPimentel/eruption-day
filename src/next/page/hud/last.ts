/** The last eruption, worked out step by step: what went in, what made it hotter, what it paid. Opened from the small volcano under the Ash. */
import { icon } from './icons';
import * as F from '../format';
import * as R from '../../rules';
import { app } from '../app';
import { skyOf, THING } from '../words';
import { letters } from '../letters';
import { $, cap } from './dom';

export type Row = { what: string; is: string; kind?: 'total' | 'note' };
const times = (n: number) => `×${n < 10 ? Math.round(n * 100) / 100 : F.count(n)}`;
/** The sum as rows, so a test can read it. */
export function rows(last: NonNullable<typeof app.last>): Row[] {
  const { big, report: r } = last, { sum: s } = r, { N } = app, out: Row[] = [];
  for (const t of s.things) {
    const whole = t.n * N.things[t.thing].size, share = Math.round((100 * t.size) / whole);
    out.push({ what: `${icon(t.thing, THING[t.thing].icon)} ${F.count(t.n)} ${THING[t.thing].name}${share < 100 ? ` <small>(bored: counts ${share}%)</small>` : ''}`, is: F.count(t.size) });
  }
  if (s.orbit) out.push({ what: 'Light things still up there', is: F.count(s.orbit) });
  out.push({ what: 'Size', is: F.count(s.size), kind: 'total' });
  for (const [what, n] of [['The mountain’s own size', s.mountain], ['Hotter fire', s.heat], ['Hotter magma', s.tree], ['The Big One', s.boost]] as const) if (n !== 1) out.push({ what, is: times(n) });
  out.push({ what: 'Height', is: F.height(r.height), kind: 'total' });
  if (s.free > r.height * 1.005) out.push({ what: r.hit === null ? 'The sky stopped it there' : `${cap(skyOf(N, r.hit).the)} got in the way. It had the power for ${F.height(s.free)}`, is: '', kind: 'note' });
  if (big) return [...out, { what: 'Magma, for the best height since the last Big One', is: `+${F.count(r.magma)}`, kind: 'total' }];
  out.push({ what: 'Ash for the height', is: F.count(s.climb) });
  if (s.crowd) out.push({ what: `Extra from ${s.things.filter((t) => R.family(N, t.thing) === 'many').map((t) => THING[t.thing].name.toLowerCase()).join(' and ')}`, is: `+${F.count(s.crowd)}` });
  for (const [what, n] of [['Finer dust', s.dust], ['For hitting something', s.hit], ['Trophies', s.trophies]] as const) if (n !== 1) out.push({ what, is: times(n) });
  return [...out, { what: 'Ash', is: `+${F.count(r.ash)}`, kind: 'total' }];
}
export function setupLast() {
  $('last-key').onclick = () => {
    if (!app.last || app.show) return;
    const d = $<HTMLDialogElement>('last');
    d.innerHTML = `<h2>${letters(app.last.big ? 'The Big One' : 'Your last eruption')}</h2><div class="sum">${rows(app.last).map((r) => `<div class="${r.kind ?? ''}"><span>${r.what}</span><b>${r.is}</b></div>`).join('')}</div><div class="row"><button type="button">Back to the village</button></div>`;
    d.querySelector('button')!.onclick = () => d.close();
    d.showModal();
  };
  $('last').addEventListener('click', (e) => { if (e.target === $('last')) $<HTMLDialogElement>('last').close(); });
}
export function drawLast() { $('last-key').hidden = !app.last || !!app.show; }
