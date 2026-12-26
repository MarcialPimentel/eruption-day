/** npm run walk:chain -- [pc|phone] [start|look|skip|steady|calm|away|whole|progress]: plays the packed one-chain version in a hidden, muted Chrome with real clicks or taps. Pictures go to walk-pictures/chain. Add soft to draw without the graphics card. */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { numbers } from '../src/next/chain/numbers';
import * as R from '../src/next/chain/rules';
import { numbers as base } from '../src/next/numbers';

const who = process.argv[2] ?? 'pc', part = process.argv[3] ?? 'start', phone = who === 'phone', soft = process.argv.includes('soft'), progress = part === 'progress', out = 'walk-pictures/chain/', failures: string[] = []; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(soft ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: soft ? 1 : 2, isMobile: true, hasTouch: true } : { viewport: progress ? { width: 1920, height: 1080 } : { width: 1280, height: 760 } })).newPage(); page.setDefaultTimeout(7000);
await page.addInitScript('window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();'); page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`console ${m.text()}`); });
const check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
const shot = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 80 }), wait = (ms: number) => page.waitForTimeout(ms), tap = async (s: string) => { if (!phone) return page.click(s); await page.tap(s); await wait(120); };
/** On a phone the list or the gifts have to be out before their buttons can be pressed. */
const bring = async (tab: string) => { if (phone && (await page.getAttribute(`[data-tab=${tab}]`, 'aria-selected')) !== 'true') await tap(`[data-tab=${tab}]`); };
const buy = async (id: string) => { await bring('rows'); await tap(`[data-row=${id}] .buy`); }, share = () => page.evaluate(() => Math.min(innerHeight, document.getElementById('tray')!.getBoundingClientRect().top) / innerHeight);
/** Words that don't fit their button or box. */
const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#erupt, #rows button, #gifts button, #rows small, #gifts small, #rows .about, #goal-text')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => `${b.closest('[data-row],[data-gift]')?.getAttribute('data-row') ?? ''} ${b.className || b.id || b.tagName}: ${b.textContent}`));
const small = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#tray button')].filter((b) => b.offsetWidth && b.getBoundingClientRect().height < 43.5).length);
type Now = R.Game & { show: boolean; log: string[]; played: number; did: string[]; back: { seconds: number } | null };
const g = () => page.evaluate(() => { const { play } = (window as any).__chain; return { ...structuredClone(play.g), show: !!play.show, log: play.log, played: play.played, did: play.did, back: play.back } as Now; });
const jump = (n: string) => page.evaluate((n) => (window as any).__chain.jumpTo(n), n), done = () => page.waitForFunction(() => !(window as any).__chain.play.show, null, { timeout: 40000 }), ready = () => page.waitForFunction(() => '__chain' in window, null, { timeout: 60000 }), hint = () => page.locator('#hint span').innerText();
await page.goto(`file:///${resolve('play/eruption-day-chain.html').replaceAll('\\', '/')}`); await ready(); await wait(600);

