// @ts-check
/**
 * In-game feedback (studio standard 3). Players send a note from any screen (POST /api/feedback). Marz
 * reads them, newest first, at /feedback-inbox, behind FEEDBACK_KEY, and marks them handled there.
 * Notes live in one JSON file on the server's volume: a few notes a day don't need a database.
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { FEEDBACK_KINDS, FEEDBACK_MAX, RUN_MAX } from './limits.mjs';
import { log } from './log.mjs';

/** @typedef {import('node:http').IncomingMessage} Req */
/** @typedef {import('node:http').ServerResponse} Res */
/** @typedef {{ id: number, at: number, kind: string, message: string, context: Record<string, string | number>, player: string, from: string, handled: boolean }} Note */
/** @typedef {{ ok: true, id: number } | { ok: false, status: number, error: string }} AddResult */

/** Per player, and per network address, so one person can't flood the inbox. */
export const PER_HOUR = 10;
/** The file keeps the newest this many. */
const KEEP = 2000;
const BODY_MAX = 8 * 1024;
/** The only context kept from the page, each cut short. Always shown escaped, never trusted. */
const CONTEXT = ['screen', 'goal', 'eruptions', 'minutes', 'ash', 'plots', 'helpers', 'build', 'size', 'browser', 'run'];

/** @param {string} s */
const hash = (s) => createHash('sha256').update(s).digest('hex');
/** @param {string} a @param {string} b */
const same = (a, b) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
/** @param {unknown} v @param {number} max */
const clean = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);

/** @param {unknown} raw */
function cleanContext(raw) {
  /** @type {Record<string, string | number>} */
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const k of CONTEXT) {
    const v = /** @type {Record<string, unknown>} */ (raw)[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.round(v);
    else if (clean(v, 1)) out[k] = clean(v, k === 'run' ? RUN_MAX : k === 'browser' ? 300 : 80);
  }
  return out;
}

export class FeedbackStore {
  /** Oldest first. @type {Note[]} */
  notes = [];
  #next = 1;
  /** Null when an unreadable file couldn't be moved aside: then nothing is saved over it. @type {string | null} */
  #file;
  #now;

  /** @param {string} file @param {() => number} [now] */
  constructor(file, now = Date.now) {
    this.#file = file;
    this.#now = now;
    if (!existsSync(file)) return;
    try {
      const data = JSON.parse(readFileSync(file, 'utf8'));
      if (!Array.isArray(data.notes)) throw new Error('no notes in it');
      this.notes = data.notes;
      this.#next = this.notes.reduce((n, x) => Math.max(n, x.id + 1), data.next ?? 1);
    } catch (err) {
      // Move it aside under its own name, so neither the new inbox nor a later restart overwrites it.
      const aside = `${file}.broken-${now()}`;
      log(`feedback: couldn't read ${file}. Starting a new inbox; the old file is kept as ${aside}`, err);
      try {
        renameSync(file, aside);
      } catch (e) {
        log("feedback: couldn't move it aside, so notes are refused until it's looked at", e);
        this.#file = null;
      }
    }
  }

