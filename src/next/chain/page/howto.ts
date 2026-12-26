/** How to play: the short reference behind the first steps. It opens from the title screen and from Settings, and can bring the first steps back. */
import { icon } from '../../page/hud/icons';
import { letters } from '../../page/letters';
import { play, restart, save } from './game';

const LINES: [string, string, string][] = [
  ['heat', 'Heat', 'Chickens warm the mountain. Spend Heat on more of anything in the list.'],
  ['old-coop', 'The chain', 'Each row makes the row under it, all the way down to chickens. A row costs Heat and some of the row under it, and its price never goes up.'],
  ['volcano', 'Erupt!', 'Throws in everything. You start again with a few of the lowest row in the list. Press the volcano to hurry it, unless it is breaking something.'],
  ['treetops', 'The sky', 'Breaking something opens a new row. The lowest one is then packed into the pile, and keeps running.'],
  ['ash', 'Ash', 'Comes from how high you went, and is never lost. It buys two gifts, and both last. Breed: that row is faster from now on. Keep: some of that row is still there after every eruption.'],
  ['longer', 'Away', 'It keeps growing while the game is closed.'],
];
const box = () => document.getElementById('howto') as HTMLDialogElement;
export const openHowto = () => { if (!box().open) box().showModal(); };
/** Call after setupSettings: it adds a button there. */
export function setupHowto() {
  const el = document.createElement('dialog'); el.id = 'howto'; el.setAttribute('aria-label', 'How to play'); document.body.append(el);
  el.innerHTML = `<h2>${letters('How to play')}</h2><ul>${LINES.map(([i, name, words]) => `<li>${icon(i, '')}<span><b>${name}</b> ${words}</span></li>`).join('')}</ul>
    <div class="row"><button type="button" class="again">Show the first steps again</button><button type="button" class="close">Close</button></div><small>Build ${import.meta.env.VITE_BUILD_ID || 'local'}</small>`;
  el.querySelector<HTMLButtonElement>('.close')!.onclick = () => el.close();
  el.querySelector<HTMLButtonElement>('.again')!.onclick = () => { play.did = []; save(); el.close(); };
  const settings = document.getElementById('settings') as HTMLDialogElement, b = document.createElement('button'); b.type = 'button'; b.className = 'howto'; b.textContent = 'How to play';
  // Asks again before it throws a game away.
  const over = document.createElement('button'), calm = () => { over.textContent = 'Start over'; delete over.dataset.sure; }; over.type = 'button'; over.className = 'over'; calm(); settings.addEventListener('close', calm);
  over.onclick = () => { if (over.dataset.sure) { restart(); save(); settings.close(); } else { over.dataset.sure = '1'; over.textContent = 'Lose this game?'; } };
  b.onclick = () => { settings.close(); openHowto(); }; settings.querySelector('.row:last-child')!.prepend(over, b);
}
