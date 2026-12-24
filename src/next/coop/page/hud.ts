/** The coop loop's words and buttons: the ash, the next thing to break, the counts over the piles, Erupt, and the shop. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import { SKY } from '../../page/words';
import * as R from '../rules';
import { ashNow, buy, erupt, logText, play, restart, save } from './game';
import { heapAt, type V } from './scene';
import { does, gained, NAME, ONE, several } from './words';

const things = () => [...R.animalsOf(play.N), ...R.machinesOf(play.N)];
export function setup() {
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { erupt(); };
  $('steps').innerHTML = things().map((t) => `<button type="button" data-thing="${t}"><span class="icon"></span><span class="about"><small></small><b></b><span class="does"></span></span><span class="price"></span></button>`).join('');
  for (const t of things()) {
    const b = $('steps').querySelector<HTMLButtonElement>(`[data-thing=${t}]`)!; let timer = 0, held = false;
    const stop = () => { clearInterval(timer); clearTimeout(timer); };
    // Hold to keep buying.
    b.onpointerdown = () => { held = false; stop(); timer = window.setTimeout(() => { timer = window.setInterval(() => { held = true; if (!buy(t)) stop(); }, 130); }, 380); };
    addEventListener('pointerup', stop); b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = () => { if (!held) buy(t); held = false; };
  }
  $('heaps').innerHTML = R.animalsOf(play.N).map((a) => `<span data-heap="${a}" hidden>${icon(a, '')}<b></b></span>`).join('');
  $('news').onclick = () => { play.news = []; };
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
function drawTop() {
  const { g, N, show } = play, ahead = Math.min(N.sky.length - 1, show ? show.broken : g.broken), s = N.sky[ahead], over = R.isOver(g, N) && !show, h = show ? 0 : R.heightOf(g, N);
  write($('ash-count'), F.count(ashNow()));
  const fill = over ? 100 : Math.min(100, (h / s.height) * 100), small = innerWidth <= 500, key = `${ahead}|${F.height(h)}|${fill.toFixed(1)}|${over}|${small}`;
  if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = `<b><i>Break </i>${icon(s.id, '')} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${h > 0 ? `${F.height(h)} of ` : ''}${F.height(s.height)}</span>`;
  $('track-fill').style.width = `${fill}%`;
  $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : ''}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${i <= ahead ? icon(x.id, '') : '·'}</i>`).join('');
}
function drawShop() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt');
  e.disabled = !!show || !R.canErupt(g, N); text($('erupt-note'), show || over ? '' : R.canErupt(g, N) ? `+${F.count(R.ashOf(g, N))} Ash · goes ${F.height(R.heightOf(g, N))}` : g.homes.chickens ? 'the pile is empty' : 'nothing to throw in yet');
  const rate = R.animalsOf(N).filter((a) => g.homes[a]).map((a) => { const r = R.rate(g, N, a); return r < 10 ? `${Math.round(r * 10) / 10} ${ONE[a][r === 1 ? 0 : 1]}` : several(r, a); }); text($('calm'), rate.length ? `Every second: ${rate.join(', ')}` : '');
  const at = N.sky[Math.min(g.broken, N.sky.length - 1)].id;
  for (const t of things()) {
    const b = $('steps').querySelector<HTMLButtonElement>(`[data-thing=${t}]`)!, shut = R.needs(g, N, t), near = !shut || shut === at, has = R.owned(g, N, t); b.disabled = over || !R.canBuy(g, N, t);
    const price = shut ? (near ? `Break ${SKY[shut].the}` : 'Not yet') : F.count(R.price(g, N, t)), what = near ? does(g, N, t) : 'Something further up', key = [has, price, what].join('|');
    if (b.dataset.now === key) continue; b.dataset.now = key; b.classList.toggle('shut', !!shut);
    b.querySelector('.icon')!.innerHTML = near ? icon(NAME[t].icon, '') : '?'; text(b.querySelector('small')!, shut ? '' : has ? `You have ${has}` : 'New'); text(b.querySelector('b')!, near ? NAME[t].name : '?'); text(b.querySelector('.does')!, what);
    b.querySelector('.price')!.innerHTML = shut ? price : `${icon('ash', '')}${price}`;
  }
}
function drawHeaps(spot: (v: V) => { x: number; y: number }) {
  const { g, N } = play;
  for (const a of R.animalsOf(N)) {
    const el = $('heaps').querySelector<HTMLElement>(`[data-heap=${a}]`)!, n = Math.floor(g.pile[a] + 1e-6), on = n > 0 && !R.isOver(g, N); el.hidden = !on; if (!on) continue;
    const h = heapAt(a), p = spot({ x: h.x, y: 0.9 + Math.min(2.6, 0.42 * n ** (1 / 3)), z: h.z }); el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y)}px`; text(el.querySelector('b')!, F.count(n));
  }
}
/** One line at a time, only while the loop is new. It never says when to erupt for something: the bar shows that. */
export function hintNow(): string {
  const { g, N, show } = play; if (show || play.fall || R.isOver(g, N)) return '';
  if (!g.homes.chickens) return `Buy a coop with your Ash`;
  if (!g.eruptions) return g.pile.chickens < 6 ? 'Chickens pile up by themselves' : 'Erupt whenever you like. More chickens go higher and give more Ash';
  if (g.eruptions < 3 && R.canBuy(g, N, 'chickens') && g.homes.chickens < 3) return 'Spend your Ash on more coops';
  return '';
}
function drawNews() {
  const { news, N } = play, el = $('news'), on = news.length > 0 && !play.show && !R.isOver(play.g, N); el.hidden = !on; if (!on || el.dataset.now === news.join()) return;
  el.dataset.now = news.join(); el.innerHTML = `${news.map((id) => `<b>${SKY[id].broke}</b>`).join('<br>')}${news.map((id) => gained(N, id)).filter(Boolean).map((s) => `<span>${s}</span>`).join('')}`;
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return;
  el.innerHTML = `<h1>${letters("That's all so far")}</h1><p>${F.clock(play.played)} · ${play.g.eruptions} eruptions</p><p>Did you want to keep going? Did buying feel worth it?</p><textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button><button type="button" class="again">Start over</button></div>`;
  const log = el.querySelector<HTMLButtonElement>('.log')!, again = el.querySelector<HTMLButtonElement>('.again')!; log.onclick = () => copyLog(log, el.querySelector('textarea')!);
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export async function copyLog(b: HTMLElement, area: HTMLTextAreaElement) { area.value = logText(); try { await navigator.clipboard.writeText(area.value); b.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
export function pop(words: string) { const at = $('ash').getBoundingClientRect(), el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${at.left + at.width / 2}px`; el.style.top = `${at.bottom + 34}px`; document.body.append(el); setTimeout(() => el.remove(), 1400); }
export function draw(spot: (v: V) => { x: number; y: number }) { drawTop(); drawShop(); drawHeaps(spot); drawNews(); drawEnding(); text($('hint'), hintNow()); $('hint').classList.add('up'); text($('early'), play.saved ? 'Coop test' : "This browser won't save"); }
