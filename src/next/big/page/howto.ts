/** How to play: the short reference behind the first steps. It opens from the title screen and from Settings, and can bring the first steps back. */
import { letters } from '../../page/letters';
import { icon } from './hud';
import { play, restart, save } from './game';

const LINES: [string, string, string][] = [
  ['chickens', 'The pile', 'Animals pile up by themselves and never stop. Everything in the pile goes up when you erupt.'],
  ['ash', 'Ash', 'Comes back from every eruption. It buys coops, pens, barns and huts.'],
  ['stone', 'Stone', 'Comes from people who are digging, and from pianos. Only Stone builds machines.'],
  ['magma', 'Magma', 'Comes only from a Big One: the higher it goes, the more. It changes your mountain for good.'],
  ['volcano', 'The Big One', 'Throws in everything you built, and you start again on a bigger mountain. Your people, your Magma and what you broke in the sky stay.'],
  ['heat', 'People', 'Two join with each new thing you break. Move them between jobs whenever you like: it is free.'],
];
const box = () => document.getElementById('howto') as HTMLDialogElement;
export const openHowto = () => { if (!box().open) box().showModal(); };
/** Call after setupSettings: it adds a button there. */
export function setupHowto() {
  const el = document.createElement('dialog'); el.id = 'howto'; el.setAttribute('aria-label', 'How to play'); document.body.append(el);
  el.innerHTML = `<h2>${letters('How to play')}</h2><p>Erupt soon for Ash to build with, or hold for a bigger eruption that breaks something new.</p><ul>${LINES.map(([i, name, words]) => `<li>${icon(i)}<span><b>${name}</b> ${words}</span></li>`).join('')}</ul>
    <div class="row"><button type="button" class="again">Show the first steps again</button><button type="button" class="close">Close</button></div><small>Build ${import.meta.env.VITE_BUILD_ID || 'local'}</small>`;
  el.querySelector<HTMLButtonElement>('.close')!.onclick = () => el.close();
  el.querySelector<HTMLButtonElement>('.again')!.onclick = () => { play.did = []; save(); el.close(); };
  const settings = document.getElementById('settings') as HTMLDialogElement, b = document.createElement('button'); b.type = 'button'; b.className = 'howto'; b.textContent = 'How to play';
  // Asks again before it throws a game away.
  const over = document.createElement('button'), calm = () => { over.textContent = 'Start over'; delete over.dataset.sure; }; over.type = 'button'; over.className = 'over'; calm(); settings.addEventListener('close', calm);
  over.onclick = () => { if (over.dataset.sure) { restart(); save(); settings.close(); } else { over.dataset.sure = '1'; over.textContent = 'Lose this game?'; } };
  b.onclick = () => { settings.close(); openHowto(); }; settings.querySelector('.row:last-child')!.prepend(over, b);
}
