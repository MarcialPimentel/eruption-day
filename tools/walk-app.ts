/**
 * npm run walk:app: tries the packaged Windows app (npm run app builds it) with no window, no sound and a scratch save, against a server on this PC.
 * It opens, plays, closes and reopens the real .exe. It can't show whether fullscreen looks right: nothing is on screen.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, type Page } from 'playwright-core';

const exe = resolve('desktop/release/win-unpacked/Eruption Day.exe'), dir = mkdtempSync(join(tmpdir(), 'eruption-app-')), data = join(dir, 'player'), shots = resolve('walk-pictures'); mkdirSync(shots, { recursive: true });
if (!existsSync(exe)) throw new Error('Build the app first: npm run app');
const failures: string[] = [], check = (ok: boolean, what: string) => { console.log(`${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), until = async (ok: () => boolean, ms: number) => { for (const end = Date.now() + ms; Date.now() < end;) { if (ok()) return true; await wait(50); } return ok(); };
const freePort = () => new Promise<number>((r) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address() as { port: number }; s.close(() => r(port)); }); });
const port = await freePort(), server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, PORT: String(port), DATA_DIR: join(dir, 'server'), FEEDBACK_KEY: 'walk-key' } });
const saved = () => { try { return JSON.parse(readFileSync(join(data, 'save.json'), 'utf8')) as Record<string, string>; } catch { return null; } }, game = () => JSON.parse(saved()?.['eruption-day-new-ash-1'] ?? 'null');
interface App { p: ChildProcess; page: Page; said: () => string; gone: () => boolean; disconnect: () => Promise<void> }
const started: ChildProcess[] = [];
const run = (debug: number) => { const p = spawn(exe, debug ? [`--remote-debugging-port=${debug}`] : [], { env: { ...process.env, ERUPTION_HIDDEN: '1', ERUPTION_DATA: data, ERUPTION_SERVER: `http://127.0.0.1:${port}` } }); started.push(p); let said = '', gone = false; p.stdout!.on('data', (d) => { said += d; }); p.stderr!.on('data', (d) => { said += d; }); p.on('exit', () => { gone = true; }); return { p, said: () => said, gone: () => gone }; };
async function open(play = true): Promise<App> {
  // Another game's checks can slow the whole PC, so it's patient, and says how long each opening took.
  const debug = await freePort(), began = Date.now(), a = run(debug);
  for (const end = Date.now() + 60000; ;) {
    try {
      const b = await chromium.connectOverCDP(`http://127.0.0.1:${debug}`, { timeout: 5000 }), page = b.contexts()[0].pages().find((x) => x.url().startsWith('app://'));
      if (page) { page.setDefaultTimeout(15000); page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('request', (r) => { if (!/^(app:|data:|blob:)/.test(r.url())) failures.push(`the page asked for ${r.url()}`); }); await page.waitForFunction(() => /\S/.test(document.getElementById('goal-text')?.textContent ?? '')); console.log(`   opened in ${((Date.now() - began) / 1000).toFixed(1)} s`); if (play) { await page.keyboard.press('Enter'); await page.waitForFunction(() => !document.querySelector('#title')); } /* past the title screen */ return { ...a, page, disconnect: () => b.close() }; }
      await b.close();
    } catch (e) { if (Date.now() > end) throw e; }
    if (Date.now() > end) throw new Error(`the app didn't open: ${a.said()}`); await wait(150);
  }
}
const quit = async (a: App) => { await a.page.click('#settings-key'); await a.page.click('#settings .quit').catch(() => {}); };
try {
  let a = await open();
  check(/Eruption Day/.test(await a.page.title()) && /Pull a chicken/.test((await a.page.textContent('#hint'))!), 'it opens on a new game');
  check(await a.page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__ash' in window) && !('require' in window)), 'with no test scene, and nothing of the PC in reach');
  const fps = await a.page.evaluate<number>('new Promise((r) => { let n = 0; (function f() { n++; requestAnimationFrame(f); })(); setTimeout(() => r(n / 2), 2000); })'); check(fps > 20, `it draws while hidden (${Math.round(fps)} a second)`);
  const box = (await a.page.locator('#canvas').boundingBox())!;
  for (const y of [0.8, 0.8, 0.75, 0.85, 0.7]) { const x = box.x + box.width / 2, from = box.y + box.height * y; await a.page.mouse.move(x, from); await a.page.mouse.down(); for (let k = 1; k < 5; k++) await a.page.mouse.move(x, from - k * 34); await a.page.mouse.up(); await wait(250); }
  await a.page.screenshot({ path: join(shots, 'app-island.png') });
  check(await until(() => game()?.g.inside.chickens > 0, 9000), 'throwing a chicken in reaches the save file by itself');
  await a.page.click('#feedback-key'); await a.page.fill('#feedback textarea', 'A note from the app'); await a.page.click('#feedback .send'); await a.page.getByText('Thank you!').waitFor(); await wait(1800);
  check(readFileSync(join(dir, 'server/feedback.json'), 'utf8').includes('A note from the app'), 'Feedback reaches the server');
  await a.page.click('#settings-key'); check(await a.page.isChecked('[name=full]'), 'full screen is on from the start'); await a.page.screenshot({ path: join(shots, 'app-settings.png') });
  await a.page.click('[name=full]'); await a.page.click('[data-size=big]'); await wait(300); check(JSON.parse(readFileSync(join(data, 'window.json'), 'utf8')).fullscreen === false, 'turning it off is remembered'); await a.page.click('#settings .close');

  const b = run(0); check(await until(b.gone, 40000) && await until(() => a.said().includes('second copy'), 3000) && !a.gone(), 'a second copy closes itself and calls up the first');

  // Quit, straight after something new, and open again at once.
  const time = game().played as number; await quit(a); const pressed = Date.now();
  check(await until(() => a.said().includes('lock released'), 8000), `Quit lets go of the one-copy lock (${Date.now() - pressed} ms)`);
  check(a.said().includes('saved on closing') && game().played > time, `and saves on the way out (${(game().played - time).toFixed(1)} s later than the last look)`); const first = a, atQuit = game();
  a = await open(); check(!a.gone(), `it opens again at once, ${first.gone() ? 'after the old one left' : 'while Windows still holds the old one'}`);
  const back = JSON.parse((await a.page.evaluate(() => localStorage.getItem('eruption-day-new-ash-1')))!); check(JSON.stringify(back.g) === JSON.stringify(atQuit.g) && back.played >= atQuit.played, 'with the game where it was left');
  check(await a.page.evaluate(() => document.documentElement.dataset.text === 'big' && !document.querySelector<HTMLInputElement>('[name=full]')!.checked), 'and the settings');

  // Quit from the title screen, before playing.
  await quit(a); await until(() => a.said().includes('lock released'), 8000); a = await open(false);
  check((await a.page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,Quit', 'the title screen offers Play, Settings, Feedback and Quit'); await wait(900); await a.page.screenshot({ path: join(shots, 'app-title.png') });
  await a.page.click('#title [data-id=quit]').catch(() => {}); check(await until(() => a.said().includes('lock released'), 8000) && game().played >= atQuit.played, 'and Quit there closes it with the save kept'); a = await open();

  // No server: the game plays on, and a note isn't lost.
  server.kill(); await wait(300); await a.page.click('#feedback-key'); await a.page.fill('#feedback textarea', 'Offline note'); await a.page.click('#feedback .send'); await a.page.getByText(/without internet/).waitFor(); check(await a.page.inputValue('#feedback textarea') === 'Offline note', 'without internet it says so and keeps the note'); await a.page.click('#feedback .close');
  await a.page.evaluate(() => window.close()).catch(() => {}); check(await until(() => a.said().includes('lock released'), 8000), 'closing the window lets go of the lock too');

  // Only the save file survives, as on a new PC; then a damaged one.
  await until(a.gone, 30000); const text = readFileSync(join(data, 'save.json'), 'utf8'), kept = game().played as number; rmSync(data, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); mkdirSync(data); writeFileSync(join(data, 'save.json'), text);
  a = await open(); check(JSON.parse((await a.page.evaluate(() => localStorage.getItem('eruption-day-new-ash-1'))) ?? '{"played":-1}').played >= kept, 'the save file alone brings the game back'); await quit(a); await until(a.gone, 30000);
  writeFileSync(join(data, 'save.json'), text.slice(0, 200)); a = await open();
  check(JSON.parse((await a.page.evaluate(() => localStorage.getItem('eruption-day-new-ash-1'))) ?? '{"played":-1}').played >= kept && readdirSync(data).some((f) => f.startsWith('save.broken-')), 'a damaged save file is put aside, and the game still comes back'); await quit(a); await until(a.gone, 30000);
} catch (e) { failures.push((e as Error).message.split('\n')[0]); } finally {
  for (const p of started) if (p.exitCode === null) p.kill(); server.kill(); await wait(500); try { rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { console.log(`left behind: ${dir}`); }
}
console.log(failures.length ? `\nFAILED\n${failures.join('\n')}` : '\nThe app works.'); process.exit(failures.length ? 1 : 0);