  /** @param {string} address @param {unknown} body @returns {AddResult} */
  add(address, body) {
    const b = /** @type {Record<string, unknown>} */ (body && typeof body === 'object' ? body : {});
    const message = clean(b.message, Infinity);
    if (message.length < 3) return { ok: false, status: 400, error: 'Write a few words first.' };
    if (message.length > FEEDBACK_MAX) return { ok: false, status: 413, error: `Please keep it under ${FEEDBACK_MAX} characters.` };
    const at = this.#now();
    const from = hash(address).slice(0, 10);
    const player = clean(b.player, 40) || 'unknown';
    const recent = this.notes.filter((n) => n.at > at - 3_600_000 && (n.from === from || (player !== 'unknown' && n.player === player)));
    if (recent.length >= PER_HOUR) return { ok: false, status: 429, error: 'Thanks for all the notes! Please wait a while before sending more.' };
    const kind = typeof b.kind === 'string' && FEEDBACK_KINDS.includes(b.kind) ? b.kind : 'other';
    const note = { id: this.#next++, at, kind, message, context: cleanContext(b.context), player, from, handled: false };
    const before = this.notes;
    this.notes = [...before, note].slice(-KEEP);
    if (this.#save()) {
      log(`feedback: saved note ${note.id} (${kind})`);
      return { ok: true, id: note.id };
    }
    // Never thank someone for a note that wasn't kept.
    this.notes = before;
    return { ok: false, status: 503, error: "Your note couldn't be saved. Please try again later." };
  }

  /** @param {number} id @param {boolean} handled */
  mark(id, handled) {
    const n = this.notes.find((x) => x.id === id);
    if (!n) return;
    n.handled = handled;
    this.#save();
  }

  #save() {
    if (!this.#file) return false;
    try {
      mkdirSync(dirname(this.#file), { recursive: true });
      const tmp = `${this.#file}.tmp`;
      writeFileSync(tmp, JSON.stringify({ next: this.#next, notes: this.notes }));
      renameSync(tmp, this.#file);
      return true;
    } catch (err) {
      log(`feedback: couldn't save ${this.#file}`, err);
      return false;
    }
  }
}

/** The address Caddy saw (the last entry it adds to X-Forwarded-For), or the socket's own. @param {Req} req */
const senderOf = (req) => String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1)?.trim() || req.socket.remoteAddress || 'unknown';

/** The body as text, or null if it's too big or was cut off. @param {Req} req @returns {Promise<string | null>} */
const readBody = (req) => new Promise((done) => {
  let size = 0;
  /** @type {Buffer[]} */
  const parts = [];
  req.on('data', (/** @type {Buffer} */ c) => {
    size += c.length;
    if (size <= BODY_MAX) parts.push(c);
    // A bit over still gets a polite answer. Far over, hang up.
    else if (size > 1024 * 1024) req.destroy();
  });
  req.on('end', () => done(size > BODY_MAX ? null : Buffer.concat(parts).toString('utf8')));
  req.on('error', () => done(null));
  req.on('close', () => done(null));
});

/** @param {Res} res @param {number} status @param {unknown} body */
function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

const COOKIE = 'eruption_day_inbox';
const INBOX = '/feedback-inbox';

/**
 * Answers the feedback addresses; true when it handled the request.
 * Without a key, players can still send notes but the inbox stays shut.
 * @param {FeedbackStore} store @param {string} [secret]
 */
export function feedbackRoutes(store, secret = '') {
  const key = secret.trim();
  const token = key && hash(`eruption-day-inbox:${key}`);
  /** @param {Req} req */
  const signedIn = (req) => {
    const c = String(req.headers.cookie ?? '').split(';').map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE}=`));
    return !!token && !!c && same(c.slice(COOKIE.length + 1), token);
  };
  /** @param {Res} res @param {string} to @param {string} [cookie] */
  const goTo = (res, to, cookie) => {
    res.writeHead(303, { location: to, 'cache-control': 'no-store', ...(cookie ? { 'set-cookie': cookie } : {}) });
    res.end();
  };

  /** @param {Req} req @param {Res} res @param {URL} url @returns {Promise<boolean>} */
  return async (req, res, url) => {
    const path = url.pathname.replace(/\/+$/, '');
    if (path === '/api/feedback') {
      if (req.method !== 'POST') return json(res, 405, { error: 'Send notes with POST.' }), true;
      const text = await readBody(req);
      if (text === null) return json(res, 413, { error: `Please keep it under ${FEEDBACK_MAX} characters.` }), true;
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return json(res, 400, { error: "That note didn't arrive in one piece. Try again." }), true;
      }
      const r = store.add(senderOf(req), body);
      json(res, r.ok ? 200 : r.status, r.ok ? { ok: true } : { error: r.error });
      return true;
    }

    if (path !== INBOX && !path.startsWith(`${INBOX}/`)) return false;
    if (!key) return page(res, 404, '<h1>Inbox closed</h1><p>The server has no inbox key yet. See docs/deploy.md.</p>'), true;

    if (path === `${INBOX}/login` && req.method === 'POST') {
      const given = new URLSearchParams((await readBody(req)) ?? '').get('key') ?? '';
      if (!same(given.trim(), key)) {
        await new Promise((r) => setTimeout(r, 400)); // slows guessing a little
        return login(res, "That key isn't right."), true;
      }
      const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
      return goTo(res, INBOX, `${COOKIE}=${token}; Path=${INBOX}; HttpOnly; SameSite=Strict; Max-Age=2592000${secure}`), true;
    }
    if (!signedIn(req)) return login(res), true;
    if (path === `${INBOX}/mark` && req.method === 'POST') {
      const form = new URLSearchParams((await readBody(req)) ?? '');
      store.mark(Number(form.get('id')), form.get('handled') === '1');
      return goTo(res, form.get('show') === 'all' ? `${INBOX}?show=all` : INBOX), true;
    }
    if (path === `${INBOX}/logout` && req.method === 'POST') return goTo(res, INBOX, `${COOKIE}=; Path=${INBOX}; HttpOnly; SameSite=Strict; Max-Age=0`), true;
    if (path === INBOX) return inbox(res, store, url.searchParams.get('show') === 'all'), true;
    return page(res, 404, '<h1>Not found</h1>'), true;
  };
}

// ---------- the pages. Marz is the only reader; the inks are the game's own (src/theme.ts). ----------

/** @param {unknown} s */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** @param {Res} res @param {number} status @param {string} body */
function page(res, status, body) {
  res.writeHead(status, {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
  });
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Feedback inbox · Eruption Day</title><style>
body{margin:0;background:#fff9ec;color:#2b2430;font:16px/1.45 system-ui,'Segoe UI',Roboto,sans-serif}main{max-width:760px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:28px;margin:0 0 12px}a{color:inherit}form{margin:0}
.bar{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.note{background:#fff;border:2px solid #d9c9a8;border-radius:12px;padding:12px 14px;margin:14px 0}.done{opacity:.6}
.note p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}.kind{background:#ffd166;padding:1px 8px;border-radius:8px;font-weight:700}
.small{font-size:14px;color:#75695f;overflow-wrap:anywhere}
button,input{font:inherit;color:inherit;min-height:40px;border:2px solid #d9c9a8;border-radius:12px;padding:4px 12px;background:#fff}button{cursor:pointer;font-weight:700}
</style></head><body><main>${body}</main></body></html>`);
}
/** @param {Res} res @param {string} [error] */
function login(res, error) {
  page(res, 401, `<h1>Feedback inbox</h1><form method="post" action="${INBOX}/login" class="bar"><label>Key <input type="password" name="key" autocomplete="current-password" autofocus></label><button>Open</button></form>${error ? `<p><b>${esc(error)}</b></p>` : ''}`);
}
/** @param {Res} res @param {FeedbackStore} store @param {boolean} all */
function inbox(res, store, all) {
  const open = store.notes.filter((n) => !n.handled);
  const notes = [...(all ? store.notes : open)].reverse();
  const items = notes.map((n) => `<div class="note${n.handled ? ' done' : ''}"><span class="kind">${esc(n.kind)}</span> <span class="small">${new Date(n.at).toISOString().slice(0, 16).replace('T', ' ')} UTC · player ${esc(n.player.slice(0, 8))}</span>
<p>${esc(n.message)}</p><div class="small">${Object.entries(n.context).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(' · ')}</div>
<form method="post" action="${INBOX}/mark" style="margin-top:8px"><input type="hidden" name="id" value="${n.id}"><input type="hidden" name="handled" value="${n.handled ? 0 : 1}"><input type="hidden" name="show" value="${all ? 'all' : 'open'}"><button>${n.handled ? 'Mark open again' : 'Mark handled'}</button></form></div>`);
  page(res, 200, `<h1>Feedback inbox</h1><div class="bar"><span>${open.length} open, ${store.notes.length} in all</span>${all ? `<a href="${INBOX}">Show open only</a>` : `<a href="${INBOX}?show=all">Show handled too</a>`}<form method="post" action="${INBOX}/logout"><button>Lock</button></form></div>${items.join('\n') || '<p>Nothing open. All caught up.</p>'}`);
}
