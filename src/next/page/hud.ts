/** The new game's buttons, words and windows. */
import * as F from '../../game/format';
import * as R from '../rules';
import { app, blow, buy, hangs, learn, logText, startOver } from './app';
import { gifts, ITEM, nameOf, NODE, ROLE, SKY, THING, TOUCH } from './words';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
const text = (e: Element, t: string) => { if (e.textContent !== t) e.textContent = t; };
const touch = matchMedia('(pointer: coarse)').matches, Tap = touch ? 'Tap' : 'Click', Swipe = touch ? 'Swipe over' : 'Hold and sweep over';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const BRANCHES = ['Crater', 'Slopes', 'Village', 'Sky', 'Chief'] as const;

type Item = { id: string; tab: 'grow' | 'better'; icon: string; name: string; title: string; open: () => boolean; near: () => boolean; needs: () => string; price: () => number | null; press: () => void; picked?: () => boolean; level?: () => number };
let items: Item[] = [], picked: R.Node | null = null, toast = 0;
const buttons = new Map<string, HTMLButtonElement>();
const unlockText = (opens: number) => (opens <= app.N.sky.length ? `Break ${SKY[opens - 1]?.the.replace('the ', '') ?? ''}` : 'Later');

export function setup() {
  const soon = (opens: number) => opens <= app.N.sky.length && app.g.broken >= opens - 1;
  items = [
    ...R.thingsOf(app.N).map((t): Item => ({
      id: t, tab: 'grow', icon: THING[t].icon, name: THING[t].name, title: `${THING[t].name}: ${ROLE[R.family(app.N, t)]}`, open: () => R.isOpen(app.g, app.N, t), near: () => soon(app.N.things[t].opens), needs: () => unlockText(app.N.things[t].opens),
      price: () => R.buildPrice(app.g, app.N, t), press: () => { app.picked = app.picked === t ? null : t; }, picked: () => app.picked === t,
    })),
    { id: 'land', tab: 'better', icon: '🏝️', name: 'Land', title: 'Land: one more plot', open: () => app.g.eruptions + app.g.bigOnes > 0, near: () => true, needs: () => '1st eruption', price: () => (app.g.plots.length >= app.N.start.mostPlots ? null : R.landPrice(app.g, app.N)), press: () => { if (buy(`bought plot ${app.g.plots.length + 1}`, () => R.buyLand(app.g, app.N))) app.done.add('land'); }, level: () => app.g.plots.length },
    ...R.itemsOf(app.N).map((s): Item => ({
      id: s, tab: 'better', icon: ITEM[s].icon, name: ITEM[s].name, title: `${ITEM[s].name}: ${ITEM[s].does}`, open: () => app.g.broken >= app.N.shop[s].opens, near: () => soon(app.N.shop[s].opens), needs: () => unlockText(app.N.shop[s].opens),
      price: () => (app.g.shop[s] >= app.N.shop[s].most ? null : R.shopPrice(app.g, app.N, s)), press: () => { if (buy(`bought ${ITEM[s].name} ${app.g.shop[s] + 1}`, () => R.buyItem(app.g, app.N, s))) app.done.add('shop'); }, level: () => app.g.shop[s],
    })),
  ];
  for (const i of items) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = i.id; b.dataset.tab = i.tab; b.title = i.title;
    b.innerHTML = `<span class="icon">${i.icon}</span><span class="name"></span><span class="price"></span>`;
    b.onclick = () => { if (!app.show) i.press(); }; buttons.set(i.id, b); $('shop').append(b);
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tabs button')) b.onclick = () => { $('tray').dataset.tab = b.dataset.tab; };
  $('erupt').onclick = () => blow(false);
  $('big').onclick = askBig;
  $('mountain').onclick = () => { app.tree = true; };
  $<HTMLDialogElement>('tree').addEventListener('close', () => { app.tree = false; });
  // A click outside closes it. Where it landed decides, not what it hit: the window redraws under the finger.
  $('tree').addEventListener('click', (e) => { const r = $('tree').getBoundingClientRect(); if (e.detail > 0 && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) $<HTMLDialogElement>('tree').close(); });
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); });
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); blow(false); }
    if (e.code === 'Escape') app.picked = null;
  });
}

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

