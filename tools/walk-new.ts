/**
 * npm run walk:new [pc|phone] [start|hands|look|end|whole]: plays the one-file new game in a hidden, muted Chrome with real mouse or touch input.
 * It reads the game to see what's ready, but every action goes through the screen. Parts run one after the other, about a minute each, so a busy PC keeps up.
 * `whole` plays all of it from nothing to the end card at 8x speed, closing and opening the game on the way. It takes several minutes, so it runs only when asked for.
 */
import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const failures: string[] = []; let ran = 0;
const file = resolve('play/eruption-day-new.html'), shots = resolve('walk-pictures'); statSync(file); mkdirSync(shots, { recursive: true });
type P = { x: number; y: number };

async function walk(who: 'pc' | 'phone', part: string) {
  const phone = who === 'phone', started = Date.now();
  const check = (ok: boolean, what: string) => { console.log(`${who} ${part}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who} ${part}: ${what}`); };
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  try {
    const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
    const page = await context.newPage(), cdp = await context.newCDPSession(page); page.setDefaultTimeout(15000); await page.addInitScript('window.__name = (f) => f'); // tsx wraps named functions in this
    page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' && !/api\/feedback/.test(m.text() + m.location().url)) failures.push(`${who}: console ${m.text()}`); });
    const url = `file:///${file.replaceAll('\\', '/')}`, open = async () => { await page.goto(url, { timeout: 60000 }); await page.waitForFunction(() => '__new' in window, null, { timeout: 60000 }); await page.keyboard.press('Enter'); /* past the title screen */ await page.waitForTimeout(500); };
    await open();
    const picture = (name: string) => page.screenshot({ path: `${shots}/new-${who}-${name}.png`, timeout: 30000 });
    /** Presses along a path of screen points, by mouse or finger. */
    const drag = async (path: P[]) => {
      const all = path.flatMap((p, i) => (i ? [0.5, 1].map((k) => ({ x: path[i - 1].x + (p.x - path[i - 1].x) * k, y: path[i - 1].y + (p.y - path[i - 1].y) * k })) : [p]));
      if (phone) { const send = (type: string, p?: P) => cdp.send('Input.dispatchTouchEvent', { type: type as never, touchPoints: p ? [p] : [] }); await send('touchStart', all[0]); for (const p of all.slice(1)) await send('touchMove', p); await send('touchEnd'); return; }
      await page.mouse.move(all[0].x, all[0].y); await page.mouse.down(); for (const p of all.slice(1)) await page.mouse.move(p.x, p.y); await page.mouse.up();
    };
    const press = async (sel: string) => { const o = page.locator(sel).first(); await o.evaluate((e) => e.scrollIntoView({ block: 'nearest' })); let b = await o.boundingBox(); for (let i = 0; !b && i < 10; i++) { await page.waitForTimeout(50); b = await o.boundingBox(); } if (!b) throw new Error(`${sel} is not on screen`); await drag([{ x: b.x + b.width / 2, y: b.y + b.height / 2 }]); if (phone) { /* a raw touch makes its own click */ } };
    const speed = (n: number) => page.evaluate((n) => { (window as any).__new.app.speed = n; }, n);
    const jump = async (name: string) => { await page.evaluate((n) => { const w = (window as any).__new; w.restart(w.SITUATIONS[n](w.app.N)); }, name); await page.waitForTimeout(1200); };
    const see = () => page.evaluate(() => {
      const { app, R, world, Lay } = (window as any).__new, { g, N } = app, n = g.plots.length, at = (o: any, q: any) => world.screen(o.x + q.x, o.z + q.z);
      const over = R.isOver(g, N);
      return {
        g: structuredClone(g), show: !!app.show, picked: app.picked, over, big: R.canBigOne(g, N), reach: !over && R.canErupt(g, N) && R.heightNow(g, N) >= R.needs(g, N), full: R.fullness(g, N), ready: R.canErupt(g, N), next: over ? 0 : R.needs(g, N),
        plots: g.plots.map((p: any, i: number) => { const o = Lay.plotAt(i), f = p && R.family(N, p.thing); return { mid: world.screen(o.x, o.z), thing: p?.thing ?? null, family: f, pile: p?.pile ?? 0, full: !!p && R.isFull(g, N, p), who: p?.villager ?? null, line: p && world.screen(o.x, o.z + Lay.LINE - 0.5), feed: p && at(o, Lay.FEED), ripe: p ? p.spots.flatMap((s: number, j: number) => (s >= 1 ? [at(o, Lay.spotAt(f, j, p.spots.length))] : [])) : [] }; }),
        bench: R.waiting(g).map((_: number, i: number) => { const b = Lay.benchAt(i, n); return world.screen(b.x, b.z); }), litter: g.fallout.map((f: any) => { const l = Lay.litterAt(f.spot, n); return world.screen(l.x, Lay.beachZ(n)); }),
      };
    });
    type Seen = Awaited<ReturnType<typeof see>>;
    const gather = async (s: Seen) => {
      let did = false;
      for (const p of s.plots) {
        if (!p.thing || p.full || !p.ripe.length) continue;
        did = true;
        if (p.family === 'quick') await drag(p.ripe); else if (p.family === 'many') for (const r of p.ripe.slice(0, 5)) await drag([r]);
        else if (p.family === 'light') for (const r of p.ripe.slice(0, 2)) await drag([r, { x: r.x, y: p.line.y }]); else for (const r of p.ripe.slice(0, 2)) await drag([p.feed, r]);
      }
      return did;
    };
    const tab = async (t: string) => { if (phone && (await page.getAttribute('#tray', 'data-tab')) !== t) await press(`#tabs [data-tab=${t}]`); };
    const buy = async (id: string, t: string) => { await tab(t); await press(`#shop [data-id=${id}]`); await page.waitForTimeout(60); if (phone && t === 'better' && await page.locator('#explain .go:enabled').isVisible()) { await press('#explain .go'); await press('#explain .shut'); } };
    const can = (id: string) => page.evaluate((id) => { const b = document.querySelector<HTMLButtonElement>(`#shop [data-id=${id}]`)!; return !b.hidden && !b.disabled; }, id);

    if (part === 'start') {
      check((await page.textContent('#hint'))!.includes('to plant corn'), 'a new player is told to plant corn'); await drag([(await see()).plots[0].mid]); check((await see()).plots[0].thing === 'corn', 'and one touch does it');
      await speed(8); let done = false, shown = false;
      for (const end = Date.now() + 150000; Date.now() < end && !done;) {
        const s = await see();
        if (s.show) { await page.waitForTimeout(120); continue; }
        if (s.bench.length) { const to = s.plots.find((p: Seen['plots'][0]) => p.thing && p.who === null); if (to) { if (!shown) { shown = true; await picture('first-villager'); } await drag([s.bench[0], to.mid]); const now = await see(); if (!now.show && now.bench.length >= s.bench.length) check(false, 'a villager goes where they are dragged'); } }
        if (s.big && s.full > 0.7) { await speed(1); await picture('big-one-ready'); done = true; break; }
        if (s.ready && (s.reach || s.full > 0.85)) { await press('#erupt'); await page.waitForTimeout(80); continue; }
        const empty = s.plots.findIndex((p: Seen['plots'][0]) => !p.thing);
        if (empty >= 0) { for (const t of ['cows', 'goats', 'chickens', 'corn']) if (await can(t)) { await buy(t, 'grow'); if ((await see()).picked === t) await drag([s.plots[empty].mid]); if ((await see()).picked) await page.keyboard.press('Escape'); break; } }
        else for (const t of ['villager', 'heat', 'land', 'soil', 'room']) if (await can(t)) { await buy(t, 'better'); break; }
        if (!(await gather(s))) await page.waitForTimeout(50);
      }
      check(done, 'plays by hand from nothing to the first Big One');
      const was = await see(); await press('#big'); check((await page.textContent('#ask'))!.includes('Everything goes in'), 'the Big One says what it takes'); await press('#ask .no'); check((await see()).g.bigOnes === 0, 'and Not yet changes nothing');
      await press('#big'); await press('#ask .go'); await speed(4); await page.waitForSelector('#tree[open]'); await speed(1); const s = await see();
      check(s.g.bigOnes === 1 && s.g.magma > 0 && s.g.villagers.length > 0 && s.g.villagers.length === was.g.villagers.length && s.plots.every((p: Seen['plots'][0]) => !p.thing), 'it takes the village, and keeps the villagers');
      await press('[data-node=double]'); check(!/Second blast/.test((await page.textContent('#tree'))!) && await page.locator('#tree .learn').isDisabled(), 'an upgrade far up the mountain is only a dark shape'); await picture('mountain-dark'); await press('[data-node=learners]'); await picture('mountain'); await press('#tree .learn'); check((await see()).g.tree.includes('learners'), 'an upgrade can be learned'); await page.mouse.click(4, 400); await page.waitForTimeout(200); check(!(await page.locator('#tree').isVisible()), 'a click outside closes the mountain'); await press('#mountain'); await page.waitForTimeout(200); await press('#tree .back'); await page.waitForTimeout(200);
      await drag([(await see()).plots[0].mid]); check((await see()).plots[0].thing === 'corn', 'and a new village starts');
      const g = (await see()).g; await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await open(); const back = (await see()).g; check(back.bigOnes === 1 && back.magma === g.magma && back.broken === g.broken, 'closing and opening the file brings the game back');
    }
    if (part === 'whole') {
      await drag([(await see()).plots[0].mid]); await speed(8);
      let heard = Date.now(), lastRaw = Infinity, tries = 0, told = -1, closed = false, over = false; const end = Date.now() + 25 * 60000;
      while (Date.now() < end && !over) {
        const s = await see();
        if (Date.now() - heard > 15000) { heard = Date.now(); console.log(`${who} whole:   ${Math.round(s.full * 100)}% full, ${Math.round(s.g.ash)} Ash, ${s.g.eruptions} eruptions, best ${Math.round(s.g.best)} of ${s.next}, big ${s.big}, show ${s.show}, ${s.bench.length} waiting, ${s.plots.map((p: Seen['plots'][0]) => `${p.thing?.slice(0, 4)}${p.who === null ? '' : '*'}${p.pile}`).join(' ')}`); }
        if (s.show) { await page.waitForTimeout(100); continue; }
        if (s.over) { over = true; break; }
        if (s.g.broken !== told) { told = s.g.broken; tries = 0; lastRaw = Infinity; console.log(`${who} whole: ${told} broken, ${s.g.bigOnes} Big Ones, ${Math.round((await page.evaluate(() => (window as any).__new.app.played)) / 60)} min of game, ${Math.round((Date.now() - started) / 1000)} s here`); }
        if (await page.locator('#tree').isVisible()) {
          for (let i = 0; i < 9; i++) { const n = await page.evaluate(() => { const { app, R } = (window as any).__new; return R.nodesOf(app.N).filter((x: string) => R.canLearn(app.g, app.N, x)).sort((a: string, b: string) => app.N.tree[a].price - app.N.tree[b].price)[0]; }); if (!n) break; await press(`[data-node=${n}]`); await press('#tree .learn'); await page.waitForTimeout(80); }
          await press('#tree .back'); await page.waitForTimeout(100); lastRaw = Infinity; tries = 0; continue;
        }
        if (!closed && s.g.bigOnes === 1 && s.g.broken >= 4) { closed = true; await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); const was = (await see()).g; await open(); const g = (await see()).g; check(g.bigOnes === 1 && g.broken === was.broken && g.tree.join() === was.tree.join() && g.eruptions === was.eruptions, 'closing and opening halfway carries on from the same place'); await speed(8); continue; }
        if (s.bench.length) { const to = s.plots.filter((p: Seen['plots'][0]) => p.thing && p.who === null).pop(); if (to) await drag([s.bench[0], to.mid]); }
        if (s.ready && (s.reach || s.full > 0.9)) {
          const raw = await page.evaluate(() => { const { app, R } = (window as any).__new; return (R.grownSize(app.g, app.N) + R.orbitSize(app.g)) * R.multiplier(app.g, app.N); }), climbs = Math.max(1.02, raw / lastRaw);
          if (s.big && tries >= 1 && raw < s.next && Math.log(s.next / raw) / Math.log(climbs) > 2) { await press('#big'); await press('#ask .go'); await page.waitForTimeout(100); continue; }
          lastRaw = raw; tries++; await press('#erupt'); await page.waitForTimeout(100); continue;
        }
        if (s.litter.length) { const xs = s.litter.map((l: P) => l.x), y = s.litter[0].y; await drag([{ x: Math.min(...xs) - 10, y }]); await page.waitForTimeout(400); await drag([{ x: Math.max(...xs) + 10, y }]); await page.waitForTimeout(500); }
        const pick = await page.evaluate(() => { const { app, R } = (window as any).__new, { g, N } = app, big = (t: string) => N.things[t].size * N.things[t].cap; return !g.plots.some(Boolean) ? 'corn' : R.thingsOf(N).filter((t: string) => R.isOpen(g, N, t) && R.buildPrice(g, N, t) <= Math.max(N.things.corn.price * 2, g.ash * 0.5)).sort((a: string, b: string) => big(b) - big(a))[0]; });
        const empty = s.plots.findIndex((p: Seen['plots'][0]) => !p.thing);
        if (empty >= 0) { if (pick && (s.picked === pick || await can(pick))) { if (s.picked !== pick) await buy(pick, 'grow'); if ((await see()).picked === pick) await drag([s.plots[empty].mid]); if ((await see()).picked) await page.keyboard.press('Escape'); } }
        else for (const t of ['villager', 'heat', 'land', 'soil', 'room', 'school']) if (await can(t)) { await buy(t, 'better'); break; }
        if (!(await gather(s))) await page.waitForTimeout(50);
      }
      check(over, 'plays by hand from nothing to the end'); const g = (await see()).g; check(g.bigOnes >= 2 && closed, `with ${g.bigOnes} Big Ones on the way`);
      await page.waitForSelector('#ending:not([hidden])'); await picture('whole-ending'); await open(); check((await see()).over && await page.locator('#ending').isVisible(), 'and the end is still there after closing and opening');
    }
    if (part === 'hands') {
      await jump('The Island opens'); 
      let s = await see(); const n = s.g.fallout.length, ash = s.g.ash; check(n > 0, `${n} things lie on the beach`); await picture('beach');
      const xs = s.litter.map((l: P) => l.x), y = s.litter[0].y; await drag([{ x: Math.min(...xs) - 10, y }]); await page.waitForFunction(() => { const c = (window as any).__new.app.chief; return Math.abs(c.x - c.to) < 0.01; }, null, { timeout: 20000 }); await drag([{ x: Math.max(...xs) + 10, y }]); await page.waitForFunction(() => { const c = (window as any).__new.app.chief; return Math.abs(c.x - c.to) < 0.01; }, null, { timeout: 20000 });
      s = await see(); check(!s.g.fallout.length && s.g.ash > ash, 'the chief walks where you point and picks it all up');
      check(s.bench.length > 0, 'a villager waits on the grass');
      const to = s.plots.findIndex((p: Seen['plots'][0]) => p.thing && p.who === null); await drag([s.bench[0], s.plots[to].mid]); check((await see()).plots[to].who !== null, 'and goes to work where dragged');
      await jump('A villager offers to join'); check((await see()).bench.length === 0 && /would like a job/.test((await page.textContent('#hint'))!), 'nobody is there at first, and the hint says who would like a job'); await tab('better'); await picture('villager-offer'); const purse = (await see()).g.ash; await buy('villager', 'better'); s = await see(); check(s.g.villagers.length === 1 && s.bench.length === 1 && s.g.ash < purse, 'and hiring them costs Ash'); check(!(await can('villager')), 'one at a time');
      await jump('Biggest crowd'); await page.evaluate(() => { for (const p of (window as any).__new.app.g.plots) { p.pile = 0; p.villager = null; p.spots.fill(1); } }); s = await see();
      await page.evaluate(() => { (window as any).__new.app.paused = true; });
      for (const [t, how] of [['corn', 'swipe'], ['haystacks', 'swipe'], ['chickens', 'tap'], ['chairs', 'tap'], ['goats', 'carry'], ['balloons', 'carry'], ['cows', 'feed'], ['barns', 'feed'], ['pianos', 'feed']]) { const i = s.plots.findIndex((p: Seen['plots'][0]) => p.thing === t); await gather({ ...s, plots: [s.plots[i]] }); check((await see()).plots[i].pile > 0, `${how} works on ${t}, with 16 plots`); }
      await page.evaluate(() => { (window as any).__new.app.paused = false; });
      const gap = await page.evaluate('new Promise((r) => { let n = 0, t = 0; const f = (now) => { if (!t) t = now; if (++n > 60) r((now - t) / 60); else requestAnimationFrame(f); }; requestAnimationFrame(f); })') as number; check(gap < 40, `the biggest crowd draws in ${gap.toFixed(1)} ms a frame`);
      const wrong = await page.evaluate(() => [...(document.documentElement.scrollWidth > innerWidth ? ['page too wide'] : []), ...[...document.querySelectorAll<HTMLElement>('#tray button, #ash, #goal, #magma-box, #feedback-key')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (b.tagName === 'BUTTON' && Math.min(r.width, r.height) < 38)); }).map((b) => b.id || b.dataset.id || b.textContent!)]);
      check(!wrong.length, `nothing runs off the screen, and buttons are finger-sized ${wrong.join(', ')}`);
      await press('#test-scene-key'); await page.fill('#ts-find', 'corn size'); await page.fill('[data-key="things.corn.size"]', '7'); check((await page.evaluate(() => (window as any).__new.app.N.things.corn.size)) === 7, 'a changed number applies while the game runs'); await press('[data-do=reset]'); check((await page.evaluate(() => (window as any).__new.app.N.things.corn.size)) !== 7, 'Reset brings it back'); await press('[data-do=close]');
      await press('#feedback-key'); await page.fill('#feedback textarea', 'A test note'); await press('#feedback .send'); await page.waitForFunction(() => document.querySelector('#feedback .problem')!.textContent!.length > 0); check(/inbox/.test((await page.textContent('#feedback .problem'))!) && (await page.inputValue('#feedback textarea')) === 'A test note', 'with no server, a note is kept and the player is told what to do');
    }
    // What Marz's playtest of 24 December asked for.
    if (part === 'look') {
      const live = () => page.evaluate(() => { const { app, world } = (window as any).__new; return { eruptions: app.g.eruptions, show: app.show && { at: app.show.at, seconds: app.show.seconds }, zoom: world.zoomed() }; });
      await jump('Just after a Big One'); await page.evaluate(() => { (window as any).__new.app.g.ash = 5000; }); await page.waitForTimeout(200); await picture('bare-land');
      await buy('cows', 'grow'); await drag([(await see()).plots[1].mid]); check((await see()).plots[1].thing === 'cows', 'cows can go on bare land'); await page.keyboard.press('Escape');
      await jump('The Island opens'); let s = await see(); const at = s.plots.findIndex((p: Seen['plots'][0]) => p.who !== null), spot = await page.evaluate((i) => { const { world, Lay } = (window as any).__new, o = Lay.plotAt(i); return world.screen(o.x + Lay.HELPER.x, o.z + Lay.HELPER.z); }, at);
      await drag([spot]); await page.waitForTimeout(150); check(/skilled/.test((await page.textContent('#meet'))!) && await page.locator('#meet').isVisible(), `a tap on a villager says what they're good at: ${await page.textContent('#meet p')}`); await picture('villager-card');
      if (!phone) { await page.keyboard.press('Escape'); await page.mouse.click(spot.x, spot.y, { button: 'right' }); await page.waitForTimeout(150); check(await page.locator('#meet').isVisible(), 'and so does a right click'); }
      check((await see()).plots[at].who === s.plots[at].who, 'and they stay at work');
      const mid = s.plots[0].mid;
      if (phone) { const two = (d: number) => [{ x: mid.x - d, y: mid.y, id: 1 }, { x: mid.x + d, y: mid.y, id: 2 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [two(30)[0]] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: two(30) }); for (let d = 35; d <= 60; d += 5) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: two(d) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await page.mouse.move(mid.x, mid.y); for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -100); }
      await page.waitForTimeout(700); const near = (await see()).plots[0].mid; check((await live()).zoom > 1.5 && Math.hypot(near.x - mid.x, near.y - mid.y) < 45, `${phone ? 'a pinch' : 'the wheel'} zooms in on what's under it (×${(await live()).zoom.toFixed(2)}, ${Math.round(Math.hypot(near.x - mid.x, near.y - mid.y))} px off)`); await picture('zoomed');
      s = await see(); const had = s.plots[0].pile; await page.waitForTimeout(1500); s = await see(); if (s.plots[0].ripe.length) { await gather({ ...s, plots: [s.plots[0]] }); check((await see()).plots[0].pile > had, 'and the hands still land where they should'); }
      if (!phone) { for (let i = 0; i < 4; i++) await press('[data-zoom=out]'); await page.waitForTimeout(300); check((await live()).zoom === 1, 'the − button goes back to the whole island'); }
      await page.evaluate(() => { const { app } = (window as any).__new; for (const p of app.g.plots) if (p) p.pile = 5; }); const was = (await live()).eruptions; await page.keyboard.press('Space'); await page.waitForTimeout(200); check((await live()).eruptions === was && !(await live()).show, 'the space bar never erupts');
      await jump('About to break the edge of space'); await press('#erupt'); await page.waitForTimeout(1500); await drag([{ x: mid.x, y: mid.y }]); await page.waitForTimeout(100); check((await live()).show!.at < 3, 'a press during a hit skips nothing'); await picture('counting');
      await page.waitForFunction(() => !(window as any).__new.app.show, null, { timeout: 20000 }); await page.waitForTimeout(9500); check(await page.locator('#news').isVisible(), 'what broke is still told ten seconds later'); await picture('news-stays');
      await press('#last-key'); const sum = (await page.textContent('#last'))!; check(/Size/.test(sum) && /Height/.test(sum) && /Ash/.test(sum), 'the small volcano shows how the last eruption was worked out'); await picture('last-eruption'); await press('#last .row button');
      await page.evaluate(() => { const { app } = (window as any).__new; for (const p of app.g.plots) if (p) p.pile = 5; }); await page.waitForTimeout(200); await press('#erupt'); await page.waitForTimeout(200); check(!(await page.locator('#news').isVisible()), 'and the next eruption clears it');
      await jump('First Big One ready'); await press('#big'); await press('#ask .go'); await page.waitForTimeout(4600); await picture('big-one-counting');
      const clearOf = await page.evaluate(() => { const { world, app } = (window as any).__new; void app; const r = document.querySelector('#counts')!.getBoundingClientRect(), c = world.screen(0, -9.6); return { right: r.right, crater: c.x, shown: r.width > 0 }; }); check(clearOf.shown && clearOf.right < clearOf.crater, `the counting stays left of the crater (${Math.round(clearOf.right)} and ${Math.round(clearOf.crater)})`);
    }
    if (part === 'end') {
      await jump('About to break the edge of space'); await press('#erupt'); await page.waitForTimeout(6000); await picture('edge-of-space'); await page.waitForFunction(() => !(window as any).__new.app.show); await page.waitForTimeout(300);
      check(/edge of space/.test((await page.textContent('#news'))!) && await page.locator('#news').isVisible(), 'breaking something says what it gave'); check(!(await see()).g.fallout.length || (await see()).g.broken === 7, 'and the Island opens');
      await jump('One eruption from the end'); await press('#erupt'); await page.waitForSelector('#ending:not([hidden])', { timeout: 30000 }); await picture('ending'); check((await page.textContent('#ending'))!.includes("That's all there is so far"), 'the build says where it stops');
      await press('#ending .again'); check((await see()).over, 'Start over asks twice'); await press('#ending .again'); await page.waitForTimeout(300); check((await see()).g.eruptions === 0, 'and then starts over');
    }
    ran++; console.log(`${who} ${part}: finished in ${Math.round((Date.now() - started) / 1000)} s`);
  } catch (e) { failures.push(`${who} ${part}: ${(e as Error).message.split('\n')[0]}`); console.log(e); } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
}
const asked = process.argv.slice(2), pick = (all: string[]) => (all.some((x) => asked.includes(x)) ? all.filter((x) => asked.includes(x)) : all.filter((x) => x !== 'whole'));
for (const who of pick(['pc', 'phone'])) for (const part of pick(['start', 'hands', 'look', 'end', 'whole'])) await walk(who as 'pc', part);
if (!ran) failures.push('nothing was played');
console.log(failures.length ? `\nFAILED\n${[...new Set(failures)].join('\n')}` : '\nEverything passed.');
process.exit(failures.length ? 1 : 0);
