/** The Erupt and Big One buttons, and the question before a Big One. */
import * as F from '../format';
import * as R from '../../rules';
import { app, blow } from '../app';
import { skyOf } from '../words';
import { $, text } from './dom';

const magmaNow = () => { const { g, N } = app; return R.magmaFor(N, Math.max(g.bestSince, R.stopsAt(g, N, (R.grownSize(g, N) + R.orbitSize(g)) * R.multiplier(g, N) * N.bigOne.boost))); };
/** The Big One always asks first: it takes the whole village. */
function askBig() {
  if (app.show || !R.canBigOne(app.g, app.N)) return;
  const d = $<HTMLDialogElement>('ask'), { N } = app;
  d.innerHTML = `<h2>The Big One</h2><p><b>Everything goes in:</b> crops, animals, buildings, land and spare Ash.</p>
    <p><b>You keep</b> your villagers and what they know, everything you've opened, and the upgrades inside the mountain.</p>
    <p class="gain">+${magmaNow()} Magma, and the mountain grows: every eruption after this goes ×${N.bigOne.mountain} as high.</p>
    <div class="row"><button type="button" class="go">Throw it all in</button><button type="button" class="no">Not yet</button></div>`;
  d.querySelector<HTMLButtonElement>('.no')!.onclick = () => d.close();
  d.querySelector<HTMLButtonElement>('.go')!.onclick = () => { d.close(); blow(true); };
  d.showModal(); d.querySelector<HTMLButtonElement>('.no')!.focus();
}
export const reaches = () => { const { g, N } = app; return !R.isOver(g, N) && R.canErupt(g, N) && R.heightNow(g, N) >= R.needs(g, N); };

export function setupErupt() {
  $('erupt').onclick = () => blow(false);
  $('big').onclick = askBig;
}
export function drawErupt() {
  const { g, N, show } = app, over = R.isOver(g, N);
  const h = R.heightNow(g, N), erupt = $<HTMLButtonElement>('erupt'), ready = !show && reaches();
  erupt.disabled = !!show || over || !R.canErupt(g, N);
  erupt.style.setProperty('--full', show ? '0' : String(Math.round(R.fullness(g, N) * 50) / 50));
  erupt.classList.toggle('ready', ready); erupt.classList.toggle('now', ready || (!show && g.plots.some(Boolean) && g.plots.every((p) => !p || R.isFull(g, N, p))));
  text($('erupt-note'), show || over ? '' : ready ? `Ready to hit ${skyOf(N, g.broken).the}!` : h > 0 ? `reaches about ${F.height(h)}` : 'grow something first');
  const big = $<HTMLButtonElement>('big'), known = g.broken >= R.nth(N, N.bigOne.opens);
  big.hidden = !known; big.disabled = !!show || over || !R.canBigOne(g, N); big.classList.toggle('new', !big.disabled && !app.done.has('bigOne'));
  if (known) text($('big-note'), show || over ? '' : big.disabled ? (!R.bigOneIn(g, N) ? 'grow something first' : `break one more, or erupt ${R.bigOneIn(g, N)}×`) : `everything goes in: +${magmaNow()} Magma`);
}
