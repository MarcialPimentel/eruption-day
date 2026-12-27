/** npm run walk:grow -- [pc|phone] [start|look|skip|away|calm|whole|progress]: plays the packed grow-the-volcano version in a hidden, muted Chrome with real clicks or taps. Pictures go to walk-pictures/grow. Add soft to draw without the graphics card. */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { numbers } from '../src/next/grow/numbers';
import * as R from '../src/next/grow/rules';

const who = process.argv[2] ?? 'pc', part = process.argv[3] ?? 'start', phone = who === 'phone', soft = process.argv.includes('soft'), progress = part === 'progress', out = 'walk-pictures/grow/', failures: string[] = []; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(soft ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: soft ? 1 : 2, isMobile: true, hasTouch: true } : { viewport: progress ? { width: 1920, height: 1080 } : { width: 1280, height: 760 } })).newPage(); page.setDefaultTimeout(7000);
await page.addInitScript('window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();'); page.on('pageerror', (e) => failures.push(`page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`console ${m.text()}`); });
const check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(what); };
const shot = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 80 }), wait = (ms: number) => page.waitForTimeout(ms), tap = async (s: string) => { if (!phone) return page.click(s); await page.tap(s); await wait(120); };
/** On a phone a sheet has to be out before its buttons can be pressed. */
const bring = async (tab: string) => { if (phone && (await page.getAttribute(`[data-tab=${tab}]`, 'aria-selected')) !== 'true') await tap(`[data-tab=${tab}]`); };
const share = () => page.evaluate(() => Math.min(innerHeight, document.getElementById('tray')!.getBoundingClientRect().top) / innerHeight);
/** Words that don't fit their button or box. */
const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#erupt, #tray button:not(#big-key, [role=tab]), #tray .about, #goal-text, #spots > *')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => `${b.closest('[data-row],[data-dig]')?.getAttribute('data-row') ?? ''} ${b.className || b.id || b.tagName}: ${b.textContent}`));
const small = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#tray button, #spots button')].filter((b) => b.offsetWidth && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent));
type Now = R.Game & { show: boolean; log: string[]; played: number; did: string[]; back: { seconds: number } | null };
const g = () => page.evaluate(() => { const { play } = (window as any).__grow; return { ...structuredClone(play.g), show: !!play.show, log: play.log, played: play.played, did: play.did, back: play.back } as Now; });
const jump = (n: string) => page.evaluate((n) => (window as any).__grow.jumpTo(n), n), done = () => page.waitForFunction(() => !(window as any).__grow.play.show, null, { timeout: 40000 }), ready = () => page.waitForFunction(() => '__grow' in window, null, { timeout: 60000 }), hint = () => page.locator('#hint span').innerText();
/** Where the volcano is on the page, to press it. */
const volcano = () => page.evaluate(() => { const b = document.getElementById('stoke')!, was = b.hidden; b.hidden = false; const r = b.getBoundingClientRect(); b.hidden = was; return { x: r.left + r.width / 2, y: r.top + r.height * 0.6 }; });
const press = async (at: { x: number; y: number }) => (phone ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
await page.goto(`file:///${resolve('play/eruption-day-grow.html').replaceAll('\\', '/')}`); await ready(); await wait(600);

if (part === 'start') {
  await shot('1-title'); await page.keyboard.press('Enter'); await wait(900); await shot('2-new');
  check(/volcano/.test(await hint()) && await page.locator('#stoke').isVisible(), 'the first step is to press the volcano, and it is ringed'); check((await page.locator('#rows > div:visible').count()) <= 1 && !(await page.locator('#body').isVisible()) && !(await page.locator('#big-key').isVisible()), 'only chickens are for sale at the start');
  const v = await volcano(); for (let i = 0; i < 10; i++) { await press(v); await wait(60); } const a = await g(); check(a.heat >= 10 && a.did.includes('stoke'), `ten presses on the volcano make Heat (${a.heat.toFixed(1)})`); await wait(300);
  check(/Buy/.test(await hint()), 'then Buy is explained'); await bring('rows'); await tap('[data-row=chicken] .buy'); check((await g()).rows[0] >= 1, 'and a chicken can be bought'); await shot('3-chicken'); await wait(1500); const h = (await g()).heat; await wait(1200); check((await g()).heat > h, 'which makes Heat');
  await page.keyboard.press('Space'); await wait(200); check((await g()).eruptions === 0, 'Space never erupts by accident');
  await jump('Ready to erupt'); await page.evaluate(() => { (window as any).__grow.play.did = ['stoke', 'chicken']; }); await wait(700); check(/Erupt/.test(await hint()) && await page.locator('#erupt.here').isVisible(), 'Erupt is marked when it would reach'); await shot('4-ready');
  await tap('#erupt'); await wait(900); await shot('5-pouring'); if (phone) check((await share()) === 1 && !(await page.locator('#top').isVisible()), 'the eruption has the whole page'); await wait(1600); await shot('6-up'); await done(); await wait(500); await shot('7-news');
  const b = await g(); check(b.broken === 1 && b.eruptions === 1, 'it breaks the dragonfly'); check((await page.locator('#news').innerText()).includes('Coops'), 'and says coops are new');
  await jump('Sand to dig'); await page.evaluate(() => { (window as any).__grow.play.did = ['stoke', 'chicken', 'erupt', 'row']; }); await wait(900); check(/dig/.test(await hint()) && await page.locator('[data-seam=sand].here').isVisible(), 'the sand is marked to dig'); await shot('8-sand');
  const ore = (await g()).ore[0]; await tap('[data-seam=sand]'); check((await g()).ore[0] > ore, 'a press digs sand'); await wait(300); check(/course/.test(await hint()), 'then building is explained'); await bring('body'); await wait(200); await shot('9-build'); await tap('[data-build=tall]'); check((await g()).tall === 1, 'and a course can be built'); await wait(1200); await shot('10-built');
  const ash = (await g()).ash; await tap('[data-rock="0"]'); check((await g()).ash > ash, 'a hot rock gives its Ash'); await bring('dig'); await wait(200); await tap('[data-dig=digger] .buy'); check((await g()).dig[0] >= 1, 'Ash hires a digger'); const o = (await g()).ore[0]; await wait(2500); check((await g()).ore[0] > o, 'who digs by themselves'); await shot('11-digger');
  const before = await g(); await page.reload(); await ready(); await wait(300); const after = await g(); check(after.tall === before.tall && after.broken === before.broken && after.dig[0] === before.dig[0], 'a reload keeps the game'); await shot('12-carry-on'); await page.keyboard.press('Enter'); await wait(300);
  await tap('#settings-key'); await wait(300); await tap('#settings .howto'); await wait(300); check(await page.locator('#howto').isVisible(), 'How to play opens from Settings'); await shot('13-howto'); await tap('#howto .close');
  await tap('#feedback-key'); await wait(300); check(await page.locator('#feedback').isVisible(), 'Feedback opens');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); check(/^Build \S/.test(await page.locator('#feedback .foot small').innerText()), 'it says which build this is'); await tap('#feedback .log'); await wait(200); const log = await page.evaluate(() => navigator.clipboard.readText()); check(/^Build .*\n.*grow the volcano.*\nNow: .*heat/.test(log.replace(/\r/g, '')) && /built course/.test(log), 'and copies the whole game log'); await shot('14-feedback');
  const edge = await page.evaluate(() => { const b = document.getElementById('feedback')!.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); check(edge, 'and all of it fits the page');
  await page.keyboard.press('Escape'); await tap('#settings-key'); await tap('#settings .over'); check((await g()).broken > 0, 'Start over asks first'); await tap('#settings .over'); await wait(300); check((await g()).broken === 0, 'and starts over on the second press');
}
if (part === 'look') {
  await page.keyboard.press('Enter'); for (const [i, m] of ['First coop', 'Sand to dig', 'Rock pile', 'The forge', 'Big One ready', 'Iron peak', 'Biggest volcano'].entries()) {
    await jump(m); if (m === 'Iron peak') await page.evaluate(() => (window as any).__grow.world.night(1)); await wait(1500);
    for (const tab of ['rows', 'body', 'dig']) { if (!(await page.locator(phone ? `[data-tab=${tab}]` : `#${tab}`).isVisible())) continue; await bring(tab); await wait(250); if (phone || tab === 'rows') await shot(`look-${i + 1}-${tab}`); const s = await share(), c = await cut(), few = await small(); check(s >= (phone ? 0.5 : 0.54), `${m}, ${tab}: the volcano has ${Math.round(s * 100)}% of the page`); check(!c.length, `${m}, ${tab}: every word fits ${c.join(' | ')}`); check(!few.length, `${m}, ${tab}: every button is tall enough ${few.join(' | ')}`); if (!phone) break; }
    if (phone) { const on = await page.locator('[role=tab][aria-selected=true]').first(); if (await on.count()) await on.tap(); await wait(300); const s = await share(); check(s >= 0.86, `${m}: and ${Math.round(s * 100)}% with the sheet away`); await shot(`look-${i + 1}-away`); }
    await page.evaluate(() => (window as any).__grow.world.night(0));
  }
  await jump('Big One ready'); await wait(500); await tap('#big-key'); await wait(300); await shot('big-sheet'); check(await page.locator('#big-go').isVisible() && /Magma/.test(await page.locator('#big').innerText()), 'the Big One says what goes, what stays and what it pays');
  const go = await page.locator('#big-go').boundingBox(); await page.mouse.move(go!.x + 40, go!.y + 20); await page.mouse.down(); await wait(600); check((await g()).bigs === 0, 'a short press does nothing'); await shot('big-holding'); await wait(1100); await page.mouse.up(); check((await g()).bigs === 1 && (await g()).show, 'holding it sets off the Big One');
  for (const [i, ms] of [900, 2000, 2200].entries()) { await wait(ms); await shot(`big-${i + 1}`); } await done(); await wait(1500); await shot('big-after'); const b = await g(); check(b.magma > 0 && b.wide === 0 && b.tall === 0 && b.dig[0] > 0, 'it leaves Magma, a sandcastle and the diggers');
  await tap('#magma'); await wait(300); await shot('tree'); check(await page.locator('#tree').isVisible(), 'the Magma tree opens'); await tap('#tree [data-tree=hens]'); check((await g()).tree.includes('hens'), 'and a branch can be grown'); await wait(200); await shot('tree-grown'); await tap('#tree .close');
  await jump('The end'); await wait(700); await shot('end'); check(await page.locator('#ending').isVisible(), 'the end screen shows');
}
if (part === 'away') {
  await page.keyboard.press('Enter'); await jump('Rock pile'); await wait(300); const a = await g(); const want = structuredClone(a) as R.Game; R.pass(want, numbers(), 8 * 3600);
  // Closed for eight hours: the save is eight hours old when it opens again.
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('eruption-day-new-grow-1') ?? 'null'); if (s && !sessionStorage.getItem('went')) { sessionStorage.setItem('went', '1'); s.at -= 8 * 3.6e6; localStorage.setItem('eruption-day-new-grow-1', JSON.stringify(s)); } }); await page.reload(); await ready(); const b = await g(); await page.keyboard.press('Enter'); await wait(500); await shot('away');
  check(Math.abs(b.heat / want.heat - 1) < 0.05 && Math.abs(b.ore[0] / want.ore[0] - 1) < 0.05, `it kept growing and digging while it was closed (${b.heat.toPrecision(3)} Heat, the rules say ${want.heat.toPrecision(3)})`); check(/kept growing/.test(await page.locator('#news').innerText()), `and says so: ${(await page.locator('#news').innerText()).replace(/\s+/g, ' ')}`);
  await tap('#news'); await wait(200); check(!(await page.locator('#news').isVisible()), 'a press puts it away'); const once = await g(); await page.reload(); await ready(); const again = await g(); check(again.heat < once.heat * 1.2 + 1e3, 'the same night is never paid twice');
}
if (part === 'skip') {
  const at = () => page.evaluate(() => { const s = (window as any).__grow.play.show; return s ? s.at / s.seconds : -1; }), spot = phone ? { x: 195, y: 330 } : { x: 400, y: 300 };
  await page.keyboard.press('Enter'); await jump('Ready to erupt'); await wait(400); await tap('#erupt'); await wait(1200); await press(spot); await wait(100); check((await at()) < 0.6 && (await at()) > 0, 'a press never skips a break'); await done(); await wait(400);
  await page.evaluate(() => { const { play } = (window as any).__grow; play.news = []; play.g.rows[0] = 12; play.g.heat = 30; }); await wait(300); const a = await g(); await tap('#erupt'); await wait(1200); await press(spot); await wait(100); const p = await at(); check(p >= 0.8 || p < 0, `a press hurries one that breaks nothing (${p.toFixed(2)})`); await shot('skipped'); await done(); const b = await g(); check(b.eruptions === a.eruptions + 1 && b.broken === a.broken, 'and it still counts');
}
if (part === 'calm') { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await ready(); await page.keyboard.press('Enter'); await jump('Rock pile'); await wait(400); await tap('#erupt'); await wait(2600); await shot('calm'); await done(); check((await g()).eruptions > 0, 'an eruption plays through with calmer effects'); }
if (part === 'whole') {
  // Presses the page's own buttons the way a new player is told to, with the clock hurried on, until everything is broken.
  await page.keyboard.press('Enter'); const until = Date.now() + 240000, N = numbers(); let seen = 0;
  // If the page ever stops answering, say where it was.
  const cdp = await page.context().newCDPSession(page); await cdp.send('Debugger.enable'); let hung = false;
  while (Date.now() < until && !hung && !(await page.locator('#ending').isVisible({ timeout: 5000 }).catch(() => false))) {
    // The page redraws its buttons between these bursts, not inside them, so a button greyed out at the start of a burst stays greyed out for all 40 rounds. GROW_EYES=live presses it anyway and lets the game's own rules refuse: what a person sees, since their screen redraws every frame.
    const turn = page.evaluate((live) => {
      const c = (window as any).__grow, { play, R } = c, press = (s: string) => { const b = document.querySelector<HTMLButtonElement>(s); if (b && (live || (!b.disabled && !b.hidden))) { b.click(); return true; } return false; };
      for (let round = 0; round < 40; round++) {
        if (play.show) { c.step(6); continue; } const { g, N } = play; if (R.isOver(g, N)) return;
        for (const t of N.tree) if (R.canGrow(g, N, t.id)) { document.querySelector<HTMLButtonElement>(`#tree [data-tree=${t.id}]`)!.click(); }
        while (g.bombs.length && press('[data-rock="0"]')) { /* every rock */ }
        if (R.reaches(g, N)) { press('#erupt'); continue; }
        // The Big One, once the volcano is worth a good deal more Magma than the last one paid, and nothing more can be built for now.
        const m = R.nextMaterial(g, N), stuck = m < 0 || !R.opened(g, N, N.materials[m].opens); if (R.canBig(g, N) && (stuck || R.courses(g) >= 20 + 4 * g.bigs) && g.run > 600) { c.bigOne(); continue; }
        for (const s of R.seams(g, N)) for (let i = 0; i < 3; i++) press(`[data-seam=${N.materials[s].id}]`);
        N.materials.forEach((x: { id: string }, i: number) => { if (i === m && R.forged(N, i)) press(`[data-forge=${x.id}]`); });
        if (R.canBuild(g, N)) { const why = R.held(g, N); press(`[data-build=${why === 'crater' || (why !== 'walls' && g.wide <= g.tall) ? 'wide' : 'tall'}]`); continue; }
        for (let k = N.diggers.length - 1; k >= 0; k--) press(`[data-dig=${N.diggers[k].id}] .buy`);
        // Heat is held back for the forge once the volcano is hot enough to forge the next course.
        const saving = m >= 0 && R.forged(N, m) && R.opened(g, N, N.materials[m].opens) && g.ore[R.seamOf(N, m)] >= R.recipe(g, N, m).ore; let did = false;
        if (!saving || R.cold(g, N, m) || g.heat > R.recipe(g, N, m).heat * 40) for (let k = N.rows.length - 1; k >= 0; k--) if (R.most(g, N, 'rows', k) >= 1 && (k > 0 || g.rows[0] < R.sizeOf(g, N) * 1.5)) { did = press(`[data-row=${N.rows[k].id}] .buy`) || did; }
        if (R.canErupt(g, N) && g.age > R.settle(g, N) && R.ashFor(g, N) >= 1 && R.held(g, N) !== 'heat') { press('#erupt'); continue; }
        for (let i = 0; i < 5; i++) c.stoke(); c.step(did ? 8 : 40);
      }
    }, process.env.GROW_EYES === 'live').then(() => true);
    if (!(await Promise.race([turn, new Promise<boolean>((r) => setTimeout(() => r(false), 20000))]))) { hung = true; cdp.once('Debugger.paused', (p) => console.log(`The page stopped answering in:\n${p.callFrames.slice(0, 8).map((x) => `  ${x.functionName || '(top)'} at ${x.location.lineNumber}:${x.location.columnNumber}`).join('\n')}`)); await cdp.send('Debugger.pause'); await new Promise((r) => setTimeout(r, 3000)); check(false, 'the page keeps answering'); await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]); process.exit(1); }
    await wait(15);
    const now = await g(); if (now.broken + now.bigs * 100 !== seen) { seen = now.broken + now.bigs * 100; console.log(`  ${(now.played / 60).toFixed(0)} min: ${now.broken} broken, ${now.bigs} Big Ones, ${now.wide} wide ${now.tall} tall, ${now.eruptions} eruptions`); }
  }
  const end = await g(); check(await page.locator('#ending').isVisible(), `reaches the end after ${(end.played / 3600).toFixed(1)} hours of the game's own time, ${end.eruptions} eruptions, ${end.bigs} Big Ones, ${end.broken} of ${N.sky.length} broken`); await shot('whole'); console.log(end.log.filter((l) => /BROKE|BIG ONE/.test(l)).join('\n'));
}
if (progress) {
  // The pictures for docs/progress: the title, normal play and the best moment, with no test panel showing.
  await page.addStyleTag({ content: '#test-scene-key { display: none !important; }' }); await shot('progress-title'); await page.keyboard.press('Enter'); await jump('Sand to dig'); await wait(1500); await shot('progress-sandcastle'); await jump('The forge'); await wait(1800); await shot('progress-play');
  if (!phone) { await jump('Iron peak'); await wait(1800); await shot('progress-iron'); await tap('#erupt'); await wait(3300); await shot('progress-erupting'); await done(); await jump('Biggest volcano'); await wait(2000); await shot('progress-late'); }
}
await browser.close(); console.log(failures.length ? `FAILED:\n- ${failures.join('\n- ')}` : 'Everything passed.'); process.exit(failures.length ? 1 : 0);
