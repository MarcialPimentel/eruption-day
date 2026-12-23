/**
 * npm run measure: times the crowd page in a headless Chrome (no window, no mouse).
 * Runs once on this PC's graphics chip and once on Chrome's software renderer, with the processor slowed down.
 * Add --full to press the page's own test button instead (about a minute). Cases run one at a time so they don't slow each other.
 * `finish` waits for the drawing to complete, so it is the real cost of a frame even when the screen rate hides it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../crowd', import.meta.url));
const out = fileURLToPath(new URL('../results/', import.meta.url));
mkdirSync(out, { recursive: true });
const server = await createServer({ root, server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls!.local[0];

const setups = [
  { name: 'graphics chip', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'], slow: [1, 4, 6], counts: [2000, 5000, 10000, 20000] },
  { name: 'software', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], slow: [1], counts: [5000] },
];
const full = process.argv.includes('--full');
const rows: Record<string, unknown>[] = [];
const errors: string[] = [];
try {
  for (const s of full ? setups.slice(0, 1) : setups) {
    const browser = await chromium.launch({ channel: 'chrome', headless: true, args: s.args });
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(url);
      await page.waitForFunction(() => 'crowd' in window);
      const chip = await page.evaluate(() => window.crowd.chip);
      console.log(`\n${s.name}: ${chip}`);
      const cdp = await page.context().newCDPSession(page);
      for (const slow of full ? [] : s.slow) {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
        for (const mode of ['gpu', 'cpu'] as const) for (const n of s.counts) {
          if (slow === 1 && s.slow.length > 1 && n !== s.counts.at(-1)) continue; // full speed only needs the biggest crowd
          const [free, finish] = await page.evaluate(async ([n, mode]) => {
            window.crowd.set(n, mode, true);
            return [await window.crowd.sample(1), await window.crowd.sample(1, true)];
          }, [n, mode] as const);
          rows.push({ renderer: chip, slowdown: slow, movedBy: mode, people: n, gap: free.gap, scriptWork: free.work, finishedWork: finish.work });
          console.log(`slowed x${slow} ${mode} ${n}: gap ${free.gap.average.toFixed(1)}/${free.gap.p95.toFixed(1)}/${free.gap.worst.toFixed(1)} ms, script ${free.work.average.toFixed(1)}, finished ${finish.work.average.toFixed(1)} (p95 ${finish.work.p95.toFixed(1)}), ${free.gap.frames} frames`);
        }
      }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      if (s.name === 'graphics chip') {
        await page.evaluate(() => window.crowd.set(5000, 'gpu', false));
        await page.waitForTimeout(900);
        await page.tap('#stampede');
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${out}crowd-stampede.png` });
        if (full) {
          await page.tap('#run');
          await page.waitForSelector('#close', { timeout: 90000 });
          await page.screenshot({ path: `${out}crowd-results.png` });
        }
      }
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
if (!full) writeFileSync(`${out}crowd.json`, JSON.stringify({ rows, errors }, null, 1));
console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : '\nNo page errors.');
process.exit(errors.length ? 1 : 0);
