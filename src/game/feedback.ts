import { FEEDBACK_MAX, RUN_MAX } from '../../server/limits.mjs';
import * as R from '../core/rules';
import { app } from './app';
import { GOAL_NAMES, short } from './run-log';

/** The Feedback button (studio standard 3). One page, so one button is there on every screen. The server keeps the notes (server/feedback.mjs). */
const KINDS = [['bug', 'Bug'], ['idea', 'Idea'], ['confusing', 'Confusing'], ['other', 'Other']] as const;
const PLAYER = 'eruption-day-player';
/** Kept while the page is open, so closing the box by accident loses nothing. */
let draft = '', kind = '';

/** A random number kept in this browser, so one player's notes can be told apart. */
function player(): string {
  try {
    const id = localStorage.getItem(PLAYER) ?? Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(PLAYER, id); return id;
  } catch { return ''; }
}
/** What was going on, so the player never has to describe it. */
const context = () => {
  const { g, T, show } = app;
  return {
    screen: show ? (show.report.won && show.at >= show.seconds ? 'ending' : 'eruption') : 'island', goal: GOAL_NAMES[Math.min(g.goals, R.goalCount(T) - 1)], eruptions: g.eruptions, minutes: Math.floor(app.played / 60),
    ash: g.ash, plots: g.plots.map((p) => p?.kind ?? '-').join(' '), helpers: g.helpers, build: import.meta.env.VITE_BUILD_ID || 'dev', size: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent, run: short(app.run, RUN_MAX),
  };
};

export function setupFeedback() {
  const box = document.createElement('dialog'); box.id = 'feedback'; box.setAttribute('aria-label', 'Send feedback');
  document.body.append(box);
  // Typing here must never reach the game: Space would set off an eruption.
  box.addEventListener('keydown', (e) => e.stopPropagation());
  document.getElementById('feedback-key')!.onclick = () => { if (!box.open) open(box); };
}

function open(box: HTMLDialogElement) {
  const now = context();
  box.innerHTML = `<h2>Tell us what you think</h2><div class="row" role="group" aria-label="What kind of note (optional)">${KINDS.map(([id, name]) => `<button type="button" data-kind="${id}">${name}</button>`).join('')}</div>
    <textarea maxlength="${FEEDBACK_MAX}" aria-label="Your note" placeholder="What happened, or what would make it better?"></textarea><small></small><p class="problem" role="alert"></p>
    <div class="row"><button type="button" class="send">Send</button><button type="button" class="close">Close</button></div>`;
  const $ = <E extends HTMLElement>(s: string) => box.querySelector(s) as E;
  const text = $<HTMLTextAreaElement>('textarea'), send = $<HTMLButtonElement>('.send'), kinds = [...box.querySelectorAll<HTMLButtonElement>('[data-kind]')];
  const draw = () => {
    kinds.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
    $('small').textContent = `${text.value.length} of ${FEEDBACK_MAX}`; send.disabled = text.value.trim().length < 3;
  };
  for (const b of kinds) b.onclick = () => { kind = kind === b.dataset.kind ? '' : b.dataset.kind!; draw(); };
  text.value = draft; text.oninput = () => { draft = text.value; draw(); };
  $('.close').onclick = () => box.close();
  send.onclick = async () => {
    send.disabled = true; send.textContent = 'Sending…'; $('.problem').textContent = '';
    const r = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: kind || 'other', message: text.value, player: player(), context: now }) }).catch(() => null);
    if (r?.ok) {
      draft = kind = ''; const thanks = document.createElement('h2'); thanks.textContent = 'Thank you! Your note is on its way.'; thanks.setAttribute('role', 'status');
      box.replaceChildren(thanks); setTimeout(() => { if (thanks.isConnected) box.close(); }, 1600); return;
    }
    const why = r && ((await r.json().catch(() => null)) as { error?: string } | null)?.error;
    $('.problem').textContent = why || "That didn't send. Your note is still here, so try again in a moment."; send.textContent = 'Send'; draw();
  };
  draw(); box.showModal(); text.focus();
}
