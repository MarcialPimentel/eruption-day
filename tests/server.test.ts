/** Starts the real server as its own process, the way it runs live, and checks nothing a visitor sends can stop it. */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FeedbackStore, PER_HOUR } from '../server/feedback.mjs';
import { RUN_MAX } from '../server/limits.mjs';
import { FEEDBACK_MAX } from '../server/limits.mjs';

const KEY = 'test-inbox-key';
interface Server { proc: ChildProcess; port: number; base: string; log: () => string }
const dirs: string[] = [];
const running: Server[] = [];
const folder = () => (dirs.push(mkdtempSync(join(tmpdir(), 'eruption-day-'))), dirs.at(-1)!);
const dist = folder();
mkdirSync(join(dist, 'assets'));
writeFileSync(join(dist, 'index.html'), '<p>The island</p>');
writeFileSync(join(dist, 'old.html'), '<p>The first game</p>');
writeFileSync(join(dist, 'chain.html'), '<p>The one chain</p>');
writeFileSync(join(dist, 'grow.html'), '<p>Grow the volcano</p>');
writeFileSync(join(dist, 'people.html'), '<p>The people version</p>');
writeFileSync(join(dist, 'ash.html'), '<p>The ash loop</p>');
writeFileSync(join(dist, 'before.html'), '<p>The village version</p>');
writeFileSync(join(dist, 'assets', 'a b.js'), 'let ash = 1;');

