/** npm run walk:live -- [versions|scene]: starts the live server on the finished build and tries every version and the test scene in a hidden, muted Chrome, at PC and phone sizes. Notes go to a throwaway folder. */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { VERSIONS } from '../server/versions.mjs';
import { TEST_NAMES } from '../src/test-page/saves';

const out = 'walk-pictures/live/', data = mkdtempSync(join(tmpdir(), 'eruption-day-')), failures: string[] = []; mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, PORT: '0', BUILD_ID: 'abc1234', DATA_DIR: data, FEEDBACK_KEY: 'walk-key' } });
const url = await new Promise<string>((done, fail) => { server.stdout.on('data', (d) => { const m = /http:\/\/localhost:\d+/.exec(String(d)); if (m) done(m[0]); }); server.once('exit', () => fail(new Error('the server stopped'))); });
const check = (who: string, ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who}: ${what}`); };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });

async function walk(who: 'pc' | 'phone') {
  const phone = who === 'phone';
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
  const page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who}: console ${m.text()} ${m.location().url}`); });
  const picture = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 75 });
  // The first game, at /old: exactly as it was when it was the front page.
  await page.goto(`${url}/old?test`); await page.waitForFunction(() => document.getElementById('hint')!.textContent !== ''); await page.waitForTimeout(500);
  await page.keyboard.press('Backquote');
  check(who, await page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__game' in window)), 'no test scene, with ?test in the address or with its key');
  check(who, /first version/.test(await page.title()) && !(await page.locator('#early').count()), '/old opens the first game'); await picture('1-old');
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

  // The Big One at /big, the people version at /people, the ash loop at /ash and the village version at /before, beside the first game's save.
  const fronts = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('eruption-day-new')).sort()));
  await page.goto('about:blank'); await page.goto(`${url}/healthz`); check(who, (await page.textContent('body')) === '{"ok":true,"build":"abc1234"}', '/healthz names the build'); const front = await fronts();
  check(who, /"eruption-day-sandbox-2"/.test(front) && /farm/.test(front), "the first game's save holds the farm planted at /old");
  await page.bringToFront(); // a tab behind the inbox draws about twice a second, so the game would crawl
  await page.goto(`${url}/systems`); check(who, page.url() === `${url}/`, '/systems only opens the front page');
  await page.goto(`${url}/big?test`); await page.waitForFunction(() => /Coop/.test(document.getElementById('hint')!.textContent!)); await page.waitForTimeout(900); await picture('4-title');
  check(who, /Big One/.test(await page.title()) && !(await page.locator('dialog[open]').count()) && (await page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,How to play', '/big is the Big One, with no button to another version, and an old save there starts it cleanly');
  await press('#title [data-id=howto]'); check(who, /Build local|Build \w/.test(await page.locator('#howto').innerText()), 'How to play opens from the title, with the build'); await picture('4-howto'); await press('#howto .close'); await press('#title [data-id=play]'); await page.waitForTimeout(900);
  await page.keyboard.press('Backquote'); check(who, await page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__big' in window)), 'with no test scene');
  check(who, await inside('feedback-key') && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && ['tray', 'erupt', 'steps'].every((id) => { const b = document.getElementById(id)!.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; })), 'everything fits the screen, and Feedback is finger-sized');
  const front2 = () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('eruption-day-new-big-1') ?? 'null'); }), people = () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('eruption-day-new-people-1') ?? 'null'); });
  if (phone) { check(who, await page.locator('[data-tab=ash].here').isVisible(), 'the shop starts shut on a phone, with its tab marked'); await press('[data-tab=ash]'); }
  await press('[data-thing=chickens]'); await page.waitForTimeout(400); check(who, (await front2()).g.homes.chickens === 1 && /pile up/.test((await page.textContent('#hint'))!), 'a coop is bought, and the next first step shows'); await page.waitForTimeout(8000); await picture('5-front');
  await press('#erupt'); await page.waitForTimeout(8000); await page.reload(); await page.waitForTimeout(700); check(who, (await front2()).g.eruptions === 1 && /Carry on/.test((await page.textContent('#title'))!), 'chickens pile up, the volcano erupts, and it is still there after a reload'); await press('#title [data-id=play]'); await page.waitForTimeout(500);
  await press('#feedback-key'); await page.locator('#feedback textarea').fill(`Big note from ${who}`); await press('#feedback .send'); await page.getByText('Thank you!').waitFor();
  await shut.goto(`${url}/feedback-inbox`); check(who, /screen: Big One version, island/.test(await shut.locator('.note', { hasText: `Big note from ${who}` }).innerText()), 'notes from it reach the inbox, marked as the Big One'); await page.bringToFront();
  const frontSave = JSON.stringify((await front2()).g.homes);
  // Hotter: the front page, and the same game and save at /hotter. Its title still fits a small phone.
  await page.goto(`${url}/`); await page.waitForTimeout(700); if (phone) await page.setViewportSize({ width: 375, height: 553 }); await page.waitForTimeout(300); await picture('front-title'); check(who, await page.evaluate(() => [...document.querySelectorAll('#title button')].every((b) => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; })), 'every button on the title screen is on the page'); if (phone) await page.setViewportSize({ width: 390, height: 844 });
  check(who, (await page.title()) === 'Eruption Day' && (await page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,How to play' && !(await page.locator('a').count()), 'the front page is Hotter, with no button to another version'); await page.keyboard.press('Backquote'); check(who, await page.evaluate(() => !('__hotter' in window) && !document.querySelector('[id^=test-scene]')), 'with no test scene'); await press('#title [data-id=play]'); await page.waitForTimeout(600);
  const ring = (await page.locator('#stoke').boundingBox())!; for (let n = 0; n < 12; n++) { if (phone) await page.touchscreen.tap(ring.x + ring.width / 2, ring.y + ring.height * 0.6); else await page.mouse.click(ring.x + ring.width / 2, ring.y + ring.height * 0.6); await page.waitForTimeout(60); } await press('#road .next'); await page.waitForTimeout(400); await picture('hotter');
  const hotter = () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('eruption-day-new-hotter-1') ?? 'null'); }); check(who, (await hotter()).g.fuel === 'hay' && JSON.stringify((await front2()).g.homes) === frontSave, 'pressing the volcano pays for hay on the road, and it has its own save');
  await press('#feedback-key'); await page.fill('#feedback textarea', `Hotter note from ${who}`); await press('#feedback .send'); await page.waitForTimeout(700); await shut.reload(); check(who, /screen: Hotter \(Eruption v4\), island/.test(await shut.locator('.note', { hasText: `Hotter note from ${who}` }).innerText()), 'and its notes reach the inbox'); await page.bringToFront(); await page.goto(`${url}/hotter`); await page.waitForTimeout(700); check(who, /hotter/i.test(await page.title()) && /Carry on/.test((await page.textContent('#title'))!) && (await hotter()).g.fuel === 'hay', '/hotter carries on the same game');
  // Growing the volcano, the front page before it: still at /grow, with its own save.
  await page.goto(`${url}/grow`); await page.waitForTimeout(700); check(who, /grow the volcano/.test(await page.title()) && (await page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,How to play' && await page.evaluate(() => { dispatchEvent(new Event('pagehide')); return !('__grow' in window) && JSON.parse(localStorage.getItem('eruption-day-new-grow-1')!).g.heat < 5; }) && (await hotter()).g.fuel === 'hay', '/grow opens grow the volcano, with its own save');
  // The one chain before it: still at /chain, with its own save.
  await page.goto(`${url}/chain`); await page.waitForTimeout(700); check(who, /one-chain/.test(await page.title()) && (await page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,How to play' && await page.evaluate(() => !('__chain' in window)), '/chain opens the one chain, with no button to another'); await press('#title [data-id=play]'); await page.waitForTimeout(400); await press('[data-row=chicken] .buy'); await page.waitForTimeout(400); check(who, await page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('eruption-day-new-chain-1') ?? 'null').g.rows.chicken; }) === 5 && (await hotter()).g.fuel === 'hay', 'it plays, with its own save');
  // The version before it: its own page, its own save, and a player who has only that carries on from it at /big.
  await page.goto(`${url}/people`); await page.waitForTimeout(700); check(who, /people version/.test(await page.title()) && (await page.locator('#title button').allTextContents()).join() === 'Play,Settings,Feedback,How to play' && await page.evaluate(() => !('__coop' in window)), '/people opens the people version, with no button to another');
  await page.evaluate((t) => addEventListener('pagehide', () => localStorage.setItem('eruption-day-new-people-1', t)), readFileSync('tests/saves/people-v1.json', 'utf8')); await page.reload(); await page.waitForTimeout(700); const peopleSave = JSON.stringify((await people()).g.homes); check(who, (await people()).g.homes.chickens === 22 && JSON.stringify((await front2()).g.homes) === frontSave, 'with its own save, and the Big One keeps its own');
  const fresh = await (await context.browser()!.newContext()).newPage(); await fresh.goto(`${url}/healthz`); await fresh.evaluate((t) => localStorage.setItem('eruption-day-new-people-1', t), readFileSync('tests/saves/people-v1.json', 'utf8')); await fresh.goto(`${url}/big`); await fresh.waitForTimeout(700);
  const came = await fresh.evaluate(() => { dispatchEvent(new Event('pagehide')); return { big: JSON.parse(localStorage.getItem('eruption-day-new-big-1')!), old: localStorage.getItem('eruption-day-new-people-1'), title: document.getElementById('title')!.textContent }; }); check(who, came.big.g.homes.chickens === 22 && came.big.g.magma === 2 && came.old === readFileSync('tests/saves/people-v1.json', 'utf8') && /Carry on/.test(came.title!), 'someone who played it before the Big One carries on where they were, and that save is not touched'); await fresh.context().close(); await page.bringToFront();
  await page.goto(`${url}/ash?test`); await page.waitForFunction(() => /Pull a chicken/.test(document.getElementById('hint')!.textContent!)); await page.waitForTimeout(700); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await picture('5-ash');
  check(who, /ash version/.test(await page.title()) && !(await page.locator('dialog[open]').count()), '/ash is the ash loop, and the other saves start it cleanly');
  await page.keyboard.press('Backquote'); check(who, await page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__ash' in window)), 'with no test scene');
  // Flick chickens at the crater the way a player does, from where the pile is on the screen.
  const sea = (await page.locator('#canvas').boundingBox())!, cdp = await context.newCDPSession(page), ash = () => page.evaluate(() => JSON.parse(localStorage.getItem('eruption-day-new-ash-1') ?? 'null'));
  for (const fy of [0.8, 0.8, 0.8, 0.75, 0.85, 0.7]) {
    const x = sea.x + sea.width / 2, y = sea.y + sea.height * fy, path = [0, 1, 2, 3, 4].map((k) => ({ x, y: y - k * 34 }));
    if (phone) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [path[0]] }); for (const p of path.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await page.mouse.move(x, y); await page.mouse.down(); for (const p of path.slice(1)) await page.mouse.move(p.x, p.y); await page.mouse.up(); }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(900); await (phone ? page.tap('#erupt', { force: true }) : page.click('#erupt', { force: true })); await page.waitForFunction(() => JSON.parse(localStorage.getItem('eruption-day-new-ash-1') ?? '{}').g?.eruptions === 1); await page.waitForTimeout(10500); await page.reload(); await page.waitForTimeout(700); check(who, (await ash()).g.eruptions === 1 && /Carry on/.test((await page.textContent('#title'))!), 'chickens go in, the volcano erupts, and it is still there after a reload'); await page.keyboard.press('Enter');
  await press('#feedback-key'); await page.locator('#feedback textarea').fill(`Ash note from ${who}`); await press('#feedback .send'); await page.getByText('Thank you!').waitFor();
  await shut.goto(`${url}/feedback-inbox`); check(who, /screen: ash version/.test(await shut.locator('.note', { hasText: `Ash note from ${who}` }).innerText()), 'notes from it reach the inbox, marked as the ash version'); await page.bringToFront();
  const ashSave = JSON.stringify((await ash()).g);
  await page.goto(`${url}/before?test`); await page.waitForFunction(() => /plant corn/.test(document.getElementById('hint')!.textContent!)); await page.waitForTimeout(900); await picture('4-before-title'); await page.keyboard.press('Enter'); /* past the title screen */ await page.waitForTimeout(900); await picture('5-before');
  check(who, /village version/.test(await page.title()) && await page.locator('#early').isVisible() && !(await page.locator('dialog[open]').count()), '/before is the village version, and the other saves start it cleanly');
  await page.keyboard.press('Backquote'); check(who, await page.evaluate(() => !document.querySelector('[id^=test-scene]') && !('__new' in window)), 'with no test scene');
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('eruption-day-new-1') ?? 'null')), view = (await page.locator('#canvas').boundingBox())!;
  const tap = (x: number, y: number) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); let at = { x: 0, y: 0 };
  for (const [fx, fy] of [0.45, 0.55, 0.65, 0.75].flatMap((y) => [0.5, 0.4, 0.6].map((x) => [x, y]))) { at = { x: view.x + view.width * fx, y: view.y + view.height * fy }; await tap(at.x, at.y); await page.waitForTimeout(150); if (!/plant corn/.test((await page.textContent('#hint'))!)) break; }
  await page.waitForFunction(() => { const s = JSON.parse(localStorage.getItem('eruption-day-new-1') ?? 'null'); return s?.g.plots.some((p: { spots: number[] } | null) => p?.spots.some((x) => x >= 1)); }, null, { timeout: 60000 });
  await press('#erupt'); await page.waitForFunction(() => JSON.parse(localStorage.getItem('eruption-day-new-1')!).g.eruptions === 1); await page.waitForTimeout(9000); await page.reload(); await page.waitForTimeout(800); await page.keyboard.press('Enter'); /* past the title screen */
  const s = await saved(); check(who, s.g.eruptions === 1 && (await page.textContent('#ash-count')) !== '0', 'corn grows, the volcano erupts, and it is still there after a reload');
  check(who, (await fronts()) === front && front.length > 2, "and the first game keeps its own save, untouched");
  await press('#feedback-key'); await page.locator('#feedback textarea').fill(`Front page note from ${who}`); await press('#feedback .send'); await page.getByText('Thank you!').waitFor();
  await shut.goto(`${url}/feedback-inbox`); check(who, /screen: new game/.test(await shut.locator('.note', { hasText: `Front page note from ${who}` }).innerText()), 'notes from it reach the inbox, marked as the new game');
  // A player from /next: a real save from its first build, is there at /before.
  await page.evaluate((t) => addEventListener('pagehide', () => localStorage.setItem('eruption-day-new-1', t)), readFileSync('tests/saves/next-v0-played.json', 'utf8')); await page.goto(`${url}/next`); check(who, page.url() === `${url}/`, '/next goes to the front page'); check(who, JSON.stringify((await ash()).g) === ashSave, "and playing the village version left the ash loop's save alone"); await page.goto(`${url}/before`); await page.waitForTimeout(800); await page.keyboard.press('Enter'); /* past the title screen */
  check(who, /space glove/.test((await page.textContent('#goal-text'))!) && !(await page.locator('dialog[open]').count()), 'and a game played at /next is at /before, where it was left');
  await page.goto(`${url}/big`); await page.waitForTimeout(700); check(who, JSON.stringify((await front2()).g.homes) === frontSave && JSON.stringify((await people()).g.homes) === peopleSave, "and the older versions left the Big One's save alone");
  // Back to the first game: its farm is still growing after all of that.
  check(who, (await fronts()) === front, "the first game's save is still untouched");
  const mine = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k.startsWith('eruption-day-new')).sort()));
  await page.goto(`${url}/healthz`); const news = await mine();
  await page.goto(`${url}/old`); await page.waitForFunction(() => document.getElementById('hint')!.textContent !== ''); await page.waitForTimeout(4000); await picture('6-old-again');
  check(who, await page.evaluate(() => JSON.parse(localStorage.getItem('eruption-day-sandbox-2')!).g.plots.some((p: { kind: string } | null) => p?.kind === 'farm')), 'the first game opens at /old with its farm');
  await page.goto(`${url}/healthz`); check(who, (await mine()) === news, "and playing it leaves the new game's save alone");
}

