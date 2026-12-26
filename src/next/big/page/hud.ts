/** The words and buttons: what you have, the next thing to break, the counts over the piles, Erupt, the Big One, your people's work, and a shop for each of Ash, Stone and Magma. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon as drawnIcon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import * as R from '../rules';
import { stepNow } from './first';
import { ashNow, bigOne, buy, did, erupt, logText, move, play, restart, save } from './game';
import { heapAt, KEEP, tallOf, type V } from './scene';
import { COIN, does, doing, few, gained, JOB, NAME, ONE, several, SKY, until } from './words';

/** The run log's button is for Marz's own copies. Players have Feedback, which sends the end of the log along. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
/** Stone has no icon in the shared set, so it is cut here the same way. */
export const icon = (id: string) => (id === 'stone' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="2,17 6,7 14,4 21,10 22,18 14,21 5,20" fill="var(--ashHead)"/><polygon points="14,4 21,10 22,18 14,21 12,12" fill="var(--ashBody)"/><polygon points="6,7 14,4 12,12 5,14" fill="var(--paper)" opacity="0.5"/></svg>' : id === 'people' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="5,22 7,12 12,10 17,12 19,22" fill="var(--lava)"/><polygon points="12,10 17,12 19,22 12,22" fill="var(--ink)" opacity="0.35"/><polygon points="8,3 12,1 16,3 16,8 12,11 8,8" fill="var(--paper)"/></svg>' : drawnIcon(id, ''));
const COINS: R.Coin[] = ['ash', 'stone', 'magma'], things = () => R.thingsOf(play.N), button = (t: string) => $('steps').querySelector<HTMLButtonElement>(`[data-thing=${t}]`)!;
let tab: R.Coin = 'ash';
/**
 * On a phone the volcano has the whole page. Erupt and a row of tabs lie along the bottom, and a tab opens its shop, or your people, as a low sheet.
 * The same tab, the volcano or Erupt closes it. On a computer everything is always out, and only `tab` counts. The Big One's sheet opens from its own button on both.
 */
