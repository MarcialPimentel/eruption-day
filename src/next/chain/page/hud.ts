/** The words and buttons: Heat and Ash, the next thing to break, Erupt, the four rows on the list, their gifts, and the counts over the heaps. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon as drawnIcon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import { NAME } from '../names';
import * as R from '../rules';
import { stepNow } from './first';
import { buy, did, erupt, give, hurry, logText, play, restart, save, speed } from './game';
import { heapAt, KEEP, pileTop, tallOf, type V } from './scene';
import { breeds, count, few, ICON, keeps, makes, opened, packed, several, SKY, time } from './words';

/** The run log's button is for Marz's own copies. Players have Feedback, which sends the end of the log along. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
const icon = (id: string) => drawnIcon(id, ''), ks = () => play.N.rows.map((_, k) => k), id = (k: number) => play.N.rows[k].id;
const row = (k: number) => $('rows').querySelector<HTMLElement>(`[data-row=${id(k)}]`)!, gift = (k: number) => $('gifts').querySelector<HTMLElement>(`[data-gift=${id(k)}]`)!;
/** On a phone the volcano has most of the page. Erupt and two tabs lie along the bottom, and a tab brings out the list, or the gifts, as a low sheet. The same tab or the volcano puts it away. On a computer both are always out. */
type Sheet = 'rows' | 'gifts';
const phone = matchMedia('(max-width: 759px)'), tabOf = (s: Sheet) => $('tabs').querySelector<HTMLButtonElement>(`[data-tab=${s}]`)!;
let sheet: Sheet | null = 'rows', trayTall = 0, topTall = 0, away = false;
/** How much of the picture the tray and the top lie over, and what has to stay in sight between them. */
export function covers(): [number, number, number[][] | null] {
  if (!phone.matches) return [0, 0, null]; if (!play.show) topTall = Math.round($('goal').getBoundingClientRect().bottom);
  return [away ? 0 : Math.round(trayTall), topTall, sheet ? KEEP.sheet : KEEP.all];
}
export function setup() {
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { erupt(); };
  const down = ks().reverse();
  $('rows').innerHTML = down.map((k) => `<div data-row="${id(k)}" hidden>${icon(ICON[id(k)])}<span class="about"><b>${NAME[id(k)].one}</b> <em></em><small></small></span><button type="button" class="fast"><b>×2</b><small></small></button><button type="button" class="buy"><b></b><small></small></button></div>`).join('');
  $('gifts').innerHTML = down.map((k) => `<div data-gift="${id(k)}" hidden>${icon(ICON[id(k)])}${(['breed', 'keep'] as const).map((x) => `<button type="button" class="${x}" aria-label="${cap(x)} ${NAME[id(k)].many.toLowerCase()}"><b>${cap(x)} <i></i></b><small></small><span></span></button>`).join('')}</div>`).join('');
  for (const k of ks()) { row(k).querySelector<HTMLButtonElement>('.buy')!.onclick = () => buy(k); row(k).querySelector<HTMLButtonElement>('.fast')!.onclick = () => speed(k); for (const x of ['breed', 'keep'] as const) gift(k).querySelector<HTMLButtonElement>(`.${x}`)!.onclick = () => give(k, x); }
  $('tabs').innerHTML = ([['rows', 'chickens', 'Grow'], ['gifts', 'ash', 'Gifts']] as const).map(([s, i, words]) => `<button type="button" role="tab" data-tab="${s}">${icon(i)}<span>${words}</span><i></i></button>`).join('');
  for (const s of ['rows', 'gifts'] as const) tabOf(s).onclick = () => { sheet = sheet === s ? null : s; };
  $('canvas').addEventListener('click', () => { if (play.show) hurry(); else if (phone.matches) { sheet = null; play.news = []; } });
  new ResizeObserver(() => { trayTall = $('tray').getBoundingClientRect().height; document.body.style.setProperty('--tray', `${Math.round(trayTall)}px`); }).observe($('tray'), { box: 'border-box' });
  $('heaps').innerHTML = '<span hidden></span>'.repeat(play.N.window.rows + 1); $('news').onclick = () => { play.news = []; play.back = null; };
  $('hint').querySelector('button')!.onclick = () => { did($('hint').dataset.step!); save(); }; $('hint').classList.add('up');
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
let shown = 0;
function drawTop() {
  const { g, N, show } = play, ahead = show ? show.broken : g.broken, over = R.isOver(g, N) && !show, s = N.sky[Math.min(ahead, N.sky.length - 1)], full = !show && !over && R.reaches(g, N), small = innerWidth <= 500;
  // The count rolls up quickly to the real number; spending always goes by the real one.
  shown = g.heat < shown || g.heat > shown * 50 ? g.heat : shown + (g.heat - shown) * 0.35; if (g.heat - shown < 1) shown = g.heat;
  text($('heat-count'), count(shown)); text($('heat-rate'), `+${few(g.rows[0] * R.rate(g, N, 0))}/s`); $('ash').hidden = !g.eruptions; text($('ash-count'), count(g.ash));
  const fill = over ? 100 : show ? 0 : full ? 100 : Math.min(99, R.along(g, N) * 100), key = `${ahead}|${fill.toFixed(1)}|${full}|${over}|${small}`; if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = `<b><i>Break </i>${icon(s.id)} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${F.height(s.height)}</span>`;
  // Ready is shown, never said: the bar turns hot and the picture hops.
  $('track-fill').style.width = `${fill}%`; $('goal').classList.toggle('there', full); $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : 'ahead'}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${icon(x.id)}</i>`).join('');
}
const set = (el: Element, html: string) => { const e = el as HTMLElement; if (e.dataset.now !== html) { e.dataset.now = html; e.innerHTML = html; } };
function drawTray() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt'), can = !show && R.canErupt(g, N), p = R.pile(g, N), t = R.next(g, N), hits = R.reaches(g, N), ash = R.ashFor(N, p);
  e.disabled = !can; e.classList.toggle('now', can && hits); text($('erupt-note'), !can || !t ? '' : `${F.height(hits ? t.height : R.heightOf(N, p))} · +${count(ash)} Ash`);
  const lo = R.bottom(g, N), hi = R.open(g, N), small = phone.matches; if (over) sheet = null; $('tray').dataset.sheet = small ? sheet ?? 'none' : '';
  let ready = false, gifts = false, any = false;
  for (const k of ks()) {
    const on = k >= lo && k < hi && !over, el = row(k), n = R.most(g, N, k); el.hidden = !on; const G = gift(k), given = on && k < g.reached && g.eruptions > 0; G.hidden = !given; if (!on) continue;
    const cost = R.price(N, k), b = el.querySelector<HTMLButtonElement>('.buy')!, q = el.querySelector<HTMLButtonElement>('.fast')!, has = Math.floor(g.rows[k] + 1e-6), poor = g.heat < cost.heat, few_ = k > 0 && g.rows[k - 1] < cost.below;
    b.disabled = n < 1; b.setAttribute('aria-label', `Buy ${n >= 1 ? several(N, k, n) : NAME[id(k)].one.toLowerCase()}`); text(b.firstElementChild!, n >= 1 ? `Buy ${count(n)}` : 'Buy'); el.classList.toggle('new', !has && n >= 1); ready ||= !g.rows[k] && n >= 1;
    set(b.lastElementChild!, `<u class="${poor ? 'short' : ''}">${count(cost.heat)}${icon('heat')}</u>${k ? `<u class="${few_ ? 'short' : ''}">${count(cost.below)}${icon(ICON[id(k - 1)])}</u>` : ''}`);
    text(el.querySelector('em')!, has ? count(has) : ''); text(el.querySelector('.about small')!, has ? makes(g, N, k) : k ? `Makes ${NAME[id(k - 1)].many.toLowerCase()}` : 'Warm the mountain');
    q.style.visibility = has && g.eruptions ? '' : 'hidden'; q.disabled = !R.canSpeed(g, N, k); q.setAttribute('aria-label', `Make ${NAME[id(k)].many.toLowerCase()} twice as fast until you erupt${g.fast[k] ? `, now ×${2 ** g.fast[k]}` : ''}`); set(q.lastElementChild!, `${count(R.fastPrice(g, N, k))}${icon('heat')}`);
    if (given) { any = true; const c = R.giftPrice(g, N, k), ok = R.canGive(g, N, k); gifts ||= ok; for (const x of ['breed', 'keep'] as const) { const y = G.querySelector<HTMLButtonElement>(`.${x}`)!; y.disabled = !ok; text(y.querySelector('i')!, g[x][k] ? String(g[x][k]) : ''); text(y.querySelector('small')!, x === 'breed' ? breeds(N) : keeps(g, N, k)); set(y.querySelector('span')!, `${icon('ash')}${count(c)}`); } }
  }
  $('tabs').hidden = !small || over; tabOf('gifts').hidden = !any; if (small && sheet === 'gifts' && !any) sheet = 'rows'; for (const [s, dot] of [['rows', ready], ['gifts', gifts]] as const) { tabOf(s).setAttribute('aria-selected', String(sheet === s)); tabOf(s).classList.toggle('ready', dot && !over); }
  $('gifts').classList.toggle('none', !any);
  set($('packed'), lo && !over ? `<span>Packed, still running</span> ${ks().slice(0, lo).map((k) => icon(ICON[id(k)])).join('')}` : ''); $('packed').hidden = !lo || over;
}
function drawHeaps(spot: (v: V) => { x: number; y: number }) {
  const { g, N } = play, lo = R.bottom(g, N), gone = !!play.show || R.isOver(g, N) || play.shapes;
  [...$('heaps').children].forEach((x, i) => {
    // The last one is the pile's: the row on top of it.
    const pile = i === N.window.rows, el = x as HTMLElement, k = pile ? lo - 1 : lo + i, n = k >= 0 && k < R.open(g, N) ? Math.floor(g.rows[k] + 1e-6) : 0; el.hidden = !n || gone; if (el.hidden) return;
    const h = pile ? pileTop(lo) : { ...heapAt(i), y: tallOf(n) }, p = spot(h); el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y)}px`; set(el, `${icon(ICON[id(k)])}<b>${count(n)}</b>`);
  });
}
let marked: Element | null = null;
/** The first steps (first.ts): one line, and a mark on the button it means. */
function drawStep() {
  const s = $('news').hidden ? stepNow() : null, at = s?.at(); let el = at ? document.querySelector<HTMLElement>(at) : null;
  // Its button is on a sheet that isn't out: the mark goes on the tab that brings it.
  const home = phone.matches && el ? (el.closest('#rows') ? 'rows' : el.closest('#gifts') ? 'gifts' : null) : null; if (home && sheet !== home) el = tabOf(home);
  $('hint').hidden = !s; $('hint').dataset.step = s?.id ?? ''; if (s) text($('hint').firstElementChild!, s.words());
  if (el !== marked) { marked?.classList.remove('here'); el?.classList.add('here'); marked = el; }
}
/** On a phone the news makes way for the volcano by itself, after this many milliseconds. What happened while away waits to be read. */
const NEWS = 7000; let newsAt = 0;
function drawNews() {
  const { news, back, N } = play, el = $('news'), on = (!!back || news.length > 0) && !play.show && !R.isOver(play.g, N), key = back ? `back ${Math.round(back.seconds)}` : news.join(); el.hidden = !on; if (!on) { el.dataset.now = ''; return; }
  if (el.dataset.now === key) { if (!back && performance.now() - newsAt > NEWS) play.news = []; return; } el.dataset.now = key; newsAt = performance.now();
  if (back) el.innerHTML = `<b>It kept growing for ${time(back.seconds)}.</b><span class="grew">${[...back.rows.slice(0, 3).map((x) => `<em>${icon(ICON[id(x.k)])}+${count(x.n)}</em>`), `<em>${icon('heat')}+${count(back.heat)}</em>`].join('')}</span>`;
  else el.innerHTML = news.map((i) => `<b>${SKY[N.sky[i].id].broke}</b><span>${[opened(N, i), packed(N, i)].filter(Boolean).join(' ')}</span>`).join('');
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return;
  el.innerHTML = `<h1>${letters('Nothing left')}</h1><p>From one chicken to a black hole, through the edge of the universe.</p><p>${F.clock(play.played)} played · ${play.g.eruptions} eruptions</p>${TEST ? '<textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button></div>' : ''}<div class="row"><button type="button" class="tell">Tell us</button><button type="button" class="again">Start over</button></div>`;
  const again = el.querySelector<HTMLButtonElement>('.again')!; el.querySelector<HTMLButtonElement>('.tell')!.onclick = () => $('feedback-key').click();
  if (TEST) { const log = el.querySelector<HTMLButtonElement>('.log')!, area = el.querySelector('textarea')!; log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }; }
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); sheet = 'rows'; } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
/** A number that jumps out of the heap it was added to. */
export function pop(k: number, words: string, spot: (v: V) => { x: number; y: number }) { const i = k - R.bottom(play.g, play.N); if (i < 0 || i >= play.N.window.rows) return; const h = heapAt(i), p = spot({ ...h, y: 1.4 }), el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; document.body.append(el); setTimeout(() => el.remove(), 1400); }
export function draw(spot: (v: V) => { x: number; y: number }) {
  away = phone.matches && (!!play.show || R.isOver(play.g, play.N)); document.body.classList.toggle('away', away); document.body.classList.toggle('blast', !!play.show);
  drawTop(); drawTray(); drawHeaps(spot); drawNews(); drawEnding(); drawStep(); text($('early'), play.saved ? 'Early version' : "This browser won't save"); $('early').classList.toggle('fine', play.saved);
}
