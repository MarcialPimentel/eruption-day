/**
 * The test scene at /?test: every version with a way in, and the latest version with its test tools (/?test=tools).
 * It is a page of its own (test.html), so players never download any of it. The versions come from server/versions.mjs.
 */
import './page.css';
import { latest, VERSIONS } from '../../server/versions.mjs';
import { useTestSaves } from './saves';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, words = '', set: Partial<HTMLElementTagNameMap[K]> = {}) => Object.assign(document.createElement(tag), { textContent: words }, set);

if (new URLSearchParams(location.search).get('test') === 'tools') {
  useTestSaves(); // before the game is even loaded
  const { body, start } = await import('virtual:latest-page');
  document.body.innerHTML = body; await start();
  // The latest version's own panel comes a moment later. It opens by itself here, with a way back to the list.
  const ready = () => {
    const key = document.getElementById('test-scene-key'), panel = document.getElementById('test-scene'); if (!key || !panel) return false;
    panel.prepend(make('p', '', { id: 'test-apart' })); document.getElementById('test-apart')!.append(make('a', 'All versions', { href: '/?test' }), ' Nothing here touches a real save.'); if (panel.hidden) key.click();
    document.querySelector<HTMLButtonElement>('#title [data-id=play]')?.click(); return true; // the title screen would lie over the panel
  };
  if (!ready()) { const watch = new MutationObserver(() => { if (ready()) watch.disconnect(); }); watch.observe(document.body, { childList: true, subtree: true }); }
} else {
  const list = make('ul'); document.body.id = 'versions';
  for (const v of VERSIONS) {
    const row = make('li'); row.dataset.id = v.id; row.append(make('h2', v.name), make('p', v.line), make('a', 'Play', { href: v.at, ariaLabel: `Play ${v.name}` }), make('small', v === latest ? `${v.at}, and the front page` : v.at)); list.append(row);
  }
  document.body.append(make('h1', 'Test scene'), make('p', `Change numbers, jump to a moment, speed up time and look at every model in ${latest.name}. It has a test save of its own, so nothing here touches a real game.`), make('a', 'Open the test tools', { id: 'tools', href: '/?test=tools' }),
    make('h1', 'Every version'), make('p', 'These open as players see them, with your own saves.'), list, make('small', `Build ${import.meta.env.VITE_BUILD_ID || 'local'}`));
}
