/** The coop loop's words and buttons: what you have, the next thing to break, the counts over the piles, Erupt, your people's work, and a shop for each of Ash, Stone and Magma. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon as drawnIcon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import { SKY } from '../../page/words';
import * as R from '../rules';
import { stepNow } from './first';
import { ashNow, buy, did, erupt, logText, move, play, restart, save } from './game';
import { heapAt, KEEP, type V } from './scene';
import { COIN, does, doing, few, gained, JOB, NAME, ONE, several } from './words';

/** The run log's button is for Marz's own copies. Players have Feedback, which sends the end of the log along. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
/** Stone has no icon in the shared set, so it is cut here the same way. */
export const icon = (id: string) => (id === 'stone' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="2,17 6,7 14,4 21,10 22,18 14,21 5,20" fill="var(--ashHead)"/><polygon points="14,4 21,10 22,18 14,21 12,12" fill="var(--ashBody)"/><polygon points="6,7 14,4 12,12 5,14" fill="var(--paper)" opacity="0.5"/></svg>' : id === 'people' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="5,22 7,12 12,10 17,12 19,22" fill="var(--lava)"/><polygon points="12,10 17,12 19,22 12,22" fill="var(--ink)" opacity="0.35"/><polygon points="8,3 12,1 16,3 16,8 12,11 8,8" fill="var(--paper)"/></svg>' : drawnIcon(id, ''));
const COINS: R.Coin[] = ['ash', 'stone', 'magma'], things = () => R.thingsOf(play.N), button = (t: string) => $('steps').querySelector<HTMLButtonElement>(`[data-thing=${t}]`)!;
let tab: R.Coin = 'ash';
/**
 * On a phone the volcano has the whole page. Erupt and a row of tabs lie along the bottom, and a tab opens its shop, or your people, as a low sheet.
 * The same tab, the volcano or Erupt closes it. On a computer everything is always out, and only `tab` counts.
 */
