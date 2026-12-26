/** npm run walk:big -- [pc|phone] [start|big|look|calm|whole]: plays the packed front page (the Big One) in a hidden, muted Chrome with real clicks or taps. Pictures go to walk-pictures/big. */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { WAYS, pick, work } from '../sim/big/player';
import { numbers } from '../src/next/big/numbers';
import * as R from '../src/next/big/rules';

const who = process.argv[2] ?? 'pc', part = process.argv[3] ?? 'start', phone = who === 'phone', out = 'walk-pictures/big/', failures: string[] = []; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } })).newPage(); page.setDefaultTimeout(15000);
await page.addInitScript('window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();'); page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`console ${m.text()}`); });
const check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
const shot = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 80 }), tap = async (s: string) => { if (!phone) return page.click(s); await page.tap(s); await page.waitForTimeout(120); }, wait = (ms: number) => page.waitForTimeout(ms);
/** On a phone a shop or your people have to be out before their buttons can be pressed. */
const bring = async (tab: string) => { if (phone && (await page.getAttribute(`[data-tab=${tab}]`, 'aria-selected')) !== 'true') await tap(`[data-tab=${tab}]`); };
const press = async (s: string) => { const thing = /data-thing=(\w+)/.exec(s)?.[1]; if (thing) await bring((await page.getAttribute(`[data-thing=${thing}]`, 'data-coin'))!); if (/data-job/.test(s)) await bring('people'); if (phone && /data-tab=(\w+)/.test(s)) await bring(/data-tab=(\w+)/.exec(s)![1]); else await tap(s); };
/** The share of the page the volcano has: everything above the tray. */
const share = () => page.evaluate(() => Math.min(innerHeight, document.getElementById('tray')!.getBoundingClientRect().top) / innerHeight);
/** Shop cards whose words don't fit. */
const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#steps button')].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).map((b) => b.dataset.thing));
const g = () => page.evaluate(() => { const { play } = (window as any).__big; return { ...structuredClone(play.g), show: !!play.show, log: play.log as string[], played: play.played as number }; });
const fast = (x: number) => page.evaluate((x) => { (window as any).__big.play.speed = x; }, x), jump = (n: string) => page.evaluate((n) => (window as any).__big.jumpTo(n), n);
await page.goto(`file:///${resolve('play/eruption-day-new.html').replaceAll('\\', '/')}`); await page.waitForFunction(() => '__big' in window); await wait(600);

