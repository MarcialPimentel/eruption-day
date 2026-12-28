/** How to play: the short reference behind the first steps. It opens from the title screen and from Settings, and can bring the first steps back. */
import { icon } from '../../page/hud/icons';
import { letters } from '../../page/letters';
import { play, restart, save } from './game';

const LINES: [string, string, string][] = [
  ['heat', 'Heat', 'One number for everything. It buys fuel, it melts what you dig, and an eruption throws all of it.'],
  ['haystacks', 'The road', 'What walks up the road burns, and brings Heat every second. Each new kind burns far better than a whole road of the last, but it costs more Heat than a small volcano can hold.'],
  ['volcano', 'The walls', 'A volcano can never be hotter than its walls can take. Every course you build holds almost twice as much. The gauge beside it shows how full it is, and what waits further up.'],
  ['digger', 'Digging', 'Press a seam to dig it. Diggers do it for you, at every open seam at once, and they stay for good.'],
  ['block-basalt', 'The forge', 'Harder materials have to be melted. That takes a volcano that is hot enough, and it spends Heat.'],
  ['have', 'Erupt', 'It ends this mountain. Lava buries it, and you start again on top. What it breaks comes down as a wreck, with something you can get no other way.'],
  ['ash', 'What it leaves', 'Ash hires diggers. Magma grows the tree. The old mountain lies under the new one, and comes up many times faster than fresh ground, already melted.'],
  ['longer', 'Away', 'It keeps burning and digging while the game is closed: at full speed for the first minute, then more slowly than when you are here.'],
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
