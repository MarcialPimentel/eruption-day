/**
 * npm run walk [pc|phone] [feeding]: plays a whole game in a hidden, muted Chrome with real mouse or touch input, then tries the test scene.
 * It reads the game to see what's ready, but every action goes through the screen. Time runs faster so it finishes in about a minute.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type CDPSession, type Page } from 'playwright-core';
import { createServer } from 'vite';
import { benchAt, HAY, plotAt, spotAt } from '../src/game/layout';

type Kind = 'farm' | 'coop' | 'pasture';
type Seen = { won: boolean; show: number | null; plots: ({ kind: Kind; ready: number[]; helper: boolean; full: boolean } | null)[]; waiting: number; height: number; next: number; cap: number; eruptions: number; goals: number; ash: number; picked: string | null; carry: unknown; can: boolean };
const feeding = process.argv.includes('feeding'), out = feeding ? 'walk-pictures/feeding/' : 'walk-pictures/'; mkdirSync(out, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }); await server.listen();
const url = server.resolvedUrls!.local[0];
const failures: string[] = [];
const check = (who: string, ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who}: ${what}`); };

async function walk(who: 'pc' | 'phone') {
  const phone = who === 'phone', started = Date.now();
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  try {
    const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
    const page: Page = await context.newPage(), cdp: CDPSession = await context.newCDPSession(page);
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who}: console ${m.text()}`); });
    await page.goto(url); await page.waitForFunction(() => '__game' in window);
    const speed = (n: number) => page.evaluate((n) => { (window as any).__game.app.speed = n; }, n);
    const see = () => page.evaluate((): Seen => {
      const { app, R } = (window as any).__game, { g, T, show } = app;
      return { won: g.won, show: show && show.at / show.seconds, waiting: R.freeHelpers(g), height: R.heightNow(g, T), next: R.goalHeight(T, Math.min(3, g.goals)), eruptions: g.eruptions, goals: g.goals, ash: g.ash, picked: app.picked, carry: app.carry, can: R.canErupt(g, T),
        cap: g.plots.reduce((n: number, p: any) => n + (p ? p.pile / R.capacity(g, T, p.kind) : 0), 0) / Math.max(1, g.plots.filter(Boolean).length),
        plots: g.plots.map((p: any) => p && { kind: p.kind, helper: p.helper, full: R.isFull(g, T, p), ready: p.spots.flatMap((s: number, i: number) => (s >= 1 ? [i] : [])) }) };
    });
    const screen = (points: { x: number; z: number }[]) => page.evaluate((ps) => ps.map((p) => (window as any).__game.world.screen(p.x, p.z)), points) as Promise<{ x: number; y: number }[]>;
    /** Press at the first place, move through the rest, let go. */
    async function drag(points: { x: number; z: number }[]) {
      const at = await screen(points);
      if (phone) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at[0]] });
        for (const p of at.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else { await page.mouse.move(at[0].x, at[0].y); await page.mouse.down(); for (const p of at.slice(1)) await page.mouse.move(p.x, p.y, { steps: 2 }); await page.mouse.up(); }
    }
    const press = async (selector: string) => { const b = page.locator(selector); if (await b.isEnabled()) { if (phone) await b.tap({ force: true }); else await b.click({ force: true }); return true; } return false; };
    const picture = (name: string) => page.screenshot({ path: `${out}${who}-${name}.jpg`, type: 'jpeg', quality: 70 });
    const on = (plot: number, p: { x: number; z: number }) => ({ x: plotAt(plot).x + p.x, z: plotAt(plot).z + p.z });

    if (feeding) {
      await page.locator('#test-scene-key').click(); await page.locator('[data-key=needsFeeding]').check(); await page.locator('[data-do=close]').click();
      check(who, await page.evaluate(() => (window as any).__game.app.T.needsFeeding === 1), 'the feeding rule turns on in the test scene');
    }
    check(who, (await page.textContent('#hint'))!.includes('patch to plant corn'), 'a new player is told what to do first');
    const start = await see(); check(who, start.plots.every((p) => !p), 'starts on an empty island');
    await picture('1-start');
    await drag([plotAt(4)]);
    check(who, (await see()).plots[4]?.kind === 'farm', 'one touch plants the first farm');
    await speed(4);

    const ORDER = [4, 3, 5, 1, 7, 0, 2, 6, 8];
    let told = !feeding, shopped = -1, photoShow = true, seenGoals = 0;
    for (;;) {
      if (Date.now() - started > 75000) { check(who, false, `reaches the Moon in time (stopped at ${JSON.stringify(await see())})`); return; }
      const s = await see();
      if (s.won) break;
      if (s.show !== null) {
        if (photoShow && s.eruptions === 3) { await speed(1); await page.waitForTimeout(500); await picture('3-running-in'); await page.waitForTimeout(2500); await picture('4-climbing'); photoShow = false; await speed(10); }
        await page.waitForTimeout(100); continue;
      }
      if (s.goals > seenGoals) { seenGoals = s.goals; await picture(`goal-${seenGoals}`); }
      if (s.waiting > 0) { const plot = ORDER.find((i) => s.plots[i] && !s.plots[i]!.helper); if (plot !== undefined) { await drag([benchAt(0), plotAt(plot)]); check(who, (await see()).plots[plot]!.helper, `drags an ash villager onto plot ${plot + 1}`); continue; } }
      if (shopped !== s.eruptions && s.eruptions) {
        shopped = s.eruptions;
        for (let round = 0; round < 30; round++) {
          let bought = false;
          for (const item of ['core', 'magma', 'helper', 'heavy', 'pasture', 'coop', 'farm', 'soil', 'room', 'hustle']) {
            const now = await see(), kind = ['farm', 'coop', 'pasture'].includes(item), rank = ['farm', 'coop', 'pasture'];
            if (item === 'helper' && now.plots.filter(Boolean).length <= now.plots.filter((p) => p?.helper).length + now.waiting) continue;
            const spot = kind ? ORDER.find((i) => !now.plots[i]) ?? ORDER.find((i) => rank.indexOf(now.plots[i]!.kind) < rank.indexOf(item)) : undefined;
            if ((kind && spot === undefined) || !(await press(`[data-item=${item}]`))) continue;
            if (spot !== undefined) await drag([plotAt(spot)]);
            bought = true;
          }
          if (!bought) break;
        }
        continue;
      }
      if (feeding && !told && s.height > 0 && !s.can) {
        told = true; const note = await page.textContent('#erupt-note');
        check(who, (await page.locator('#erupt').isDisabled()) && /still hungry: \d+% full, needs 50%/.test(note!), `the button says why it won't erupt ("${note}")`); await picture('hungry');
      }
      if (s.can && (s.height >= s.next || s.cap >= 0.85)) { if (s.eruptions === 5) await picture('2-island'); await speed(10); await press('#erupt'); if (s.eruptions === 2) await speed(1); continue; }
      await speed(4);
      let did = false;
      for (const [i, p] of s.plots.entries()) {
        if (!p || p.full || !p.ready.length) continue;
        did = true;
        if (p.kind === 'farm') await drag([0, 3, 7, 4, 8, 11].map((n) => on(i, spotAt('farm', n))));
        else if (p.kind === 'coop') for (const e of p.ready.slice(0, 3)) await drag([on(i, spotAt('coop', e))]);
        else await drag([on(i, HAY), on(i, spotAt('pasture', p.ready[0]))]);
      }
      if (!did) await page.waitForTimeout(60);
    }
    check(who, told, 'saw every message it should'); const end = await see(); check(who, end.won, `reaches the Moon by hand, in ${end.eruptions} eruptions`);
    await speed(1); await page.evaluate(() => { const a = (window as any).__game.app; a.show.at = Math.max(a.show.at, a.show.seconds * 0.78); }); await page.waitForTimeout(700); await picture('5-moon');
    await speed(10); await page.waitForSelector('#ending:not([hidden])'); await picture('6-ending');
    await press('#ending button'); check(who, (await see()).plots.every((p) => !p), 'Play again starts over');

    // The tap right after the fastest possible swipe must still count.
    await page.evaluate(() => { const { app, restart, SITUATIONS } = (window as any).__game; restart(SITUATIONS['Ready for the first eruption'](app.T)); });
    await page.waitForTimeout(100); await drag([on(4, spotAt('farm', 0)), on(4, spotAt('farm', 11))]); await press('#erupt'); await page.waitForTimeout(100);
    check(who, (await see()).eruptions === 1, 'Erupt! works right after a fast swipe');
    // Build mode must never trap the player: once with no Ash for the pick, once with a helper waiting.
    const trap = async (ash: number) => {
      await page.evaluate((ash) => { const { app, restart, SITUATIONS } = (window as any).__game; restart(SITUATIONS['First ash villager waiting'](app.T)); app.picked = 'farm'; app.g.ash = ash; }, ash);
      await page.waitForTimeout(100); await drag([benchAt(0), plotAt(4)]); return (await see()).plots[4]!.helper;
    };
    check(who, (await trap(0)) && (await trap(500)), 'build mode never blocks dragging a helper');

    // The test scene
    await press('#test-scene-key'); await page.selectOption('#ts-jump', 'Biggest crowd'); await press('[data-do=jump]');
    await page.locator('summary', { hasText: 'Corn farm' }).click(); await page.fill('[data-key=farmSize]', '7');
    check(who, (await page.evaluate(() => (window as any).__game.app.T.farmSize)) === 7, 'a changed number applies while the game runs');
    await page.locator('label.changed:has([data-key=farmSize])').scrollIntoViewIfNeeded(); await picture('7-test-scene');
    await press('[data-do=reset]'); check(who, (await page.evaluate(() => (window as any).__game.app.T.farmSize)) === 1, 'Reset brings it back');
    await press('[data-do=close]'); await speed(1); await page.waitForTimeout(300); await picture('8-biggest-crowd');
    const gap = await page.evaluate('new Promise((r) => { let n = 0, t = 0; const f = (now) => { if (!t) t = now; if (++n > 90) r((now - t) / 90); else requestAnimationFrame(f); }; requestAnimationFrame(f); })') as number;
    check(who, gap < 34, `biggest crowd draws in ${gap.toFixed(1)} ms a frame`);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#shop button')].every((b) => b.getBoundingClientRect().height >= 44 && b.scrollWidth <= b.clientWidth + 1));
    check(who, wide, 'nothing runs off the screen, and shop buttons are finger-sized');
    console.log(`${who}: finished in ${Math.round((Date.now() - started) / 1000)} s`);
  } catch (e) { failures.push(`${who}: ${(e as Error).message.split('\n')[0]}`); console.log(e); } finally { await browser.close(); }
}
const only = process.argv.slice(2).find((a) => a !== 'feeding');
await Promise.all((['pc', 'phone'] as const).filter((w) => !only || w === only).map(walk));
await server.close();
console.log(failures.length ? `\nFAILED\n${[...new Set(failures)].join('\n')}` : '\nEverything passed.');
process.exit(failures.length ? 1 : 0);