type Sheet = R.Coin | 'people';
const phone = matchMedia('(max-width: 759px)'), TABS: Sheet[] = ['ash', 'people', 'stone', 'magma'], tabOf = (s: Sheet) => $('buy-tabs').querySelector<HTMLButtonElement>(`[data-tab=${s}]`)!;
let sheet: Sheet | null = null, trayTall = 0, topTall = 0, away = false;
/** The shop that's out. With none out, the steps go by the first one, whose tab is always there. */
const shopNow = (): R.Coin => (!phone.matches ? tab : sheet && sheet !== 'people' ? sheet : 'ash');
/** How much of the picture the tray and the top lie over, and what has to stay in sight between them. */
export function covers(): [number, number, number[][] | null] {
  if (!phone.matches) return [0, 0, null]; if (!play.show) topTall = Math.round(Math.max($('ash').getBoundingClientRect().bottom, $('goal').getBoundingClientRect().bottom, $('hint').getBoundingClientRect().bottom)); // hidden ones count as 0
  return [away ? 0 : Math.round(trayTall), topTall, sheet ? KEEP.sheet : KEEP.all];
}
/** Hold a button to keep doing it. */
function hold(b: HTMLButtonElement, act: () => boolean) {
  let timer = 0, held = false; const stop = () => { clearInterval(timer); clearTimeout(timer); };
  b.onpointerdown = () => { held = false; stop(); timer = window.setTimeout(() => { timer = window.setInterval(() => { held = true; if (!act()) stop(); }, 130); }, 380); };
  addEventListener('pointerup', stop); b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault(); b.onclick = () => { if (!held) act(); held = false; };
}
export function setup() {
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { if (erupt()) sheet = null; };
  $('steps').innerHTML = things().map((t) => `<button type="button" data-thing="${t}" data-coin="${R.coinOf(play.N, t)}"><span class="icon"></span><span class="about"><b></b><small></small><span class="does"></span></span><span class="price"></span></button>`).join('');
  for (const t of things()) hold(button(t), () => buy(t));
  $('buy-tabs').innerHTML = TABS.map((c) => `<button type="button" role="tab" data-tab="${c}">${icon(c)}<span>${c === 'people' ? 'People' : COIN[c].tab}</span><i></i></button>`).join('');
  for (const c of TABS) tabOf(c).onclick = () => { sheet = sheet === c ? null : c; if (c !== 'people') tab = c; };
  $('canvas').addEventListener('click', () => { if (phone.matches) { sheet = null; play.news = []; } });
  new ResizeObserver(() => { trayTall = $('tray').getBoundingClientRect().height; document.body.style.setProperty('--tray', `${Math.round(trayTall)}px`); }).observe($('tray'), { box: 'border-box' });
  $('jobs').innerHTML = R.jobsOf(play.N).map((j) => `<div data-job="${j}"><button type="button" class="less" aria-label="One fewer ${JOB[j].name.toLowerCase()}">−</button><span class="who">${icon(JOB[j].icon)}<b></b> <span>${JOB[j].name}</span><small></small></span><button type="button" class="plus" aria-label="One more ${JOB[j].name.toLowerCase()}">+</button></div>`).join('');
  for (const j of R.jobsOf(play.N)) { const row = $('jobs').querySelector(`[data-job=${j}]`)!; hold(row.querySelector('.less')!, () => move(j, -1)); hold(row.querySelector('.plus')!, () => move(j, 1)); }
  $('more').innerHTML = (['stone', 'magma'] as const).map((c) => `<div data-have="${c}" title="${COIN[c].name}" hidden>${icon(c)}<b></b><span>${COIN[c].name}</span></div>`).join('');
  $('heaps').innerHTML = R.animalsOf(play.N).map((a) => `<span data-heap="${a}" hidden>${icon(a)}<b></b></span>`).join('');
  $('news').onclick = () => { play.news = []; }; $('hint').querySelector('button')!.onclick = () => { did($('hint').dataset.step!); }; $('hint').classList.add('up');
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
const usable = (c: R.Coin) => things().some((t) => R.coinOf(play.N, t) === c && !R.needs(play.g, play.N, t)) && (c !== 'magma' || play.g.magma > 0 || R.giftsOf(play.N).some((t) => play.g.gifts[t] > 0));
function drawTop() {
  const { g, N, show } = play, ahead = Math.min(N.sky.length - 1, show ? show.broken : g.broken), s = N.sky[ahead], over = R.isOver(g, N) && !show, h = show ? 0 : R.heightOf(g, N);
  write($('ash-count'), F.count(ashNow()));
  for (const c of ['stone', 'magma'] as const) { const el = $('more').querySelector<HTMLElement>(`[data-have=${c}]`)!; el.hidden = !usable(c); text(el.querySelector('b')!, F.count(Math.floor(g[c]))); }
  const fill = over ? 100 : Math.min(100, (h / s.height) * 100), small = innerWidth <= 500, reach = over ? 0 : N.sky.filter((x, i) => i >= ahead && x.height <= h).length, key = `${ahead}|${reach}|${fill.toFixed(1)}|${over}|${small}`;
  if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = `<b><i>Break </i>${icon(s.id)} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${F.height(s.height)}</span>`;
  // Ready is shown, never said: the bar turns hot, the picture hops, and everything this eruption would break is marked below.
  $('track-fill').style.width = `${fill}%`; $('goal').classList.toggle('there', reach > 0);
  $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : 'ahead'}${i >= ahead && i < ahead + reach ? ' reach' : ''}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${icon(x.id)}</i>`).join('');
}
function drawShop() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt'), can = R.canErupt(g, N), magma = can ? R.magmaOf(g, N) : 0;
  e.disabled = !!show || !can; text($('erupt-note'), show || over ? '' : can ? `+${F.count(R.ashOf(g, N))} Ash${magma ? ` · +${magma} Magma` : ''}` : g.homes.chickens ? 'the pile is empty' : 'nothing to throw in yet');
  const rate = R.animalsOf(N).filter((a) => g.homes[a]).map((a) => { const r = R.rate(g, N, a); return r < 10 ? `${few(r)} ${ONE[a][few(r) === '1' ? 0 : 1]}` : several(r, a); }), stone = R.stoneRate(g, N); text($('calm'), rate.length ? `Every second: ${rate.join(', ')}${stone ? `, ${few(stone)} Stone` : ''}` : '');
  $('jobs').hidden = over || !R.jobOpen(g, N, 'herd');
  for (const j of R.jobsOf(N)) { const row = $('jobs').querySelector<HTMLElement>(`[data-job=${j}]`)!; row.hidden = !R.jobOpen(g, N, j); if (row.hidden) continue; text(row.querySelector('b')!, String(g.jobs[j])); text(row.querySelector('small')!, doing(g, N, j)); row.querySelector<HTMLButtonElement>('.less')!.disabled = !g.jobs[j]; row.querySelector<HTMLButtonElement>('.plus')!.disabled = g.jobs[j] >= R.people(g, N); }
  if (!usable(tab)) tab = 'ash'; if (over || (sheet === 'people' ? $('jobs').hidden : sheet && !usable(sheet))) sheet = null;
  const small = phone.matches, out = shopNow(); $('tray').dataset.sheet = small ? sheet ?? 'none' : ''; document.body.classList.toggle('out', small && !!sheet); $('buy-tabs').hidden = !small && !usable('stone');
  tabOf('people').hidden = !small || $('jobs').hidden; tabOf('people').setAttribute('aria-selected', String(sheet === 'people'));
  for (const c of COINS) { const b = tabOf(c); b.hidden = !usable(c); b.setAttribute('aria-selected', String(small ? sheet === c : tab === c)); b.classList.toggle('ready', !over && things().some((t) => R.coinOf(N, t) === c && R.canBuy(g, N, t))); }
  const at = N.sky[Math.min(g.broken, N.sky.length - 1)].id;
  // One locked card at most: what breaking the next thing would open.
  const mine = things().filter((t) => R.coinOf(N, t) === out), locked = mine.find((t) => R.needs(g, N, t) === at), shown = mine.filter((t) => t === locked || !R.needs(g, N, t));
  for (const t of things()) {
    const b = button(t); b.hidden = !shown.includes(t); if (b.hidden) continue; b.classList.toggle('wide', shown.length % 2 === 1 && t === shown.at(-1));
    const shut = R.needs(g, N, t), has = R.owned(g, N, t); b.disabled = over || !R.canBuy(g, N, t);
    const price = shut ? (`Break ${SKY[shut].the}`) : F.count(R.price(g, N, t)), what = does(g, N, t), key = [has, price, what].join('|');
    if (b.dataset.now === key) continue; b.dataset.now = key; b.classList.toggle('shut', !!shut);
    b.querySelector('.icon')!.innerHTML = icon(NAME[t].icon); text(b.querySelector('small')!, !shut && has ? `${has}` : ''); text(b.querySelector('b')!, NAME[t].name); text(b.querySelector('.does')!, what);
    b.querySelector('.price')!.innerHTML = shut ? price : `${icon(out)}${price}`;
  }
}
function drawHeaps(spot: (v: V) => { x: number; y: number }) {
  const { g, N } = play;
  for (const a of R.animalsOf(N)) {
    const el = $('heaps').querySelector<HTMLElement>(`[data-heap=${a}]`)!, n = Math.floor(g.pile[a] + 1e-6), on = n > 0 && !R.isOver(g, N); el.hidden = !on; if (!on) continue;
    const h = heapAt(a), p = spot({ x: h.x, y: 0.9 + Math.min(2.6, 0.42 * n ** (1 / 3)), z: h.z }); el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y) - (a === 'chickens' ? 0 : 22)}px`; text(el.querySelector('b')!, F.count(n));
  }
}
/** On a phone the news makes way for the volcano by itself, after this many milliseconds. */
const NEWS = 9000;
let marked: Element | null = null;
/** The first steps (first.ts): one line, and a mark on the button it means. */
function drawStep() {
  const now = shopNow(), s = $('news').hidden ? stepNow(now) : null, at = s?.at(now); let el = at ? document.querySelector<HTMLElement>(at) : null;
  // Its button is on a sheet that isn't out: the mark goes on the tab that brings it, and the words wait until they make sense.
  const home = phone.matches && el ? (el.closest('#jobs') ? 'people' : (el.dataset.coin as R.Coin | undefined)) : undefined, wait = !!home && sheet !== home; if (wait) el = tabOf(home!);
  $('hint').hidden = !s || wait; $('hint').dataset.step = s?.id ?? ''; if (s) text($('hint').firstElementChild as HTMLElement, s.words(now));
  if (el !== marked) { marked?.classList.remove('here'); el?.classList.add('here'); marked = el; }
}
let newsAt = 0;
function drawNews() {
  const { news, N } = play, el = $('news'), on = news.length > 0 && !play.show && !R.isOver(play.g, N); el.hidden = !on; if (!on || el.dataset.now === news.join()) { if (!on) el.dataset.now = ''; else if (phone.matches && performance.now() - newsAt > NEWS) play.news = []; return; }
  newsAt = performance.now();
  el.dataset.now = news.join(); el.innerHTML = `${news.map((id) => `<b>${SKY[id].broke}</b>`).join('<br>')}${news.map((id) => `<span>${gained(N, id)}</span>`).join('')}`;
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return;
  el.innerHTML = `<h1>${letters("That's all so far")}</h1><p>${F.clock(play.played)} · ${play.g.eruptions} eruptions</p><p>Did you want to keep going? Did Stone and Magma change what you did?</p>${TEST ? '<textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button></div>' : ''}<div class="row"><button type="button" class="tell">Tell us</button><button type="button" class="again">Start over</button></div>`;
  const again = el.querySelector<HTMLButtonElement>('.again')!; el.querySelector<HTMLButtonElement>('.tell')!.onclick = () => $('feedback-key').click();
  if (TEST) { const log = el.querySelector<HTMLButtonElement>('.log')!; log.onclick = () => copyLog(log, el.querySelector('textarea')!); }
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export async function copyLog(b: HTMLElement, area: HTMLTextAreaElement) { area.value = logText(); try { await navigator.clipboard.writeText(area.value); b.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
export function pop(words: string) { const at = $('ash').getBoundingClientRect(), under = phone.matches ? $('goal').getBoundingClientRect().bottom : at.bottom, el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${Math.max(70, at.left + at.width / 2)}px`; el.style.top = `${under + 34}px`; document.body.append(el); setTimeout(() => el.remove(), 1400); }
export function draw(spot: (v: V) => { x: number; y: number }) {
  // While it erupts the phone's page is all eruption, and at the end the tray has nothing left to do.
  away = phone.matches && (!!play.show || R.isOver(play.g, play.N)); document.body.classList.toggle('away', away); document.body.classList.toggle('blast', phone.matches && !!play.show);
  drawTop(); drawShop(); drawHeaps(spot); drawNews(); drawEnding(); drawStep(); text($('early'), play.saved ? 'Early version' : "This browser won't save"); $('early').classList.toggle('fine', play.saved);
}
