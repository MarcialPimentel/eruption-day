/** npm run walk:hotter -- [pc|phone] [start|look|away|calm|whole|progress]: plays the packed Hotter in a hidden, muted Chrome with real clicks or taps. Pictures go to walk-pictures/hotter. Add soft to draw without the graphics card. */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { numbers } from '../src/next/hotter/numbers';
import * as R from '../src/next/hotter/rules';

const who = process.argv[2] ?? 'pc', part = process.argv[3] ?? 'start', phone = who === 'phone', soft = process.argv.includes('soft'), progress = part === 'progress', out = 'walk-pictures/hotter/', failures: string[] = []; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(soft ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: soft ? 1 : 2, isMobile: true, hasTouch: true } : { viewport: progress ? { width: 1920, height: 1080 } : { width: 1280, height: 760 } })).newPage(); page.setDefaultTimeout(7000);
await page.addInitScript('window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();'); page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`console ${m.text()}`); });
const check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
const shot = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 80 }), wait = (ms: number) => page.waitForTimeout(ms), tap = async (s: string) => { if (!phone) return page.click(s); await page.tap(s); await wait(120); };
/** On a phone a sheet has to be out before its buttons can be pressed. */
const bring = async (tab: string) => { if (phone && (await page.getAttribute(`[data-tab=${tab}]`, 'aria-selected')) !== 'true') await tap(`[data-tab=${tab}]`); };
const share = () => page.evaluate(() => Math.min(innerHeight, document.getElementById('tray')!.getBoundingClientRect().top) / innerHeight);
/** Words that don't fit their button or box. */
const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#erupt, #tray button:not([role=tab]), #tray .about, #goal-text, #spots > *')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => `${b.closest('[data-dig]')?.getAttribute('data-dig') ?? ''} ${b.className || b.id || b.tagName}: ${b.textContent}`));
const small = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#tray button, #spots button')].filter((b) => b.offsetWidth && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent));
type Now = R.Game & { show: boolean; log: string[]; played: number; did: string[]; back: { seconds: number } | null };
const g = () => page.evaluate(() => { const { play } = (window as any).__hotter; return { ...structuredClone(play.g), show: !!play.show, log: play.log, played: play.played, did: play.did, back: play.back } as Now; });
const jump = (n: string) => page.evaluate((n) => (window as any).__hotter.jumpTo(n), n), done = () => page.waitForFunction(() => !(window as any).__hotter.play.show, null, { timeout: 40000 }), ready = () => page.waitForFunction(() => '__hotter' in window, null, { timeout: 60000 }), hint = () => page.locator('#hint span').innerText();
/** Where the volcano is on the page, to press it. */
const volcano = () => page.evaluate(() => { const b = document.getElementById('stoke')!, was = b.hidden; b.hidden = false; const r = b.getBoundingClientRect(); b.hidden = was; return { x: r.left + r.width / 2, y: r.top + r.height * 0.6 }; });
const press = async (at: { x: number; y: number }) => (phone ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
await page.goto(`file:///${resolve('play/eruption-day-hotter.html').replaceAll('\\', '/')}`); await ready(); await wait(600);

/** Hold the button that sets it off, for real. */
const hold = async (ms: number) => { const b = (await page.locator('#big-go').boundingBox())!; await page.mouse.move(b.x + 40, b.y + 20); await page.mouse.down(); await wait(ms); await page.mouse.up(); };
/** Plays one mountain with real presses on the page's own buttons, a little faster than a person would, until the next thing in the sky is broken. */
async function climb(most: number) {
  const until = Date.now() + most, from = (await g()).broken; let v = await volcano(), did = new Set<string>();
  // The page redraws its buttons once a frame, so a press can find one greyed out since it was looked at. A person just tries the next thing.
  const go = async (what: string, tab: string, b: string) => { await bring(tab); try { await (phone ? page.tap(b, { timeout: 600 }) : page.click(b, { timeout: 600 })); did.add(what); } catch { /* greyed out */ } await wait(30); };
  while (Date.now() < until) {
    const s = await page.evaluate(() => { const { play, R } = (window as any).__hotter, { g, N } = play, on = (q: string) => { const b = document.querySelector<HTMLButtonElement>(q); return !!b && !b.disabled && !b.closest('[hidden]'); }; return { build: on('[data-build]'), forge: on('[data-forge]'), next: on('#road .next'), more: on('#road .more'), hire: on('[data-dig=digger] .buy'), ready: R.reaches(g, N) && R.canErupt(g, N), seams: R.seams(g, N).map((m: number) => N.materials[m].id) as string[], need: R.next(g, N).need as number, heat: g.heat, holds: R.holds(g, N) }; });
    if (s.ready) { await tap('#erupt'); await wait(250); await hold(1500); const now = await g(); return { did, ok: now.broken === from + 1 }; }
    if (s.hire) await go('hire', 'dig', '[data-dig=digger] .buy'); else if (s.build) await go('build', 'body', '[data-build]'); else if (s.forge) await go('forge', 'body', '[data-forge]'); else if (s.next) await go('fuel', 'road', '#road .next'); else if (s.more && s.heat < s.need / 3) await go('fuel', 'road', '#road .more');
    else { for (const m of s.seams) if (await page.locator(`[data-seam=${m}]`).isVisible()) { for (let i = 0; i < 3; i++) await tap(`[data-seam=${m}]`); did.add('dig'); } if (Date.now() % 7 === 0) v = await volcano(); if (s.heat < s.holds) for (let i = 0; i < 3; i++) await press(v); await page.evaluate(() => (window as any).__hotter.step(9)); }
  }
  return { did, ok: false };
}
if (part === 'start') {
  await shot('1-title'); await page.keyboard.press('Enter'); await wait(900); await shot('2-new');
  check(/volcano/.test(await hint()) && await page.locator('#stoke').isVisible(), 'the first step is to press the volcano, and it is ringed'); check(!(await page.locator('#body').isVisible()) && !(await page.locator('#erupt').isVisible()) && !(await page.locator('#dig').isVisible()), 'only the road is there at the start');
  const v = await volcano(); for (let i = 0; i < 11; i++) { await press(v); await wait(60); } const a = await g(); check(a.heat >= 10 && a.did.includes('stoke'), `presses on the volcano make Heat (${a.heat.toFixed(1)})`); await wait(300); check(/hay/.test(await hint()) && await page.locator('#road .next.here').isVisible(), 'then hay is explained, and marked');
  await tap('#road .next'); check((await g()).fuel === 0, 'and it can be sent up the road'); await wait(1200); await shot('3-hay'); const h = (await g()).heat; await wait(1200); check((await g()).heat > h, 'where it burns'); check(/dig/.test(await hint()) && await page.locator('[data-seam=sand].here').isVisible(), 'then the sand is marked to dig');
  const b4 = await g(); await page.keyboard.press('Space'); await wait(200); check((await g()).eruptions === b4.eruptions, 'Space never erupts by accident');
  let c = await climb(phone ? 110000 : 50000); check(c.ok && ['dig', 'build', 'fuel'].every((x) => c.did.has(x)), `the first mountain is dug, built, heated and thrown with real presses (${((await g()).played / 60).toFixed(1)} minutes of game time)`); await wait(700); await shot('4-charging'); await wait(4300); await shot('5-lava'); await wait(2800); await shot('6-buried'); await done(); await wait(500); await shot('7-after');
  check(/Iron/.test(await page.locator('#news').innerText()) && /Ash/.test(await page.locator('#news').innerText()), 'and it says what it left'); check((await g()).courses === 0 && (await g()).old[0] > 0, 'the old mountain is under the new one'); await tap('#news').catch(() => {}); await wait(300); check(/digger/.test(await hint()), 'then the Ash it left is explained');
  c = await climb(phone ? 110000 : 50000); check(c.ok && c.did.has('hire'), `the second mountain starts with a digger and breaks the next thing (${((await g()).played / 60).toFixed(1)} minutes)`); await wait(5200); await shot('8-second-lava'); await done(); await wait(500); await shot('9-third-mountain');
  const before = await g(); await page.reload(); await ready(); await wait(300); const after = await g(); check(after.broken === 2 && after.broken === before.broken && after.dig[0] === before.dig[0] && after.magma === before.magma, 'a reload keeps the game'); await shot('10-carry-on'); await page.keyboard.press('Enter'); await wait(300);
  await tap('#settings-key'); await wait(300); await tap('#settings .howto'); await wait(300); check(await page.locator('#howto').isVisible(), 'How to play opens from Settings'); await shot('11-howto'); await tap('#howto .close');
  await tap('#feedback-key'); await wait(300); await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); await tap('#feedback .log'); await wait(200); const log = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, ''); check(/Hotter/.test(log) && /Now: .*heat/.test(log) && /ERUPTED/.test(log) && !/undefined|NaN/.test(log), 'Feedback copies the whole game log'); await shot('12-feedback');
  const edge = await page.evaluate(() => { const b = document.getElementById('feedback')!.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); check(edge, 'and all of it fits the page');
  await page.keyboard.press('Escape'); await tap('#settings-key'); await tap('#settings .over'); check((await g()).broken > 0, 'Start over asks first'); await tap('#settings .over'); await wait(300); check((await g()).broken === 0, 'and starts over on the second press');
}
if (part === 'look') {
  await page.keyboard.press('Enter'); for (const [i, m] of ['After the first eruption', 'A forge choice', 'Before the station', 'Before the Moon', 'A late mountain', 'Before the last eruption'].entries()) {
    await jump(m); if (m === 'Before the Moon') await page.evaluate(() => (window as any).__hotter.world.night(1)); await wait(1400);
    for (const tab of ['road', 'body', 'dig']) { if (!(await page.locator(phone ? `[data-tab=${tab}]` : `#${tab}`).isVisible())) continue; await bring(tab); await wait(250); if (phone || tab === 'road') await shot(`look-${i + 1}-${tab}`); const s = await share(), c = await cut(), few = await small(); check(s >= (phone ? 0.5 : 0.54), `${m}, ${tab}: the volcano has ${Math.round(s * 100)}% of the page`); check(!c.length, `${m}, ${tab}: every word fits ${c.join(' | ')}`); check(!few.length, `${m}, ${tab}: every button is tall enough ${few.join(' | ')}`); if (!phone) break; }
    if (phone) { const on = page.locator('#tabs [aria-selected=true]').first(); if (await on.count()) await on.tap(); await wait(300); const s = await share(); check(s >= 0.86, `${m}: and ${Math.round(s * 100)}% with the sheet away`); await shot(`look-${i + 1}-away`); }
    await page.evaluate(() => (window as any).__hotter.world.night(0));
  }
  await jump('Before the station'); await wait(500); await tap('#erupt'); await wait(300); await shot('erupt-sheet'); const words = await page.locator('#big').innerText(), pays = await page.evaluate(() => { const { play, R } = (window as any).__hotter; return [R.ashFor(play.g, play.N), R.magmaFor(play.g, play.N)]; }); check(/Lost/.test(words) && /Stays/.test(words) && /Ash/.test(words) && /Magma/.test(words), 'the screen before it says what is lost, what it leaves and what stays');
  const a = await g(); await hold(500); check((await g()).eruptions === a.eruptions, 'a short press does nothing'); await hold(1500); const b = await g(); check(b.eruptions === a.eruptions + 1 && b.show, 'holding it erupts'); check(b.ash - a.ash >= pays[0] && b.magma - a.magma >= pays[1], 'and it pays at least what the screen said'); if (phone) check((await share()) === 1, 'the eruption has the whole page'); await done(); await wait(900);
  await tap('#magma'); await wait(300); await shot('tree'); check(await page.locator('#tree').isVisible(), 'the Magma tree opens'); const had = (await g()).tree.length; await page.locator('#tree section button:not([disabled])').first().click(); check((await g()).tree.length === had + 1, 'and a branch can be grown'); await tap('#tree .close');
  await jump('Before the last eruption'); await wait(400); await tap('#erupt'); await wait(250); await hold(1500); await wait(5500); await shot('last'); await done(); await wait(900); await shot('end'); check(await page.locator('#ending').isVisible(), 'breaking Jupiter ends the game, with an ending'); check(!(await page.locator('#gauge').isVisible()), 'and nothing left to press but the ending');
}
if (part === 'away') {
  await page.keyboard.press('Enter'); await jump('Iron from the plane'); await page.evaluate(() => { (window as any).__hotter.play.g.heat = 0; }); await wait(300); const a = await g(); const want = structuredClone(a) as R.Game; R.away(want, numbers(), 8 * 3600);
  // Closed for eight hours: the save is eight hours old when it opens again.
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('eruption-day-new-hotter-1') ?? 'null'); if (s && !sessionStorage.getItem('went')) { sessionStorage.setItem('went', '1'); s.at -= 8 * 3.6e6; localStorage.setItem('eruption-day-new-hotter-1', JSON.stringify(s)); } }); await page.reload(); await ready(); const b = await g(); await page.keyboard.press('Enter'); await wait(500); await shot('away');
  check(Math.abs(b.heat / want.heat - 1) < 0.05 && Math.abs(b.ore[3] / want.ore[3] - 1) < 0.05, `it kept burning and digging while it was closed (${b.heat.toPrecision(3)} Heat, the rules say ${want.heat.toPrecision(3)})`); check(/kept going/.test(await page.locator('#news').innerText()), `and says so: ${(await page.locator('#news').innerText()).replace(/\s+/g, ' ')}`);
  await tap('#news'); await wait(200); check(!(await page.locator('#news').isVisible()), 'a press puts it away');
}
if (part === 'calm') { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await ready(); await page.keyboard.press('Enter'); await jump('Before the first eruption'); await wait(400); await tap('#erupt'); await wait(250); await hold(1500); await wait(5500); await shot('calm'); await done(); check((await g()).eruptions > 0, 'an eruption plays through with calmer effects'); }
if (part === 'whole') {
  // Presses the page's own buttons, with the clock hurried on, from a heap of sand to the ending.
  await page.keyboard.press('Enter'); const until = Date.now() + 150000; let seen = 0;
  while (Date.now() < until && !(await page.locator('#ending').isVisible())) {
    await page.evaluate(() => {
      const c = (window as any).__hotter, { play, R } = c, press = (s: string) => { const b = document.querySelector<HTMLButtonElement>(s); if (b && !b.hidden) b.click(); };
      for (let round = 0; round < 8; round++ /* the buttons are redrawn once a frame, so a longer burst would press greyed-out ones */) {
        if (play.show) { c.step(6); continue; } const { g, N } = play; if (R.isOver(g, N)) return;
        for (const t of N.tree) if (R.canGrow(g, N, t.id)) document.querySelector<HTMLButtonElement>(`#tree [data-tree=${t.id}]`)!.click();
        if (R.reaches(g, N) && R.canErupt(g, N)) { c.erupt(); continue; }
        for (const d of [...N.diggers].reverse()) press(`[data-dig=${d.id}] .buy`); for (const s of R.seams(g, N)) for (let i = 0; i < 3; i++) press(`[data-seam=${N.materials[s].id}]`);
        press('[data-forge]'); press('[data-build]'); const t = R.next(g, N), up = R.offered(g, N); if (up >= 0 && R.mostFuel(g, N, up) > 0) press('#road .next'); else if (g.heat < t.need / 3 || g.on < 3) press('#road .more');
        for (let i = 0; i < 3; i++) c.stoke(); c.step(1.5);
      }
    }); await wait(15); const now = await g(); if (now.eruptions !== seen) { seen = now.eruptions; console.log(`  ${(now.played / 60).toFixed(0)} min: ${now.broken} broken, ${now.eruptions} eruptions, ${now.dig.join('/')} diggers`); }
  }
  const end = await g(); check(await page.locator('#ending').isVisible(), `reaches the ending after ${(end.played / 60).toFixed(0)} minutes of game time and ${end.eruptions} eruptions, ${end.broken} of ${numbers().sky.length} broken`); await wait(500); await shot('whole');
}
if (progress) {
  // The pictures for docs/progress, with no test panel showing.
  await page.addStyleTag({ content: '#test-scene-key { display: none !important; }' }); await shot('progress-title'); await page.keyboard.press('Enter'); const fresh = () => page.evaluate(() => { (window as any).__hotter.play.did = ['stoke', 'fuel', 'dig', 'build', 'hotter', 'erupt', 'digger', 'tree', 'forge', 'leave']; });
  await fresh(); await jump('Before the station'); await wait(1800); await shot('progress-play'); await tap('#erupt'); await wait(250); await hold(1500); await wait(3000); await shot('progress-erupting'); await page.waitForFunction(() => { const s = (window as any).__hotter.play.show; return s && s.at / s.seconds > 0.63; }); await shot('progress-lava'); await done(); await wait(1500); await shot('progress-buried');
  await jump('A late mountain'); await wait(9000); await shot('progress-late');
}
await browser.close(); console.log(failures.length ? `FAILED:\n- ${failures.join('\n- ')}` : 'Everything passed.'); process.exit(failures.length ? 1 : 0);