/** The test scene at /?test, for a player with a game in every version: what it lists, what its tools do, and that every real save is byte for byte the same afterwards. */
async function testScene(who: 'pc' | 'phone') {
  const phone = who === 'phone', say = `${who}, test scene`, context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
  const page = await context.newPage(); page.setDefaultTimeout(30000); page.on('pageerror', (e) => failures.push(`${say}: page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`${say}: console ${m.text()} ${m.location().url}`); });
  const asked: string[] = []; page.on('request', (r) => asked.push(r.url())); const press = (s: string) => (phone ? page.tap(s) : page.click(s)), picture = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 75 });
  // Every version played for real first, so each save is one the game wrote itself. The one chain's and the people version's start from real old saves.
  await page.goto(`${url}/healthz`); await page.evaluate(([c, p]) => { localStorage.setItem('eruption-day-new-chain-1', c); localStorage.setItem('eruption-day-new-people-1', p); }, ['chain', 'people'].map((v) => readFileSync(`tests/saves/${v}-v1.json`, 'utf8')));
  for (const v of VERSIONS) { asked.length = 0; await page.goto(`${url}${v.at}`); await page.waitForTimeout(1500); await picture(`version-${v.id}`); await page.keyboard.press('Enter'); await page.waitForTimeout(3500); check(say, !asked.some((u) => /test/.test(u)), `${v.at} plays, and downloads nothing of the test scene`); }
  await page.goto(`${url}/healthz`); await page.evaluate(() => { localStorage.setItem('eruption-day-new-settings', localStorage.getItem('eruption-day-new-settings') ?? '{"sound":0.4}'); localStorage.setItem('eruption-day-new-kept.5.over', 'put aside'); localStorage.setItem('eruption-day-sandbox-2', localStorage.getItem('eruption-day-sandbox-2') ?? '{"played":9}'); });
  const real = () => page.evaluate((mine) => JSON.stringify(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).filter((k) => !k.startsWith(mine)).sort().map((k) => [k, localStorage.getItem(k)])), TEST_NAMES), before = await real();
  check(say, VERSIONS.every((v) => before.includes(`"${v.save}"`)), 'a player with a game in every version');
  await page.goto(`${url}/?test`); await page.waitForSelector('#versions li'); await picture('test-list');
  check(say, (await page.locator('#versions li a').evaluateAll((a) => a.map((x) => x.getAttribute('href')).join())) === VERSIONS.map((v) => v.at).join() && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#versions a')].every((a) => a.getBoundingClientRect().height >= 44)), 'lists every version, each with a way in that a finger can press');
  await press('#tools'); await page.waitForSelector('#test-apart'); await page.waitForTimeout(1200); await picture('test-tools');
  const ask = <T,>(f: string) => page.evaluate(f) as Promise<T>, play = '__hotter.play';
  check(say, (await ask<number>(`${play}.g.broken`)) === 0, "opens a new test game, not the player's"); check(say, !(await page.locator('#test-scene [data-do=save]').count()) && await page.locator('#test-scene [data-do=copy]').count() === 1, 'Copy changes is there, and saving to files is not');
  await press('#test-scene [data-jump="Before the Moon"]'); check(say, (await ask<number>(`${play}.g.broken`)) === 4, 'jumps to a moment'); await press('#test-scene [data-speed="100"]'); check(say, (await ask<number>(`${play}.speed`)) === 100, 'speeds up time'); await page.waitForTimeout(500);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']); await page.fill('#ts-find', 'cow rate'); const box = page.locator('#ts-numbers label:visible input[type=number]').first(), path = await box.getAttribute('data-key'); await box.fill(String(Number(await box.inputValue()) * 2)); await press('#test-scene [data-do=copy]'); await page.waitForTimeout(300);
  check(say, Object.keys(JSON.parse(await page.evaluate(() => navigator.clipboard.readText()))).join() === path, `changes a number (${path}) and copies it`);
  await press('#test-scene [data-do=shapes]'); await press('#test-scene [data-do=close]'); await page.waitForTimeout(1200); await picture('test-shapes'); check(say, await ask<boolean>(`${play}.shapes`), 'shows every model'); await press('#test-scene-key'); check(say, await page.locator('#test-scene').isVisible(), 'the tools open again from the Test button'); await press('#test-scene [data-do=close]');
  await press('#settings-key'); await page.locator('#settings input[type=range]').first().fill('0').catch(() => {}); await press('#settings .close');
  await press('#feedback-key'); await page.fill('#feedback textarea', `Test note from ${who}`); await press('#feedback .send'); await page.getByText('Thank you!').waitFor();
  const kept = await ask<number>(`${play}.g.broken`); await page.reload(); await page.waitForSelector('#test-apart'); check(say, (await ask<number>(`${play}.g.broken`)) === kept, 'the test game is still there after a reload');
  await press('#test-apart a'); await page.waitForSelector('#versions li'); await page.goto(`${url}/healthz`); check(say, (await real()) === before, 'and every real save, setting and kept game is exactly as it was');
  const inbox = await context.newPage(); await inbox.goto(`${url}/feedback-inbox`); await inbox.fill('[name=key]', 'walk-key'); await inbox.click('button'); check(say, /test scene/.test(await inbox.locator('.note', { hasText: `Test note from ${who}` }).innerText()), 'a note sent from it says it came from the test scene'); await inbox.close();
  await page.goto(`${url}/?test`); await press('[data-id=chain] a'); await page.waitForURL(`${url}/chain`); await page.waitForTimeout(900); check(say, await page.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('eruption-day-new-chain-1')!).g.sky.length; }) === 4, 'a version opened from the list plays the real save'); await context.close();
}
try { const only = process.argv[2]; if (only !== 'scene') await Promise.all([walk('pc'), walk('phone')]); if (only !== 'versions') await Promise.all([testScene('pc'), testScene('phone')]); } catch (e) { failures.push((e as Error).message); }
// The offline try leaves one expected network error in each console, and Chrome asks the bare /healthz page for an icon.
const real = failures.filter((f) => !/ERR_INTERNET_DISCONNECTED|status of 401|\/favicon\.ico$/.test(f));
// A busy PC can leave Chrome hanging as it closes; it is stopped when this script ends.
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); const gone = new Promise((r) => server.once('exit', r)); server.kill(); await gone; rmSync(data, { recursive: true, force: true });
console.log(real.length ? `\nFAILED\n${[...new Set(real)].join('\n')}` : '\nEverything passed.'); process.exit(real.length ? 1 : 0);