async function start(data: string, env: Record<string, string> = {}): Promise<Server> {
  const proc = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, PORT: '0', BUILD_ID: 'abc1234', DIST_DIR: dist, DATA_DIR: data, FEEDBACK_KEY: KEY, ...env } });
  let log = '';
  const port = await new Promise<number>((done, fail) => {
    const read = (d: Buffer) => {
      log += d;
      const m = /localhost:(\d+)/.exec(log);
      if (m) done(Number(m[1]));
    };
    proc.stdout!.on('data', read);
    proc.stderr!.on('data', read);
    proc.once('exit', () => fail(new Error(`the server stopped: ${log}`)));
  });
  const s = { proc, port, base: `http://127.0.0.1:${port}`, log: () => log };
  running.push(s);
  return s;
}
const stop = (s: Server) => new Promise<void>((r) => (s.proc.once('exit', () => r()), s.proc.kill()));
afterAll(async () => {
  await Promise.all(running.filter((s) => s.proc.exitCode === null && s.proc.signalCode === null).map(stop));
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

let ip = 0;
/** Each note comes from its own address unless the test says otherwise. */
const send = (s: Server, body: unknown, from = `198.51.100.${++ip}`) =>
  fetch(`${s.base}/api/feedback`, { method: 'POST', headers: { 'x-forwarded-for': from }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const note = (message: string, more = {}) => ({ kind: 'bug', message, player: `p${ip}`, context: { screen: 'island', goal: 'Mars', eruptions: 9, minutes: 7, ash: 41, build: 'abc1234', size: '390x780', browser: 'Test', secret: 'never kept' }, ...more });
const signIn = async (s: Server, key = KEY) => (await fetch(`${s.base}/feedback-inbox/login`, { method: 'POST', redirect: 'manual', body: new URLSearchParams({ key }) })).headers.get('set-cookie')?.split(';')[0] ?? '';
const inbox = async (s: Server, cookie = '', query = '') => {
  const r = await fetch(`${s.base}/feedback-inbox${query}`, { headers: { cookie } });
  return { status: r.status, text: await r.text() };
};
/** Sends the bytes exactly as written, which fetch won't, and gives back the status (0 if the line went dead). */
const raw = (s: Server, bytes: string, hangUp = false) => new Promise<number>((done) => {
  let reply = '';
  const c = connect(s.port, '127.0.0.1', () => c.write(bytes, () => hangUp && setTimeout(() => c.resetAndDestroy(), 60)));
  c.on('data', (d) => (reply += d));
  c.on('error', () => {});
  c.on('close', () => done(Number(reply.split(' ')[1]) || 0));
});
const get = (s: Server, path: string) => raw(s, `GET ${path} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`);

describe('the live server', () => {
  let s: Server;
  const data = folder();
  beforeAll(async () => void (s = await start(data)));
  const stillUp = async () => {
    expect(s.proc.exitCode, s.log()).toBeNull();
    expect(await (await fetch(`${s.base}/healthz`)).json()).toEqual({ ok: true, build: 'abc1234' });
  };

  it('serves the page, checks it every visit, and keeps fingerprinted files', async () => {
    const page = await fetch(s.base);
    expect(await page.text()).toContain('The island');
    expect(page.headers.get('cache-control')).toBe('no-cache');
    const file = await fetch(`${s.base}/assets/a%20b.js`);
    expect(await file.text()).toBe('let ash = 1;');
    expect(file.headers.get('cache-control')).toContain('immutable');
    for (const page of ['/typo', '/systems', '/systems/', '/test', '/docs']) expect(await get(s, page), page).toBe(302);
    for (const file of ['/package.json', '/src/main.ts', '/docs/GDD.md', '/server/index.mjs', '/data/feedback.json', '/src/data/tuning.json']) expect(await get(s, file), file).toBe(404);
    expect(await get(s, '/missing.js')).toBe(404);
    await stillUp();
  });

  it('keeps the one chain at /chain, the people version at /people, the ash loop at /ash, the village version at /before and the first game at /old, and sends /next to the front page', async () => {
    for (const at of ['/chain', '/chain/', '/chain?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>The one chain</p>', 'no-cache']); }
    for (const at of ['/grow', '/grow/', '/grow?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>Grow the volcano</p>', 'no-cache']); }
    for (const at of ['/people', '/people/', '/people?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>The people version</p>', 'no-cache']); }
    for (const at of ['/ash', '/ash/', '/ash?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>The ash loop</p>', 'no-cache']); }
    for (const at of ['/before', '/before/', '/before?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>The village version</p>', 'no-cache']); }
    for (const at of ['/old', '/old/', '/old?x=1']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, await r.text(), r.headers.get('cache-control')], at).toEqual([200, '<p>The first game</p>', 'no-cache']); }
    for (const at of ['/next', '/next/', '/next?x=1', '/next/more']) { const r = await fetch(`${s.base}${at}`, { redirect: 'manual' }); expect([r.status, r.headers.get('location')], at).toEqual([302, '/']); }
    expect(await (await fetch(`${s.base}/next`)).text()).toContain('The island');
    for (const at of ['/older', '/old/more', '/before/more', '/ashes', '/ash/more', '/people/more', '/chain/more', '/grow/more', '/grows']) expect(await get(s, at), at).toBe(302);
  });

  it('refuses malformed addresses and never leaves its folder', async () => {
    for (const bad of ['/%E0%A4%A', '/%', '//', 'http://[', '/feedback-inbox/%E0%A4%A']) expect(await get(s, bad), bad).toBe(400);
    for (const bad of ['/../package.json', '/%2e%2e%2fpackage.json', '/..%5cpackage.json', '/%00.js', '/assets']) expect([302, 404], bad).toContain(await get(s, bad));
    expect(await raw(s, 'nonsense\r\n\r\n')).toBe(400);
    expect(await raw(s, `GET / HTTP/1.1\r\nHost: x\r\nX: ${'x'.repeat(40_000)}\r\n\r\n`)).toBe(431);
    expect(await raw(s, 'DELETE / HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')).toBe(405);
    await stillUp();
  });

  it('refuses broken notes, and visitors who hang up halfway change nothing', async () => {
    for (const bad of ['', '{', 'null', '5', '[]', '{}', '{"message":{"toString":1}}', '{"message":["abc"]}', '{"message":"  "}']) expect((await send(s, bad)).status, bad).toBe(400);
    expect((await send(s, '['.repeat(8000))).status).toBe(400);
    expect((await send(s, 'x'.repeat(20_000))).status).toBe(413);
    await send(s, 'x'.repeat(3 * 1024 * 1024)).catch(() => {}); // the server hangs up on this one
    await raw(s, 'POST /api/feedback HTTP/1.1\r\nHost: x\r\nContent-Length: 500\r\n\r\n{"mess', true);
    await raw(s, 'GET / HTTP/1.1\r\nHost: x\r\n\r\n', true);
    // Odd extras don't lose a good note.
    expect((await send(s, '{"message":"odd extras","player":{"toString":1},"kind":{},"context":{"screen":{"toString":1},"day":[]}}')).status).toBe(200);
    await stillUp();
  });

  it('keeps the short run log, cut to its limit', async () => {
    const run = '6:56 played; 0:34 234 m 27/3/0';
    await send(s, note('with a run', { context: { run } })); await send(s, note('far too long', { context: { run: 'x'.repeat(3000) } }));
    const kept = new FeedbackStore(join(data, 'feedback.json')).notes.map((n) => n.context.run);
    expect(kept).toContain(run); expect(kept).toContain('x'.repeat(RUN_MAX)); expect(kept).not.toContain('x'.repeat(3000));
  });

  it('keeps the inbox closed without the right key', async () => {
    expect((await send(s, note('a private note'))).status).toBe(200);
    expect(await signIn(s, 'wrong')).toBe('');
    for (const cookie of ['', 'eruption_day_inbox=', 'eruption_day_inbox=guess']) {
      const r = await inbox(s, cookie);
      expect(r.status).toBe(401);
      expect(r.text).not.toContain('a private note');
    }
    const mark = await fetch(`${s.base}/feedback-inbox/mark`, { method: 'POST', redirect: 'manual', body: new URLSearchParams({ id: '1', handled: '1' }) });
    expect(mark.status).toBe(401);
  });

  it('shows notes newest first, with what the game attached, made safe, and can mark them handled', async () => {
    await send(s, note('the older one'));
    await send(s, note('the newer one <script>alert(1)</script>'));
    const cookie = await signIn(s);
    const { status, text } = await inbox(s, cookie);
    expect(status).toBe(200);
    expect(text.indexOf('the newer one')).toBeLessThan(text.indexOf('the older one'));
    expect(text).toContain('screen: island · goal: Mars · eruptions: 9 · minutes: 7 · ash: 41 · build: abc1234 · size: 390x780');
    expect(text).not.toContain('<script>');
    expect(text).not.toContain('never kept');
    const id = new FeedbackStore(join(data, 'feedback.json')).notes.find((n) => n.message === 'the older one')!.id;
    await fetch(`${s.base}/feedback-inbox/mark`, { method: 'POST', redirect: 'manual', headers: { cookie }, body: new URLSearchParams({ id: String(id), handled: '1' }) });
    expect((await inbox(s, cookie)).text).not.toContain('the older one');
    expect((await inbox(s, cookie, '?show=all')).text).toContain('the older one');
    expect((await inbox(s, cookie, '?show=%E0%A4%A')).status).toBe(200);
  });

  it('refuses a note that is too long, and too many in an hour from one address or one player', async () => {
    expect((await send(s, note('x'.repeat(FEEDBACK_MAX)))).status).toBe(200);
    expect((await send(s, note('x'.repeat(FEEDBACK_MAX + 1)))).status).toBe(413);
    for (let i = 0; i < PER_HOUR; i++) expect((await send(s, note(`note ${i}`, { player: `many${i}` }), '192.0.2.1')).status).toBe(200);
    expect((await send(s, note('one more', { player: 'fresh' }), '192.0.2.1')).status).toBe(429);
    for (let i = 0; i < PER_HOUR; i++) expect((await send(s, note(`hop ${i}`, { player: 'hopper' }))).status).toBe(200);
    expect((await send(s, note('one more', { player: 'hopper' }))).status).toBe(429);
    expect((await send(s, note('someone else'))).status).toBe(200);
  });
});

