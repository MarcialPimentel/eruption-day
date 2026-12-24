/**
 * npm run walk [pc|phone] [old]: plays a whole game of the first game (/old) in a hidden, muted Chrome with real mouse or touch input, then tries the test scene.
 * It reads the game to see what's ready, but every action goes through the screen. Time runs faster so it finishes in about a minute. The two halves of the game run side by side. "old" turns the three newer rules off in the test scene first.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type CDPSession, type Page } from 'playwright-core';
import { createServer } from 'vite';
import { benchAt, HAY, landingAt, PEN, plotAt, spotAt } from '../src/game/layout';

type Kind = 'farm' | 'coop' | 'pasture' | 'goat';
type Seen = { won: boolean; show: number | null; plots: ({ kind: Kind; ready: number[]; helper: boolean; full: boolean; fed: boolean } | null)[]; drops: number[]; orbit: number; corn: number; waiting: number; height: number; next: number; cap: number; eruptions: number; goals: number; ash: number; picked: string | null; carry: unknown; can: boolean };
const old = process.argv.includes('old'), feeding = !old, out = old ? 'walk-pictures/old/' : 'walk-pictures/'; mkdirSync(out, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }); await server.listen();
const url = `${server.resolvedUrls!.local[0]}old`;
const failures: string[] = []; let ran = 0;
const check = (who: string, ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who}: ${what}`); };

async function walk(who: 'pc' | 'phone', part: 'to the Moon' | 'to Neptune' | 'scene') {
  const phone = who === 'phone', started = Date.now();
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  try {
    const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
    const page: Page = await context.newPage(), cdp: CDPSession = await context.newCDPSession(page);
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who}: console ${m.text()}`); });
    await page.goto(url, { timeout: 30000 }); await page.waitForFunction(() => '__game' in window, null, { timeout: 30000 });
    const speed = (n: number) => page.evaluate((n) => { (window as any).__game.app.speed = n; }, n);
    const see = () => page.evaluate((): Seen => {
      const { app, R } = (window as any).__game, { g, T, show } = app;
      return { won: g.won, show: show && show.at / show.seconds, waiting: R.freeHelpers(g), height: R.heightNow(g, T), next: R.goalHeight(T, Math.min(5, g.goals)), eruptions: g.eruptions, goals: g.goals, ash: g.ash, picked: app.picked, carry: app.carry, drops: g.drops, orbit: g.orbit, corn: R.corn(g), can: R.canErupt(g, T),
        cap: g.plots.reduce((n: number, p: any) => n + (p ? p.pile / R.capacity(g, T, p.kind) : 0), 0) / Math.max(1, g.plots.filter(Boolean).length),
        plots: g.plots.map((p: any) => p && { kind: p.kind, helper: p.helper, full: R.isFull(g, T, p), fed: R.canFeed(g, T, p.kind), ready: p.spots.flatMap((s: number, i: number) => (s >= 1 ? [i] : [])) }) };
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

    if (part !== 'scene') {
    const second = part === 'to Neptune';
    if (old) {
      await page.locator('#test-scene-key').click();
      for (const k of ['needsFeeding', 'animalsEat']) await page.locator(`[data-key=${k}]`).uncheck();
      await page.locator('summary', { hasText: 'Ash villagers' }).click(); await page.fill('[data-key=helperMost]', '9'); await page.locator('[data-do=close]').click();
      check(who, await page.evaluate(() => { const { T } = (window as any).__game.app; return !T.needsFeeding && !T.animalsEat && T.helperMost === 9; }), 'the three newer rules turn off in the test scene');
    }
    if (second) await page.evaluate(() => { const { app, restart, SITUATIONS } = (window as any).__game; restart(SITUATIONS['Past the Moon'](app.T)); });
    else {
    check(who, (await page.textContent('#hint'))!.includes('patch to plant corn'), 'a new player is told what to do first');
    const start = await see(); check(who, start.plots.every((p) => !p), 'starts on an empty island');
    await picture('1-start');
    await drag([plotAt(4)]);
    check(who, (await see()).plots[4]?.kind === 'farm', 'one touch plants the first farm');
    check(who, !(await page.locator('[data-item=goat]').isVisible()), 'later things stay hidden until they are next');
    }
    await speed(4);

    const ORDER = [4, 3, 5, 1, 7, 0, 2, 6, 8];
    let told = !feeding || second, shopped = second ? 0 : -1, photoShow = !second, seenGoals = second ? 4 : 0, caught = false, penned = false;
    for (;;) {
      if (Date.now() - started > 120000) { check(who, false, `gets ${part} in time (stopped at ${JSON.stringify(await see())})`); return; }
      const s = await see();
      if (s.won || (!second && s.goals > 3 && s.show === null)) break;
      if (s.show !== null) {
        if (photoShow && s.eruptions === 3) { await speed(1); await page.waitForTimeout(500); await picture('3-running-in'); await page.waitForTimeout(2500); await picture('4-climbing'); photoShow = false; await speed(10); }
        await page.waitForTimeout(100); continue;
      }
      if (s.goals > seenGoals) { seenGoals = s.goals; await picture(`goal-${seenGoals}`); }
      if (s.drops.length) {
        const n = s.drops[0]; if (!caught) { await speed(1); await page.waitForTimeout(900); await picture('orbit'); }
        await drag([landingAt(n)]);
        if (!caught) { caught = true; check(who, !(await see()).drops.includes(n), 'a touch catches what falls from orbit'); }
        await speed(4);
      }
      if (s.waiting > 0) { const plot = ORDER.find((i) => s.plots[i] && !s.plots[i]!.helper); if (plot !== undefined) { await drag([benchAt(0), plotAt(plot)]); check(who, (await see()).plots[plot]!.helper, `drags an ash villager onto plot ${plot + 1}`); continue; } }
      if (shopped !== s.eruptions && s.eruptions) {
        shopped = s.eruptions;
        for (let round = 0; round < 30; round++) {
          let bought = false;
          for (const item of ['goat', 'core', 'magma', 'helper', 'heavy', 'giants', 'reach', 'pasture', 'coop', 'farm', 'soil', 'room', 'hustle']) {
            const now = await see(), kind = ['farm', 'coop', 'pasture', 'goat'].includes(item), rank = ['farm', 'coop', 'pasture', 'goat'];
            // A sensible island: enough corn, then a mix.
            const want: Record<string, number> = { farm: 3, coop: 3, pasture: 2, goat: 2 };
            if (!old && kind && now.plots.filter((p) => p?.kind === item).length >= want[item]) continue;
            if (item === 'helper' && now.plots.filter(Boolean).length <= now.plots.filter((p) => p?.helper).length + now.waiting) continue;
            const spot = kind ? ORDER.find((i) => !now.plots[i]) ?? ORDER.find((i) => old ? rank.indexOf(now.plots[i]!.kind) < rank.indexOf(item) : now.plots.filter((p) => p?.kind === now.plots[i]!.kind).length > want[now.plots[i]!.kind] || (item === 'goat' && now.plots[i]!.kind === 'coop')) : undefined;
            if ((kind && spot === undefined) || !(await press(`[data-item=${item}]`))) continue;
            if (spot !== undefined) await drag([plotAt(spot)]);
            bought = true;
          }
          if (!bought) break;
        }
        continue;
      }
      if (feeding && !told && s.height > 0 && !s.can && !s.eruptions) {
        told = true; const note = await page.textContent('#erupt-note');
        check(who, (await page.locator('#erupt').isDisabled()) && /still hungry: \d+% full, needs 50%/.test(note!), `the button says why it won't erupt ("${note}")`); await picture('hungry');
      }
      if (s.can && (s.height >= s.next || s.cap >= 0.85)) { if (s.eruptions === 5) await picture('2-island'); await speed(10); await press('#erupt'); if (s.eruptions === 2) await speed(1); continue; }
      await speed(6);
      let did = false;
      for (const [i, p] of s.plots.entries()) {
        if (!p || p.full || !p.ready.length || !p.fed) continue;
        did = true;
        if (p.kind === 'farm') await drag([0, 3, 7, 4, 8, 11].map((n) => on(i, spotAt('farm', n))));
        else if (p.kind === 'coop') for (const e of p.ready.slice(0, 3)) await drag([on(i, spotAt('coop', e))]);
        else if (p.kind === 'goat') { await drag([on(i, spotAt('goat', p.ready[0])), on(i, { x: spotAt('goat', p.ready[0]).x, z: PEN - 0.4 })]); if (!penned) { penned = true; const q = (await see()).plots[i]!; check(who, !q.ready.includes(p.ready[0]), 'dragging a goat up puts it in the pen'); } }
        else await drag([on(i, HAY), on(i, spotAt('pasture', p.ready[0]))]);
      }
      if (!did) await page.waitForTimeout(60);
    }
    const end = await see(); await picture(second ? 'last' : 'past-the-moon');
    if (!second) {
      check(who, told, 'saw every message it should'); check(who, end.goals === 4 && !end.won && end.orbit > 0, `hits the Moon by hand in ${end.eruptions} eruptions, and the game goes on`);
      ran++; console.log(`${who} ${part}: finished in ${Math.round((Date.now() - started) / 1000)} s`); return;
    }
    check(who, caught && penned, 'caught food from orbit and penned a goat'); check(who, end.won, `goes on from the Moon and reaches Neptune by hand, in ${end.eruptions - 8} more eruptions`);
    await speed(1); await page.evaluate(() => { const a = (window as any).__game.app; a.show.at = Math.max(a.show.at, a.show.seconds * 0.78); }); await page.waitForTimeout(700); await picture('5-neptune');
    await speed(10); await page.waitForSelector('#ending:not([hidden])'); await picture('6-ending');
    await press('#ending button'); check(who, (await see()).plots.every((p) => !p), 'Play again starts over');
    } else {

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

    // The Erupt button says when the next goal is in reach, and only then.
    const button = async (situation: string, fill = false, magma = 0) => {
      await page.evaluate(([name, fill, magma]) => { const { app, restart, R, SITUATIONS } = (window as any).__game; restart(SITUATIONS[name as string](app.T)); if (magma) app.g.up.magma = magma as number; if (fill) for (const p of app.g.plots) if (p) p.pile = R.capacity(app.g, app.T, p.kind); }, [situation, fill, magma] as const);
      await page.waitForTimeout(150); const b = page.locator('#erupt'); return { note: await page.textContent('#erupt-note'), ready: await b.evaluate((e) => e.classList.contains('ready')), fits: await b.evaluate((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight && e.querySelector('#erupt-note')!.getClientRects().length === 1) };
    };
    const plain = await button('Coops just unlocked', true); await picture('10-erupt-ordinary'); check(who, !plain.ready && /^reaches about /.test(plain.note!) && plain.fits, `with the next goal out of reach, the button only says how high ("${plain.note}")`);
    for (const [name, says, magma] of [['Coops just unlocked', 'Ready to hit the clouds!', 3], ['One eruption from the Moon', 'Ready to hit the Moon!', 0], ['Ready for the first eruption', 'Ready to top the trees!', 0], ['One eruption from Neptune', 'Ready to hit Neptune!', 0]] as [string, string, number][]) {
      const b = await button(name, !!magma, magma); if (/Moon|clouds/.test(says)) await picture(magma ? '12-erupt-longest' : '11-erupt-ready'); check(who, b.ready && b.note === says && b.fits, `the button says "${b.note}"`);
    }

    // The test scene
    await press('#test-scene-key'); await page.selectOption('#ts-jump', 'Biggest crowd'); await press('[data-do=jump]'); check(who, (await see()).orbit === 30, 'jumps to a saved moment');
    await press('[data-do=log]'); const log = await page.inputValue('#ts-log'); check(who, /^Eruption Day run, started .*\n.*JUMPED in the test scene to: Biggest crowd/.test(log), `the run log says what happened ${/JUMPED/.test(log) ? '' : JSON.stringify(log.slice(0, 400))}`);
    await page.selectOption('#ts-run', { index: 1 }); await press('[data-do=log]'); check(who, (await page.inputValue('#ts-run')) !== '' && /^Eruption Day run, started/.test(await page.inputValue('#ts-log')), 'earlier runs can be read'); await picture('9-run-log');
    await page.locator('summary', { hasText: 'Corn farm' }).click(); await page.fill('[data-key=farmSize]', '7');
    check(who, (await page.evaluate(() => (window as any).__game.app.T.farmSize)) === 7, 'a changed number applies while the game runs');
    await page.locator('label.changed:has([data-key=farmSize])').scrollIntoViewIfNeeded(); await picture('7-test-scene');
    await press('[data-do=reset]'); check(who, (await page.evaluate(() => (window as any).__game.app.T.farmSize)) === 1, 'Reset brings it back');
    await press('[data-do=close]'); await speed(1); await page.waitForTimeout(300); await picture('8-biggest-crowd');
    const gap = await page.evaluate('new Promise((r) => { let n = 0, t = 0; const f = (now) => { if (!t) t = now; if (++n > 90) r((now - t) / 90); else requestAnimationFrame(f); }; requestAnimationFrame(f); })') as number;
    check(who, gap < 34, `biggest crowd draws in ${gap.toFixed(1)} ms a frame`);
    const wrong = await page.evaluate(() => [...(document.documentElement.scrollWidth > innerWidth ? ['page too wide'] : []), ...[...document.querySelectorAll<HTMLElement>('#shop button:not([hidden]), #goal, #ash, #corn')].filter((b) => (b.closest('#shop') && b.getBoundingClientRect().height < 44) || b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent)]);
    check(who, !wrong.length, `nothing runs off the screen, and shop buttons are finger-sized ${wrong.join(', ')}`);
    }
    ran++; console.log(`${who} ${part}: finished in ${Math.round((Date.now() - started) / 1000)} s`);
  } catch (e) { failures.push(`${who}: ${(e as Error).message.split('\n')[0]}`); console.log(e); } finally { /* a busy PC can leave Chrome hanging as it closes; it is stopped when this script ends */ await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
}
const only = process.argv.slice(2).find((a) => a !== 'old');
await Promise.all((['pc', 'phone'] as const).filter((w) => !only || w === only).flatMap((w) => [walk(w, 'to the Moon'), walk(w, 'to Neptune'), walk(w, 'scene')]));
if (!ran) failures.push('nothing was played');
await server.close();
console.log(failures.length ? `\nFAILED\n${[...new Set(failures)].join('\n')}` : '\nEverything passed.');
process.exit(failures.length ? 1 : 0);
