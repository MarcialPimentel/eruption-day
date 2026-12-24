/** The new game's buttons, words and windows. Each part has its own file; this one puts them together. */
import { app, blow } from '../app';
import { drawErupt, setupErupt } from './erupt';
import { drawExplain, setupExplain } from './explain';
import { drawGoal } from './goal';
import { drawHint } from './hint';
import { drawShop, setupShop } from './shop';
import { drawTree, setupTree } from './tree';

export { ending } from './ending';
export { climb, counts, fade, hush, pop, tell } from './news';

export function setup() {
  setupShop(); setupErupt(); setupTree(); setupExplain();
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); });
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); blow(false); }
    if (e.code === 'Escape') app.picked = null;
  });
}
export function draw() { drawGoal(); drawShop(); drawErupt(); drawHint(); drawTree(); drawExplain(); }