if (part === 'start') {
  await shot('1-title'); await page.keyboard.press('Enter'); await wait(900); await shot('2-new');
  check(/Buy/.test(await hint()) && await page.locator('[data-row=chicken] .buy.here').isVisible(), 'the first step marks Buy'); check((await page.locator('#rows > div:visible').count()) === 1, 'only chickens are for sale');
  await buy('chicken'); const a = await g(); check(a.rows[0] === 5 && a.heat < 10, 'one press buys every chicken you can pay for'); await wait(3000); check((await g()).heat > 5, 'and they make Heat');
  await page.keyboard.press('Space'); await wait(200); check((await g()).eruptions === 0, 'Space never erupts by accident'); await wait(4000); await buy('chicken'); await shot('3-chickens'); check((await g()).rows[0] > 5, 'the Heat buys more');
  await jump('Ready to erupt'); await page.evaluate(() => { (window as any).__chain.play.did = ['chicken', 'more']; }); await wait(700); check(/Erupt/.test(await hint()) && await page.locator('#erupt.here').isVisible(), 'the bar is full, and Erupt is marked'); await shot('4-ready');
  await tap('#erupt'); await wait(900); await shot('5-pouring'); if (phone) check((await share()) === 1 && !(await page.locator('#top').isVisible()), 'the eruption has the whole page'); await wait(1600); await shot('6-up'); await done(); await wait(500); await shot('7-news');
  const b = await g(); check(b.broken === 1 && b.eruptions === 1 && Math.abs(b.rows[0] - numbers().start.rows) < 40, 'it breaks the treetops and starts again with a few chickens'); check((await page.locator('#news').innerText()).includes('New: Coop'), 'and says a coop is new');
  await jump('First coop'); await page.evaluate(() => { (window as any).__chain.play.did = ['chicken', 'more', 'erupt']; }); await wait(500); check(/make chickens/.test(await hint()) && await page.locator('[data-row=coop] .buy.here').isVisible(), 'the coop is explained and marked'); await shot('8-coop'); await buy('coop'); await wait(500); check((await g()).rows[1] >= 1 && (await g()).did.includes('row'), 'and one can be bought'); const n = (await g()).rows[0]; await wait(1500); check((await g()).rows[0] > n, 'and it makes chickens'); await shot('9-chain');
  const before = await g(); await page.reload(); await ready(); await wait(300); const after = await g(); check(after.rows[1] === before.rows[1] && after.broken === before.broken && after.rows[0] >= before.rows[0] - 1e-6, 'a reload keeps the game'); await shot('10-carry-on'); await page.keyboard.press('Enter'); await wait(300);
  await tap('#settings-key'); await wait(300); await shot('11-settings'); await tap('#settings .howto'); await wait(300); check(await page.locator('#howto').isVisible(), 'How to play opens from Settings'); await shot('12-howto'); await tap('#howto .close');
  await tap('#feedback-key'); await wait(300); check(await page.locator('#feedback').isVisible(), 'Feedback opens');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); check(/^Build \S/.test(await page.locator('#feedback .foot small').innerText()), 'it says which build this is'); await tap('#feedback .log'); await wait(200); const log = await page.evaluate(() => navigator.clipboard.readText()); check(/^Build .*\n.*one chain.*\nNow: .*heat/.test(log.replace(/\r/g, '')) && /bought/.test(log), 'and copies the whole game log'); await shot('13-feedback');
  const edge = await page.evaluate(() => { const b = document.getElementById('feedback')!.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); check(edge, 'and all of it fits the page');
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) }, configurable: true }); }); await tap('#feedback .log'); await wait(200); check((await page.inputValue('#feedback .by-hand')).includes('one chain'), 'where copying is not allowed, it shows the log to copy by hand'); await page.keyboard.press('Escape'); await tap('#settings-key'); await tap('#settings .over'); check((await g()).broken > 0, 'Start over asks first'); await tap('#settings .over'); await wait(300); check((await g()).broken === 0, 'and starts over on the second press');
}
if (part === 'look') {
  await page.keyboard.press('Enter'); for (const [i, m] of ['First coop', 'Four rows', 'First packed row', 'The Moon', 'Almost a black hole', 'Biggest heaps'].entries()) {
    await jump(m); if (m === 'The Moon') await page.evaluate(() => (window as any).__chain.world.night(1)); await wait(1300); await bring('rows'); await shot(`look-${i + 1}`); const s = await share(), c = await cut(), few = await small(); check(s >= 0.58, `${m}: the volcano has ${Math.round(s * 100)}% of the page with the list out`); check(!c.length, `${m}: every word fits ${c.join(' | ')}`); check(!few, `${m}: every button is tall enough`);
    if (phone && i > 1) { await bring('gifts'); await wait(250); await shot(`look-${i + 1}-gifts`); const c = await cut(); check(!c.length, `${m}: every gift fits ${c.join(' | ')}`); await tap('[data-tab=gifts]'); await wait(300); const s = await share(); check(s >= 0.88, `${m}: and ${Math.round(s * 100)}% with it away`); if (i === 3) await shot('look-4-away'); await page.touchscreen.tap(195, 330); } await page.evaluate(() => (window as any).__chain.world.night(0));
  }
  const text = page.evaluate(() => document.querySelectorAll('#packed .ic').length); check((await text) === 10, 'ten packed rows are shown, without buttons');
  await tap('#erupt'); for (const [i, ms] of [900, 1300, 1100, 900].entries()) { await wait(ms); await shot(`erupt-${i + 1}`); } await done(); await wait(400);
  await page.evaluate(() => { const c = (window as any).__chain; c.jumpTo('Biggest heaps'); c.play.shapes = true; }); await wait(700); await shot('shapes'); await jump('The end'); await wait(700); await shot('end'); check(await page.locator('#ending').isVisible(), 'the end screen shows');
}
if (part === 'away') {
  await page.keyboard.press('Enter'); await jump('Four rows'); await wait(300); const a = await g(); const want = structuredClone(a) as R.Game; R.pass(want, numbers(), 8 * 3600);
  // Closed for eight hours: the save is eight hours old when it opens again.
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('eruption-day-new-chain-1') ?? 'null'); if (s && !sessionStorage.getItem('went')) { sessionStorage.setItem('went', '1'); s.at -= 8 * 3.6e6; localStorage.setItem('eruption-day-new-chain-1', JSON.stringify(s)); } }); await page.reload(); await ready(); const b = await g(); await page.keyboard.press('Enter'); await wait(500); await shot('away');
  check(Math.abs(b.heat / want.heat - 1) < 0.05, `it kept growing while it was closed (${b.heat.toPrecision(3)} Heat, the rules say ${want.heat.toPrecision(3)})`); check(/kept growing/.test(await page.locator('#news').innerText()), `and says so: ${(await page.locator('#news').innerText()).replace(/\s+/g, ' ')}`);
  await tap('#news'); await wait(200); check(!(await page.locator('#news').isVisible()), 'a press puts it away'); const once = await g(); await page.reload(); await ready(); const again = await g(); check(again.heat < once.heat * 1.2 + 1e3, 'the same night is never paid twice');
}
if (part === 'skip') {
  const press = () => (phone ? page.touchscreen.tap(195, 330) : page.mouse.click(400, 300)), at = () => page.evaluate(() => { const s = (window as any).__chain.play.show; return s ? s.at / s.seconds : -1; });
  await page.keyboard.press('Enter'); await jump('Ready to erupt'); await wait(400); await tap('#erupt'); await wait(1200); await press(); await wait(100); check((await at()) < 0.6 && (await at()) > 0, 'a press never skips a break'); await done(); await wait(400);
  await page.evaluate(() => { const { play, R } = (window as any).__chain; play.news = []; play.g.rows[R.bottom(play.g, play.N)] = 400; }); await wait(300); const a = await g(); await tap('#erupt'); await wait(1200); await press(); await wait(100); const p = await at(); check(p >= 0.8 || p < 0, `a press hurries one that breaks nothing (${p.toFixed(2)})`); await shot('skipped'); await done(); const b = await g(); check(b.ash > a.ash && b.eruptions === a.eruptions + 1 && b.broken === a.broken, 'and its Ash is kept'); if (phone) { await wait(300); check((await page.getAttribute('[data-tab=rows]', 'aria-selected')) === 'true', 'and the list is still out'); }
}
if (part === 'steady') {
  // The top boxes stay put whatever the numbers say, at every window and text size.
  await page.keyboard.press('Enter'); await jump('Four rows');
  for (const width of phone ? [390, 360] : [1280, 1000, 800]) for (const size of ['usual', 'big', 'bigger']) {
    await page.setViewportSize({ width, height: phone ? 780 : 760 }); await page.evaluate(([s, zoom]) => { const e = document.documentElement; e.dataset.text = String(s); e.style.setProperty('--text', String(zoom)); }, [size, size === 'usual' ? 1 : base().settings[size as 'big' | 'bigger']]); await wait(250); const seen = new Set<string>(); let over = '';
    for (const [heat, chickens, ash] of [[7, 3, 1], [999, 88, 999], [1900, 1990, 1020], [2000, 2000, 2000], [88.8e6, 88.8e6, 8880], [240000, 15300, 20], [99.9e15, 88.8e15, 88800], [8.88e30, 8.88e27, 9000], ...[6, 9, 12, 15, 18, 21, 24, 27, 30, 33].map((e) => [88.8 * 10 ** e, 88.8 * 10 ** e, 88800])]) {
      const at = await page.evaluate(([heat, chickens, ash]) => new Promise<{ at: string; over: string }>((done) => { const { play, R } = (window as any).__chain; play.g.ash = ash; play.g.heat = heat; play.g.rows[0] = chickens / R.rate(play.g, play.N, 0); requestAnimationFrame(() => requestAnimationFrame(() => { play.g.heat = heat; const box = (id: string) => document.getElementById(id)!.getBoundingClientRect(), h = box('heat'), a = box('ash'), o = box('goal'), f = box('feedback-key'); done({ at: [h.width, a.left, a.top, a.width, o.left, o.top, o.width].map(Math.round).join(' '), over: a.right > f.left && a.bottom > f.top && a.top < f.bottom ? 'Ash runs under Feedback' : '' }); })); }), [heat, chickens, ash]);
      seen.add(at.at); over ||= at.over;
    }
    await shot(`steady-${width}-${size}`); check(seen.size === 1, `${width} wide, ${size} text: the top boxes never move ${seen.size > 1 ? [...seen].join(' | ') : ''}`); check(!over, `${width} wide, ${size} text: nothing overlaps ${over}`);
  }
}
if (part === 'calm') { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await ready(); await page.keyboard.press('Enter'); await jump('The Moon'); await wait(400); await tap('#erupt'); await wait(2600); await shot('calm'); await done(); check((await g()).eruptions > 0, 'an eruption plays through with calmer effects'); }
if (part === 'whole') {
  // Presses the page's own buttons the way a new player is told to, with the clock hurried on, until everything is broken.
  await page.keyboard.press('Enter'); const until = Date.now() + 100000; let last = 0; const N = numbers();
  while (Date.now() < until && !(await page.locator('#ending').isVisible())) last = await page.evaluate((last) => {
    const c = (window as any).__chain, { play, R } = c, press = (s: string) => { const b = document.querySelector<HTMLButtonElement>(s); if (b && !b.disabled) { b.click(); return true; } return false; };
    if (play.show) { c.step(6); return last; } const { g, N } = play, lo = R.bottom(g, N), hi = R.open(g, N), t = R.next(g, N);
    for (let k = lo; k < hi && k < g.reached; k++) if (R.canGive(g, N, k)) { press(`[data-gift=${N.rows[k].id}] .${g.keep[k] < g.breed[k] / 2 ? 'keep' : 'breed'}`); return last; }
    if (t && R.reaches(g, N)) { press('#erupt'); return g.age; } if (g.eruptions && R.canErupt(g, N) && R.ashFor(N, R.pile(g, N)) > g.ash + 12 + g.broken * 14 && g.age > 1200) { press('#erupt'); return 0; }
    let did = false; for (let k = hi - 1; k >= lo; k--) if (R.most(g, N, k) >= 1) { did = press(`[data-row=${N.rows[k].id}] .buy`); break; } for (let k = lo; k < hi; k++) if (R.canSpeed(g, N, k) && g.heat > R.fastPrice(g, N, k) * 4) press(`[data-row=${N.rows[k].id}] .fast`);
    c.step(did ? 10 : 90); return last;
  }, last).then(async (x) => { await wait(20); return x; });
  const end = await g(); check(await page.locator('#ending').isVisible(), `reaches the end after ${(end.played / 3600).toFixed(1)} hours of the game's own time, ${end.eruptions} eruptions, ${end.broken} of ${N.sky.length} broken`); await shot('whole'); console.log(end.log.filter((l) => /BROKE/.test(l)).join('\n'));
}
if (progress) {
  // The pictures for docs/progress: the title, normal play and the best moment, with no test panel showing.
  await page.addStyleTag({ content: '#test-scene-key { display: none !important; }' }); await shot('progress-title'); await page.keyboard.press('Enter'); await jump('First packed row'); await wait(1500); await shot('progress-play'); if (!phone) { await tap('#erupt'); await wait(3300); await shot('progress-erupting'); await done(); await jump('Almost a black hole'); await wait(1500); await shot('progress-late'); }
}
await browser.close(); console.log(failures.length ? `FAILED:\n- ${failures.join('\n- ')}` : 'Everything passed.'); process.exit(failures.length ? 1 : 0);