/** The upgrades, drawn as a cut through the mountain: a chamber at the bottom, pipes going up. */
function drawTree() {
  const d = $<HTMLDialogElement>('tree');
  if (app.tree !== d.open) { if (app.tree) { d.showModal(); d.dataset.now = ''; } else d.close(); }
  if (!app.tree) return;
  const { g, N } = app, now = `${g.magma}|${g.tree.join()}|${picked}|${g.broken}`;
  if (d.dataset.now === now) return;
  d.dataset.now = now;
  const spot = (n: R.Node) => { const all = R.nodesOf(N).filter((x) => N.tree[x].branch === N.tree[n].branch); return { x: 10 + BRANCHES.indexOf(N.tree[n].branch as never) * 20, y: [72, 43, 15][all.indexOf(n)] }; };
  const pipes = R.nodesOf(N).map((n) => { const a = spot(n), need = N.tree[n].needs as R.Node, b = need ? spot(need) : { x: 50, y: 96 }; const bend = need && a.y < b.y - 30 ? 7 : 0; return `<path class="${g.tree.includes(n) ? 'lit' : ''}" d="M${b.x} ${b.y} C${b.x + bend} ${b.y - 12} ${a.x + bend} ${a.y + 14} ${a.x} ${a.y}"/>`; }).join('');
  const state = (n: R.Node) => (g.tree.includes(n) ? 'have' : !R.canLearn(g, N, n) ? 'shut' : g.magma >= N.tree[n].price ? 'can' : 'dear');
  const why = (n: R.Node) => (g.broken < N.tree[n].opens ? (N.tree[n].opens > N.sky.length ? 'Opens later in the game' : `Opens when you break ${SKY[N.tree[n].opens - 1].the}`) : `Needs ${NODE[N.tree[n].needs as R.Node]?.name} first`);
  const p = picked;
  d.innerHTML = `<div class="head"><h2>Inside the mountain</h2><b class="purse">🌋 ${g.magma} Magma</b></div>
    <div class="cut"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="rock" d="M0 100 L0 30 L30 0 L70 0 L100 30 L100 100 Z"/><ellipse class="chamber" cx="50" cy="99" rx="34" ry="9"/>${pipes}</svg>
    ${R.nodesOf(N).map((n) => { const s = spot(n); return `<button type="button" data-node="${n}" class="${state(n)}${p === n ? ' on' : ''}" style="left:${s.x}%;top:${s.y}%" aria-label="${NODE[n].name}"><span>${NODE[n].icon}</span><small>${state(n) === 'have' ? '✓' : state(n) === 'shut' ? '🔒' : N.tree[n].price}</small></button>`; }).join('')}</div>
    <div class="names">${BRANCHES.map((b) => `<span>${b}</span>`).join('')}</div>
    <div class="about">${p ? `<b>${NODE[p].name}</b><p>${NODE[p].does(N.tree[p].power)}.</p>` : `<b>Pick an upgrade</b><p>These stay for good, through every Big One.</p>`}</div>
    <div class="row"><button type="button" class="learn" ${p && state(p) === 'can' ? '' : 'disabled'}>${!p ? 'Learn' : state(p) === 'have' ? 'Yours already' : state(p) === 'shut' ? why(p) : `Learn for ${N.tree[p].price} Magma`}</button><button type="button" class="back">Back to the village</button></div>`;
  for (const b of d.querySelectorAll<HTMLButtonElement>('[data-node]')) b.onclick = () => { picked = b.dataset.node as R.Node; };
  d.querySelector<HTMLButtonElement>('.learn')!.onclick = () => { if (picked) learn(picked); };
  d.querySelector<HTMLButtonElement>('.back')!.onclick = () => d.close();
}

