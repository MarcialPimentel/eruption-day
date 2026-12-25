/** npm run budget:ash: fails if a frame of the ash loop costs more than src/art/limits.json allows, in a full round and in its busiest eruption. --counts draws small, without a graphics card, and counts the same. */
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import limits from '../src/art/limits.json';

const file = resolve('play/eruption-day-ash.html'), failures: string[] = [], counts = process.argv.includes('--counts'); statSync(file);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(counts ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
try {
  await Promise.all((['laptop', 'phone'] as const).map(async (who) => {
    const page = await (await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: counts ? 0.5 : 2 } : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: counts ? 0.25 : 1 })).newPage(); await page.addInitScript('window.__name = (f) => f'); page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
    await page.goto(`file:///${file.replaceAll('\\', '/')}`, { timeout: 60000 }); await page.waitForFunction(() => '__ash' in window, null, { timeout: 60000 }); await page.keyboard.press('Enter');
    for (const [name, erupts] of [['Three pianos at once', false], ['Biggest crowd', true]] as const) {
      const most = await page.evaluate(([name, erupts]) => new Promise<{ draws: number; triangles: number; flying: number }>((done) => {
        const w = (window as any).__ash, top = { draws: 0, triangles: 0, flying: 0 }; w.jumpTo(name); w.pull({ ...w.PILE }); w.fling(0, 1); if (erupts) w.erupt(); const began = performance.now();
        const frame = () => { const c = w.world.cost(); top.draws = Math.max(top.draws, c.draws); top.triangles = Math.max(top.triangles, c.triangles); top.flying = Math.max(top.flying, Object.values(w.world.flying() as Record<string, number>).reduce((a, b) => a + b, 0)); if (erupts ? !w.play.show || performance.now() - began > 25000 : performance.now() - began > 3000) done(top); else requestAnimationFrame(frame); };
        requestAnimationFrame(frame);
      }), [name, erupts] as const), lim = limits[who];
      console.log(`${who}, ${name}: ${most.draws} draws (limit ${lim.drawCalls}), ${most.triangles.toLocaleString('en')} triangles (limit ${lim.triangles.toLocaleString('en')}), ${most.flying} flying`);
      if (most.draws > lim.drawCalls) failures.push(`${who}, ${name}: ${most.draws} draws`); if (most.triangles > lim.triangles) failures.push(`${who}, ${name}: ${most.triangles} triangles`); if (erupts && !most.flying) failures.push(`${who}: nothing flew`);
    }
  }));
} finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
console.log(failures.length ? `\nOver budget:\n- ${failures.join('\n- ')}` : '\nInside the budget.'); process.exit(failures.length ? 1 : 0);
