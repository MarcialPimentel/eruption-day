/**
 * npx tsx tools/same-screens.ts <old.html> <new.html>: proves a change players shouldn't see. Runs two packed copies of the new game
 * side by side in a hidden Chrome on a clock the script winds, frame by frame, and compares every pixel and every word.
 * The graphics card rounds a few pixels by one shade from run to run, so up to 2 shades of 256 counts as the same.
 * The test scene's panel is taken out first: it's a tool, and players never see it.
 * Keep the old copy before you start: npm run new, then copy play/eruption-day-before.html (the village version, the one this plays) somewhere.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Page } from 'playwright-core';

const files = process.argv.slice(2, 4); if (files.length < 2) throw new Error('give the old file and the new one');
/** Nothing moves unless the script says so: no real clock and no real frames. */
const WIND = `(() => { let now = 0, next = [], id = 0; window.__name = (f) => f;
  window.requestAnimationFrame = (f) => { next.push([++id, f]); return id; }; window.cancelAnimationFrame = (n) => { next = next.filter(([i]) => i !== n); };
  performance.now = () => now; Date.now = () => 1.79e12 + now; Math.random = () => 0.5;
  window.__wind = (frames, each = 50) => { for (let i = 0; i < frames; i++) { now += each; const due = next; next = []; for (const [, f] of due) f(now); } }; })();`;
const still = '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--force-color-profile=srgb', '--hide-scrollbars'] });
const sizes = { pc: { viewport: { width: 1280, height: 760 } }, phone: { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true } };
const judge = await browser.newPage(); let same = 0, worst = 0; const wrong: string[] = [];
for (const [who, size] of Object.entries(sizes)) {
  const pages: Page[] = [];
  for (const f of files) { const p = await (await browser.newContext(size)).newPage(); p.setDefaultTimeout(60000); await p.addInitScript(WIND); await p.goto(`file:///${resolve(f).replaceAll('\\', '/')}`); await p.waitForFunction(() => '__new' in window, null, { polling: 100 }); await p.keyboard.press('Enter'); await p.addStyleTag({ content: still }); await p.evaluate(() => document.querySelectorAll('[id^=test-scene]').forEach((e) => e.remove())); pages.push(p); }
  const both = <T>(act: (p: Page) => Promise<T>) => Promise.all(pages.map(act));
  const compare = async (name: string) => {
    const shots = await both((p) => p.screenshot({ timeout: 60000 })), words = await both((p) => p.evaluate(() => document.body.innerText + [...document.querySelectorAll('button')].map((b) => `${b.title}|${b.className}|${b.disabled}|${b.hidden}`).join('\n')));
    const off = shots[0].equals(shots[1]) ? 0 : await judge.evaluate(async (urls) => {
      const [a, b] = await Promise.all(urls.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), x = c.getContext('2d')!; x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; }));
      if (a.length !== b.length) return 255; let most = 0; for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i])); return most;
    }, shots.map((s) => `data:image/png;base64,${s.toString('base64')}`));
    worst = Math.max(worst, off);
    if (off <= 2 && words[0] === words[1]) { same++; return; }
    wrong.push(`${who} ${name}: ${off <= 2 ? '' : `the picture, by ${off} shades `}${words[0] === words[1] ? '' : 'the words'}`); mkdirSync('walk-pictures', { recursive: true }); shots.forEach((s, i) => writeFileSync(`walk-pictures/differs-${who}-${name.replace(/\W+/g, '-')}-${i ? 'new' : 'old'}.png`, s));
  };
  const wind = (n: number) => both((p) => p.evaluate((k) => (window as any).__wind(k), n));
  const names = await pages[0].evaluate(() => Object.keys((window as any).__new.SITUATIONS));
  await wind(4); await compare('the first screen');
  for (const name of names) {
    await both((p) => p.evaluate((n) => { const w = (window as any).__new; w.restart(w.SITUATIONS[n](w.app.N)); }, name)); await wind(30); await compare(name);
    await both((p) => p.evaluate(() => { const w = (window as any).__new; w.app.picked = 'corn'; })); await wind(6); await compare(`${name}, planting`);
    await both((p) => p.evaluate(() => { (window as any).__new.app.picked = null; }));
    for (const big of [false, true]) {
      await both((p) => p.evaluate((n) => { const w = (window as any).__new; w.restart(w.SITUATIONS[n](w.app.N)); }, name)); await wind(2);
      if (!(await both((p) => p.evaluate((x) => (window as any).__new.blow(x) as boolean, big))).some(Boolean)) continue;
      for (let i = 0; i < 9; i++) { await wind(big ? 32 : 18); await compare(`${name}, ${big ? 'Big One' : 'eruption'} ${i + 1}`); }
      await both((p) => p.evaluate(() => { const w = (window as any).__new; w.app.tree = false; })); await wind(30); await compare(`${name}, after the ${big ? 'Big One' : 'eruption'}`);
    }
  }
  await both((p) => p.evaluate(() => { const w = (window as any).__new; w.restart(w.SITUATIONS['The Island opens'](w.app.N)); w.app.tree = true; })); await wind(4); await compare('inside the mountain');
  await both((p) => p.locator('[data-node]').nth(3).click()); await wind(4); await compare('an upgrade picked');
  await both((p) => p.evaluate(() => { (window as any).__new.app.tree = false; })); await wind(4);
  await both((p) => p.evaluate(() => { const w = (window as any).__new; w.restart(w.SITUATIONS['First Big One ready'](w.app.N)); })); await wind(4);
  await both((p) => p.evaluate(() => document.getElementById('big')!.click())); await wind(2); await compare('the Big One asks');
  await both((p) => p.evaluate(() => (document.querySelector('#ask .no') as HTMLElement).click())); await both((p) => p.evaluate(() => document.getElementById('feedback-key')!.click())); await wind(2); await compare('feedback');
  console.log(`${who}: done`);
}
console.log(wrong.length ? `\n${wrong.length} DIFFER, ${same} the same\n${wrong.join('\n')}` : `\nAll ${same} screens are the same, word for word and pixel for pixel (largest difference: ${worst} of 256 shades).`);
await browser.close(); process.exit(wrong.length ? 1 : 0);
