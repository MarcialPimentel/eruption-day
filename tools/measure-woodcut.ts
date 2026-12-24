/**
 * npm run art:woodcut:measure: opens the packed woodcut mock-up in a hidden, muted Chrome, presses its real buttons, takes the pictures and counts frames against src/art/limits.json.
 * Writes docs/art/woodcut/ and docs/art/woodcut/measured.md. It uses this PC's graphics card; a real phone still has to be tried by hand.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Page } from 'playwright-core';
import limits from '../src/art/limits.json';

const file = resolve('docs/art/woodcut-mockup.html'), shots = resolve('docs/art/woodcut'), only = process.argv[2]; mkdirSync(shots, { recursive: true });
// Only the speed run draws as fast as it can. The rest keep the normal frame cap, or pages open side by side starve each other.
const launch = (free: boolean) => chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', ...(free ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [])] });
let browser = await launch(only === 'speed');
const problems: string[] = [], rows: string[] = [];
const stop = async (e: unknown) => { console.error(e); await browser.close().catch(() => {}); process.exit(1); }; process.on('uncaughtException', stop); process.on('unhandledRejection', stop);
async function open(who: 'laptop' | 'phone', q = 'go=1', slow = 1) {
  const context = await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1920, height: 1080 } }), page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', (e) => problems.push(`${who}: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' || /THREE|GL_/.test(m.text())) problems.push(`${who}: ${m.text().slice(0, 600)}`); });
  await page.goto(`file:///${file.replaceAll('\\', '/')}?q=${who}&${q}`); await page.waitForFunction('window.__art'); await page.waitForTimeout(900);
  if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  return { page, close: () => context.close() };
}
const art = (page: Page, code: string) => page.evaluate(`(async()=>{const a=window.__art;return ${code}})()`);
const snap = async (page: Page, name: string, wait = 450) => { await page.waitForTimeout(wait); await page.screenshot({ path: `${shots}/${name}.jpg`, type: 'jpeg', quality: 66 }); console.log(name); };
const spills = async (page: Page, who: string) => { for (const t of await page.evaluate(`[...document.querySelectorAll('button,.slab')].filter(e=>e.offsetParent&&(()=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2})()).map(e=>e.id||e.textContent.slice(0,20))`) as string[]) problems.push(`${who}: "${t}" does not fit`); };

// These checks that share nothing run side by side; speed runs alone afterwards, so it is not measured against them.
const jobs: Record<string, () => Promise<void>> = {
  async title() { const { page, close } = await open('laptop', 'stage=2'); await snap(page, '0-title', 1500); await spills(page, 'title'); await page.click('#play'); await close(); },
  async village() {
    const { page, close } = await open('laptop'); await art(page, 'a.hint("")'); await snap(page, '1-carved', 900); await spills(page, 'laptop'); await art(page, 'a.fill()'); await art(page, 'a.stage(1)'); await snap(page, '2-painted'); await art(page, 'a.stage(2)'); await snap(page, '3-awake');
    await close();
  },
  async menus() {
    const { page, close } = await open('laptop', 'go=1&stage=2'); await art(page, 'a.fill()');
    await art(page, 'a.night(true)'); await snap(page, '8-night', 900); await art(page, 'a.night(false)'); await art(page, 'a.view("game")'); await snap(page, '9-game-camera', 900); await art(page, 'a.view("low")'); await snap(page, '9-low-camera', 700); await art(page, 'a.view("mid")');
    await page.click('#who'); await snap(page, '10-people'); await spills(page, 'people'); await page.click('#shut'); await page.click('#tools'); await snap(page, '11-tools'); await spills(page, 'tools'); await close();
  },
  async eruption() {
    const { page, close } = await open('laptop', 'go=1&stage=1'); await art(page, 'a.fill()'); for (const [t, n] of [[1, '4-feeding'], [1.95, '5-blast'], [2.95, '6-the-bird'], [6.6, '7-ash']] as const) { await art(page, `a.hold(${t})`); await snap(page, n, 700); } await close();
  },
  async bored() {
    const b = await open('laptop'); await art(b.page, 'a.fill()'); await art(b.page, 'a.stage(1)'); await art(b.page, 'a.mood(3)'); await art(b.page, 'a.state.next=3'); await art(b.page, 'a.hold(6)'); await snap(b.page, '12-bored', 800); await b.close();
  },
  async phone() { const { page, close } = await open('phone'); await snap(page, 'phone-1-village', 900); await spills(page, 'phone'); await art(page, 'a.fill()'); await art(page, 'a.stage(2)'); await art(page, 'a.hold(2.6)'); await snap(page, 'phone-2-blast', 800); await art(page, 'a.hold(null)'); await page.waitForTimeout(500); await art(page, 'a.fill()'); await art(page, 'a.night(true)'); await snap(page, 'phone-3-night', 900); await page.tap('#tools'); await page.waitForTimeout(200); await spills(page, 'phone tools'); await close(); },
  async loop() {
    // The real loop, with real presses: one eruption hits the bird, repeats bore them, the Big One moves the story on.
    const { page, close } = await open('laptop'), over = () => page.waitForFunction('!window.__art.show()', null, { timeout: 40000 }), get = (k: string) => art(page, `a.state.${k}`);
    for (const [want, next] of [['the bird is hit', 1], ['the same height again', 1], ['bored', 1]] as const) { await page.waitForTimeout(3200); await page.click('#erupt'); await page.waitForTimeout(300); await over(); if (await get('next') !== next) problems.push(`loop: after "${want}" the goal is number ${await get('next')}`); }
    if (await get('bored') !== 2) problems.push('loop: nobody got bored'); if (!await page.isVisible('#hint')) problems.push('loop: no nudge toward the Big One');
    await page.click('.card[data-g=chair]'); await page.click('#big'); await page.waitForTimeout(300); await over(); if (await get('stage') !== 1) problems.push('loop: the Big One did not bring paint'); if (await get('bored') !== 0) problems.push('loop: still bored after the Big One'); await close();
  },
};
if (only !== 'speed') await Promise.all(Object.entries(jobs).filter(([k]) => !only || only === k || (only === 'pictures' && k !== 'loop')).map(([, f]) => f()));
if (!only || only === 'speed') {
  if (!only) { await browser.close(); browser = await launch(true); }
  let card = '';
  for (const [name, who, slow] of [['Laptop', 'laptop', 1], ['Phone size', 'phone', 1], ['Phone size, this PC slowed 4 times', 'phone', 4]] as const) {
    const { page, close } = await open(who, 'go=1&stage=2', slow); card = await art(page, 'a.card') as string; await art(page, 'a.fill()'); await page.waitForTimeout(1500); type S = { fps: number; slowest1in100: number; calls: number; triangles: number };
    const calm = await art(page, 'await a.sample(3)') as S; await art(page, 'a.erupt(true)'); await page.waitForTimeout(1500); const blast = await art(page, 'await a.sample(4)') as S, lim = limits[who], ok = blast.fps >= lim.fps && blast.calls <= lim.drawCalls && blast.triangles <= lim.triangles;
    rows.push(`| ${name} | ${Math.round(calm.fps)} | ${Math.round(blast.fps)} | ${Math.round(blast.slowest1in100)} | ${blast.calls} (${lim.drawCalls}) | ${Math.round(blast.triangles / 1000)}k (${lim.triangles / 1000}k) | ${ok ? 'inside' : 'OVER'} |`); if (!ok) problems.push(`${name} is over a limit`); await close();
  }
  const size = JSON.parse(readFileSync('docs/art/woodcut-size.json', 'utf8')) as { scriptGzipKB: number };
  writeFileSync(`${shots}/measured.md`, `# Woodcut mock-up, measured\n\nWritten by \`npm run art:woodcut:measure\`. Frames a second with no cap, on ${card}. No real phone or plain laptop was tried. Limits in brackets, from \`src/art/limits.json\`.\n\n| Run | Calm | Erupting | Slowest 1 in 100 | Draws | Triangles | |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nScript: ${size.scriptGzipKB} KB zipped.\n`); console.log(rows.join('\n'));
}
await browser.close(); if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); } console.log('no problems');
