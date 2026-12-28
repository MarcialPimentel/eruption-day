/** The words and buttons: Heat, Ash and Magma, the next thing to break and what holds you back from it, Erupt and the Big One, the living rows, the volcano's courses and its forge, the diggers, the Magma tree, and everything that can be pressed on the island itself. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon as drawnIcon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import * as R from '../rules';
import { stepNow } from './first';
import { bigOne, build, buy, did, dig, erupt, forge, grow, hurry, logText, pick, play, restart, save, stoke } from './game';
import { heapAt, keep, mountainNow, rockAt, seamAt, tallOf, type V } from './scene';
import { art, count, DIGGER, few, HELD, ICON, makes, MATERIAL, does, opens, ROW, several, SKY, time, TREE, treeDoes, volcanoName, type Line } from './words';

/** The run log's button is for Marz's own copies. Players have Feedback, which sends the end of the log along and can copy all of it. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
const icon = (id: string) => drawnIcon(id, ''), block = (N: typeof play.N, m: number) => icon(ICON[N.materials[m].id]);
const lineOf = (l: Line) => (l === 'rows' ? play.N.rows : play.N.diggers), rowEl = (l: Line, k: number) => $(l === 'rows' ? 'rows' : 'dig').querySelector<HTMLElement>(`[${l === 'rows' ? 'data-row' : 'data-dig'}=${lineOf(l)[k].id}]`)!;
/** On a phone the volcano has the page. Erupt and the tabs lie along the bottom, and a tab brings out one low sheet: the living rows, the volcano, the diggers or the Big One. The same tab puts it away. On a computer the first three are always out. */
type Sheet = 'rows' | 'body' | 'dig' | 'big';
const SHEETS: [Sheet, string, string][] = [['rows', 'chickens', 'Living'], ['body', 'volcano', 'Volcano'], ['dig', 'digger', 'Dig']];
const phone = matchMedia('(max-width: 759px)'), tabOf = (s: Sheet) => (s === 'big' ? $<HTMLButtonElement>('big-key') : $('tabs').querySelector<HTMLButtonElement>(`[data-tab=${s}]`)!);
let sheet: Sheet | null = 'rows', trayTall = 0, topTall = 0, away = false, held = false;
type Eye = { spot(v: V): { x: number; y: number }; volcano(): { top: { x: number; y: number }; left: number; right: number; bottom: number }; onVolcano(x: number, y: number): boolean };
type World = { zoom(by: number, x?: number, y?: number): void; zoomed(): number; pan(fromX: number, fromY: number, x: number, y: number): void };
/** How much of the picture the tray and the top lie over, and what has to stay in sight between them. */
export function covers(): [number, number, number[][] | null] {
  if (!phone.matches) return [0, 0, keep(false)]; if (!play.show) topTall = Math.round($('goal').getBoundingClientRect().bottom);
  return [away ? 0 : Math.round(trayTall), topTall, keep(!!sheet)];
}
const HOLD = 1.3;
export function setup(eye: Eye, world: World) {
  const { N } = play;
  write($('erupt').querySelector('b')!, 'Erupt!', { gouge: 0.5 }); $('erupt').onclick = () => { erupt(); }; $('stoke-key').onclick = () => { stoke(); };
  const line = (l: Line) => lineOf(l).map((_, k) => k).reverse().map((k) => { const id = lineOf(l)[k].id; return `<div ${l === 'rows' ? 'data-row' : 'data-dig'}="${id}" hidden>${icon(ICON[id])}<span class="about"><b>${(l === 'rows' ? ROW : DIGGER)[id].one}</b> <em></em><small></small></span><button type="button" class="buy"><b></b><small></small></button></div>`; }).join('');
  $('rows').innerHTML = line('rows'); $('dig').innerHTML = `<p class="ore"></p>${line('dig')}`;
  for (const l of ['rows', 'dig'] as const) lineOf(l).forEach((_, k) => { rowEl(l, k).querySelector<HTMLButtonElement>('.buy')!.onclick = () => buy(l, k); });
  $('body').innerHTML = `<p class="is"><b></b><span></span></p><div class="build"><button type="button" data-build><b>Build a course</b><small></small><span></span></button></div><p class="next"></p><div class="forge">${N.materials.map((m, i) => (R.forged(N, i) ? `<button type="button" data-forge="${m.id}" hidden><b></b><small></small></button>` : '')).join('')}</div>`;
  $('body').querySelector<HTMLButtonElement>('[data-build]')!.onclick = () => build();
  N.materials.forEach((m, i) => { const b = $('body').querySelector<HTMLButtonElement>(`[data-forge=${m.id}]`); if (b) b.onclick = () => forge(i); });
  $('tabs').innerHTML = SHEETS.map(([s, i, words]) => `<button type="button" role="tab" data-tab="${s}">${icon(i)}<span>${words}</span><i></i></button>`).join('');
  for (const [s] of SHEETS) tabOf(s).onclick = () => { sheet = sheet === s ? null : s; };
  // The Big One: a sheet that says what goes and what stays, and a button to hold.
  $('big-key').innerHTML = `${icon('volcano')}<span>Big One</span><i></i>`; $('big-key').onclick = () => { sheet = sheet === 'big' ? null : 'big'; };
  $('big').innerHTML = `<div class="in"><b>Goes in</b><span>Everything alive, your Heat and Ash, and the whole volcano with all that was dug and forged for it</span></div><div class="stays"><b>Stays</b><span>Magma, the tree, your diggers, and everything you have broken</span></div><p class="why"></p><button id="big-go" type="button"><i></i><b>Hold</b><span></span></button>`;
  const go = $<HTMLButtonElement>('big-go'), on = () => { held = true; }, off = () => { held = false; };
  go.onpointerdown = (e) => { if (e.button === 0) on(); }; addEventListener('pointerup', off); addEventListener('blur', off); go.onpointerleave = go.onpointercancel = go.onblur = off; go.oncontextmenu = (e) => e.preventDefault();
  go.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') on(); }; go.onkeyup = off;
  // The island itself: the volcano is stoked by pressing it, seams are dug and hot rocks picked up where they lie.
  const seams = N.materials.map((m, i) => ({ m, i })).filter(({ i }) => !N.materials[i].from);
  $('spots').innerHTML = `${N.rows.map((r) => `<span data-heap="${r.id}" hidden></span>`).join('')}${seams.map(({ m }) => `<button type="button" data-seam="${m.id}" aria-label="Dig ${MATERIAL[m.id].ore.toLowerCase()}" hidden></button>`).join('')}${Array.from({ length: N.bombs.most }, (_, i) => `<button type="button" data-rock="${i}" aria-label="Pick up a hot rock" hidden></button>`).join('')}`;
  for (const { m, i } of seams) $('spots').querySelector<HTMLButtonElement>(`[data-seam=${m.id}]`)!.onclick = () => { dig(i); };
  $('spots').querySelectorAll<HTMLButtonElement>('[data-rock]').forEach((b) => { b.onclick = () => { pick(Number(b.dataset.rock)); }; });
  // A press on the volcano stokes it; during an eruption it hurries it. A drag moves a zoomed picture, the wheel and a pinch zoom.
  const canvas = $<HTMLCanvasElement>('canvas'), down = new Map<number, { x: number; y: number }>(); let moved = 0, apart = 0;
  canvas.addEventListener('pointerdown', (e) => { down.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down.size === 1) moved = 0; apart = 0; });
  canvas.addEventListener('pointermove', (e) => {
    const was = down.get(e.pointerId); if (!was) return; const at = { x: e.clientX, y: e.clientY }; down.set(e.pointerId, at);
    if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (apart) world.zoom(d / apart, (a.x + b.x) / 2, (a.y + b.y) / 2); apart = d; moved = 99; return; }
    moved += Math.hypot(at.x - was.x, at.y - was.y); if (moved > 8 && world.zoomed() > 1.01) world.pan(was.x, was.y, at.x, at.y);
  });
  const up = (e: PointerEvent) => { down.delete(e.pointerId); apart = 0; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); world.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  canvas.addEventListener('click', (e) => { if (moved > 8) return; if (play.show) hurry(); else if (eye.onVolcano(e.clientX, e.clientY)) stoke(); else if (phone.matches && sheet === 'big') sheet = null; play.news = []; });
  $('look').addEventListener('click', (e) => { const way = (e.target as HTMLElement).closest('button')?.dataset.zoom; if (way) world.zoom(way === 'in' ? 1.4 : 1 / 1.4); });
  setInterval(() => { const [plus, minus] = $('look').querySelectorAll('button'); plus.disabled = world.zoomed() >= play.zoomMost - 0.01; minus.disabled = world.zoomed() <= 1.01; }, 200);
  new ResizeObserver(() => { trayTall = $('tray').getBoundingClientRect().height; document.body.style.setProperty('--tray', `${Math.round(trayTall)}px`); }).observe($('tray'), { box: 'border-box' });
  $('news').onclick = () => { play.news = []; play.back = null; };
  $('hint').querySelector('button')!.onclick = () => { did($('hint').dataset.step!); save(); }; $('hint').classList.add('up');
  setupTree(); if (play.g.eruptions > 0 || play.g.rows[0] >= 1) sheet = phone.matches ? null : 'rows';
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
/** Once a frame: the longer the Big One's button is held, the more the volcano shakes. Letting go calms it. */
export function holding(real: number) {
  const can = sheet === 'big' && !play.show && R.canBig(play.g, play.N); if (!can) held = false;
  play.hold = Math.max(0, Math.min(1, play.hold + (held ? real / HOLD : -real * 3))); document.body.style.setProperty('--hold', String(play.hold));
  if (held && play.hold >= 1) { held = false; play.hold = 0; if (bigOne()) sheet = phone.matches ? null : 'rows'; }
}
const set = (el: Element, html: string) => { const e = el as HTMLElement; if (e.dataset.now !== html) { e.dataset.now = html; e.innerHTML = html; } };
let shown = 0;
function drawTop() {
  const { g, N, show } = play, ahead = show ? show.broken : g.broken, over = R.isOver(g, N) && !show, s = N.sky[Math.min(ahead, N.sky.length - 1)], full = !show && !over && R.reaches(g, N), small = innerWidth <= 500;
  // The count rolls up quickly to the real number; spending always goes by the real one.
  shown = g.heat < shown || g.heat > shown * 50 ? g.heat : shown + (g.heat - shown) * 0.35; if (Math.abs(g.heat - shown) < 1) shown = g.heat;
  text($('heat-count'), count(shown)); text($('heat-rate'), `+${few(R.heatRate(g, N))}/s`); $('ash').hidden = !g.eruptions && g.ash < 1; text($('ash-count'), count(g.ash));
  const tree = R.opened(g, N, N.big.opens) || g.magma > 0 || g.tree.length > 0; $('magma').hidden = !tree; text($('magma-count'), count(g.magma)); $('magma').classList.toggle('ready', N.tree.some((t) => R.canGrow(g, N, t.id)));
  const why = full || over || show ? '' : HELD[R.held(g, N)], fill = over ? 100 : show ? 0 : full ? 100 : Math.min(99, R.along(g, N) * 100), key = `${ahead}|${fill.toFixed(1)}|${full}|${over}|${small}|${why}`; if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = over ? '<b>Nothing left to break</b>' : `<b><i>Break </i>${icon(art(s.id))} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${F.height(s.height)}</span>`;
  // Ready is shown, never said: the bar turns hot and the picture hops.
  $('track-fill').style.width = `${fill}%`; $('goal').classList.toggle('there', full); text($('held'), why);
  $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : 'ahead'}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${icon(art(x.id))}</i>`).join('');
}
function drawLine(l: Line, over: boolean): { any: boolean; fresh: boolean } {
  const { g, N } = play, own = l === 'rows' ? g.rows : g.dig, coin = l === 'rows' ? 'heat' : 'ash', purse = l === 'rows' ? g.heat : g.ash; let any = false, fresh = false;
  lineOf(l).forEach((r, k) => {
    const on = R.opened(g, N, r.opens) && !over, el = rowEl(l, k); el.hidden = !on; if (!on) return; any = true;
    const n = R.most(g, N, l, k), cost = R.price(g, N, l, k), b = el.querySelector<HTMLButtonElement>('.buy')!, has = Math.floor(own[k] + 1e-6), poor = purse < cost.coin, short = k > 0 && own[k - 1] < cost.below, name = (l === 'rows' ? ROW : DIGGER)[r.id];
    b.disabled = n < 1; b.setAttribute('aria-label', `Buy ${n >= 1 ? several(N, l, k, n) : name.one.toLowerCase()}`); text(b.firstElementChild!, n >= 1 ? `Buy ${count(n)}` : 'Buy'); el.classList.toggle('new', !has && n >= 1); fresh ||= !has && n >= 1;
    set(b.lastElementChild!, `<u class="${poor ? 'short' : ''}">${count(Math.ceil(cost.coin))}${icon(coin)}</u>${k ? `<u class="${short ? 'short' : ''}">${count(cost.below)}${icon(ICON[lineOf(l)[k - 1].id])}</u>` : ''}`);
    text(el.querySelector('em')!, has ? count(has) : ''); text(el.querySelector('.about small')!, has ? makes(g, N, l, k) : does(N, l, k));
  });
  return { any, fresh };
}
function drawBody(over: boolean): { any: boolean; can: boolean } {
  const { g, N } = play, el = $('body'), any = N.materials.some((m) => R.opened(g, N, m.opens)) && !over; if (!any) return { any, can: false };
  const m = R.nextMaterial(g, N), open = m >= 0 && R.opened(g, N, N.materials[m].opens), can = R.canBuild(g, N), price = R.coursePrice(g, N), S = R.sizeOf(g, N), P = R.strength(g, N), done = R.courses(g) % N.body.each;
  text(el.querySelector('.is b')!, volcanoName(g, N)); set(el.querySelector('.is span')!, `Fits ${count(S)}${icon('chickens')} · Holds ${count(P)}${icon('heat')}`);
  {
    // One button: a course does both. It says what the next eruption would reach with it on, from what there is to put in now.
    const b = el.querySelector<HTMLButtonElement>('[data-build]')!; b.disabled = !can; b.hidden = !open;
    if (open) { text(b.querySelector('small')!, `Fits ${count(S * N.body.wide ** 0.5)} · holds ${count(P * N.body.tall ** 0.5)} · would reach ${F.height(R.heightOf(N, R.reachAfter(g, N)))}`); set(b.querySelector('span')!, `<u class="${can ? '' : 'short'}">${count(Math.ceil(price))}${block(N, m)}</u>`); }
  }
  const have = open ? R.stock(g, N, m) : 0;
  text(el.querySelector('.next')!, m < 0 ? 'Every course is built. There is nothing harder to build with.' : !open ? 'The next course needs something harder than you can reach yet. Break more of the sky.' : `Course ${R.courses(g) + 1} of ${N.body.each * N.materials.length} · ${MATERIAL[N.materials[m].id].name.toLowerCase()} ${done + 1} of ${N.body.each} · you have ${count(have)} ${R.forged(N, m) ? `${MATERIAL[N.materials[m].id].name.toLowerCase()} blocks` : MATERIAL[N.materials[m].id].ore.toLowerCase()}`);
  // The forge: only for what is still to be built with, and only while the mountain is hot enough.
  N.materials.forEach((x, i) => {
    const b = el.querySelector<HTMLButtonElement>(`[data-forge=${x.id}]`); if (!b) return; const on = R.opened(g, N, x.opens) && m >= 0 && i >= m; b.hidden = !on; if (!on) return;
    const n = R.mostForge(g, N, i), r = R.recipe(g, N, i), cold = R.cold(g, N, i), from = N.materials[R.seamOf(N, i)]; b.disabled = n < 1; b.classList.toggle('cold', cold);
    text(b.querySelector('b')!, n >= 1 ? `Forge ${count(n)} ${MATERIAL[x.id].name.toLowerCase()}` : `Forge ${MATERIAL[x.id].name.toLowerCase()}`);
    set(b.querySelector('small')!, cold ? `Too cold. Hold ${count(r.temp)}${icon('heat')} to melt it` : `Each: ${count(r.ore)}${icon(ICON[from.id])} ${count(Math.ceil(r.heat))}${icon('heat')}${r.ash ? ` ${count(r.ash)}${icon('ash')}` : ''} · have ${count(g.blocks[i])}`);
  });
  return { any, can: can || N.materials.some((_, i) => i >= m && m >= 0 && R.mostForge(g, N, i) >= 1) };
}
function drawTray() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt'), can = !show && R.canErupt(g, N), t = R.next(g, N), hits = R.reaches(g, N), small = phone.matches;
  e.disabled = !can; e.classList.toggle('now', can && hits);
  set($('erupt-note'), !can || !t ? '' : `<u>${count(R.load(g, N))}${icon('chickens')} ${count(R.pressure(g, N))}${icon('heat')}</u> <u>${F.height(hits ? t.height : R.heightOf(N, R.reach(g, N)))}</u> <u>+${count(R.ashFor(g, N))}${icon('ash')}${!hits && !small && g.dig.some((n) => n >= 1) ? ' for diggers' : ''}</u>`);
  if (over) sheet = null; if (!small && sheet !== 'big') sheet = 'rows';
  const rows = drawLine('rows', over), body = drawBody(over), digs = drawLine('dig', over), big = R.opened(g, N, N.big.opens) && !over, canBig = big && !show && R.canBig(g, N);
  $('body').hidden = !body.any; $('dig').hidden = !digs.any; $('stoke-key').hidden = over;
  if (digs.any) set($('dig').querySelector('.ore')!, [...R.seams(g, N).map((m) => `<em>${block(N, m)}${MATERIAL[N.materials[m].id].ore} ${count(g.ore[m])} <small>+${few(R.oreRate(g, N) / N.materials[m].hard)}/s</small></em>`), ...N.materials.map((x, m) => (R.forged(N, m) && R.opened(g, N, x.opens) ? `<em>${block(N, m)}${MATERIAL[x.id].name} blocks ${count(g.blocks[m])}</em>` : ''))].join(''));
  if (small && sheet && sheet !== 'big' && !{ rows: rows.any, body: body.any, dig: digs.any }[sheet]) sheet = null;
  $('tray').dataset.sheet = small ? sheet ?? 'none' : sheet === 'big' ? 'big' : ''; $('tabs').hidden = !small || over;
  for (const [s, on, dot] of [['rows', rows.any, rows.fresh], ['body', body.any, body.can], ['dig', digs.any, digs.fresh]] as const) { const b = tabOf(s); b.hidden = !on; b.setAttribute('aria-selected', String(sheet === s)); b.classList.toggle('ready', dot && !over); }
  // The Big One.
  const key = $<HTMLButtonElement>('big-key'); key.hidden = !big; key.classList.toggle('ready', canBig); key.setAttribute('aria-expanded', String(sheet === 'big')); $('big').hidden = sheet !== 'big' || !big; document.body.classList.toggle('has-big', big);
  if (!$('big').hidden) {
    const r = R.bigReach(g, N), go = $<HTMLButtonElement>('big-go'); go.disabled = !canBig; const magma = R.magmaFor(g, N), reach = t && r >= t.need ? t.height : R.heightOf(N, r);
    set(go.querySelector('span')!, canBig ? `${F.height(reach)} · +${count(magma)}${icon('magma')}` : ''); text($('big').querySelector('.why')!, canBig ? `${R.courses(g)} courses melt down into ${count(magma)} Magma. More courses, much more Magma.` : `The volcano itself becomes the Magma. Build past ${N.big.floor + Math.ceil(Math.sqrt(1 / N.big.per))} courses first: it has ${R.courses(g)}.`);
  }
}
function drawSpots(eye: Eye) {
  const { g, N } = play, gone = !!play.show || R.isOver(g, N) || play.shapes, box = $('spots'), at = (el: HTMLElement, v: V) => { const p = eye.spot(v); el.style.left = `${Math.round(p.x)}px`; el.style.top = `${Math.round(p.y)}px`; };
  N.rows.forEach((r, k) => { const el = box.querySelector<HTMLElement>(`[data-heap=${r.id}]`)!, n = Math.floor(g.rows[k] + 1e-6); el.hidden = !n || gone; if (el.hidden) return; at(el, { ...heapAt(k), y: tallOf(n) }); set(el, `${icon(ICON[r.id])}<b>${count(n)}</b>`); });
  const open = R.seams(g, N);
  N.materials.forEach((m, i) => { const el = box.querySelector<HTMLElement>(`[data-seam=${m.id}]`); if (!el) return; const place = open.indexOf(i); el.hidden = place < 0 || gone; if (el.hidden) return; at(el, { ...seamAt(place), y: 1.9 }); set(el, `${icon(ICON[m.id])}<b>${count(g.ore[i])}</b><small>${touch ? 'Tap' : 'Click'} to dig</small>`); el.classList.toggle('hop', play.fresh.what === `seam.${i}` && play.fresh.at < 0.2); });
  box.querySelectorAll<HTMLElement>('[data-rock]').forEach((el, i) => { el.hidden = i >= g.bombs.length || gone; if (el.hidden) return; at(el, { ...rockAt(i), y: 1.1 }); set(el, `+${count(g.bombs[i])}${icon('ash')}`); });
  // The ring a first step puts round the volcano.
  const o = eye.volcano(), ring = $('stoke'); ring.style.left = `${Math.round(o.left - 12)}px`; ring.style.top = `${Math.round(o.top.y - 14)}px`; ring.style.width = `${Math.round(o.right - o.left + 24)}px`; ring.style.height = `${Math.round(o.bottom - o.top.y + 24)}px`;
}
/** The Magma tree: four branches, each bought from the root out. Everything on it lasts for good. */
function setupTree() {
  const el = document.createElement('dialog'); el.id = 'tree'; el.setAttribute('aria-label', 'The Magma tree'); document.body.append(el); const { N } = play, branches = [...new Set(N.tree.map((t) => TREE[t.id].branch))];
  el.innerHTML = `<h2>${letters('The Magma tree')}</h2><p class="have"></p><div class="branches">${branches.map((b) => `<section><h3>${b}</h3>${N.tree.filter((t) => TREE[t.id].branch === b).map((t) => `<button type="button" data-tree="${t.id}"><b>${TREE[t.id].name}</b><small>${treeDoes(N, t.id)}</small><span></span></button>`).join('')}</section>`).join('')}</div><p class="note">The Big One melts the volcano into Magma. What Magma grows here is never lost.</p><div class="row"><button type="button" class="close">Close</button></div>`;
  el.querySelector<HTMLButtonElement>('.close')!.onclick = () => el.close(); for (const t of N.tree) el.querySelector<HTMLButtonElement>(`[data-tree=${t.id}]`)!.onclick = () => { grow(t.id); };
  $('magma').onclick = () => { if (!el.open) el.showModal(); };
}
function drawTree() {
  const el = document.getElementById('tree') as HTMLDialogElement; if (!el.open) return; const { g, N } = play; set(el.querySelector('.have')!, `${icon('magma')}<b>${count(g.magma)}</b> Magma`);
  for (const t of N.tree) { const b = el.querySelector<HTMLButtonElement>(`[data-tree=${t.id}]`)!, own = g.tree.includes(t.id), locked = !!t.needs && !g.tree.includes(t.needs); b.disabled = !R.canGrow(g, N, t.id); b.className = own ? 'own' : locked ? 'locked' : ''; set(b.querySelector('span')!, own ? 'Grown' : locked ? `After ${TREE[t.needs].name}` : `${count(t.magma)}${icon('magma')}`); }
}
let marked: Element | null = null;
/** The first steps (first.ts): one line, and a mark on the button it means. */
function drawStep() {
  const s = $('news').hidden ? stepNow() : null, at = s?.at(); let el = at ? document.querySelector<HTMLElement>(at) : null; if (el?.hidden && el.id !== 'stoke') el = null;
  // Its button is on a sheet that isn't out: the mark goes on the tab that brings it.
  const home = el ? (['rows', 'body', 'dig', 'big'] as const).find((x) => el!.closest(`#${x}`)) ?? null : null; if (home && (phone.matches || home === 'big') && sheet !== home) el = tabOf(home);
  $('hint').hidden = !s; $('hint').dataset.step = s?.id ?? ''; if (s) text($('hint').firstElementChild!, s.words()); $('stoke').hidden = el?.id !== 'stoke';
  if (el !== marked) { marked?.classList.remove('here'); el?.classList.add('here'); marked = el; }
}
/** On a phone the news makes way for the volcano by itself, after this many milliseconds. What happened while away waits to be read. */
const NEWS = 7000; let newsAt = 0;
function drawNews() {
  const { news, back, N } = play, el = $('news'), on = (!!back || news.length > 0) && !play.show && !R.isOver(play.g, N), key = back ? `back ${Math.round(back.seconds)}` : news.join(); el.hidden = !on; if (!on) { el.dataset.now = ''; return; }
  if (el.dataset.now === key) { if (!back && performance.now() - newsAt > NEWS) play.news = []; return; } el.dataset.now = key; newsAt = performance.now();
  if (back) el.innerHTML = `<b>It kept growing for ${time(back.seconds)}${back.share < 0.995 ? `, at ${Math.round(N.away.rate * 100)}% speed after the first ${N.away.after === 60 ? 'minute' : `${Math.round(N.away.after)} seconds`}` : ''}.</b><span class="grew">${[`<em>${icon('heat')}+${count(back.heat)}</em>`, ...back.rows.slice(0, 3).map((x) => `<em>${icon(ICON[N.rows[x.k].id])}+${count(x.n)}</em>`), ...back.ore.slice(0, 2).map((x) => `<em>${block(N, x.m)}+${count(x.n)}</em>`)].join('')}</span>`;
  else el.innerHTML = news.map((i) => `<b>${SKY[N.sky[i].id].broke}</b><span>${opens(N, i)}</span>`).join('');
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return; const { g } = play;
  el.innerHTML = `<h1>${letters('Nothing left')}</h1><p>It started as a sandcastle. It ended a planet.</p><p>${F.clock(play.played)} played · ${g.eruptions} eruptions · ${g.bigs} Big Ones · ${g.tree.length} branches grown</p>${TEST ? '<textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button></div>' : ''}<div class="row"><button type="button" class="tell">Tell us</button><button type="button" class="again">Start over</button></div>`;
  const again = el.querySelector<HTMLButtonElement>('.again')!; el.querySelector<HTMLButtonElement>('.tell')!.onclick = () => $('feedback-key').click();
  if (TEST) { const log = el.querySelector<HTMLButtonElement>('.log')!, area = el.querySelector('textarea')!; log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }; }
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); sheet = 'rows'; } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
/** A number that jumps out of the place it was added to. */
export function pop(where: string, words: string, eye: Eye) {
  const [what, n] = where.split('.'), k = Number(n), M = mountainNow(), open = R.seams(play.g, play.N);
  const v: V = what === 'rows' ? { ...heapAt(k), y: 1.4 } : what === 'seam' ? { ...seamAt(Math.max(0, open.indexOf(k))), y: 2.6 } : what === 'dig' ? { ...seamAt(0), y: 2.6 } : what === 'rock' ? { ...rockAt(0), y: 1.6 } : { x: M.x + (Math.random() - 0.5) * M.crater * 2, y: M.height + 0.6, z: M.z };
  const p = eye.spot(v), b = $('canvas').getBoundingClientRect(), el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${b.left + p.x}px`; el.style.top = `${b.top + p.y}px`; document.body.append(el); setTimeout(() => el.remove(), 1400);
}
export function draw(eye: Eye) {
  away = phone.matches && (!!play.show || R.isOver(play.g, play.N)); document.body.classList.toggle('away', away); document.body.classList.toggle('blast', !!play.show);
  drawTop(); drawTray(); drawSpots(eye); drawTree(); drawNews(); drawEnding(); drawStep(); text($('early'), play.saved ? 'Early version' : "This browser won't save"); $('early').classList.toggle('fine', play.saved);
}
