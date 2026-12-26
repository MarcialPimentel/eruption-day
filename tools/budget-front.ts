/** npm run budget:front: fails if a frame of the front page (the Big One, or with "people" the version before it) costs more than src/art/limits.json allows, with the biggest piles waiting and in the biggest eruption, by day and by night, and with nearly all chickens, which cost the most. --counts draws small, without a graphics card, and counts the same. */
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import limits from '../src/art/limits.json';

const old = process.argv.includes('people'), file = resolve(`play/eruption-day-${old ? 'people' : 'new'}.html`), failures: string[] = [], counts = process.argv.includes('--counts'); statSync(file);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', ...(counts ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });
try {
  await Promise.all((['laptop', 'phone'] as const).map(async (who) => {
    const page = await (await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: counts ? 0.5 : 2 } : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: counts ? 0.25 : 1 })).newPage(); await page.addInitScript('window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();'); page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
    await page.goto(`file:///${file.replaceAll('\\', '/')}`, { timeout: 60000 }); await page.waitForFunction(() => '__coop' in window || '__big' in window, null, { timeout: 60000 }); await page.keyboard.press('Enter');
    for (const [name, erupts, night] of [['Biggest piles', false, 0], ['Biggest piles', true, 0], ['Mostly chickens', true, 1], ['Breaks many at once', true, 0], ...(old ? [] : [['The Big One', true, 0], ['After a Big One', false, 0]] as const)] as const) {
      const most = await page.evaluate(([name, erupts, night]) => new Promise<{ draws: number; triangles: number; at: number; flying: number; level: number }>((done) => {
        const w = (window as any).__big ?? (window as any).__coop, top = { draws: 0, triangles: 0, at: 0, flying: 0, level: 0 }; w.jumpTo(name === 'Mostly chickens' || name === 'The Big One' ? 'Biggest piles' : name); if (name === 'Mostly chickens') { w.play.g.pile.chickens = 3e6; w.play.g.homes.chickens = 200; } w.world.night(night); if (name === 'The Big One') w.bigOne(); else if (erupts) w.erupt(); const began = performance.now(); let over = 0;
        const frame = () => {
          const c = w.world.cost(), now = performance.now(), s = w.play.show; if (now - began > 150) { if (c.triangles > top.triangles) top.at = s ? s.at / s.seconds : -1; top.draws = Math.max(top.draws, c.draws); top.triangles = Math.max(top.triangles, c.triangles); top.level = Math.max(top.level, c.level); }
          top.flying = Math.max(top.flying, Object.values(w.world.flying() as Record<string, number>).reduce((a, b) => a + b, 0)); if (erupts && !s && !over) over = now; // and two seconds after it, while the pile fills out again
          if (erupts ? (over && now - over > 2000) || now - began > 40000 : now - began > 2000) done(top); else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }), [name, erupts, night] as const), lim = limits[who], what = `${who}, ${name.toLowerCase()}${erupts ? ', erupting' : ''}${night ? ' at night' : ''}`;
      console.log(`${what}: ${most.draws} draws (limit ${lim.drawCalls}), ${most.triangles.toLocaleString('en')} triangles (limit ${lim.triangles.toLocaleString('en')}), ${most.flying} flying${most.at >= 0 ? `, most at ${Math.round(most.at * 100)}% of the eruption` : ''}`);
      if (most.draws > lim.drawCalls) failures.push(`${what}: ${most.draws} draws`); if (most.triangles > lim.triangles) failures.push(`${what}: ${most.triangles} triangles`); if (erupts && !most.flying) failures.push(`${what}: nothing flew`);
    }
  }));
} finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
console.log(failures.length ? `\nOver budget:\n- ${failures.join('\n- ')}` : '\nInside the budget.'); process.exit(failures.length ? 1 : 0);
