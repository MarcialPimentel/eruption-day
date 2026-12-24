/** The shop: what to grow, land and upgrades bought with Ash. */
import { icon } from './icons';
import * as F from '../format';
import * as R from '../../rules';
import { app, buy, hire } from '../app';
import { ITEM, ROLE, SKY, THING } from '../words';
import { $, text } from './dom';
import { explain, shut, type Told } from './explain';

type Item = { id: string; tab: 'grow' | 'better'; icon: string; name: string; title: string; open: () => boolean; near: () => boolean; needs: () => string; price: () => number | null; press: () => void; picked?: () => boolean; level?: () => number; /** What paying for it is called, if not buying. */ verb?: string };
let items: Item[] = [];
const buttons = new Map<string, HTMLButtonElement>();
/** Whether the last press was a finger. iPhones don't say so on the click itself. */
let finger = false;
const unlockText = (opens: string) => (R.nth(app.N, opens) <= app.N.sky.length ? `Break ${SKY[opens]?.the.replace('the ', '') ?? ''}` : 'Later');

export function setupShop() {
  addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch'; }, true);
  const soon = (opens: string) => { const n = R.nth(app.N, opens); return n <= app.N.sky.length && app.g.broken >= n - 1; };
  items = [
    ...R.thingsOf(app.N).map((t): Item => ({
      id: t, tab: 'grow', icon: THING[t].icon, name: THING[t].name, title: `${THING[t].name}: ${ROLE[R.family(app.N, t)]}`, open: () => R.isOpen(app.g, app.N, t), near: () => soon(app.N.things[t].opens), needs: () => unlockText(app.N.things[t].opens),
      price: () => R.buildPrice(app.g, app.N, t), press: () => { app.picked = app.picked === t ? null : t; }, picked: () => app.picked === t,
    })),
    { id: 'land', tab: 'better', icon: '🏝️', name: 'Land', title: 'Land: one more plot', open: () => app.g.eruptions + app.g.bigOnes > 0, near: () => true, needs: () => '1st eruption', price: () => (app.g.plots.length >= app.N.start.mostPlots ? null : R.landPrice(app.g, app.N)), press: () => { if (buy(`bought plot ${app.g.plots.length + 1}`, () => R.buyLand(app.g, app.N))) app.done.add('land'); }, level: () => app.g.plots.length },
    { id: 'villager', tab: 'better', icon: '🧑', name: 'Villager', title: 'Villager: works a plot for you, slowly at first', verb: 'Hire', open: () => R.offers(app.g, app.N) > 0, near: () => app.g.broken > 0 && app.g.broken + R.offerIn(app.g, app.N) <= app.N.sky.length, needs: () => `Break ${R.offerIn(app.g, app.N)} more`, price: () => R.hirePrice(app.g, app.N), press: hire, level: () => app.g.villagers.length },
    ...R.itemsOf(app.N).map((s): Item => ({
      id: s, tab: 'better', icon: ITEM[s].icon, name: ITEM[s].name, title: `${ITEM[s].name}: ${ITEM[s].does}`, open: () => app.g.broken >= R.nth(app.N, app.N.shop[s].opens), near: () => soon(app.N.shop[s].opens), needs: () => unlockText(app.N.shop[s].opens),
      price: () => (app.g.shop[s] >= app.N.shop[s].most ? null : R.shopPrice(app.g, app.N, s)), press: () => { if (buy(`bought ${ITEM[s].name} ${app.g.shop[s] + 1}`, () => R.buyItem(app.g, app.N, s))) app.done.add('shop'); }, level: () => app.g.shop[s],
    })),
  ];
  for (const i of items) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = i.id; b.dataset.tab = i.tab; b.title = i.title;
    b.innerHTML = `<span class="icon">${icon(i.id, i.icon)}</span><span class="name"></span><span class="price"></span>`;
    b.onclick = (e) => { if (app.show) return; if (i.tab === 'better' && finger && e.detail > 0) explain(() => about(i)); else i.press(); }; buttons.set(i.id, b); $('shop').append(b);
  }
  // A locked or too dear button takes no presses, so the shop itself answers a finger there.
  $('shop').addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch' || app.show) return;
    const i = items.find((i) => { const b = buttons.get(i.id)!, r = b.getBoundingClientRect(); return b.disabled && r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    if (i) explain(() => about(i));
  });
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tabs button')) b.onclick = () => { shut(); $('tray').dataset.tab = b.dataset.tab; };
}

/** What a button does and costs, in words, for a tap. */
function about(i: Item): Told {
  const { g, N } = app, open = i.open(), price = open ? i.price() : null, level = i.level?.() ?? 0, short = price === null ? 0 : price - g.ash, [name, does] = i.title.split(': ');
  const why = !open ? i.needs() : price === null ? 'All bought' : short > 0 ? `${F.count(Math.ceil(short))} Ash short` : i.tab === 'better' && !g.plots.some(Boolean) ? 'Plant something first' : '';
  return { id: i.id, name: name + (level ? ` ${level}` : ''), does: `${does[0].toUpperCase()}${does.slice(1)}.`, buy: why || R.isOver(g, N) ? null : i.tab === 'grow' ? `Plant for ${F.count(price!)}` : `${i.verb ?? 'Buy'} for ${F.count(price!)} Ash`, why: why || 'The end', press: i.press };
}

export function drawShop() {
  const { g, show } = app, over = R.isOver(g, app.N);
  for (const i of items) {
    const b = buttons.get(i.id)!, open = i.open(), price = open ? i.price() : null, level = i.level?.() ?? 0;
    b.hidden = !open && !i.near(); b.classList.toggle('locked', !open);
    text(b.querySelector('.name')!, i.name + (level ? ` ${level}` : ''));
    text(b.querySelector('.price')!, !open ? i.needs() : price === null ? 'Done' : F.count(price));
    const can = open && price !== null && g.ash >= price && (i.tab === 'grow' || g.plots.some(Boolean)) && !show && !over;
    b.disabled = !can; b.classList.toggle('picked', !!i.picked?.());
    if (!can && i.picked?.()) app.picked = null; // never stay in build mode with nothing to build
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tabs button')) b.setAttribute('aria-pressed', String(b.dataset.tab === $('tray').dataset.tab));
}