/** One short line, and only for something the player hasn't done yet. */
function hint(): string {
  const { g, N, done } = app;
  if (app.show || R.isOver(g, N) || toast > 0) return '';
  if (app.picked) {
    const t = app.picked, same = R.plotsOf(g, N, R.family(N, t)), less = Math.round(100 * (1 - R.interest(N, same + 1)));
    const words = less >= 5 ? `The volcano is getting bored of these: with ${same + 1} plots, each counts ${less}% less.` : `${THING[t].name}: ${ROLE[R.family(N, t)]}.`;
    return !g.plots.some(Boolean) ? `${Tap} a patch to plant corn` : g.plots.includes(null) ? `${words} ${Tap} an empty patch` : `${words} ${Tap} a plot to replace it`;
  }
  const idle = R.waiting(g);
  if (idle.length && g.plots.some(Boolean) && (!done.has('villager') || g.plots.some((p) => p && p.villager === null))) return `Drag ${nameOf(idle[0])} onto a plot${done.has('villager') ? '' : '. Slow at first, faster with practice'}`;
  if (g.fallout.length && !done.has('beach')) return `Some of it came back! ${touch ? 'Slide' : 'Hold and slide'} along the beach and the chief picks it up`;
  for (const p of g.plots) if (p && R.ready(p) && !R.isFull(g, N, p)) { const f = R.family(N, p.thing); if (!done.has(f)) return TOUCH[f](THING[p.thing].name.toLowerCase(), Tap, Swipe); }
  if (!done.has('erupt')) return reaches() || g.plots.some((p) => p && R.isFull(g, N, p)) ? 'Feed the volcano: press Erupt!' : '';
  if (!done.has('shop') && g.ash >= R.shopPrice(g, N, 'heat')) return 'Spend Ash below to go higher';
  if (!done.has('land') && g.ash >= R.landPrice(g, N)) return 'More land means more to throw in';
  if (!done.has('bigOne') && R.canBigOne(g, N)) return 'When the climb slows down, try the Big One';
  return '';
}
const reaches = () => { const { g, N } = app; return !R.isOver(g, N) && R.canErupt(g, N) && R.heightNow(g, N) >= R.needs(g, N); };

