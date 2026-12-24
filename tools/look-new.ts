/**
 * npm run look:new [folder]: pictures of the new game's look, at PC and phone size, in a hidden, muted Chrome.
 * For judging the art, not for checking the game: the walks do that. Night and time are held still, so two sets can be compared.
 */
import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const file = resolve('play/eruption-day-before.html'), out = resolve(process.argv[2] ?? 'walk-pictures/look'); statSync(file); mkdirSync(out, { recursive: true });
const failures: string[] = [], browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
type W = { __new: { app: { N: unknown; show: { at: number; seconds: number } | null; tree: boolean; paused: boolean }; restart: (g: unknown) => void; SITUATIONS: Record<string, (N: unknown) => unknown>; world: { night(v: number | null): void; clean(on: boolean): void }; blow(big: boolean): boolean } };
try {
  await Promise.all((['pc', 'phone'] as const).map(async (who) => {
    const page = await (await browser.newContext(who === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1920, height: 1080 } })).newPage();
    await page.addInitScript('window.__name = (f) => f'); page.on('pageerror', (e) => failures.push(`${who}: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' || /THREE|WebGL/.test(m.text()) && !/PCFSoftShadowMap/.test(m.text())) failures.push(`${who}: ${m.text()}`); });
    await page.goto(`file:///${file.replaceAll('\\', '/')}`); await page.waitForFunction(() => '__new' in window);
    const picture = (name: string) => page.screenshot({ path: `${out}/${who}-${name}.jpg`, type: 'jpeg', quality: 82, timeout: 60000 }), wait = (ms: number) => page.waitForTimeout(ms);
    const jump = async (name: string) => { await page.evaluate((n) => { const w = (window as never as W).__new; w.restart(w.SITUATIONS[n](w.app.N)); w.world.night(0); }, name); await wait(1400); };
    /** Holds an eruption still, this far through. */
    const at = async (share: number) => { await page.evaluate((s) => { const a = (window as never as W).__new.app; if (a.show) a.show.at = a.show.seconds * s; }, share); await wait(900); };
    await wait(1200); await picture('0-title'); await page.keyboard.press('Enter'); await wait(700);
    await jump('Biggest crowd'); await picture('1-village');
    await page.evaluate(() => (window as never as W).__new.world.clean(true)); await wait(200); await picture('2-village-clean'); await page.evaluate(() => (window as never as W).__new.world.clean(false));
    await page.evaluate(() => (window as never as W).__new.world.night(1)); await wait(300); await picture('3-night');
    await jump('Biggest crowd'); await page.evaluate(() => (window as never as W).__new.blow(false)); await at(0.33); await picture('4-blast'); await at(0.6); await picture('5-sky');
    await jump('New game'); await picture('6-start');
    await jump('Just after a Big One'); await page.evaluate(() => { (window as never as W).__new.app.tree = true; }); await wait(300); await picture('7-mountain'); await page.keyboard.press('Escape');
    await page.evaluate(() => document.dispatchEvent(new Event('open-settings'))); await wait(300); await picture('8-settings');
  }));
} finally { await browser.close(); }
if (failures.length) { console.error([...new Set(failures)].join('\n')); process.exit(1); }
console.log(`Pictures are in ${out}`);
