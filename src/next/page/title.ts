/**
 * The title screen: the live island at dusk with the game's name printed above it, and a short menu.
 * It is never a gate: one press of Enter, Space or the first button and you are playing, and a returning player sees Carry on first.
 * It only changes how things look. The game's own clock waits behind it, so nothing is won or lost here.
 */
import './title.css';
import { letters } from './letters';
import { desktop, openSettings } from './settings';

export interface Choice { id: string; label: string; blurb: string; run(): void; stays?: boolean }

let shown = false;
/** True while the title is up. */
export const titled = () => shown;

/** `words` are the lines under Play and Carry on, `more` goes at the end of the menu. */
export function setupTitle(world: { title(on: boolean): void }, returning: boolean, words = { play: 'Grow things. Feed the volcano. See how high it goes.', carry: 'Back to your village, just as you left it.' }, more: Choice[] = []): void {
  const box = document.createElement('section'); box.id = 'title'; box.setAttribute('aria-label', 'Eruption Day');
  const leave = () => { if (!shown) return; shown = false; world.title(false); document.body.classList.remove('titled'); box.classList.add('gone'); removeEventListener('keydown', keys, true); setTimeout(() => box.remove(), 500); (document.activeElement as HTMLElement | null)?.blur(); };
  const items: Choice[] = [
    returning ? { id: 'play', label: 'Carry on', blurb: words.carry, run: leave } : { id: 'play', label: 'Play', blurb: words.play, run: leave },
    { id: 'settings', label: 'Settings', blurb: 'Sound, picture, shaking and text size.', run: openSettings, stays: true },
    { id: 'feedback', label: 'Feedback', blurb: 'Tell us what you think. It takes a moment.', run: () => document.getElementById('feedback-key')!.click(), stays: true },
    ...(desktop ? [] : more), // the Windows app holds one game
    ...(desktop ? [{ id: 'quit', label: 'Quit', blurb: 'Your village is saved.', run: () => desktop!.quit() }] : []), // only in the Windows app
  ];
  box.innerHTML = `<h1>${['Eruption', 'Day'].map((w) => letters(w, { back: 'var(--lava)', off: [0.34, 0.3], gouge: 0.8 })).join(' ')}</h1><nav>${items.map((c) => `<button type="button" data-id="${c.id}">${letters(c.label)}</button>`).join('')}</nav><p class="blurb" role="status"></p><p class="keys">↑↓ choose · Enter play</p>`;
  document.body.append(box); document.body.classList.add('titled'); shown = true; world.title(true);
  const keysOf = [...box.querySelectorAll('button')], blurb = box.querySelector('.blurb')!;
  const light = (i: number, focus = true) => { const n = (i + items.length) % items.length; keysOf.forEach((b, k) => b.classList.toggle('lit', k === n)); blurb.textContent = items[n].blurb; if (focus) keysOf[n].focus({ preventScroll: true }); };
  const lit = () => Math.max(0, keysOf.findIndex((b) => b.classList.contains('lit')));
  keysOf.forEach((b, i) => { b.onclick = () => items[i].run(); b.onpointerenter = () => light(i, false); b.onfocus = () => light(i, false); });
  function keys(e: KeyboardEvent) {
    if (!shown || document.querySelector('dialog[open]') || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); light(lit() + 1); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); light(lit() - 1); }
    else if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); items[lit()].run(); }
  }
  addEventListener('keydown', keys, true);
  light(0);
}