type Sheet = R.Coin | 'people' | 'big';
const phone = matchMedia('(max-width: 759px)'), TABS: Exclude<Sheet, 'big'>[] = ['ash', 'people', 'stone', 'magma'], tabOf = (s: Sheet) => $('buy-tabs').querySelector<HTMLButtonElement>(`[data-tab=${s}]`)!;
let sheet: Sheet | null = null, trayTall = 0, topTall = 0, away = false;
/** The shop that's out. With none out, the steps go by the first one, whose tab is always there. */
const shopNow = (): R.Coin => (!phone.matches ? tab : sheet && sheet !== 'people' && sheet !== 'big' ? sheet : 'ash');
/** On a phone huts are with the people. */
const inShop = (t: R.Thing) => !phone.matches || (t === 'huts') === (sheet === 'people');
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
/** What the Big One takes and what it leaves, in pictures, then how high it goes, what it brings, and the button that has to be held. */
const HOLD = 1.3;
function setupBig() {
  $('big-key').innerHTML = `${icon('volcano')}<span>Big One</span><i></i>`; $('big-key').onclick = () => { sheet = sheet === 'big' ? null : 'big'; };
  $('big').innerHTML = `<div class="in"><b>Goes in</b><span></span></div><div class="stays"><b>Stays</b><span></span></div><button id="big-go" type="button"><i></i><b>Hold</b><span></span></button>`;
  const go = $<HTMLButtonElement>('big-go'), on = () => { held = true; }, off = () => { held = false; };
  go.onpointerdown = (e) => { if (e.button === 0) on(); }; addEventListener('pointerup', off); addEventListener('blur', off); go.onpointerleave = go.onpointercancel = go.onblur = off; go.oncontextmenu = (e) => e.preventDefault();
  go.onkeydown = (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) on(); } }; go.onkeyup = off;
}
let held = false;
/** Once a frame: the longer it is held, the more the mountain shakes. Letting go calms it. */
export function holding(real: number) {
  const can = sheet === 'big' && !play.show && R.canBig(play.g, play.N); if (!can) held = false;
  play.hold = Math.max(0, Math.min(1, play.hold + (held ? real / HOLD : -real * 3))); document.body.style.setProperty('--hold', String(play.hold));
  if (held && play.hold >= 1) { held = false; if (bigOne()) sheet = null; }
}
function drawBig() {
  const { g, N, show } = play, over = R.isOver(g, N), open = R.bigOpen(g, N) && !over, can = open && !show && R.canBig(g, N), key = $<HTMLButtonElement>('big-key'); key.hidden = !open; key.disabled = !can; key.classList.toggle('ready', can); key.setAttribute('aria-expanded', String(sheet === 'big'));
  document.body.classList.toggle('has-big', open); if (!can && sheet === 'big') sheet = null; $('big').hidden = sheet !== 'big'; if (sheet !== 'big') return;
  const some = (id: string, n: number) => (n > 0 ? `<em>${icon(id)}${F.count(Math.floor(n))}</em>` : ''), fill = (at: string, html: string) => { const el = $('big').querySelector<HTMLElement>(at)!; if (el.dataset.now !== html) { el.dataset.now = html; el.innerHTML = html; } };
  fill('.in span', R.animalsOf(N).map((a) => some(a, g.homes[a])).join('') + some('room', g.huts) + some('corn', g.machines.feeder) + some('heat', g.machines.bellows) + some('dust', g.machines.sieve) + some('ash', g.ash) + some('stone', g.stone));
  fill('.stays span', some('people', R.people(g, N)) + some('magma', g.magma) + R.giftsOf(N).filter((x) => g.gifts[x]).map((x) => `<em>${icon(NAME[x].icon)}</em>`).join('') + some(N.sky[Math.max(0, g.broken - 1)].id, g.broken));
  const h = R.bigHeight(g, N); fill('#big-go span', `${F.height(h)} ${icon('magma')}+${R.magmaOf(N, h)}`);
}
export function setup() {
  setupBig();
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { if (erupt()) sheet = null; };
  $('steps').innerHTML = things().map((t) => `<button type="button" data-thing="${t}" data-coin="${R.coinOf(play.N, t)}"><span class="icon"></span><span class="about"><b></b><small></small><span class="does"></span></span><span class="price"></span></button>`).join('');
  for (const t of things()) hold(button(t), () => buy(t));
  $('buy-tabs').innerHTML = TABS.map((c) => `<button type="button" role="tab" data-tab="${c}">${icon(c)}<span>${c === 'people' ? 'People' : COIN[c].tab}</span><i></i></button>`).join('');
  for (const c of TABS) tabOf(c).onclick = () => { sheet = sheet === c ? null : c; if (c !== 'people') tab = c; };
  $('canvas').addEventListener('click', () => { if (phone.matches || sheet === 'big') sheet = null; if (phone.matches) play.news = []; });
  new ResizeObserver(() => { trayTall = $('tray').getBoundingClientRect().height; document.body.style.setProperty('--tray', `${Math.round(trayTall)}px`); }).observe($('tray'), { box: 'border-box' });
  $('jobs').innerHTML = R.jobsOf(play.N).map((j) => `<div data-job="${j}"><button type="button" class="less" aria-label="One fewer ${JOB[j].name.toLowerCase()}">−</button><span class="who">${icon(JOB[j].icon)}<b></b> <span>${JOB[j].name}</span><small></small></span><button type="button" class="plus" aria-label="One more ${JOB[j].name.toLowerCase()}">+</button></div>`).join('');
  for (const j of R.jobsOf(play.N)) { const row = $('jobs').querySelector(`[data-job=${j}]`)!; hold(row.querySelector('.less')!, () => move(j, -1)); hold(row.querySelector('.plus')!, () => move(j, 1)); }
  $('more').innerHTML = (['stone', 'magma'] as const).map((c) => `<div data-have="${c}" title="${COIN[c].name}" hidden>${icon(c)}<b></b><span>${COIN[c].name}</span></div>`).join('');
  $('heaps').innerHTML = R.animalsOf(play.N).map((a) => `<span data-heap="${a}" hidden>${icon(a)}<b></b></span>`).join('');
  $('news').onclick = () => { play.news = []; }; $('hint').querySelector('button')!.onclick = () => { did($('hint').dataset.step!); }; $('hint').classList.add('up');
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
const usable = (c: R.Coin) => things().some((t) => R.coinOf(play.N, t) === c && !R.needs(play.g, play.N, t));
/** The first gift of a branch, and the ones that grow out of it. */
const branch = (t: R.Gift): R.Gift[] => { const N = play.N, up = N.gifts[t].opens; return up in N.gifts ? branch(up as R.Gift) : [t, ...R.giftsOf(N).filter((x) => N.gifts[x].opens === t)]; };
function drawTop() {
  const { g, N, show } = play, all = show?.goals ?? R.goals(g, N), ahead = Math.min(all.length - 1, show ? show.broken : R.passed(g)), s = all[ahead], over = R.isOver(g, N) && !show, h = show ? 0 : R.heightOf(g, N);
  write($('ash-count'), F.count(ashNow()));
  for (const c of ['stone', 'magma'] as const) { const el = $('more').querySelector<HTMLElement>(`[data-have=${c}]`)!; el.hidden = !usable(c); text(el.querySelector('b')!, F.count(Math.floor(g[c]))); }
  const fill = over ? 100 : Math.min(100, (h / s.height) * 100), small = innerWidth <= 500, reach = over ? 0 : all.filter((x, i) => i >= ahead && x.height <= h).length, key = `${ahead}|${s.id}|${reach}|${fill.toFixed(1)}|${over}|${small}`;
  if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = `<b><i>Break </i>${icon(s.id)} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${F.height(s.height)}</span>`;
  // Ready is shown, never said: the bar turns hot, the picture hops, and everything this eruption would break is marked below.
  $('track-fill').style.width = `${fill}%`; $('goal').classList.toggle('there', reach > 0);
  // After a Big One the row is your own old things first, then the sky again.
  const own = all.findIndex((x) => x.left), end = own < 0 ? 0 : own + all.filter((x) => x.left).length, first = own >= 0 && ahead < end ? own : 0, last = own >= 0 && ahead < end ? Math.min(all.length, end + 2) : all.length;
  $('marks').innerHTML = all.map((x, i) => (i < first || i >= last || (!first && x.left) ? '' : `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : 'ahead'}${i >= ahead && i < ahead + reach ? ' reach' : ''}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${icon(x.id)}</i>`)).join('');
}
function drawShop() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt'), can = R.canErupt(g, N), stones = can ? R.stoneOf(g, N) : 0;
  e.disabled = !!show || !can; text($('erupt-note'), show || over ? '' : can ? `+${F.count(R.ashOf(g, N))} Ash${stones ? ` · +${F.count(stones)} Stone` : ''}` : g.homes.chickens ? 'the pile is empty' : 'nothing to throw in yet');
  const rate = R.animalsOf(N).filter((a) => g.homes[a]).map((a) => { const r = R.rate(g, N, a); return r < 10 ? `${few(r)} ${ONE[a][few(r) === '1' ? 0 : 1]}` : several(r, a); }), stone = R.stoneRate(g, N), puff = R.trickle(g, N); if (puff) rate.push(`${few(puff)} Ash`); text($('calm'), rate.length ? `Every second: ${rate.join(', ')}${stone ? `, ${few(stone)} Stone` : ''}` : '');
  $('jobs').hidden = over || !R.jobOpen(g, N, 'herd');
  for (const j of R.jobsOf(N)) { const row = $('jobs').querySelector<HTMLElement>(`[data-job=${j}]`)!; row.hidden = !R.jobOpen(g, N, j); if (row.hidden) continue; text(row.querySelector('b')!, String(g.jobs[j])); text(row.querySelector('small')!, doing(g, N, j)); row.querySelector<HTMLButtonElement>('.less')!.disabled = !g.jobs[j]; row.querySelector<HTMLButtonElement>('.plus')!.disabled = g.jobs[j] >= R.people(g, N); }
  if (!usable(tab)) tab = 'ash'; if (over || (sheet === 'people' ? $('jobs').hidden : sheet && sheet !== 'big' && !usable(sheet))) sheet = null;
  const small = phone.matches, out = shopNow(); $('tray').dataset.sheet = small ? sheet ?? 'none' : sheet === 'big' ? 'big' : ''; document.body.classList.toggle('out', small && !!sheet); $('buy-tabs').hidden = !small && !usable('stone');
  tabOf('people').hidden = !small || $('jobs').hidden; tabOf('people').setAttribute('aria-selected', String(sheet === 'people')); tabOf('people').classList.toggle('ready', small && !over && R.canBuy(g, N, 'huts'));
  for (const c of COINS) { const b = tabOf(c); b.hidden = !usable(c); b.setAttribute('aria-selected', String(small ? sheet === c : tab === c)); b.classList.toggle('ready', !over && things().some((t) => R.coinOf(N, t) === c && !(small && t === 'huts') && R.canBuy(g, N, t))); }
  const at = N.sky[Math.min(g.broken, N.sky.length - 1)].id;
  // One locked card at most: what breaking the next thing would open.
  const mine = things().filter((t) => R.coinOf(N, t) === out && inShop(t) && !R.taken(g, N, t)), locked = mine.find((t) => R.needs(g, N, t) === at || (g.bigs > 0 && R.needs(g, N, t) === 'flag')), shown = mine.filter((t) => t === locked || !R.needs(g, N, t));
  for (const t of things()) {
    const b = button(t); b.hidden = !shown.includes(t); if (b.hidden) continue; b.classList.toggle('wide', shown.length % 2 === 1 && t === shown.at(-1));
    const shut = R.needs(g, N, t), has = R.owned(g, N, t); b.disabled = over || !R.canBuy(g, N, t);
    const price = shut ? until(shut) : F.count(R.price(g, N, t)), what = does(g, N, t), key = [has, price, what].join('|');
    if (b.dataset.now === key) continue; b.dataset.now = key; b.classList.toggle('shut', !!shut);
    b.querySelector('.icon')!.innerHTML = icon(NAME[t].icon); text(b.querySelector('small')!, out === 'magma' ? branch(t as R.Gift).map((x) => (g.gifts[x] ? '●' : '○')).join('') : !shut && has ? `${has}` : ''); text(b.querySelector('b')!, NAME[t].name); text(b.querySelector('.does')!, what);
    b.querySelector('.price')!.innerHTML = shut ? price : `${icon(out)}${price}`;
  }
}
function drawHeaps(spot: (v: V) => { x: number; y: number }) {
  const { g, N } = play;
  for (const a of R.animalsOf(N)) {
    const el = $('heaps').querySelector<HTMLElement>(`[data-heap=${a}]`)!, n = Math.floor(g.pile[a] + 1e-6), on = n > 0 && !R.isOver(g, N); el.hidden = !on; if (!on) continue;
    const h = heapAt(a), p = spot({ x: h.x, y: tallOf(a, n) + (a === 'balloons' ? 1 : 0), z: h.z }); el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y) - (a === 'goats' || a === 'cows' ? 22 : 0)}px`; text(el.querySelector('b')!, F.count(n));
  }
}
/** On a phone the news makes way for the volcano by itself, after this many milliseconds. */
const NEWS = 9000;
let marked: Element | null = null;
/** The first steps (first.ts): one line, and a mark on the button it means. */
function drawStep() {
  const now = shopNow(), s = $('news').hidden ? stepNow(now) : null, at = s?.at(now); let el = at ? document.querySelector<HTMLElement>(at) : null; if (s?.id === 'big' && sheet === 'big') el = $('big-go');
  // Its button is on a sheet that isn't out: the mark goes on the tab that brings it, and the words wait until they make sense.
  const home = phone.matches && el ? (el.closest('#jobs') ? 'people' : el.dataset.thing === 'huts' ? 'people' : (el.dataset.coin as R.Coin | undefined)) : undefined, wait = !!home && sheet !== home; if (wait) el = tabOf(home!);
  $('hint').hidden = !s || wait || sheet === 'big'; $('hint').dataset.step = s?.id ?? ''; if (s) text($('hint').firstElementChild as HTMLElement, s.words(now));
  if (el !== marked) { marked?.classList.remove('here'); el?.classList.add('here'); marked = el; }
}
let newsAt = 0;
function drawNews() {
  const { news, N } = play, el = $('news'), on = news.length > 0 && sheet !== 'big' && !play.show && !R.isOver(play.g, N); el.hidden = !on; if (!on || el.dataset.now === news.map((x) => x.id).join()) { if (!on) el.dataset.now = ''; else if (phone.matches && performance.now() - newsAt > NEWS) play.news = []; return; }
  newsAt = performance.now();
  // A Big One can break a lot at once: that fits in three lines.
  const sky = news.filter((x) => x.id in SKY && !(x.id in N.left)), first = news[0].id === 'big', many = sky.length > 1 && (first || sky.length > 2);
  el.dataset.now = news.map((x) => x.id).join(); el.innerHTML = many ? `${first ? `<b>There goes everything.</b><span>New to build: ${NAME.pianos.name}.</span>` : ''}<b>${sky.map((x) => icon(x.id)).join('')}</b><span>${sky.length} more broken, and ${sky.length * N.joins.people} people join you.</span>` : `${news.map(({ id, back, first }) => (id === 'big' ? `<b>There goes everything.</b><span>New to build: ${NAME.pianos.name}.</span>` : `<b>${SKY[id].broke}</b>${gained(N, id, back, first) ? `<span>${gained(N, id, back, first)}</span>` : ''}`)).join('')}`;
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return;
  el.innerHTML = `<h1>${letters("That's all so far")}</h1><p>${F.clock(play.played)} · ${play.g.eruptions} eruptions · ${play.g.bigs} Big Ones</p><p>After the first Big One, did you want to do it again?</p>${TEST ? '<textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button></div>' : ''}<div class="row"><button type="button" class="tell">Tell us</button><button type="button" class="again">Start over</button></div>`;
  const again = el.querySelector<HTMLButtonElement>('.again')!; el.querySelector<HTMLButtonElement>('.tell')!.onclick = () => $('feedback-key').click();
  if (TEST) { const log = el.querySelector<HTMLButtonElement>('.log')!; log.onclick = () => copyLog(log, el.querySelector('textarea')!); }
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export async function copyLog(b: HTMLElement, area: HTMLTextAreaElement) { area.value = logText(); try { await navigator.clipboard.writeText(area.value); b.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
export function pop(words: string) { const at = $('ash').getBoundingClientRect(), under = phone.matches ? $('goal').getBoundingClientRect().bottom : at.bottom, el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${Math.max(70, at.left + at.width / 2)}px`; el.style.top = `${under + 34}px`; document.body.append(el); setTimeout(() => el.remove(), 1400); }
export function draw(spot: (v: V) => { x: number; y: number }) {
  // While it erupts the phone's page is all eruption, and at the end the tray has nothing left to do.
  away = phone.matches && (!!play.show || R.isOver(play.g, play.N)); document.body.classList.toggle('away', away); document.body.classList.toggle('blast', !!play.show && (phone.matches || play.show.report.big));
  drawTop(); drawBig(); drawShop(); drawHeaps(spot); drawNews(); drawEnding(); drawStep(); text($('early'), play.saved ? 'Early version' : "This browser won't save"); $('early').classList.toggle('fine', play.saved);
}