export function draw() {
  const { g, N, show } = app, over = R.isOver(g, N);
  // While the show runs, what it pays is still in the air, and the thing ahead is the one it's aimed at.
  const landed = !show || show.at > show.seconds * 0.8 || !!show.pretend, ahead = Math.min(N.sky.length - 1, landed ? g.broken : g.broken - (show!.report.broke !== null ? 1 : 0));
  text($('ash-count'), F.count(landed || show!.big ? g.ash : g.ash - show!.report.ash));
  $('magma-box').hidden = !g.bigOnes; text($('magma-count'), F.count(landed ? g.magma : g.magma - show!.report.magma));
  const s = N.sky[ahead], from = ahead ? N.sky[ahead - 1].height : 1, up = over && landed ? s.height : hangs(ahead), best = landed ? g.best : show!.before, hits = landed && !over ? g.hits : 0;
  const fill = over && landed ? 100 : Math.min(100, Math.max(0, (100 * Math.log(Math.max(1, Math.max(best, 1) / from))) / Math.log(up / from)));
  const label = `${up}|${ahead}|${fill.toFixed(1)}|${hits}|${over}|${landed}`;
  if ($('goal').dataset.now !== label) {
    $('goal').dataset.now = label;
    const place = ahead < N.scaleEnds[0] ? 'The Village' : 'The Island';
    $('goal-text').innerHTML = `<b><i>${place}: </i>${SKY[ahead].icon} ${cap(SKY[ahead].the)}</b><span>${F.height(up)}${s.hits > 1 ? ` · ${Math.min(hits, s.hits)}/${s.hits}` : ''}</span>`;
    $('track-fill').style.width = `${fill}%`;
    $('marks').innerHTML = N.sky.map((_, i) => `<i class="${i < ahead || (over && landed) ? 'broken' : i === ahead ? 'next' : ''}" title="${i <= ahead ? cap(SKY[i].the) : 'Something further up'}">${i <= ahead ? SKY[i].icon : '·'}</i>`).join('');
  }
  for (const i of items) {
    const b = buttons.get(i.id)!, open = i.open(), price = open ? i.price() : null, level = i.level?.() ?? 0;
    b.hidden = !open && !i.near(); b.classList.toggle('locked', !open);
    text(b.querySelector('.name')!, i.name + (level ? ` ${level}` : ''));
    text(b.querySelector('.price')!, !open ? i.needs() : price === null ? 'Done' : F.count(price));
    const can = open && price !== null && g.ash >= price && (i.id === 'corn' || g.plots.some(Boolean)) && !show && !over;
    b.disabled = !can; b.classList.toggle('picked', !!i.picked?.());
    if (!can && i.picked?.()) app.picked = null; // never stay in build mode with nothing to build
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tabs button')) b.setAttribute('aria-pressed', String(b.dataset.tab === $('tray').dataset.tab));

  const h = R.heightNow(g, N), erupt = $<HTMLButtonElement>('erupt'), ready = !show && reaches();
  erupt.disabled = !!show || over || !R.canErupt(g, N);
  erupt.style.setProperty('--full', show ? '0' : String(Math.round(R.fullness(g, N) * 50) / 50));
  erupt.classList.toggle('ready', ready); erupt.classList.toggle('now', ready || (!show && g.plots.some(Boolean) && g.plots.every((p) => !p || R.isFull(g, N, p))));
  text($('erupt-note'), show || over ? '' : ready ? `Ready to hit ${SKY[g.broken].the}!` : h > 0 ? `reaches about ${F.height(h)}` : 'grow something first');
  const big = $<HTMLButtonElement>('big'), known = g.broken >= N.bigOne.opens;
  big.hidden = !known; big.disabled = !!show || over || !R.canBigOne(g, N); big.classList.toggle('new', !big.disabled && !app.done.has('bigOne'));
  if (known) text($('big-note'), show || over ? '' : big.disabled ? (!R.bigOneIn(g, N) ? 'grow something first' : `break one more, or erupt ${R.bigOneIn(g, N)}×`) : `everything goes in: +${magmaNow()} Magma`);
  $('mountain').hidden = !g.bigOnes; $('mountain').classList.toggle('can', !show && R.nodesOf(N).some((n) => R.canLearn(g, N, n) && g.magma >= N.tree[n].price));
  text($('hint'), hint());
  // The hint sits along the bottom, clear of the crater, unless something to touch is down there.
  $('hint').classList.toggle('up', R.beachOpen(g, N) || R.waiting(g).length > 0);
  drawTree();
}

/** Counts spin up while everything pours in; `share` runs 0 to 1. */
export function counts(share: number | null) {
  const el = $('counts'), s = app.show; el.hidden = share === null || !s;
  if (el.hidden || share === null || !s) return;
  const line = (a: string, b: string) => `<span>${a}</span><b>${b}</b>`;
  const fed = new Map<R.Thing, number>(); for (const f of s.from) fed.set(f.thing, (fed.get(f.thing) ?? 0) + f.n + f.spots.length);
  el.innerHTML = [...fed].map(([t, n]) => line(`${THING[t].icon} ${THING[t].name}`, F.count(n * share))).join('') + (s.big ? line('🏝️ Land', F.count(s.plots * share)) : '') + line('Size', F.count(s.report.size * share));
}
export function climb(meters: number | null, note = '') {
  $('climb').hidden = meters === null;
  if (meters !== null) { text($('climb-height'), F.height(meters)); text($('climb-note'), note); }
}
/** What just broke, and what it gave. Stays a few seconds after the show. */
export function tell(broke: number) {
  const el = $('news'), given = gifts(app.g, app.N, broke);
  el.innerHTML = `<b>${SKY[broke].broke}</b>${`<span>${given.map(cap).join(' · ')}</span>`}`; toast = 8;
}
/** Counts down only while the island is on screen: a show, a jump or an open window hides or holds it. */
export function fade(seconds: number, showing: boolean) { if (showing) toast = Math.max(0, toast - seconds); $('news').hidden = !toast || !!app.show; }
export const hush = () => { toast = 0; };
export function pop(x: number, y: number, words: string) {
  const el = document.createElement('div'); el.className = 'pop'; el.textContent = words; el.style.left = `${x}px`; el.style.top = `${y}px`;
  document.body.append(el); setTimeout(() => el.remove(), words.length > 8 ? 2600 : 1100);
}
export function ending() {
  const el = $('ending'), on = R.isOver(app.g, app.N) && !app.show;
  if (el.hidden === !on) return;
  el.hidden = !on;
  if (!on) return;
  toast = 0;
  el.innerHTML = `<h1>That's all there is so far</h1><p>${F.clock(app.played)} · ${app.g.eruptions} eruptions · ${app.g.bigOnes} Big Ones</p><p>Past here: the Moon, then the whole sky. Would you have pressed the Big One again?</p><textarea readonly hidden aria-label="Run log"></textarea><div class="row"><button type="button" class="log">Copy the run log</button><button type="button" class="again">Start over</button></div>`;
  const area = el.querySelector('textarea')!, log = el.querySelector<HTMLButtonElement>('.log')!;
  log.onclick = async () => { area.value = logText(); try { await navigator.clipboard.writeText(area.value); log.textContent = 'Copied'; } catch { area.hidden = false; area.select(); } };
  const again = el.querySelector<HTMLButtonElement>('.again')!;
  again.onclick = () => { if (again.dataset.sure) startOver(); else { again.dataset.sure = '1'; again.textContent = 'Sure? Tap again'; } };
}
