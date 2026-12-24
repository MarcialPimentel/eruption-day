/** The ash loop's words and buttons: the ash, the next thing to break, Erupt, and the three upgrades. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import { SKY } from '../../page/words';
import * as R from '../rules';
import { ashNow, busy, buy, empty, erupt, logText, play, reaches, restart, save } from './game';
import { gained, stepWords, THING, TRUNK } from './words';

const TRUNKS = ['fire', 'ash', 'village'] as const;
export function setup() {
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { erupt(); };
  $('steps').innerHTML = TRUNKS.map((t) => `<button type="button" data-trunk="${t}"><span class="icon"></span><span class="about"><small>${TRUNK[t]} <i class="pips"></i></small><b></b><span class="does"></span></span><span class="price"></span></button>`).join('');
  for (const t of TRUNKS) $('steps').querySelector<HTMLButtonElement>(`[data-trunk=${t}]`)!.onclick = () => { buy(t); };
  $('news').onclick = () => { play.news = []; };
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); });
}

function drawTop() {
  const { g, N, show } = play, ahead = Math.min(N.sky.length - 1, show ? show.broken : g.broken), s = N.sky[ahead], over = R.isOver(g, N) && !show, h = show ? 0 : R.heightNow(g, N);
  write($('ash-count'), F.count(ashNow()));
  // The bar is this round's: how much of the way there the heat already is.
  const fill = over ? 100 : show ? 100 : Math.min(100, (h / s.height) * 100), small = innerWidth <= 500, key = `${ahead}|${F.height(h)}|${fill.toFixed(1)}|${over}|${small}`;
  if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = `<b><i>Break </i>${icon(s.id, '')} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${h > 0 ? `${F.height(h)} of ` : ''}${F.height(s.height)}</span>`;
  $('track-fill').style.width = `${fill}%`; $('track').classList.toggle('there', fill >= 100);
  $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : ''}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${i <= ahead ? icon(x.id, '') : '·'}</i>`).join('');
}
function drawErupt() {
  const { g, N, show } = play, b = $<HTMLButtonElement>('erupt'), h = R.heightNow(g, N), t = R.next(g, N);
  b.disabled = busy() || !R.canErupt(g, N); b.style.setProperty('--full', show || !t ? '0' : String(Math.round(Math.min(1, h / t.height) * 50) / 50));
  b.classList.toggle('now', !b.disabled && empty()); text($('erupt-note'), show || !t ? '' : h > 0 ? `Heat ${F.count(R.heat(g, N))} · goes ${F.height(h)}` : 'throw something in first');
}
function drawSteps() {
  const { g, N } = play, calm = !busy() && R.calm(g, N);
  $('tray').classList.toggle('calm-now', calm && g.eruptions > 0);
  text($('calm'), busy() ? '' : !calm ? 'Upgrades open again after you erupt' : g.eruptions ? 'Buy an upgrade, or throw all the ash' : 'Upgrades open after your first eruption');
  for (const t of TRUNKS) {
    const b = $('steps').querySelector<HTMLButtonElement>(`[data-trunk=${t}]`)!, s = R.step(g, N, t), all = N.trunks[t].steps.length, can = !busy() && g.eruptions > 0 && R.canBuy(g, N, t), waits = !!play.fall && can;
    b.disabled = !can || waits;
    const w = s && stepWords(N, s.id, s.power), price = !s ? 'Done' : s.needs ? `Break ${SKY[s.needs].the}` : F.count(s.price), key = [s?.id, s?.power, w?.does, price, g.bought[t]].join('|');
    // Enough to pay for it, but not to pay and still have something to throw.
    b.title = s && !s.needs && s.short && g.ash >= s.price ? 'That would leave too little to throw' : '';
    if (b.dataset.now === key) continue; b.dataset.now = key;
    b.querySelector('.icon')!.innerHTML = w ? icon(w.icon, '') : ''; text(b.querySelector('b')!, w?.name ?? 'All done'); text(b.querySelector('.does')!, w?.does ?? '');
    b.querySelector('.price')!.innerHTML = s && !s.needs ? `${icon('ash', '')}${price}` : price; b.classList.toggle('shut', !!s?.needs); b.classList.toggle('done', !s);
    b.querySelector('.pips')!.innerHTML = Array.from({ length: all }, (_, i) => `<u class="${i < g.bought[t] ? 'on' : ''}"></u>`).join('');
  }
}
/** One line at a time, only when it helps. The first round teaches by playing. */
export function hintNow(): string {
  const { g, N, seen, hand, misses, loose } = play, t = R.newest(g, N), one = THING[t].one, sling = !!N.things[t].sling;
  if (busy() || play.fall) return '';
  if (hand) return hand.sling && !seen.has('sling') ? 'Pull back, aim the dots at the crater, and let go' : !hand.sling && !seen.has('throw') ? 'Flick it up at the crater and let go' : '';
  if (sling && !seen.has('sling')) return `${touch ? 'Touch' : 'Press'} the ash, pull back, and let go`;
  if (misses >= 3) return sling ? 'Pull further back, until the dots reach the crater' : 'Flick straight up at the crater, and let go while you move. Or carry it all the way there';
  if (!seen.has('throw')) return `Pull a ${one} out of the ash and fling it at the volcano`;
  if (!seen.has('erupt')) return empty() ? 'The ash is all used. Erupt!' : reaches() ? `Hot enough to hit ${SKY[R.next(g, N)!.id].the}! Throw more, or erupt` : loose.length && g.ash < N.things[t].ash ? 'That one rolled back. Throw it again' : 'Each one makes it hotter. Keep going';
  if (!seen.has('buy') && R.calm(g, N) && g.eruptions < 3) return TRUNKS.some((x) => R.canBuy(g, N, x)) ? 'More ash came back. Buy an upgrade, or throw it all' : '';
  if (empty() && R.canErupt(g, N) && g.eruptions < 4) return 'The ash is all used. Erupt!';
  if (loose.length && g.ash < N.things[t].ash && g.eruptions < 6) return 'Some rolled back. Throw them again';
  return '';
}
function drawNews() {
  const { news, N } = play, el = $('news'), on = news.length > 0 && !play.show && !R.isOver(play.g, N); el.hidden = !on; if (!on || el.dataset.now === news.join()) return;
  el.dataset.now = news.join(); el.innerHTML = `${news.map((id) => `<b>${SKY[id].broke}</b>`).join('<br>')}${news.map((id) => gained(N, id)).filter(Boolean).slice(-1).map((s) => `<span>${s}</span>`).join('')}`;
}
/** Where this version stops. */
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return;
  el.innerHTML = `<h1>${letters("That's all so far")}</h1><p>${F.clock(play.played)} · ${play.g.eruptions} eruptions</p><p>Higher things, bigger throws and the Big One come next. Did you want one more round?</p><textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button><button type="button" class="again">Start over</button></div>`;
  const area = el.querySelector('textarea')!, log = el.querySelector<HTMLButtonElement>('.log')!, again = el.querySelector<HTMLButtonElement>('.again')!;
  log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } };
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
export function pop(x: number, y: number, words: string) { const el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${x}px`; el.style.top = `${y}px`; document.body.append(el); setTimeout(() => el.remove(), 1100); }
export function draw() { drawTop(); drawErupt(); drawSteps(); drawNews(); drawEnding(); text($('hint'), hintNow()); $('hint').classList.add('up'); text($('early'), play.saved ? 'Early version' : "This browser won't save"); }
