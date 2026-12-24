/**
 * npm run art:measure: opens the packed art mock-up in a hidden, muted Chrome, takes the pictures and counts real frames against src/art/limits.json.
 * Writes docs/art/pictures/ and docs/art/measured.md. It uses this PC's graphics card; a real phone still has to be tried by hand.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Page } from 'playwright-core';
import limits from '../src/art/limits.json';

const file = resolve('docs/art/eruption-day-mockup.html'), shots = resolve('docs/art/pictures'); mkdirSync(shots, { recursive: true });
const url = (q: string) => `file:///${file.replaceAll('\\', '/')}?go=1&${q}`, only = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
const problems: string[] = [], rows: string[] = [];
// Whatever goes wrong, the hidden browser is closed: left open it keeps drawing as fast as it can.
process.on('uncaughtException', async (e) => { console.error(e); await browser.close().catch(() => {}); process.exit(1); }); process.on('unhandledRejection', async (e) => { console.error(e); await browser.close().catch(() => {}); process.exit(1); });
type Art = { card: string; hold(t: number | null): void; erupt(): void; view(v: string): void; night(on: boolean): void; ripen(): void; build(): void; sample(s: number): Promise<{ frames: number; fps: number; slowest1in100: number; calls: number; triangles: number }> };
const art = <T>(page: Page, f: (a: Art) => T | Promise<T>) => page.evaluate(`(${f})(window.__art)`) as Promise<T>;

async function open(who: 'laptop' | 'phone', q: string, slow = 1) {
  const context = await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => problems.push(`${who}: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') problems.push(`${who}: ${m.text()}`); });
  await page.goto(url(q), { timeout: 90000 }); await page.waitForFunction('window.__art', null, { timeout: 90000 }); await page.waitForTimeout(800);
  if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  return { page, close: () => context.close() };
}
const pause = (page: Page) => page.waitForTimeout(350);

if (only !== 'speed') {
  // Pictures: the same moments on a laptop, then the key ones on a phone.
  const { page, close } = await open('laptop', 'q=laptop');
  const snap = async (name: string) => { await pause(page); await page.screenshot({ path: `${shots}/${name}.jpg`, type: 'jpeg', quality: 82 }); console.log(name); };
  await page.goto(url('q=laptop').replace('go=1&', '')); await page.waitForFunction('window.__art'); await page.waitForTimeout(1500); await snap('0-title');
  await page.goto(url('q=laptop')); await page.waitForFunction('window.__art'); await page.waitForTimeout(800);
  await art(page, (a) => { a.night(false); a.ripen(); }); await page.waitForTimeout(1500); await snap('1-village-day');
  for (const [t, name] of [[-0.5, '2-build-up'], [0.5, '3-blast'], [2.2, '4-flying-past'], [3.4, '5-marked'], [9, '6-ash-falling'], [15, '7-glow-after']] as const) { await art(page, new Function('a', `a.hold(${t})`) as (a: Art) => void); await page.waitForTimeout(900); await snap(name); }
  await art(page, (a) => { a.hold(null); a.view('beach'); }); await page.waitForTimeout(2600); await snap('8-island-beach');
  await art(page, (a) => { a.view('village'); a.night(true); a.build(); }); await page.waitForTimeout(2600); await snap('9-village-night');
  await close();
  const phone = await open('phone', 'q=phone');
  const psnap = async (name: string) => { await pause(phone.page); await phone.page.screenshot({ path: `${shots}/${name}.jpg`, type: 'jpeg', quality: 82 }); console.log(name); };
  await art(phone.page, (a) => { a.night(false); a.ripen(); }); await phone.page.waitForTimeout(1500); await psnap('phone-1-village');
  await art(phone.page, (a) => a.hold(2.2)); await phone.page.waitForTimeout(900); await psnap('phone-2-flying-past');
  await art(phone.page, (a) => { a.hold(null); a.night(true); }); await phone.page.waitForTimeout(2600); await psnap('phone-3-night');
  const wide = await phone.page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'); if (wide) problems.push('phone: the page is wider than the screen');
  await phone.close();
}

if (only !== 'pictures') {
  // Speed: a calm island, then the worst five seconds of an eruption, with frames allowed to come as fast as they can.
  const runs: [string, 'laptop' | 'phone', string, number, number][] = [
    ['Laptop settings', 'laptop', `q=laptop`, 1, limits.laptop.fps], ['Laptop settings, 4 times the crowd', 'laptop', `q=laptop&crowd=${limits.laptop.crowd * 4}`, 1, limits.laptop.fps],
    ['Phone settings, phone-sized screen', 'phone', 'q=phone', 1, limits.phone.fps], ['Phone settings, this PC slowed 4 times', 'phone', 'q=phone', 4, limits.phone.fps],
  ];
  let card = '';
  for (const [name, who, q, slow, want] of runs) {
    const { page, close } = await open(who, q, slow); card = await art(page, (a) => a.card);
    await page.waitForTimeout(2500); const calm = await art(page, (a) => a.sample(4)); await art(page, (a) => a.erupt()); await page.waitForTimeout(2400);
    const blast = await art(page, (a) => a.sample(5)), lim = limits[who], stress = q.includes('crowd='), ok = blast.fps >= want && (stress || (blast.calls <= lim.drawCalls && blast.triangles <= lim.triangles));
    rows.push(`| ${name} | ${Math.round(calm.fps)} | ${Math.round(blast.fps)} | ${Math.round(blast.slowest1in100)} | ${blast.calls} | ${Math.round(blast.triangles / 1000)}k | ${want} | ${ok ? (stress ? 'holds (past the triangle limit on purpose)' : 'inside') : '**over**'} |`);
    console.log(rows.at(-1)); if (!ok) problems.push(`${name}: over a limit`);
    await close();
  }
  const size = JSON.parse(readFileSync('docs/art/size.json', 'utf8'));
  if (size.scriptGzipKB > limits.page.scriptGzipKB) problems.push(`the script is ${size.scriptGzipKB} KB zipped, over ${limits.page.scriptGzipKB}`);
  writeFileSync('docs/art/measured.md', `# Art mock-up: measured against its limits\n\nWritten by \`npm run art:measure\`. Limits: [src/art/limits.json](../../src/art/limits.json).\n\nGraphics card used: ${card}. Frames were allowed to come as fast as they could, so numbers above 60 show spare room. Other sessions were using this PC at the same time, so the numbers move a little between runs.\n\n| Run | Calm, frames a second | Eruption, frames a second | Slowest 1 in 100 | Draws | Triangles | Wanted | Result |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nScript size: ${size.scriptGzipKB} KB zipped (limit ${limits.page.scriptGzipKB}).\n\n**Not measured:** a real phone, or a laptop without its own graphics card (this PC has a desktop card). The phone rows are this PC drawing a phone-sized screen with the phone settings, the last one with its processor slowed four times. That does not slow the graphics card.\n`);
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('done');
