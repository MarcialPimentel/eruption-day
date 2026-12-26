/**
 * npm run walk:front -- [phone|pc]: plays the front page from start to finish on the finished live build, with real taps (or clicks), through the live server on this PC.
 * The live build has no test scene, so it reads the player's own save to decide, like a thoughtful player, and only touches what's on the screen. The page is told that more time has passed between frames, up to the tenth of a second it accepts.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { OTHERS, pick, work } from '../sim/coop/player';
import { numbers } from '../src/next/coop/numbers';
import * as R from '../src/next/coop/rules';

const who = process.argv[2] ?? 'phone', phone = who === 'phone', out = 'walk-pictures/front/', data = mkdtempSync(join(tmpdir(), 'eruption-day-')), failures: string[] = []; mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, PORT: '0', BUILD_ID: 'abc1234', DATA_DIR: data, FEEDBACK_KEY: 'walk-key' } });
const url = await new Promise<string>((done, fail) => { server.stdout.on('data', (d) => { const m = /http:\/\/localhost:\d+/.exec(String(d)); if (m) done(m[0]); }); server.once('exit', () => fail(new Error('the server stopped'))); });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const check = (ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
try {
  const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 660 } /* iPhone Safari with its bars showing */, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } })).newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`console ${m.text()}`); });
  await page.addInitScript('window.__name = (f) => f; { const real = requestAnimationFrame.bind(window); let was = 0, told = 0; window.__quick = false; window.requestAnimationFrame = (f) => real((now) => { if (now !== was) { told += window.__quick ? 100 : Math.min(100, now - was); was = now; } f(told); }); }');
  const press = (s: string) => (phone ? page.tap(s) : page.click(s)), shot = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 80 }), quick = (on: boolean) => page.evaluate((on) => { (window as any).__quick = on; }, on);
  /** The save, freshly written the way the page does as it closes, and what's on the screen. */
  const see = () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage.getItem('eruption-day-new-people-1')!); return { ...s, step: document.getElementById('hint')!.hidden ? '' : document.getElementById('hint')!.dataset.step!, words: document.querySelector('#hint span')!.textContent!, busy: !document.getElementById('climb')!.hidden || (document.getElementById('erupt') as HTMLButtonElement).disabled, over: !document.getElementById('ending')!.hidden, away: document.body.classList.contains('away'), tab: document.querySelector('#buy-tabs [aria-selected=true]')?.getAttribute('data-tab') ?? (innerWidth < 760 ? '' : 'ash') }; });
  const N = numbers(), me = OTHERS.find((p) => p.name.startsWith('Mixes'))!, steps = new Map<string, string>(); await page.goto(url); await page.waitForSelector('#title'); await page.waitForTimeout(800); await shot('1-title'); await press('#title [data-id=play]'); await page.waitForTimeout(600); await shot('2-start'); await quick(true);
  let last = 0, broken = 0, over = false; const until = Date.now() + Number(process.argv[3] ?? 540) * 1000, broke: string[] = [];
  while (Date.now() < until) {
    const s = await see(), g = { ...s.g, broken: s.g.sky.length } as R.Game; over = s.over; if (over) break;
    if (s.step && !steps.has(s.step)) { steps.set(s.step, s.words); await shot(`step-${steps.size}-${s.step}`); }
    if (g.broken > broken) { broken = g.broken; broke.push(`${Math.floor(s.played / 60)}:${String(Math.floor(s.played % 60)).padStart(2, '0')} ${s.g.sky.at(-1)}`); if (broken === 4 || broken === 9) await shot(`broken-${broken}`); }
    if (broken >= N.sky.length) { await page.waitForTimeout(100); continue; } // the last one: the save has it before the eruption has finished showing
    if (s.away) { await page.waitForTimeout(80); continue; } // on a phone the menus make way for the eruption
    const want = (['ash', 'stone', 'magma'] as const).map((c) => pick(g, N, me, c)).find((t) => t && R.canBuy(g, N, t)), jobs = work(g, N, me), short = R.jobsOf(N).find((j) => g.jobs[j] < jobs[j]);
    if (short) { if (phone && s.tab !== 'people') await press('[data-tab=people]'); await press(`[data-job=${short}] .plus`).catch(() => {}); }
    else if (want) { const coin = R.coinOf(N, want); if (s.tab !== coin) await press(`[data-tab=${coin}]`); await press(`[data-thing=${want}]`).catch(() => {}); } // it can be a moment before the Ash has landed
    else if (!s.busy && R.canErupt(g, N) && (s.played - last > 30 || R.heightOf(g, N) >= R.next(g, N)!.height)) { last = s.played; await press('#erupt').catch(() => {}); if (g.eruptions === 20) { await page.waitForTimeout(600); await shot('erupting'); } } else await page.waitForTimeout(80);
  }
  await quick(false); const end = await see(); await page.waitForTimeout(500); await shot('3-end'); check(over, `plays to the end by ${phone ? 'tapping' : 'clicking'}: ${(end.played / 60).toFixed(1)} minutes of game time, ${end.g.eruptions} eruptions, ${end.g.sky.length} of ${N.sky.length} broken`); console.log(`  ${broke.join('\n  ')}\nFirst steps seen:\n  ${[...steps].map(([id, w]) => `${id}: ${w}`).join('\n  ')}`);
  if (over) {
    check(!(await page.locator('#ending .log').count()), 'the end has no run log button'); await press('#ending .tell'); await page.locator('#feedback textarea').fill('Finished it'); await press('#feedback .send'); await page.getByText('Thank you!').waitFor(); check(true, 'and Tell us sends a note'); await page.waitForTimeout(1800);
    await press('#ending .again'); await press('#ending .again'); await page.waitForTimeout(400); const again = await see(); check(again.g.eruptions === 0 && (phone ? await page.locator('[data-tab=ash].here').isVisible() : again.step === 'chickens'), 'Start over begins again, first steps too');
  }
} catch (e) { failures.push((e as Error).message.split('\n').slice(0, 4).join(' ')); }
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); const gone = new Promise((r) => server.once('exit', r)); server.kill(); await gone; rmSync(data, { recursive: true, force: true });
console.log(failures.length ? `\nFAILED\n${[...new Set(failures)].join('\n')}` : '\nEverything passed.'); process.exit(failures.length ? 1 : 0);
