/** Who a villager is and what they're good at: a right click, or a tap without dragging. */
import { app } from '../app';
import { nameOf, THING } from '../words';
import { $, text } from './dom';

export interface Meet { who: number; x: number; y: number }
let now: Meet | null = null;
/** What the card says. Its own function, so a test can read it. */
export function about(who: number): { name: string; does: string; also: string } {
  const v = app.g.villagers[who], works = app.g.plots.some((p) => p?.villager === who), job = v.job && THING[v.job].name.toLowerCase(), pct = Math.round(v.skill * 100);
  return {
    name: nameOf(who),
    does: !job ? 'New here, and not good at anything yet. Drag them onto a plot to start learning.' : `${pct >= 100 ? 'As good as anyone gets' : pct >= 50 ? 'Good' : 'Still learning'} at ${job}: ${pct}% skilled.`,
    also: [v.other ? `Remembers ${THING[v.other.job].name.toLowerCase()}: ${Math.round(v.other.skill * 100)}%.` : '', job && !works ? 'Waiting for a plot.' : ''].filter(Boolean).join(' '),
  };
}
export function meet(m: Meet | null) { now = m; }
export function setupMeet() { $('meet').onclick = () => meet(null); }
export function drawMeet() {
  const el = $('meet');
  if (now && (app.show || app.tree || !app.g.villagers[now.who])) now = null;
  el.hidden = !now;
  if (!now) return;
  const a = about(now.who);
  text(el.querySelector('b')!, a.name); text(el.querySelector('p')!, a.does); text(el.querySelector('small')!, a.also);
  // Above the villager, and never off the screen.
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, now.x - w / 2))}px`; el.style.top = `${Math.max(8, now.y - h - 26)}px`;
}