if (part === 'start') {
  await shot('1-title'); await page.keyboard.press('Enter'); await wait(900); await shot('2-new');
  check((await g()).ash === 10 && await page.locator('#erupt').isDisabled(), 'starts with 10 Ash and nothing to erupt');
  if (phone) { check(await page.locator('[data-tab=ash].here').isVisible() && !(await page.locator('#hint').isVisible()) && !(await page.locator('#steps').isVisible()), 'the shop starts shut, and its tab is marked without a word'); await press('[data-tab=ash]'); check(await page.locator('[data-thing=chickens].here').isVisible(), 'a tap brings out the shop, with the Coop marked'); await page.touchscreen.tap(195, 330); await wait(200); check(!(await page.locator('#steps').isVisible()), 'a tap on the volcano puts it away'); await tap('[data-tab=ash]'); await tap('[data-tab=ash]'); check(!(await page.locator('#steps').isVisible()), 'and so does the same tab'); }
  await press('[data-thing=chickens]'); check((await g()).homes.chickens === 1 && (await g()).ash === 0, 'the Ash buys a coop'); await wait(9000); await shot('3-pile');
  const n = (await g()).pile.chickens; check(n > 7 && n < 13, `chickens pile up by themselves (${n.toFixed(1)})`);
  await page.keyboard.press('Space'); await wait(200); check((await g()).eruptions === 0, 'Space never erupts by accident');
  await press('#erupt'); await wait(700); await shot('4-pouring'); await wait(1600); await shot('5-erupting'); if (phone) check((await share()) === 1 && !(await page.locator('#top').isVisible()) && !(await page.locator('#settings-key').isVisible()) && await page.locator('#climb').isVisible(), 'the eruption has the whole page, with only its height at the edge'); check((await g()).pile.chickens > 1, 'the coop keeps going during the eruption');
  await page.waitForFunction(() => !(window as any).__big.play.show); await wait(1500); const a = await g(); check(a.ash >= 8 && a.ash <= 14, `Ash comes back for what went up (${a.ash})`);
  const coops = a.homes.chickens; await fast(4); await wait(9000); await fast(1); await press('#erupt'); await page.waitForFunction(() => !(window as any).__big.play.show); await wait(400); await shot('6-news'); check((await g()).broken >= 1, 'a bigger pile breaks the seagull'); await wait(1000);
  const b = await page.locator('[data-thing=chickens]').boundingBox(); if (phone) { await press('[data-thing=chickens]'); await press('[data-thing=chickens]'); } else { await page.mouse.move(b!.x + 30, b!.y + 30); await page.mouse.down(); await wait(900); await page.mouse.up(); } check((await g()).homes.chickens >= coops + 2, 'more coops, by holding or tapping again'); await wait(800); await shot('7-shop');
  if (phone) await press('[data-tab=people]'); check(await page.locator('[data-job=dig] .plus').isVisible() && (await g()).jobs.herd === 2, 'two people join and start out herding');
  await press('[data-job=dig] .plus'); await fast(8); await wait(2500); await fast(1); const dug = await g(); check(dug.jobs.dig === 1 && dug.jobs.herd === 1 && dug.stone > 10, `one digs, and Stone comes in (${dug.stone.toFixed(0)})`); await shot('8-jobs');
  await jump('Machines'); await wait(300); await press('[data-tab=stone]'); await press('[data-thing=sieve]'); check((await g()).machines.sieve === 1 && await page.locator('#big-key').isHidden(), 'Stone buys a machine, and the Big One is not there yet');
  await press('#settings-key'); await wait(300); await shot('9-settings'); await press('#settings .over'); check((await g()).broken > 0, 'Start over asks first'); await press('#settings .close'); await wait(200);
  const before = await g(); await page.reload(); await page.waitForFunction(() => '__big' in window); const after = await g(); check(after.homes.chickens === before.homes.chickens && after.broken === before.broken && after.jobs.dig === before.jobs.dig, 'a reload keeps the game'); await page.keyboard.press('Enter'); await wait(300); await press('#settings-key'); await press('#settings .over'); await press('#settings .over'); await wait(300); check((await g()).broken === 0 && (await g()).ash === 10, 'and starts over on the second press');
}
if (part === 'big') {
  await page.keyboard.press('Enter'); await jump('First Big One'); await wait(900); await shot('big-1-ready'); if (phone) check((await share()) >= 0.7, `the volcano has ${Math.round((await share()) * 100)}% of the page with the button there`);
  const a = await g(); await press('#big-key'); await wait(400); await shot('big-2-card'); check(await page.locator('#big').isVisible() && (await g()).bigs === 0, 'the button only opens what goes in and what stays'); if (phone) check((await share()) >= 0.5, `the volcano has ${Math.round((await share()) * 100)}% with it open`);
  console.log(`   ${(await page.locator('#big').innerText()).replace(/\n+/g, ' ')}`);
  const fits = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#big div, #big button')].filter((x) => x.scrollWidth > x.clientWidth + 1 || x.getBoundingClientRect().right > innerWidth).length); check(!fits, 'and all of it fits');
  await press('#big-go'); await wait(500); check((await g()).bigs === 0, 'a tap on Hold does nothing'); await page.keyboard.press('Space'); await wait(200); check((await g()).bigs === 0 && (await g()).eruptions === a.eruptions, 'nor does the Space bar');
  const b = (await page.locator('#big-go').boundingBox())!, at = { x: b.x + b.width / 2, y: b.y + b.height / 2 }, cdp = await page.context().newCDPSession(page), down = async () => { if (phone) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] }); else { await page.mouse.move(at.x, at.y); await page.mouse.down(); } }, up = async () => { if (phone) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.mouse.up(); };
  await down(); await wait(600); await shot('big-3-holding'); await up(); await wait(700); check((await g()).bigs === 0, 'letting go early calms it');
  await down(); await page.waitForFunction(() => (window as any).__big.play.g.bigs === 1, null, { timeout: 6000 }); await up(); check(true, 'holding it does it'); await wait(900); await shot('big-4-going-in'); await wait(1300); await shot('big-5-nearly-in'); await wait(2200); await shot('big-6-up'); if (phone) check((await share()) === 1 && !(await page.locator('#top').isVisible()), 'nothing is over the eruption'); await wait(2600); await shot('big-7-top');
  await page.waitForFunction(() => !(window as any).__big.play.show, null, { timeout: 25000 }); await wait(700); await shot('big-8-after'); const c = await g(); console.log(`   ${c.log.filter((l: string) => /BIG|BROKE/.test(l)).slice(-3).join(' | ')}`);
  check(c.homes.chickens === 1 && !c.homes.goats && !c.huts && !c.machines.feeder && c.ash < 60 && c.stone < 60, 'one coop is left, and nothing else'); check(c.magma >= 2 && c.guests === a.guests && c.broken >= a.broken && Object.values(c.jobs as Record<string, number>).reduce((x, y) => x + y, 0) === c.broken * 2 + c.guests, `the people, the sky and ${c.magma} Magma stay`);
  await press('[data-tab=magma]'); await wait(400); await shot('big-9-mountain'); const cards = await page.locator('#steps button:not([hidden])').count(); check(cards > 0 && cards <= 4, `${cards} things to choose from for the mountain`); await press('[data-thing=embers]'); check((await g()).gifts.embers === 1, 'one is bought, and it is there for good');
  const before = await g(); await page.reload(); await page.waitForFunction(() => '__big' in window); await wait(500); const after = await g(); check(after.bigs === 1 && after.left.length === before.left.length && after.gifts.embers === 1 && after.guests === before.guests && after.magma === before.magma, 'a reload keeps all of it'); await page.keyboard.press('Enter');
  await jump('Second run'); await wait(1200); await shot('big-10-second'); await press('[data-tab=ash]'); await wait(300); await shot('big-11-shop'); check(await page.locator('[data-thing=pianos]').isVisible(), 'pianos can be built'); check(await page.locator('#big-key').isDisabled(), 'the next Big One waits for the old flag');
  // Closed in the middle of the show, it is all still there.
  await jump('First Big One'); await wait(200); await page.evaluate(() => (window as any).__big.bigOne()); await wait(1500); const mid = await g(); await page.reload(); await page.waitForFunction(() => '__big' in window); const paid = await g(); check(paid.bigs === 1 && paid.magma > mid.magma, 'closing the page in the middle still pays the Magma');
}
if (part === 'calm') {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await page.waitForFunction(() => '__big' in window); await page.keyboard.press('Enter'); await jump('First Big One'); await wait(500); await page.evaluate(() => (window as any).__big.bigOne()); await wait(1200); await shot('calm-1'); await wait(2600); await shot('calm-2');
  await page.waitForFunction(() => !(window as any).__big.play.show, null, { timeout: 25000 }); check((await g()).bigs === 1, 'a Big One plays through with calmer effects');
}
if (part === 'look') {
  await page.keyboard.press('Enter'); for (const [i, m] of ['First people', 'Second run', 'Cows', 'Biggest piles'].entries()) { await jump(m); await page.evaluate((i) => (window as any).__big.world.night(i === 2 ? 1 : 0), i); await wait(1500); await shot(`look-${i + 1}`);
    if (phone) { const s = await share(); check(s >= 0.7, `${m}: the volcano has ${Math.round(s * 100)}% of the page`); for (const t of ['ash', 'people', 'stone', 'magma']) if (await page.locator(`[data-tab=${t}]`).isVisible()) { await press(`[data-tab=${t}]`); await wait(400); if (i === 2) await shot(`look-3-${t}`); const o = await share(); check(o >= 0.5, `${m}: and ${Math.round(o * 100)}% with ${t} out`); const c = await cut(); check(!c.length, `${m}: every word fits in ${t} ${c}`); } await tap('#buy-tabs [aria-selected=true]'); }
    const seen = await page.evaluate(() => ({ locked: document.querySelectorAll('#steps .shut:not([hidden])').length, goal: document.querySelector('#goal-text span')!.textContent!, note: document.getElementById('erupt-note')!.textContent!, small: [...document.querySelectorAll<HTMLElement>('#tray button')].filter((b) => b.offsetWidth && b.getBoundingClientRect().height < 43.5).length }));
    check(seen.locked <= 1 && !/ of |ready/i.test(seen.goal) && !/goes/.test(seen.note) && !seen.small, `${m}: one locked card at most, only the target's height, and every button tall enough (${JSON.stringify(seen)})`); }
  const cost = await page.evaluate(() => (window as any).__big.world.cost()); await press('#erupt'); await wait(600); await shot('look-5-pouring'); let top = 0; for (let i = 0; i < 12; i++) { await wait(300); top = Math.max(top, await page.evaluate(() => (window as any).__big.world.cost().triangles)); if (i === 4) await shot('look-6-erupting'); }
  const fps = await page.evaluate(() => new Promise<number>((d) => { let n = 0; const t = performance.now(), f = () => (++n && performance.now() - t < 2000 ? requestAnimationFrame(f) : d(n / 2)); f(); })); console.log(`${who}: biggest piles ${cost.draws} draws, ${cost.triangles} triangles; erupting ${top}; ${fps} frames a second here`);
  const over = await cut(); check(!over.length, `every word fits in the shop ${over}`);
  await jump('The end'); await wait(500); await shot('look-7-end'); check(await page.locator('#ending').isVisible(), 'the end screen shows');
}
if (part === 'whole') {
  // Chooses like the simulator's thoughtful player and presses the page’s own buttons, at 20 times speed.
  const N = numbers(); await page.keyboard.press('Enter'); await fast(20); const until = Date.now() + 95000; let last = 0;
  while (Date.now() < until && !(await page.locator('#ending').isVisible())) {
    const now = await g(), me = WAYS[0], want = (['ash', 'stone', 'magma'] as const).map((c) => pick(now, N, me, c)).find((t) => t && R.canBuy(now, N, t)), jobs = work(now, N, me), short = R.jobsOf(N).find((j) => now.jobs[j] < jobs[j]);
    if (short) await page.evaluate((j) => document.querySelector<HTMLElement>(`[data-job=${j}] .plus`)!.click(), short);
    else if (want) await page.evaluate((t) => document.querySelector<HTMLElement>(`[data-thing=${t}]`)!.click(), want);
    else if (!now.show && R.canErupt(now, N) && (now.played - last > 30 || R.heightOf(now, N) >= R.next(now, N)!.height)) { last = now.played; await page.evaluate(() => document.getElementById('erupt')!.click()); } else await wait(60);
  }
  const end = await g(); check(await page.locator('#ending').isVisible(), `reaches the end in ${(end.played / 60).toFixed(1)} minutes, ${end.eruptions} eruptions, ${end.broken} broken`); await shot('end'); console.log(end.log.filter((l: string) => /BROKE/.test(l)).join('\n'));
}
await browser.close(); console.log(failures.length ? `FAILED:\n- ${failures.join('\n- ')}` : 'Everything passed.'); process.exit(failures.length ? 1 : 0);
