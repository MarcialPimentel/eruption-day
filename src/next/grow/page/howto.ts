/** How to play: the short reference behind the first steps. It opens from the title screen and from Settings, and can bring the first steps back. */
import { icon } from '../../page/hud/icons';
import { letters } from '../../page/letters';
import { play, restart, save } from './game';

const LINES: [string, string, string][] = [
  ['heat', 'Heat', 'Chickens make it, and pressing the volcano makes a little. Heat does three jobs: it buys living things, it runs the forge, and what you hold is the push behind an eruption.'],
  ['old-coop', 'The living', 'Each row makes the row under it, down to chickens. Prices rise as you buy, and come back down when what you bought is used up.'],
  ['volcano', 'Erupt!', 'Burns the chickens that fit in the crater and the Heat the walls can hold. How high it goes is one times the other. Everything else stays. Press the volcano to hurry an eruption, unless it is breaking something.'],
  ['ash', 'Ash', 'Falls from every eruption, more the higher it went and the longer the volcano had to settle. Some lands as hot rocks to pick up. Ash hires diggers.'],
  ['digger', 'Digging', 'Press a seam to dig it. Diggers do it for you, at every open seam at once.'],
  ['block-sand', 'The volcano', 'Build it a course at a time from what you dig. Each course fits more chickens and holds more Heat. The walls grow faster than the crater, so a bigger volcano wants more Heat behind it. Harder materials come from higher up, and some must be forged while the volcano is hot.'],
  ['magma', 'The Big One', 'Throws in everything, and melts the volcano down into Magma. You start again from a sandcastle, with your diggers, your tree, and everything you have broken.'],
  ['longer', 'Away', 'It keeps growing and digging while the game is closed, more slowly than when you are here.'],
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
