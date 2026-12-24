/**
 * npm run walk:ash -- [pc|phone] [start|miss|sling|end|whole]: plays the packed front page in a hidden, muted Chrome with real mouse or touch input.
 * It reads the game to see what's ready, but every action goes through the screen. Parts run side by side.
 */
import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const file = resolve('play/eruption-day-new.html'), shots = resolve('walk-pictures/ash'), failures: string[] = []; statSync(file); mkdirSync(shots, { recursive: true });
type P = { x: number; y: number };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });

async function walk(who: 'pc' | 'phone', part: string) {
  const phone = who === 'phone', check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who} ${part}: ${what}`); };
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
  const page = await context.newPage(), cdp = await context.newCDPSession(page); page.setDefaultTimeout(20000); await page.addInitScript('window.__name = (f) => f');
  page.on('pageerror', (e) => failures.push(`${who} ${part}: page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who} ${part}: console ${m.text()}`); });
  const open = async () => { await page.goto(`file:///${file.replaceAll('\\', '/')}`); await page.waitForFunction(() => '__ash' in window); await page.waitForTimeout(500); };
  const picture = (name: string) => page.screenshot({ path: `${shots}/${who}-${part}-${name}.png` });
  const see = () => page.evaluate(() => {
    const { play, R, eye, PILE, empty } = (window as any).__ash, { g, N } = play, spot = (v: P & { z: number }) => eye.spot(v), at = R.newest(g, N);
    return { g: structuredClone(g), show: !!play.show, rain: !!play.fall, over: R.isOver(g, N), pile: spot({ ...PILE, y: 0.5 }), crater: spot({ x: 0, y: 6.6, z: -9.6 }), sling: !!N.things[at].sling, thing: at, enough: g.ash >= N.things[at].ash, loose: play.loose.map((l: any) => spot({ x: l.x, y: 0.3, z: l.z })), air: play.flying.length, empty: empty(), heat: R.heat(g, N), hint: document.getElementById('hint')!.textContent, high: eye.size().h, misses: play.round.missed, played: play.played };
  });
  /** A real press, a path, and a let-go while still moving. */
  const drag = async (path: P[], steps = 4) => {
    const all = path.flatMap((p, i) => (i ? Array.from({ length: steps }, (_, k) => ({ x: path[i - 1].x + ((p.x - path[i - 1].x) * (k + 1)) / steps, y: path[i - 1].y + ((p.y - path[i - 1].y) * (k + 1)) / steps })) : [p]));
    // Each touch carries the moment a real finger would have made it, 16 ms apart, however busy this PC is. So a slow phone is tried too: the game has to go by the finger.
    if (phone) { const from = Date.now() / 1000, send = (type: string, i: number, p?: P) => cdp.send('Input.dispatchTouchEvent', { type: type as never, touchPoints: p ? [p] : [], timestamp: from + i * 0.016 }); await Promise.all([send('touchStart', 0, all[0]), ...all.slice(1).map((p, i) => send('touchMove', i + 1, p)), send('touchEnd', all.length)]); return; }
    await page.mouse.move(all[0].x, all[0].y); await page.mouse.down(); for (const p of all.slice(1)) await page.mouse.move(p.x, p.y); await page.mouse.up();
  };
  /** Erupt pulses, so Chrome never calls it still: press where it is. */
  const press = (sel: string) => (phone ? page.tap(sel, { force: true }) : page.click(sel, { force: true }));
  const toss = async (side = 0) => {
    const s = await see(), from = s.enough ? s.pile : s.loose[0]; if (!from) return false;
    if (s.sling) await drag([from, { x: from.x - side, y: from.y + s.high * 0.2 }]);
    else await drag([from, { x: from.x + (s.crater.x - from.x) * 0.4 + side, y: from.y + (s.crater.y - from.y) * 0.4 }]);
    return true;
  };
  const speed = (n: number) => page.evaluate((n) => { (window as any).__ash.play.speed = n; }, n), jump = async (name: string) => { await page.evaluate((n) => (window as any).__ash.jumpTo(n), name); await page.waitForTimeout(500); };
  const home = () => page.waitForFunction(() => { const { play } = (window as any).__ash; return !play.show && !play.fall; }, null, { timeout: 40000 });
  await open();
  if (part === 'start') {
    await picture('0-title'); check(/ash/i.test((await page.textContent('#title .blurb'))!), 'the title says what you do'); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
    const s = await see(); check(/Pull a chicken/.test(s.hint!), 'a new player is told to pull a chicken'); check(await page.locator('#erupt').isDisabled(), 'there is nothing to erupt yet'); await picture('1-start');
    // Held in the hand, on the way.
    if (!phone) { await page.mouse.move(s.pile.x, s.pile.y); await page.mouse.down(); await page.mouse.move(s.pile.x + 40, s.pile.y - 90, { steps: 4 }); await page.waitForTimeout(120); await picture('2-hand'); await page.waitForTimeout(150); await page.mouse.up(); check((await see()).g.ash === 10, 'letting go without a flick costs nothing'); }
    await toss(); await page.waitForTimeout(350); await picture('3-flying'); await page.waitForTimeout(900); check((await see()).heat === 1, 'one flick up puts a chicken in');
    for (let i = 0; i < 9; i++) { await toss(i % 3 ? 6 : -6); await page.waitForTimeout(120); } await page.waitForTimeout(1200);
    const full = await see(); check(full.heat === 10 && full.empty, `all ten went in (heat ${full.heat})`); check(/Erupt/.test(full.hint!), 'and the hint says to erupt'); await picture('4-hot');
    check((await page.locator('#steps button:enabled').count()) === 0, 'no upgrade can be bought during a round');
    await press('#erupt'); await page.waitForTimeout(1500); await picture('5-climb'); await page.waitForTimeout(1500); await picture('6-break'); await page.waitForFunction(() => !!(window as any).__ash.play.fall); await page.waitForTimeout(1100); await picture('7-ashfall'); await home(); await page.waitForTimeout(200);
    const after = await see(); check(after.g.broken === 1 && after.g.ash > 10, `the seagull broke, and more ash came back (${after.g.ash})`); check(await page.locator('#news').isVisible(), 'with news of it'); await picture('8-calm');
    await press('#steps [data-trunk=fire]'); await page.waitForTimeout(300); const paid = await see(); check(paid.g.bought.fire === 1 && paid.g.ash < after.g.ash, 'an upgrade is bought with one press, and the pile pays');
    await page.reload(); await page.waitForFunction(() => '__ash' in window); await page.waitForTimeout(400); check(/Carry on/.test((await page.textContent('#title'))!), 'a returning player can carry on'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); const back = await see(); check(back.g.bought.fire === 1 && back.g.ash === paid.g.ash && back.g.broken === 1, 'and everything is where it was');
    const keys = await page.evaluate(() => Object.keys(localStorage)); check(!keys.includes('eruption-day-new-1'), "the village version's save is never written");
    const inside = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#steps button, #erupt, #feedback-key, #settings-key')].filter((e) => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.bottom > innerHeight || b.height < 44 || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.id || e.dataset.trunk)); check(!inside.length, `every button fits the screen (${inside.join()})`);
  }
  if (part === 'miss') {
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    for (let i = 0; i < 3; i++) { await toss(150 * (i % 2 ? 1 : -1) * (phone ? 0.7 : 1)); await page.waitForTimeout(500); } await page.waitForTimeout(500); await picture('1-bounce'); await page.waitForTimeout(1500);
    const s = await see(); check(s.misses === 3 && s.loose.length === 3 && s.heat === 0, `three wide throws miss and roll back (${s.misses}, ${s.loose.length})`); check(/Flick straight/.test(s.hint!), 'and then the hint says how'); await picture('2-rolled');
    await page.evaluate(() => { (window as any).__ash.play.g.ash = 0; }); await toss(); await page.waitForTimeout(1300); const t = await see(); check(t.heat === 1 && t.loose.length === 2, 'one that rolled back can be thrown again');
    // Carried all the way and let go.
    await drag([t.loose[0], t.crater], 12); await page.waitForTimeout(1200); check((await see()).heat === 2, 'or carried to the crater and dropped in');
    await page.reload(); await page.waitForFunction(() => '__ash' in window); await page.waitForTimeout(300); check((await see()).loose.length === 1, 'what lies on the beach is saved');
  }
  if (part === 'sling') {
    await page.keyboard.press('Enter'); await page.waitForTimeout(600); await jump('The slingshot'); await picture('1-first'); const s = await see(); check(/pull back/.test(s.hint!), `the hint says how (${s.hint})`);
    if (!phone) { await page.mouse.move(s.pile.x, s.pile.y); await page.mouse.down(); await page.mouse.move(s.pile.x - 20, s.pile.y + s.high * 0.19, { steps: 6 }); await page.waitForTimeout(150); await picture('2-pulled'); await page.mouse.up(); } else await toss(10);
    await page.waitForTimeout(600); await picture('3-flying'); await page.waitForTimeout(900); check((await see()).g.inside.pianos === 1, 'a piano goes in'); await page.waitForTimeout(3500); await picture('4-helpers'); const h = await see(); check(h.g.inside.chickens > 0 && h.g.inside.goats > 0, `helpers throw theirs in (${h.g.inside.chickens}, ${h.g.inside.goats})`);
    await toss(180); await page.waitForTimeout(2600); check((await see()).loose.length === 1, 'a bad shot rolls back');
    await jump('Three pianos at once'); await toss(); await page.waitForTimeout(500); await picture('5-three'); await page.waitForTimeout(1300); check((await see()).g.inside.pianos >= 2, 'the longer pull throws three');
    await jump('Goats'); await toss(); await page.waitForTimeout(400); await picture('6-goats'); await jump('Cows, and two helpers'); await page.evaluate(() => (window as any).__ash.world.night(1)); await page.waitForTimeout(300); await picture('7-night');
  }
  if (part === 'end') {
    await page.keyboard.press('Enter'); await page.waitForTimeout(600); await jump('Breaks four at once'); await press('#erupt'); await page.waitForTimeout(4200); await picture('1-four'); await home(); await page.waitForTimeout(400); check((await see()).g.broken >= 4, 'one big eruption breaks everything it passes'); await picture('2-news');
    await jump('About to break the jet'); await press('#erupt'); await page.waitForTimeout(5200); await picture('3-jet'); await home(); await page.waitForTimeout(400); check(await page.locator('#ending').isVisible(), 'the jet is the end'); await picture('4-end');
    await press('#ending .log'); await page.waitForTimeout(200); await press('#ending .again'); await press('#ending .again'); await page.waitForTimeout(400); const s = await see(); check(s.g.broken === 0 && s.g.ash === 10, 'and it can start over');
    await press('#settings-key'); await page.locator('#settings').waitFor(); await picture('5-settings'); await press('#settings .close'); await press('#feedback-key'); await page.locator('#feedback textarea').waitFor(); await page.keyboard.press('Escape'); check(!(await page.locator('#feedback').isVisible()), 'settings and feedback open and close');
  }
  if (part === 'whole') {
    await page.keyboard.press('Enter'); await page.waitForTimeout(500); await speed(4); const began = Date.now(), order = ['fire', 'ash', 'village']; let turn = 0;
    while (Date.now() - began < 400000) {
      const s = await see(); if (s.over && !s.show) break;
      if (s.show || s.rain) { await page.waitForTimeout(100); continue; }
      if (s.heat === 0 && !s.air) { for (let i = 0; i < 3; i++) { const b = page.locator(`#steps [data-trunk=${order[(turn + i) % 3]}]`); if (await b.isEnabled()) { await b.click(); turn++; break; } } }
      if ((s.enough || s.loose.length) && (await toss(Math.random() * 30 - 15))) { await page.waitForTimeout(40); continue; }
      if (s.air) { await page.waitForTimeout(60); continue; }
      if (await page.locator('#erupt').isEnabled()) await press('#erupt'); await page.waitForTimeout(60);
    }
    const s = await see(); check(s.over, `a whole game can be played to the end (${s.g.eruptions} eruptions)`); await page.waitForTimeout(500); await picture('end'); console.log(await page.evaluate(() => (window as any).__ash.play.log.join('\n')));
  }
  await context.close();
}
const [who, only] = process.argv.slice(2), parts = only ? [only] : ['start', 'miss', 'sling', 'end'];
const jobs = (who && who !== 'all' ? [who] : ['pc', 'phone']).flatMap((w) => parts.map((p) => [w as 'pc' | 'phone', p] as const));
// Three at a time, so frames stay quick enough for a flick to be a flick.
await Promise.all([0, 1, 2].map(async (n) => { for (let i = n; i < jobs.length; i += 3) try { await walk(...jobs[i]); } catch (e) { failures.push(`${jobs[i].join(' ')}: ${(e as Error).message.split('\n')[0]}`); } }));
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
console.log(failures.length ? `\nFAILED\n${[...new Set(failures)].join('\n')}` : '\nEverything passed.'); process.exit(failures.length ? 1 : 0);
