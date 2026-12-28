/** The words and buttons: Heat against what the walls can take, the next thing to break, the road, the volcano's courses and its forge, the diggers, the Magma tree, the screen before an eruption, and everything that can be pressed on the island itself. */
import * as F from '../../page/format';
import { $, cap, text, touch } from '../../page/hud/dom';
import { icon as drawnIcon } from '../../page/hud/icons';
import { letters, write } from '../../page/letters';
import * as R from '../rules';
import { stepNow } from './first';
import { build, did, dig, erupt, forge, grow, hire, hurry, logText, play, restart, save, send, stoke } from './game';
import { keep, mountainNow, roadAt, seamAt, type V } from './scene';
import { art, count, DIGGER, few, FUEL, gives, ICON, MATERIAL, SKY, time, TREE, treeDoes, volcanoName } from './words';

/** The run log's button is for Marz's own copies. Players have Feedback, which sends the end of the log along and can copy all of it. */
const TEST = import.meta.env.DEV || import.meta.env.VITE_TEST_SCENE === '1';
const icon = (id: string) => drawnIcon(id, ''), block = (N: typeof play.N, m: number) => icon(ICON[N.materials[m].id]);
/** On a phone the volcano has the page. Erupt and the tabs lie along the bottom, and a tab brings out one low sheet: the road, the volcano or the diggers. The same tab puts it away. On a computer all three are always out. Erupt brings out its own screen on both. */
type Sheet = 'road' | 'body' | 'dig' | 'big';
const SHEETS: [Sheet, string, string][] = [['road', 'haystacks', 'Road'], ['body', 'volcano', 'Volcano'], ['dig', 'digger', 'Dig']];
const phone = matchMedia('(max-width: 759px)'), tabOf = (s: Sheet) => (s === 'big' ? $<HTMLButtonElement>('erupt') : $('tabs').querySelector<HTMLButtonElement>(`[data-tab=${s}]`)!);
let sheet: Sheet | null = 'road', trayTall = 0, topTall = 0, away = false, held = false;
type Eye = { spot(v: V): { x: number; y: number }; volcano(): { top: { x: number; y: number }; left: number; right: number; bottom: number }; onVolcano(x: number, y: number): boolean };
type World = { zoom(by: number, x?: number, y?: number): void; zoomed(): number; pan(fromX: number, fromY: number, x: number, y: number): void };
/** On a phone the first step's line lies over the picture too, so the volcano moves down from under it. */
const stepUp = () => !$('hint').hidden;
/** How much of the picture the tray and the top lie over, and what has to stay in sight between them. */
export function covers(): [number, number, number[][] | null] {
  if (!phone.matches) return [0, 0, keep()]; if (!play.show) topTall = Math.round((stepUp() ? $('hint') : $('goal')).getBoundingClientRect().bottom);
  return [away ? 0 : Math.round(trayTall), topTall, keep()];
}
export function setup(eye: Eye, world: World) {
  const { N } = play;
  write($('erupt').querySelector('b')!, 'Erupt', { gouge: 0.5 }); $('erupt').onclick = () => { sheet = sheet === 'big' ? (phone.matches ? null : 'road') : 'big'; }; $('stoke-key').onclick = () => { stoke(); };
  $('road').innerHTML = `<p class="is"><b>The road</b><span></span></p><button type="button" class="more"><b></b><small></small></button><button type="button" class="next"><b></b><small></small></button>`;
  $('road').querySelector<HTMLButtonElement>('.more')!.onclick = () => send(play.g.fuel); $('road').querySelector<HTMLButtonElement>('.next')!.onclick = () => send(R.offered(play.g, play.N));
  $('dig').innerHTML = `<p class="ore"></p>${N.diggers.map((_, k) => k).reverse().map((k) => { const id = N.diggers[k].id; return `<div data-dig="${id}" hidden>${icon(ICON[id])}<span class="about"><b>${DIGGER[id].one}</b> <em></em><small></small></span><button type="button" class="buy"><b></b><small></small></button></div>`; }).join('')}`;
  N.diggers.forEach((d, k) => { digEl(d.id).querySelector<HTMLButtonElement>('.buy')!.onclick = () => hire(k); });
  $('body').innerHTML = `<p class="is"><b></b><span></span></p><button type="button" data-build><b>Build a course</b><small></small><span></span></button><button type="button" data-forge hidden><b></b><small></small></button><p class="note"></p>`;
  $('body').querySelector<HTMLButtonElement>('[data-build]')!.onclick = () => build(); $('body').querySelector<HTMLButtonElement>('[data-forge]')!.onclick = () => forge();
  $('tabs').innerHTML = SHEETS.map(([s, i, words]) => `<button type="button" role="tab" data-tab="${s}">${icon(i)}<span>${words}</span><i></i></button>`).join('');
  for (const [s] of SHEETS) tabOf(s).onclick = () => { sheet = sheet === s ? null : s; };
  // The screen before an eruption: what is lost, what it pays, what stays, and a button to hold.
  $('big').innerHTML = `<h3></h3><div class="in"><b>Lost</b><span></span></div><div class="pays"><b>Leaves</b><span></span></div><div class="stays"><b>Stays</b><span></span></div><button id="big-go" type="button"><i></i><b>Hold to erupt</b></button>`;
  const go = $<HTMLButtonElement>('big-go'), on = () => { held = true; }, off = () => { held = false; };
  go.onpointerdown = (e) => { if (e.button === 0) on(); }; addEventListener('pointerup', off); addEventListener('blur', off); go.onpointerleave = go.onpointercancel = go.onblur = off; go.oncontextmenu = (e) => e.preventDefault();
  go.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') on(); }; go.onkeyup = off;
  const seams = N.materials.map((m, i) => ({ m, i })).filter(({ m }) => !m.from);
  $('spots').innerHTML = seams.map(({ m }) => `<button type="button" data-seam="${m.id}" aria-label="Dig ${MATERIAL[m.id].ore.toLowerCase()}" hidden></button>`).join('');
  for (const { m, i } of seams) $('spots').querySelector<HTMLButtonElement>(`[data-seam=${m.id}]`)!.onclick = () => { dig(i); };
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
  canvas.addEventListener('click', (e) => { if (moved > 8) return; if (play.show) hurry(); else if (eye.onVolcano(e.clientX, e.clientY)) stoke(); else if (phone.matches && sheet === 'big') sheet = null; play.news = null; });
  $('look').addEventListener('click', (e) => { const way = (e.target as HTMLElement).closest('button')?.dataset.zoom; if (way) world.zoom(way === 'in' ? 1.4 : 1 / 1.4); });
  setInterval(() => { const [plus, minus] = $('look').querySelectorAll('button'); plus.disabled = world.zoomed() >= play.zoomMost - 0.01; minus.disabled = world.zoomed() <= 1.01; }, 200);
  new ResizeObserver(() => { trayTall = $('tray').getBoundingClientRect().height; document.body.style.setProperty('--tray', `${Math.round(trayTall)}px`); }).observe($('tray'), { box: 'border-box' });
  $('news').onclick = () => { play.news = null; play.back = null; };
  $('hint').querySelector('button')!.onclick = () => { did($('hint').dataset.step!); save(); }; $('hint').classList.add('up');
  setupTree(); if (play.g.eruptions > 0 || play.g.fuel >= 0) sheet = phone.matches ? null : 'road';
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); }); // so Space never erupts by accident
}
const digEl = (id: string) => $('dig').querySelector<HTMLElement>(`[data-dig=${id}]`)!;
/** Once a frame: the longer the button is held, the more the volcano shakes. Letting go calms it. */
export function holding(real: number) {
  const can = sheet === 'big' && !play.show && R.canErupt(play.g, play.N); if (!can) held = false;
  play.hold = Math.max(0, Math.min(1, play.hold + (held ? real / play.N.show.hold : -real * 3))); document.body.style.setProperty('--hold', String(play.hold));
  if (held && play.hold >= 1) { held = false; play.hold = 0; if (erupt()) sheet = phone.matches ? null : 'road'; }
}
const set = (el: Element, html: string) => { const e = el as HTMLElement; if (e.dataset.now !== html) { e.dataset.now = html; e.innerHTML = html; } };
let shown = 0;
/** What stands between the Heat there is and the next thing up there, in a few words. */
const HELD = (g: R.Game) => { const t = R.next(g, play.N); return !t || R.reaches(g, play.N) ? '' : R.holds(g, play.N) < t.need ? 'It takes more Heat than these walls can hold' : 'These walls could hold enough. It needs more Heat'; };
function drawTop() {
  const { g, N, show } = play, ahead = show ? show.broken : g.broken, over = R.isOver(g, N) && !show, s = N.sky[Math.min(ahead, N.sky.length - 1)], full = !show && !over && R.reaches(g, N), small = innerWidth <= 500, brim = !over && g.heat >= R.holds(g, N) * 0.999;
  // The count rolls up quickly to the real number; spending always goes by the real one.
  shown = g.heat < shown || g.heat > shown * 50 ? g.heat : shown + (g.heat - shown) * 0.35; if (Math.abs(g.heat - shown) < 1) shown = g.heat;
  text($('heat-count'), count(shown)); text($('heat-rate'), brim ? 'full' : `+${few(R.heatRate(g, N))}/s`); $('heat').classList.toggle('brim', brim); $('ash').hidden = !g.eruptions && g.ash < 1; text($('ash-count'), count(g.ash));
  $('magma').hidden = !g.magma && !g.tree.length; text($('magma-count'), count(g.magma)); $('magma').classList.toggle('ready', N.tree.some((t) => R.canGrow(g, N, t.id)));
  const why = over || show ? '' : HELD(g), fill = over ? 100 : show ? 0 : full ? 100 : Math.min(99, R.along(g, N) * 100), key = `${ahead}|${fill.toFixed(1)}|${full}|${over}|${small}|${why}`; if ($('goal').dataset.now === key) return; $('goal').dataset.now = key;
  $('goal-text').innerHTML = over ? '<b>Nothing left to break</b>' : `<b><i>Break </i>${icon(art(s.id))} ${small ? cap(SKY[s.id].the.replace(/^the /, '')) : SKY[s.id].the}</b><span>${F.height(s.height)}</span>`;
  // Ready is shown, never said: the bar turns hot and the picture hops.
  $('track-fill').style.width = `${fill}%`; $('goal').classList.toggle('there', full); text($('held'), why);
  $('marks').innerHTML = N.sky.map((x, i) => `<i class="${i < ahead || over ? 'broken' : i === ahead ? 'next' : 'ahead'}" title="${i <= ahead ? cap(SKY[x.id].the) : 'Something further up'}">${icon(art(x.id))}</i>`).join('');
}
/** Where a number sits on the gauge, 0 to 1. Up to WALLS it is the Heat against what the walls hold. Above them, every ten times more is a step up, out of reach until they are stronger. */
const WALLS = 0.68, HIGH = 30;
export const onGauge = (x: number, holds: number) => (x <= holds ? (x / holds) * WALLS : Math.min(1, WALLS + 0.05 + (1 - WALLS - 0.05) * (Math.log(x / holds) / Math.log(HIGH))));
/** The gauge: the Heat held against the walls, with what the next fuel and the next material ask for beside it. */
function drawGauge() {
  const { g, N, show } = play, el = $('gauge'), over = R.isOver(g, N); el.hidden = !!show || over; if (el.hidden) return;
  const C = R.holds(g, N), next = R.offered(g, N), m = R.nextMaterial(g, N), up = [m, m + 1].find((x) => x >= 0 && x < N.materials.length && R.melted(N, x) && R.opened(g, N, N.materials[x].opens)), marks: { id: string; at: number; ic: string; say: string }[] = [];
  if (next >= 0) marks.push({ id: 'fuel', at: N.fuels[next].heat, ic: ICON[N.fuels[next].id], say: FUEL[N.fuels[next].id].one }); if (up !== undefined) marks.push({ id: 'melt', at: N.materials[up].temp, ic: ICON[N.materials[up].id], say: `Melts ${MATERIAL[N.materials[up].id].name.toLowerCase()}` });
  (el.querySelector('#gauge-tube i') as HTMLElement).style.height = `${(onGauge(g.heat, C) / WALLS) * 100}%`; el.classList.toggle('brim', g.heat >= C * 0.999); text($('gauge-cap'), count(C)); $('gauge-cap').title = 'The most these walls can hold';
  const near = marks.length > 1 && Math.abs(onGauge(marks[0].at, C) - onGauge(marks[1].at, C)) < 0.09;
  set($('gauge-marks'), marks.map((x, i) => `<span class="${x.at > C ? 'high' : g.heat >= x.at ? 'met' : ''}${near && i ? ' aside' : ''}" title="${x.say}: ${count(x.at)} Heat" style="bottom:${(onGauge(x.at, C) * 100).toFixed(1)}%">${icon(x.ic)}<small>${count(x.at)}</small></span>`).join(''));
  el.setAttribute('aria-label', `Heat ${count(g.heat)} of the ${count(C)} the walls can hold. ${marks.map((x) => `${x.say} at ${count(x.at)}`).join('. ')}`);
}
function drawRoad(over: boolean): boolean {
  const { g, N, show } = play, el = $('road'), C = R.holds(g, N), more = el.querySelector<HTMLButtonElement>('.more')!, next = el.querySelector<HTMLButtonElement>('.next')!; el.hidden = over; if (over) return false;
  const k = g.fuel, n = k < 0 || show ? 0 : R.mostFuel(g, N, k), up = R.offered(g, N), can = !show && up >= 0 && R.mostFuel(g, N, up) > 0;
  set(el.querySelector('.is span')!, k < 0 ? 'Nothing is walking yet' : `${icon(ICON[N.fuels[k].id])}${g.on} of ${N.road.most} · +${few(g.on * R.burns(g, N, k))}/s`);
  more.hidden = k < 0 || g.on >= N.road.most; if (!more.hidden) { const f = FUEL[N.fuels[k].id]; more.disabled = n < 1; text(more.firstElementChild!, n > 1 ? `Send ${n} more ${f.many.toLowerCase()}` : `Send another ${f.one.toLowerCase()}`); set(more.lastElementChild!, `<u class="${n < 1 ? 'short' : ''}">${count(Math.ceil(R.fuelPrice(g, N, k)))}${icon('heat')}</u> +${few(R.burns(g, N, k))}/s each`); }
  next.hidden = up < 0; if (up >= 0) { const f = FUEL[N.fuels[up].id], high = N.fuels[up].heat > C; next.disabled = !can; next.classList.toggle('high', high); set(next.firstElementChild!, `${icon(ICON[N.fuels[up].id])}Send ${/^[aeiou]/i.test(f.one) ? 'an' : 'a'} ${f.one.toLowerCase()}`); set(next.lastElementChild!, `<u class="${can ? '' : 'short'}">${count(N.fuels[up].heat)}${icon('heat')}</u>${high ? 'Too hot for these walls' : `+${few(R.burns(g, N, up))}/s each`}`); }
  return can || n > 0;
}
function drawBody(over: boolean): { any: boolean; can: boolean } {
  const { g, N, show } = play, el = $('body'), any = !over && (g.fuel >= 0 || g.eruptions > 0 || g.courses > 0 || g.ore[0] > 0); if (!any) return { any, can: false };
  const m = R.nextMaterial(g, N), open = m >= 0 && R.opened(g, N, N.materials[m].opens), can = !show && R.canBuild(g, N), price = R.coursePrice(g, N), b = el.querySelector<HTMLButtonElement>('[data-build]')!, f = el.querySelector<HTMLButtonElement>('[data-forge]')!;
  text(el.querySelector('.is b')!, volcanoName(g, N)); set(el.querySelector('.is span')!, `${g.courses} courses · holds ${count(R.holds(g, N))}${icon('heat')}`);
  b.disabled = !can; b.hidden = !open; if (open) { text(b.querySelector('small')!, `of ${MATERIAL[N.materials[m].id].name.toLowerCase()} · then holds ${count(R.holds(g, N, g.courses + 1))}`); set(b.querySelector('span')!, `<u class="${can ? '' : 'short'}">${count(Math.min(price, R.stock(g, N, m) + 1e-6))}/${count(Math.ceil(price))}${block(N, m)}</u>`); }
  text(el.querySelector('.note')!, m < 0 ? 'Every course is built. There is nothing harder to build with.' : open ? '' : 'The next course needs something harder. It has to come from up there.');
  // The forge: only for what the next course is made of, and only while the volcano is hot enough.
  const melts = open && R.melted(N, m); f.hidden = !melts || g.blocks[m] >= price - 1e-6; if (f.hidden) return { any, can };
  const x = N.materials[m], r = R.recipe(g, N, m), n = show ? 0 : R.mostForge(g, N), cold = R.cold(g, N, m), from = R.seamOf(N, m), name = MATERIAL[x.id]; f.disabled = n <= 0; f.classList.toggle('cold', cold);
  text(f.querySelector('b')!, n > 0 ? `Melt ${few(n)} ${name.name.toLowerCase()}` : `Melt ${name.name.toLowerCase()}`);
  set(f.querySelector('small')!, cold ? `Too cold. It melts at ${count(r.temp)}${icon('heat')}` : n > 0 ? `Takes ${count(Math.ceil(n * r.heat))}${icon('heat')} and ${few(n * r.ore)} ${MATERIAL[N.materials[from].id].ore.toLowerCase()}` : `Dig some ${MATERIAL[N.materials[from].id].ore.toLowerCase()} first`);
  return { any, can: can || n >= price - g.blocks[m] - 1e-6 };
}
function drawDig(over: boolean): { any: boolean; can: boolean } {
  const { g, N } = play; let any = false, can = false;
  N.diggers.forEach((d, k) => {
    const el = digEl(d.id), on = !over && R.opened(g, N, d.opens); el.hidden = !on; if (!on) return; any = true; const n = R.mostDig(g, N, k), b = el.querySelector<HTMLButtonElement>('.buy')!; b.disabled = n < 1; can ||= n > 0; el.classList.toggle('new', !g.dig[k] && n > 0);
    b.setAttribute('aria-label', `Hire ${DIGGER[d.id].one.toLowerCase()}`); text(b.firstElementChild!, n > 1 ? `Hire ${n}` : 'Hire'); set(b.lastElementChild!, `<u class="${n < 1 ? 'short' : ''}">${count(Math.ceil(R.digPrice(g, N, k)))}${icon('ash')}</u>`);
    text(el.querySelector('em')!, g.dig[k] ? count(g.dig[k]) : ''); const each = d.rate * R.leaf(g, N, 'seams'); text(el.querySelector('.about small')!, g.dig[k] ? `Digs ${few(each * g.dig[k])} a second` : `Each digs ${few(each)} a second`);
  });
  if (any) set($('dig').querySelector('.ore')!, R.seams(g, N).map((s) => `<em>${block(N, s)}${MATERIAL[N.materials[s].id].ore} ${count(g.ore[s])} <small>+${few(R.digRate(g, N) / N.materials[s].hard)}/s</small></em>`).join(''));
  return { any, can };
}
function drawTray() {
  const { g, N, show } = play, over = R.isOver(g, N), e = $<HTMLButtonElement>('erupt'), can = !show && R.canErupt(g, N), t = R.next(g, N), hits = R.reaches(g, N), small = phone.matches;
  // Before a volcano is worth ending there is no button to wonder about.
  e.hidden = over || (!can && !g.eruptions); e.disabled = !can; e.classList.toggle('now', can && hits); e.setAttribute('aria-expanded', String(sheet === 'big')); text($('erupt-note'), can && !small ? 'What it costs, what it leaves' : '');
  if (over || (sheet === 'big' && !can)) sheet = null; if (!small && !sheet) sheet = 'road';
  const road = drawRoad(over), body = drawBody(over), digs = drawDig(over); $('body').hidden = !body.any; $('dig').hidden = !digs.any; $('stoke-key').hidden = over;
  if (small && ((sheet === 'body' && !body.any) || (sheet === 'dig' && !digs.any))) sheet = null;
  $('tray').dataset.sheet = small ? sheet ?? 'none' : sheet === 'big' ? 'big' : ''; $('tabs').hidden = !small || over;
  for (const [s, on, dot] of [['road', true, road], ['body', body.any, body.can], ['dig', digs.any, digs.can]] as const) { const b = tabOf(s); b.hidden = !on; b.setAttribute('aria-selected', String(sheet === s)); b.classList.toggle('ready', dot && !over); }
  $('big').hidden = sheet !== 'big'; if (sheet !== 'big' || !t) return;
  const box = (c: string) => $('big').querySelector(`.${c} span`)!, dug = R.digRate(g, N) > 0;
  text($('big').querySelector('h3')!, `This mountain ends here. It would reach ${hits ? SKY[t.id].the : F.height(R.heightOf(N, g.heat))}.`);
  set(box('in'), `The whole mountain, all ${g.courses} courses. ${count(g.heat)}${icon('heat')} Heat. Everything on the road, and everything dug up`);
  set(box('pays'), `<b>+${count(R.ashFor(g, N))}${icon('ash')} Ash</b> to hire diggers · <b>+${count(R.magmaFor(g, N))}${icon('magma')} Magma</b> for the tree · the old mountain, buried under the new one and quick to dig${hits ? ' · the wreck of what it breaks' : ''}`);
  set(box('stays'), `${dug ? 'Your diggers, the' : 'The'} tree, your Ash and Magma, and everything you have ever broken`);
}
function drawSpots(eye: Eye) {
  const { g, N } = play, gone = !!play.show || R.isOver(g, N) || play.shapes, box = $('spots'), open = R.seams(g, N), wanted = R.wanted(g, N);
  N.materials.forEach((m, i) => {
    const el = box.querySelector<HTMLElement>(`[data-seam=${m.id}]`); if (!el) return; el.hidden = !open.includes(i) || gone; if (el.hidden) return; const p = eye.spot({ ...seamAt(i), y: 1.7 }), b = $('canvas'), wide = 46; el.style.left = `${Math.round(Math.min(b.clientWidth - wide, Math.max(wide, p.x)))}px`; el.style.top = `${Math.round(p.y)}px`;
    // What the old mountain still has of what is wanted, melted or not, comes up first.
    const old = wanted.filter((x) => R.seamOf(N, x) === i).reduce((a, x) => a + g.old[x], 0); set(el, `${icon(ICON[m.id])}<b>${count(g.ore[i])}</b><small>${old >= 1 ? `old mountain: ${count(old)}` : `${touch ? 'Tap' : 'Click'} to dig`}</small>`); el.classList.toggle('rich', old >= 1); el.classList.toggle('hop', play.fresh.what === `seam.${i}` && play.fresh.at < 0.2);
  });
  // The ring a first step puts round the volcano.
  const o = eye.volcano(), ring = $('stoke'); ring.style.left = `${Math.round(o.left - 12)}px`; ring.style.top = `${Math.round(o.top.y - 14)}px`; ring.style.width = `${Math.round(o.right - o.left + 24)}px`; ring.style.height = `${Math.round(o.bottom - o.top.y + 24)}px`;
}
/** The Magma tree: four branches, each bought from the root out. Everything on it lasts for good. */
function setupTree() {
  const el = document.createElement('dialog'); el.id = 'tree'; el.setAttribute('aria-label', 'The Magma tree'); document.body.append(el); const { N } = play, branches = [...new Set(N.tree.map((t) => TREE[t.id].branch))];
  el.innerHTML = `<h2>${letters('The Magma tree')}</h2><p class="have"></p><div class="branches">${branches.map((b) => `<section><h3>${b}</h3>${N.tree.filter((t) => TREE[t.id].branch === b).map((t) => `<button type="button" data-tree="${t.id}"><b>${TREE[t.id].name}</b><small>${treeDoes(N, t.id)}</small><span></span></button>`).join('')}</section>`).join('')}</div><p class="note">Every eruption leaves Magma. What it grows here is never lost.</p><div class="row"><button type="button" class="close">Close</button></div>`;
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
  const home = el ? (['road', 'body', 'dig'] as const).find((x) => el!.closest(`#${x}`)) ?? null : null; if (home && phone.matches && sheet !== home) el = tabOf(home);
  $('hint').hidden = !s; $('hint').dataset.step = s?.id ?? ''; if (s) text($('hint').firstElementChild!, s.words()); $('stoke').hidden = el?.id !== 'stoke';
  if (el !== marked) { marked?.classList.remove('here'); el?.classList.add('here'); marked = el; }
}
/** On a phone the news makes way for the volcano by itself, after this many milliseconds. What happened while away waits to be read. */
const NEWS = 9000; let newsAt = 0;
function drawNews() {
  const { news, back, N } = play, el = $('news'), on = !!(back || news) && !play.show && !R.isOver(play.g, N), key = back ? `back ${Math.round(back.seconds)}` : news ? `news ${play.g.eruptions}` : ''; el.hidden = !on; if (!on) { el.dataset.now = ''; return; }
  if (el.dataset.now === key) { if (!back && performance.now() - newsAt > NEWS) play.news = null; return; } el.dataset.now = key; newsAt = performance.now();
  if (back) el.innerHTML = `<b>It kept going for ${time(back.seconds)}${back.share < 0.995 ? `, at ${Math.round(N.away.rate * 100)}% speed after the first ${N.away.after === 60 ? 'minute' : `${Math.round(N.away.after)} seconds`}` : ''}.</b><span class="grew">${[`<em>${icon('heat')}+${count(back.heat)}</em>`, ...back.ore.slice(0, 3).map((x) => `<em>${block(N, x.m)}+${count(x.n)}</em>`)].join('')}</span>`;
  else if (news) { const s = news.broke === null ? null : SKY[N.sky[news.broke].id]; el.innerHTML = `<b>${s ? s.broke : `It reached ${F.height(news.height)}.`}</b>${s ? `<span>${s.wreck}</span><span>${gives(N, news.broke!)}</span>` : '<span>It broke nothing, but nothing is wasted.</span>'}<span class="grew"><em>${icon('ash')}+${count(news.ash)} Ash</em><em>${icon('magma')}+${count(news.magma)} Magma</em></span>`; }
}
function drawEnding() {
  const el = $('ending'), on = R.isOver(play.g, play.N) && !play.show; if (el.hidden === !on) return; el.hidden = !on; if (!on) return; const { g } = play;
  el.innerHTML = `<h1>${letters('Nothing left')}</h1><p>It started as a heap of sand. It ended a planet.</p><p>${F.clock(play.played)} played · ${g.eruptions} mountains, one on top of the other · the last held ${count(g.hottest)} Heat · ${g.tree.length} branches grown</p>${TEST ? '<textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button></div>' : ''}<div class="row"><button type="button" class="tell">Tell us</button><button type="button" class="again">Start over</button></div>`;
  const again = el.querySelector<HTMLButtonElement>('.again')!; el.querySelector<HTMLButtonElement>('.tell')!.onclick = () => $('feedback-key').click();
  if (TEST) { const log = el.querySelector<HTMLButtonElement>('.log')!, area = el.querySelector('textarea')!; log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } }; }
  again.onclick = () => { if (again.dataset.sure) { restart(); save(); sheet = 'road'; } else { again.dataset.sure = '1'; again.textContent = `Sure? ${touch ? 'Tap' : 'Click'} again`; } };
}
export function climb(meters: number | null, note = '') { $('climb').hidden = meters === null; if (meters !== null) { write($('climb-height'), F.height(meters)); text($('climb-note'), note); } }
/** A number that jumps out of the place it was added to. */
export function pop(where: string, words: string, eye: Eye) {
  const [what, n] = where.split('.'), M = mountainNow(), open = R.seams(play.g, play.N);
  const v: V = what === 'seam' ? { ...seamAt(Number(n)), y: 2.4 } : what === 'dig' ? { ...seamAt(open[0] ?? 0), y: 2.4 } : what === 'road' ? { ...roadAt(0.45), y: 1.6 } : { x: M.x + (Math.random() - 0.5) * M.crater * 2, y: M.height + 0.6, z: M.z };
  const p = eye.spot(v), b = $('canvas').getBoundingClientRect(), el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${b.left + p.x}px`; el.style.top = `${b.top + p.y}px`; document.body.append(el); setTimeout(() => el.remove(), 1400);
}
export function draw(eye: Eye) {
  away = phone.matches && (!!play.show || R.isOver(play.g, play.N)); document.body.classList.toggle('away', away); document.body.classList.toggle('blast', !!play.show);
  drawTop(); drawGauge(); drawTray(); drawSpots(eye); drawTree(); drawNews(); drawEnding(); drawStep(); text($('early'), play.saved ? 'Early version' : "This browser won't save"); $('early').classList.toggle('fine', play.saved);
}
