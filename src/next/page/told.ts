/** The window that tells a player what happened to their saved game. */
import * as F from './format';
import { choose, save, saving, type Told } from './app';

const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
function ask(title: string, lines: string[], yes: string, go?: () => void, no?: string, stay?: () => void): void {
  const box = document.createElement('dialog'); box.className = 'told'; box.setAttribute('aria-label', title);
  box.innerHTML = `<h2>${title}</h2>${lines.map((l) => `<p>${l}</p>`).join('')}<div class="row"><button type="button" class="go">${yes}</button>${no ? `<button type="button" class="no">${no}</button>` : ''}</div>`;
  let went = false;
  box.querySelector<HTMLButtonElement>('.go')!.onclick = () => { went = true; box.close(); };
  if (no) box.querySelector<HTMLButtonElement>('.no')!.onclick = () => box.close();
  box.onclose = () => { box.remove(); (went ? go : stay)?.(); };
  document.body.append(box); box.showModal();
}
export function tellSave(t: Told | null): void {
  if (!t) return;
  if (t.what === 'back') ask('Your older game can be opened again', [`It has ${F.clock(t.played)} played and ${t.broken} things broken. The game you have now would be kept too.`], 'Open the older game', t.go, 'Stay in this one', t.stay);
  else if (t.what === 'parts') ask('Your game is back, except for a little', [`This version no longer has ${list(t.lost)} from your saved game. Everything else is as you left it, and a full copy is kept.`], 'Carry on');
  else ask("Your last game couldn't be opened", [t.why === 'newer' ? 'It was saved by a newer version of the game.' : 'Part of it is missing or damaged.',
    t.safe ? "It's kept safe, and you'll be asked if you want it back once it can be opened. For now, here's a new game." : "This browser has no room to keep a copy, so nothing you do now will be saved. That way your last game isn't written over."], 'Start a new game', save);
}
/** Two tabs have the game open and the other one saved last. Asks before either is written over. */
export function tellElsewhere(): void {
  if (!saving.elsewhere || document.querySelector('dialog[open]')) return;
  const go = (mine: boolean) => () => { if (!choose(mine)) ask("Your game isn't being saved here", ['This browser has no room to keep both games, so this tab has stopped saving. Close the one you don\'t want, then open the game again.'], 'Keep playing'); };
  ask('Your game is open in another tab', ['That tab saved after this one. Which game do you want to carry on with? The other one is kept.', 'Then close the other tab, so you aren\'t asked again.'], 'Play this one', go(true), 'Use the other one', go(false));
}
let said = false;
/** Says once that this browser isn't storing the game. */
export function tellUnsaved(): void {
  if (said || saving.ok || saving.held || document.querySelector('dialog[open]')) return;
  said = true; ask("Your game isn't being saved", ["This browser won't store it, often because of a private window or a full disk. You can keep playing, but closing the page loses the game."], 'Keep playing');
}
