/**
 * npm run budget:new: fails if a frame of the new game costs more than its written limits (src/art/limits.json).
 * It counts draws and triangles in the busiest eruption, at laptop and phone size. Those counts don't depend on how busy this PC is.
 * It also holds frames slow on purpose for a moment, to prove the flying crowd lowers itself and stays lowered.
 * With --counts it draws small, without a graphics card, and only counts: the numbers come out the same. npm run check uses that.
 */
import { resolve } from 'node:path';
import { statSync } from 'node:fs';
import { chromium } from 'playwright-core';
import limits from '../src/art/limits.json';

const file = resolve('play/eruption-day-before.html'); statSync(file);
const failures: string[] = [], counts = process.argv.includes('--counts');
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(counts ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
try {
  for (const who of ['laptop', 'phone'] as const) {
    const page = await (await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: counts ? 0.5 : 2 } : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: counts ? 0.25 : 1 })).newPage();
    await page.addInitScript('window.__name = (f) => f'); page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
    await page.goto(`file:///${file.replaceAll('\\', '/')}`, { timeout: 60000 }); await page.waitForFunction(() => '__new' in window, null, { timeout: 60000 }); await page.keyboard.press('Enter'); /* past the title screen */
    /** Starts the busiest eruption and returns the dearest frame in it. `hold` makes every frame take that long for the first 1.6 seconds. */
    const erupt = (hold: number) => page.evaluate((hold) => new Promise<{ draws: number; triangles: number; flying: number; level: number }>((done) => {
      const w = (window as never as { __new: { app: { N: unknown; show: unknown }; restart: (g: unknown) => void; SITUATIONS: Record<string, (N: unknown) => unknown>; world: { cost: () => { draws: number; triangles: number; level: number }; flying: () => Record<string, number> } } }).__new;
      w.restart(w.SITUATIONS['Biggest crowd'](w.app.N));
      setTimeout(() => {
        const most = { draws: 0, triangles: 0, flying: 0, level: 0 }, began = performance.now(); let seen = false, pressed = 0;
        const frame = () => {
          // On a busy PC the first press can come before the button is ready, so press until the show starts.
          if (!seen && !w.app.show && performance.now() - pressed > 1500) { pressed = performance.now(); (document.querySelector('#erupt') as HTMLElement).click(); }
          const c = w.world.cost(), flying = Object.values(w.world.flying()).reduce((a, b) => a + b, 0);
          if (flying) { seen = true; most.flying = hold ? flying : Math.max(most.flying, flying); }
          most.draws = Math.max(most.draws, c.draws); most.triangles = Math.max(most.triangles, c.triangles); most.level = c.level;
          if (hold && flying && performance.now() - began < 4000) { const until = performance.now() + hold; while (performance.now() < until) { /* a slow frame */ } }
          if ((seen && !w.app.show) || performance.now() - began > 30000) done(most); else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }, 1200);
    }), hold);
    const usual = await erupt(0), lim = limits[who];
    console.log(`${who}: ${usual.draws} draws (limit ${lim.drawCalls}), ${usual.triangles.toLocaleString('en')} triangles (limit ${lim.triangles.toLocaleString('en')}), ${usual.flying} flying (limit ${lim.crowd})`);
    if (usual.draws > lim.drawCalls) failures.push(`${who}: ${usual.draws} draws in a frame, over ${lim.drawCalls}`);
    if (usual.triangles > lim.triangles) failures.push(`${who}: ${usual.triangles} triangles in a frame, over ${lim.triangles}`);
    if (usual.flying > lim.crowd) failures.push(`${who}: ${usual.flying} flying, over ${lim.crowd}`);
    if (!usual.flying) failures.push(`${who}: nothing flew`);
    // Without a card the crowd thins itself after its peak; if it did so before, there was nothing true to count.
    if (counts && usual.flying < lim.crowd * 0.9) failures.push(`${who}: only ${usual.flying} flying, so this PC was too slow to count the busiest frame`);
    if (usual.level && !counts) failures.push(`${who}: the crowd lowered itself to step ${usual.level} with no slow frames`);
    if (counts) { await page.close(); continue; }
    const slow = await erupt(60);
    console.log(`${who}, frames held slow: the crowd went to step ${slow.level} and ${slow.flying} flying`);
    // Step 1 drops the close-up ones and keeps the count; steps 2 and 3 thin the crowd.
    if (slow.level < 1 || (slow.level > 1 && slow.flying >= usual.flying)) failures.push(`${who}: the crowd did not lower itself on slow frames (step ${slow.level}, ${slow.flying} flying)`);
    await page.close();
  }
} finally { await browser.close(); }
if (failures.length) { console.error(`\nOver budget:\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('\nInside the budget.');