it('a note survives a restart, and without a key the inbox is shut', async () => {
  const data = folder();
  const first = await start(data);
  expect((await send(first, note('still here tomorrow'))).status).toBe(200);
  await stop(first);
  const second = await start(data);
  expect((await inbox(second, await signIn(second))).text).toContain('still here tomorrow');
  await stop(second);
  const keyless = await start(data, { FEEDBACK_KEY: '' });
  const shut = await inbox(keyless, `eruption_day_inbox=`);
  expect(shut.status).toBe(404);
  expect(shut.text).not.toContain('still here tomorrow');
  expect(await signIn(keyless, '')).toBe('');
  expect((await send(keyless, note('sent anyway'))).status).toBe(200);
});

// Windows can't send a stop signal another process can catch. CI runs this on Linux, like the hub.
it.skipIf(process.platform === 'win32')('told to stop, it saves a note that is still arriving, then exits within 5 seconds', async () => {
  const data = folder();
  const s = await start(data);
  const body = JSON.stringify(note('sent during a deploy'));
  let reply = '';
  const c = connect(s.port, '127.0.0.1');
  c.on('data', (d) => (reply += d));
  c.on('error', () => {});
  const silent = connect(s.port, '127.0.0.1'); // a visitor who never says anything can't hold it up
  silent.on('error', () => {});
  await new Promise<void>((r) => c.write(`POST /api/feedback HTTP/1.1\r\nHost: x\r\nContent-Length: ${Buffer.byteLength(body)}\r\n\r\n${body.slice(0, 9)}`, () => r()));
  await new Promise((r) => setTimeout(r, 200));
  const asked = Date.now();
  const gone = new Promise<number | null>((r) => s.proc.once('exit', r));
  s.proc.kill('SIGTERM');
  await new Promise((r) => setTimeout(r, 300));
  c.write(body.slice(9));
  expect(await gone).toBe(0);
  expect(Date.now() - asked).toBeLessThan(4500);
  expect(reply).toContain('200 OK');
  expect(new FeedbackStore(join(data, 'feedback.json')).notes.map((n) => n.message)).toEqual(['sent during a deploy']);
});

it('the limit lifts after an hour; a damaged file is kept aside; an unsaved note is never thanked for', () => {
  const dir = folder();
  const file = join(dir, 'feedback.json');
  writeFileSync(file, '{ half a fi');
  let clock = 1_000_000;
  const store = new FeedbackStore(file, () => clock);
  const aside = readdirSync(dir).filter((f) => f.includes('.broken-'));
  expect(aside.map((f) => readFileSync(join(dir, f), 'utf8'))).toEqual(['{ half a fi']);
  for (let i = 0; i < PER_HOUR; i++) expect(store.add('a', note(`note ${i}`)).ok).toBe(true);
  expect(store.add('a', note('too soon'))).toMatchObject({ ok: false, status: 429 });
  clock += 3_600_001;
  expect(store.add('a', note('later')).ok).toBe(true);

  const blocked = new FeedbackStore(join(file, 'not-a-folder', 'feedback.json'));
  expect(blocked.add('a', note('lost'))).toMatchObject({ ok: false, status: 503 });
  expect(blocked.notes).toEqual([]);
});
