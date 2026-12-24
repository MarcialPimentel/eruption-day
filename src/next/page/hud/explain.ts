/** On a touch screen there's no pointer to rest on a button, so a tap says what an upgrade does first, and a second button buys it. */
import { app } from '../app';
import { text } from './dom';

export interface Told { id: string; name: string; does: string; /** What the button says, or why it can't be bought. */ buy: string | null; why: string; press: () => void }
let box: HTMLElement | null = null, find: (() => Told) | null = null;
export const explaining = () => find !== null;
export function shut() { find = null; if (box) box.hidden = true; }
export function explain(what: () => Told) { const same = find && find().id === what().id; if (same) shut(); else { find = what; drawExplain(); } }

export function setupExplain() {
  box = document.createElement('section'); box.id = 'explain'; box.hidden = true; box.setAttribute('role', 'status');
  box.innerHTML = '<div><b></b><p></p></div><button type="button" class="go"></button><button type="button" class="shut" aria-label="Close">✕</button>';
  document.getElementById('tray')!.append(box);
  box.querySelector<HTMLButtonElement>('.go')!.onclick = () => { if (find && !app.show) find().press(); };
  box.querySelector<HTMLButtonElement>('.shut')!.onclick = shut;
  document.getElementById('canvas')!.addEventListener('pointerdown', shut);
}
export function drawExplain() {
  if (!box || !find) return;
  if (app.show || app.tree) { shut(); return; }
  const t = find(), go = box.querySelector<HTMLButtonElement>('.go')!;
  box.hidden = false; box.dataset.id = t.id; text(box.querySelector('b')!, t.name); text(box.querySelector('p')!, t.does); text(go, t.buy ?? t.why); go.disabled = t.buy === null;
}
