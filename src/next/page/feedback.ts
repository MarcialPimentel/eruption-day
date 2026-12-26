/** The Feedback button on the new game's page (studio standard 3). Where there's no server to take the note, it's copied instead, so nothing is lost. */
import { FEEDBACK_MAX, RUN_MAX } from '../../../server/limits.mjs';
import { app, logText } from './app';
import { letters } from './letters';
import { skyOf } from './words';

const KINDS = [['bug', 'Bug'], ['idea', 'Idea'], ['confusing', 'Confusing'], ['other', 'Other']] as const;
let draft = '', kind = '';
const context = (): Record<string, unknown> => {
  const { g, N } = app;
  return {
    screen: `new game, ${app.show ? 'eruption' : app.tree ? 'mountain' : 'island'}`, goal: skyOf(N, Math.min(g.broken, N.sky.length - 1)).the, eruptions: g.eruptions + g.bigOnes, minutes: Math.floor(app.played / 60), ash: g.ash,
    plots: g.plots.map((p) => p?.thing ?? '-').join(' '), helpers: g.villagers.length, build: import.meta.env.VITE_BUILD_ID || 'new game', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: app.log.slice(-8).join('; ').slice(-RUN_MAX),
  };
};
/** `about` is what goes along with a note. `runLog` is what Copy my game log copies, and what is copied with a note where there's no inbox. */
export function setupFeedback(about = context, runLog = logText) {
  const box = document.createElement('dialog'); box.id = 'feedback'; box.setAttribute('aria-label', 'Send feedback'); document.body.append(box);
  document.getElementById('feedback-key')!.onclick = () => {
    if (box.open) return;
    const now = about();
    box.innerHTML = `<h2>${letters('Tell us what you think')}</h2><div class="row" role="group" aria-label="What kind of note (optional)">${KINDS.map(([id, name]) => `<button type="button" data-kind="${id}">${name}</button>`).join('')}</div>
      <textarea maxlength="${FEEDBACK_MAX}" aria-label="Your note" placeholder="What happened, or what would make it better?"></textarea><p class="problem" role="alert"></p><div class="row"><button type="button" class="send">Send</button><button type="button" class="close">Close</button></div>
      <div class="row foot"><button type="button" class="log">Copy my game log</button><small>Build ${now.build}</small></div>`;
    const area = box.querySelector('textarea')!, send = box.querySelector<HTMLButtonElement>('.send')!, problem = box.querySelector('.problem')!, kinds = [...box.querySelectorAll<HTMLButtonElement>('[data-kind]')];
    const draw = () => { kinds.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind))); send.disabled = area.value.trim().length < 3; };
    for (const b of kinds) b.onclick = () => { kind = kind === b.dataset.kind ? '' : b.dataset.kind!; draw(); };
    area.value = draft; area.oninput = () => { draft = area.value; draw(); };
    box.querySelector<HTMLButtonElement>('.close')!.onclick = () => box.close();
    send.onclick = async () => {
      send.disabled = true;
      const r = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: kind || 'other', message: area.value, player: '', context: now }) }).catch(() => null);
      if (r?.ok) { draft = kind = ''; box.innerHTML = '<h2 role="status">Thank you! Your note is saved.</h2>'; setTimeout(() => box.close(), 1600); return; }
      const why = r && r.status !== 404 ? ((await r.json().catch(() => null)) as { error?: string } | null)?.error : null;
      if (why) { problem.textContent = why; send.disabled = false; return; }
      if (location.protocol !== 'file:' && r?.status !== 404) { problem.textContent = "Couldn't reach the server. Your note is still here: try again in a moment."; send.disabled = false; return; }
      const all = `${kind || 'note'}: ${area.value}\n\n${runLog()}`;
      try { await navigator.clipboard.writeText(all); problem.textContent = 'This copy of the game has no inbox. Your note and the run log are copied: paste them to Claude.'; } catch { problem.textContent = 'This copy of the game has no inbox. Copy your note from the box and paste it to Claude.'; }
      send.disabled = false;
    };
    const log = box.querySelector<HTMLButtonElement>('.log')!;
    log.onclick = async () => {
      const all = `Build ${now.build}, ${now.size}\n${runLog()}`;
      try { await navigator.clipboard.writeText(all); log.textContent = 'Copied'; } catch {
        // The browser won't let the page copy: show it, picked out and ready to copy by hand.
        const by = box.querySelector<HTMLTextAreaElement>('.by-hand') ?? document.createElement('textarea'); by.className = 'by-hand'; by.readOnly = true; by.setAttribute('aria-label', 'Your game log, to copy'); by.value = all; box.append(by); by.focus(); by.select();
      }
    };
    draw(); box.showModal(); area.focus();
  };
}
