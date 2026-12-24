/** The new game's buttons, words and windows. Each part has its own file; this one puts them together. */
import { app } from '../app';
import { drawErupt, setupErupt } from './erupt';
import { drawExplain, setupExplain } from './explain';
import { drawGoal } from './goal';
import { drawHint } from './hint';
import { drawLast, setupLast } from './last';
import { drawMeet, meet, setupMeet } from './meet';
import { setupNews } from './news';
import { drawShop, setupShop } from './shop';
import { drawTree, setupTree } from './tree';

export { ending } from './ending';
export { meet } from './meet';
export { climb, counts, drawNews, hush, pop, tell } from './news';

export function setup() {
  setupShop(); setupErupt(); setupTree(); setupExplain(); setupNews(); setupLast(); setupMeet();
  addEventListener('click', (e) => { if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur(); });
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    // No key erupts: it was too easy to press by accident.
    if (e.code === 'Escape') { app.picked = null; meet(null); }
  });
}
export function draw() { drawGoal(); drawShop(); drawErupt(); drawHint(); drawTree(); drawExplain(); drawLast(); drawMeet(); }
