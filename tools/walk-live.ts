/** npm run walk:live: starts the live server on the finished build and tries it in a hidden, muted Chrome, at PC and phone sizes. Notes go to a throwaway folder. */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const out = 'walk-pictures/live/', data = mkdtempSync(join(tmpdir(), 'eruption-day-')), failures: string[] = []; mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, PORT: '0', BUILD_ID: 'abc1234', DATA_DIR: data, FEEDBACK_KEY: 'walk-key' } });
const url = await new Promise<string>((done, fail) => { server.stdout.on('data', (d) => { const m = /http:\/\/localhost:\d+/.exec(String(d)); if (m) done(m[0]); }); server.once('exit', () => fail(new Error('the server stopped'))); });
const check = (who: string, ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who}: ${what}`); };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });

async function walk(who: 'pc' | 'phone') {
  const phone = who === 'phone';
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
  const page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who}: console ${m.text()}`); });
  const picture = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 75 });
  await page.goto(`${url}/?test`); await page.waitForFunction(() => document.getElementById('hint')!.textContent !== ''); await page.waitForTimeout(500);
  await page.keyboard.press('Backquote');
  check(who, await page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__game' in window)), 'no test scene, with ?test in the address or with its key');
  await page.goto(`${url}/systems`); check(who, page.url() === `${url}/` && await page.locator('#erupt').isVisible(), '/systems only opens the game');
  await page.waitForFunction(() => document.getElementById('hint')!.textContent !== ''); await picture('1-start');
  const inside = (id: string) => page.evaluate((id) => { const a = document.getElementById(id)!.getBoundingClientRect(); return a.width >= 44 && a.height >= 44 && a.right <= innerWidth && !['goal', 'ash', 'hint'].some((o) => { const b = document.getElementById(o)!.getBoundingClientRect(); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }); }, id);
  check(who, await inside('feedback-key'), 'the Feedback button is finger-sized and covers nothing');

  // Plant the first farm, so there's something for a stray Space to erupt.
  const spot = await page.locator('#canvas').boundingBox(); const middle = { x: spot!.x + spot!.width / 2, y: spot!.y + spot!.height * (phone ? 0.68 : 0.64) };
  if (phone) await page.touchscreen.tap(middle.x, middle.y); else await page.mouse.click(middle.x, middle.y);
  await page.waitForFunction(() => document.getElementById('ash-count')!.textContent === '0'); await page.waitForTimeout(9000);
  const press = (s: string) => (phone ? page.tap(s) : page.click(s));
  await press('#feedback-key'); await page.locator('#feedback textarea').waitFor();
  check(who, await page.locator('#feedback .send').isDisabled(), "an empty note can't be sent");
  await press('#feedback [data-kind=idea]'); await page.focus('#feedback textarea'); await page.keyboard.type(`More goats please, from ${who}`);
  await page.keyboard.press('Escape'); check(who, !(await page.locator('#feedback').isVisible()), 'Escape closes it');
  await press('#feedback-key'); check(who, await page.inputValue('#feedback textarea') === `More goats please, from ${who}`, 'what was typed is still there, spaces and all'); await picture('2-feedback');
  check(who, await page.evaluate(() => ['climb', 'counts'].every((id) => !!document.getElementById(id)!.hidden)), 'typing never sets off an eruption');
  await context.setOffline(true); await press('#feedback .send'); await page.waitForFunction(() => document.querySelector('#feedback .problem')?.textContent); check(who, (await page.inputValue('#feedback textarea')).length > 0, 'with no connection it says so and keeps the note'); await context.setOffline(false);
  await press('#feedback .send'); await page.getByText('Thank you!').waitFor(); check(who, true, 'a note is sent and thanked for');
  await page.waitForFunction(() => !(document.getElementById('feedback') as HTMLDialogElement).open);
  const shut = await context.newPage(); await shut.goto(`${url}/feedback-inbox`); check(who, !(await shut.content()).includes('More goats'), 'the inbox is shut without the key');
  await shut.fill('[name=key]', 'walk-key'); await shut.click('button'); await shut.getByText(`More goats please, from ${who}`).waitFor();
  const seen = await shut.locator('.note', { hasText: `from ${who}` }).innerText(); check(who, /idea/.test(seen) && /screen: island · goal: Over the treetops · eruptions: 0/.test(seen) && /browser: /.test(seen) && /run: \d+:\d\d played/.test(seen), 'Marz sees it, with what was going on'); await shut.screenshot({ path: `${out}${who}-3-inbox.jpg`, type: 'jpeg', quality: 75 });
}
try { await Promise.all([walk('pc'), walk('phone')]); } catch (e) { failures.push((e as Error).message); }
// The offline try leaves one expected network error in each console.
const real = failures.filter((f) => !/ERR_INTERNET_DISCONNECTED|status of 401/.test(f));
// A busy PC can leave Chrome hanging as it closes; it is stopped when this script ends.
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); const gone = new Promise((r) => server.once('exit', r)); server.kill(); await gone; rmSync(data, { recursive: true, force: true });
console.log(real.length ? `\nFAILED\n${[...new Set(real)].join('\n')}` : '\nEverything passed.'); process.exit(real.length ? 1 : 0);
