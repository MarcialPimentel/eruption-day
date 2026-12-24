/**
 * npm run walk:sound: tries the new game's sound, settings and tap-to-explain in a hidden Chrome with real mouse and touch input.
 * It can't hear, but it records what the game sends to the speakers and prints how loud each moment is. Run `npm run new` first.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const failures: string[] = [], shots = resolve('walk-pictures'); mkdirSync(shots, { recursive: true });
const db = (x: number) => (x > 0 ? Math.round(200 * Math.log10(x)) / 10 : -99);

async function walk(who: 'pc' | 'phone', part: 'settings' | 'moments' | 'shows') {
  const loud: Record<string, { rms: number; peak: number }> = {}, phone = who === 'phone', check = (ok: boolean, what: string) => { console.log(`${who}: ${ok ? 'ok' : 'FAILED'} ${what}`); if (!ok) failures.push(`${who}: ${what}`); };
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  try {
    const context = await browser.newContext(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 760 } });
    const page = await context.newPage(); page.setDefaultTimeout(15000); await page.addInitScript('window.__name = (f) => f');
    page.on('pageerror', (e) => failures.push(`${who}: page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`${who}: console ${m.text()}`); });
    const url = `file:///${resolve('play/eruption-day-before.html').replaceAll('\\', '/')}`, open = async (play = true) => { await page.goto(url, { timeout: 60000 }); await page.waitForFunction(() => '__new' in window, null, { timeout: 60000 }); if (play) await page.keyboard.press('Enter'); /* past the title screen */ await page.waitForTimeout(600); };
    const press = (sel: string) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click()), picture = (n: string) => page.screenshot({ path: `${shots}/extras-${who}-${n}.png` });
    const jump = (name: string) => page.evaluate((n) => { const w = (window as any).__new; w.restart(w.SITUATIONS[n](w.app.N)); }, name);
    const ask = <T>(f: string) => page.evaluate(`(() => { const { app, R, engine, heard, world, blow } = window.__new; return ${f}; })()`) as Promise<T>;
    const names = await (async () => { await open(false); return ask<string[]>('Object.keys(window.__new.SITUATIONS)'); })();
    check(await ask<boolean>('engine.ctx === null'), 'nothing plays on the title screen before the first press'); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
    if (part === 'settings') {

    // Settings, before anything else is touched.
    await press('#settings-key'); check(await page.locator('#settings[open]').isVisible(), 'Settings opens from the island'); await picture('settings');
    await page.waitForFunction(() => (window as any).__new.engine.live && (window as any).__new.engine.loaded() === 6); check(true, 'that press woke the sound, and all six kinds of recording loaded');
    await press('[name=mute]'); check(await page.waitForFunction(() => { const { engine: e } = (window as any).__new; return e.effects.gain.value < 0.001 && e.bed.gain.value < 0.001; }, null, { timeout: 4000 }).then(() => true, () => false), 'Mute silences everything'); await press('[name=mute]');
    await page.locator('[name=effects]').fill('50'); await page.waitForTimeout(400); check(await ask<boolean>('Math.abs(engine.effects.gain.value - 0.25) < 0.01'), 'the effects slider moves the effects');
    const glow = await page.locator('[name=glow]').isChecked(); check(glow === !phone, `the glow starts ${phone ? 'off' : 'on'}`); await press('[name=glow]'); await page.evaluate(() => { const w = (window as any).__new.world, was = w.calm; w.calm = (on: boolean) => { (window as any).__calm = on; was(on); }; }); await press('[name=calm]'); check(await page.evaluate(() => (window as any).__calm === true), 'less shaking and flashing reaches the picture');
    const small = await page.locator('#ash').boundingBox(); await press('[data-size=bigger]'); await page.waitForTimeout(200); const large = await page.locator('#ash').boundingBox(); check(large!.height > small!.height * 1.2, 'bigger text is bigger'); await picture('settings-bigger');
    await press('#settings .close'); await jump(await ask<string>("Object.keys(window.__new.SITUATIONS).at(-1)")); await page.waitForTimeout(900); await picture('bigger');
    const goal = await page.evaluate(() => { const b = document.querySelector('#goal-text b')!, m = document.querySelector('#marks')!; return b.scrollWidth <= b.clientWidth + 1 && b.clientWidth > 40 && m.lastElementChild!.getBoundingClientRect().right <= innerWidth; }); check(goal, 'and the goal still shows its whole name');
    const spill = await page.evaluate(() => [...document.querySelectorAll('#top > *, #tray button, #settings-key, #feedback-key')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).map((e) => e.id || e.textContent)); check(!spill.length, `at the biggest text nothing leaves the screen ${spill.join(', ')}`);
    await open(); await press('#settings-key');
    check(await page.locator('[name=effects]').inputValue() === '50' && await page.locator('[name=glow]').isChecked() !== glow && await page.locator('[name=calm]').isChecked() && await page.locator('[data-size=bigger]').getAttribute('aria-pressed') === 'true', 'every setting is remembered');
    await page.evaluate(() => localStorage.removeItem('eruption-day-new-settings')); await open();

    // What a press on an upgrade does.
    await jump(names.find((n) => /island opens/i.test(n)) ?? names[2]); await ask('(app.g.ash = 1e7, 0)'); await page.waitForTimeout(400);
    if (phone) await press('#tabs [data-tab=better]');
    const level = () => ask<number>('app.g.shop.heat'), had = await level(); await press('#shop [data-id=heat]'); await page.waitForTimeout(200);
    if (phone) {
      check(await level() === had && (await page.textContent('#explain'))!.includes('every eruption goes higher'.replace('e', 'E')), 'the first tap explains and buys nothing'); await picture('explain');
      await press('#explain .go'); await page.waitForTimeout(200); check(await level() === had + 1, 'and Buy buys it');
      await ask('(app.g.ash = 0, 0)'); await page.waitForTimeout(200); const b = (await page.locator('#shop [data-id=soil]').boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
      check(/ripens faster/.test((await page.textContent('#explain'))!) && /short/.test((await page.textContent('#explain .go'))!), 'one that costs too much still explains itself'); await picture('explain-short'); await press('#explain .shut'); check(!(await page.locator('#explain').isVisible()), 'and closes');
    } else check(await level() === had + 1 && !(await page.locator('#explain').isVisible()), 'a mouse click buys at once, as before');
    await ask('(app.g.bigOnes ||= 1, app.tree = true, 0)'); await press('#tree .set'); check(await page.locator('#settings[open]').isVisible(), 'Settings opens from inside the mountain'); await press('#settings .close'); await page.locator('#tree').evaluate((d) => (d as HTMLDialogElement).close());
    return loud; }

    // How loud each moment is, at the usual settings: the loudest tenth of a second, and the highest peak.
    await press('#settings-key'); await press('#settings .close'); await page.waitForFunction(() => (window as any).__new.engine.loaded() === 6);
    await page.evaluate(() => { const { engine } = (window as any).__new, a: AudioContext = engine.ctx, tap = a.createScriptProcessor(4096, 2, 1), log: { rms: number; peak: number }[] = []; tap.onaudioprocess = (e) => { let s = 0, p = 0; for (const c of [0, 1]) for (const v of e.inputBuffer.getChannelData(c)) { s += v * v; p = Math.max(p, Math.abs(v)); } log.push({ rms: Math.sqrt(s / 8192), peak: p }); }; engine.master.connect(tap); tap.connect(a.destination); Object.assign(window, { __log: log }); });
    const measure = async (what: string, act: () => Promise<unknown>, ms: number) => { await page.evaluate(() => { (window as any).__log.length = 0; }); await act(); await page.waitForTimeout(ms); const l = await page.evaluate(() => (window as any).__log as { rms: number; peak: number }[]); const r = { rms: db(Math.max(...l.map((x) => x.rms))), peak: db(Math.max(...l.map((x) => x.peak))) }; console.log(`${who}:    ${what.padEnd(16)} loudest ${r.rms} dB, peak ${r.peak} dB`); return r; };
    await jump(names.find((n) => /island opens/i.test(n)) ?? names[2]); await page.waitForTimeout(part === 'moments' ? 5500 : 0);
    if (part === 'moments') loud.calm = await measure('calm island', async () => {}, 9000);
    if (part === 'moments') for (const c of ['tap', 'ash', 'plant', 'buy', 'seed', 'find', 'learn', 'villager']) loud[c] = await measure(c, () => ask(`(app.cues.push({ what: '${c}', x: 0 }), 0)`), 1300);
    // Three kinds of eruption, second by second.
    const shows = { usual: 'null', break: '1', big: 'null' } as const;
    if (part === 'shows') for (const [kind, hit] of Object.entries(shows)) {
      const secs = kind === 'big' ? 14 : kind === 'break' ? 8 : 4; await ask('(heard.length = 0)');
      loud[kind] = await measure(kind === 'usual' ? 'eruption' : kind === 'break' ? 'eruption, breaks' : 'the Big One', () => ask(`(app.show = { big: ${kind === 'big'}, pretend: true, before: 0, at: 0, seconds: ${secs}, plots: app.g.plots.length, hits: 1, from: [{ thing: 'corn', plot: 0, n: 40, spots: [] }], report: { size: 0, height: 5000, ash: 0, magma: 0, hit: ${hit}, broke: ${hit}, near: false, record: false } }, 0)`), secs * 1000 + 300);
      const h = await ask<string[]>('[...heard]'); check(h.filter((x) => x === 'blast').length === 1 && h.includes('whistle') && h.includes('break') === (kind === 'break'), `${kind}: one blast, things whistling past${kind === 'break' ? ', and the break' : ''} (${h.filter((x) => x === 'whistle').length} whistles)`);
      const l = await page.evaluate(() => (window as any).__log as { rms: number }[]); console.log(`${who}:    ${kind} over time: ${Array.from({ length: secs * 2 }, (_, i) => { const n = l.length / (secs * 2); return Math.round(db(Math.max(...l.slice(Math.floor(i * n), Math.ceil((i + 1) * n)).map((x) => x.rms)))); }).join(' ')}`);
    }
    check(Math.max(...Object.values(loud).map((x) => x.peak)) < 0, 'nothing reaches the top of the scale');

    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(400); check(await ask<boolean>("engine.ctx.state === 'suspended'"), 'a hidden tab goes silent');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(400); check(await ask<boolean>("engine.ctx.state === 'running'"), 'and comes back when you do');
  } finally { await browser.close(); }
  return loud;
}
/** How much a recording is like itself some seconds earlier, at the delay from 2 to 20 seconds where it's most alike: 0 never repeats, 1 is a plain loop. */
function repeats(x: Float32Array, rate: number): { like: number; after: number } {
  // Only the changes, at an even level, so slow waves don't count as a repeat.
  let level = 1e-9; const y = new Float64Array(x.length); for (let i = 1; i < x.length; i++) { const d = x[i] - x[i - 1]; level += (d * d - level) / 4800; y[i] = d / Math.sqrt(level + 1e-12); }
  let n = 1; while (n < y.length * 2) n *= 2;
  const re = new Float64Array(n), im = new Float64Array(n); re.set(y);
  const fft = () => {
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len *= 2) { const h = len / 2, cos = new Float64Array(h), sin = new Float64Array(h); for (let k = 0; k < h; k++) { cos[k] = Math.cos((2 * Math.PI * k) / len); sin[k] = -Math.sin((2 * Math.PI * k) / len); }
      for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, r = re[b] * cos[k] - im[b] * sin[k], m = re[b] * sin[k] + im[b] * cos[k]; re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m; } }
  };
  fft(); for (let i = 0; i < n; i++) { re[i] = re[i] ** 2 + im[i] ** 2; im[i] = 0; } fft(); // the likeness at every delay at once
  let like = 0, after = 0; for (let d = 2 * rate; d < Math.min(20 * rate, y.length - 5 * rate); d++) { const v = (re[d] / (y.length - d)) / (re[0] / y.length); if (v > like) { like = v; after = d / rate; } }
  return { like, after };
}
/** Records the quiet island for half a minute, off the page's own thread so nothing is dropped, and listens for a loop and for clicks. */
async function island() {
  const recorder = `registerProcessor('rec', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(48000); this.n = 0; } process(i) { for (const v of i[0][0] ?? []) { this.b[this.n++] = v; if (this.n === this.b.length) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } })`;
  // A recorder like that can't load in a page opened from a file.
  const server = createServer((q, r) => { const js = q.url === '/rec.js'; r.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html' }); r.end(js ? recorder : readFileSync('play/eruption-day-before.html')); }).listen(0, '127.0.0.1'); await new Promise((r) => server.once('listening', r));
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage(); await page.addInitScript('window.__name = (f) => f'); await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`); await page.waitForFunction(() => '__new' in window, null, { timeout: 60000 }); await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
    await page.evaluate(async () => { const { app, engine } = (window as any).__new, a: AudioContext = engine.ctx, got: Float32Array[] = []; app.N.sound.birds = 0; /* one tune is meant to repeat its notes */ Object.assign(window, { __got: got, __rate: a.sampleRate }); await a.audioWorklet.addModule('/rec.js'); const t = new AudioWorkletNode(a, 'rec'); t.port.onmessage = (e) => got.push(e.data); engine.master.connect(t); t.connect(a.destination); });
    await page.waitForTimeout(32000);
    const [rate, text] = await page.evaluate(() => { const got = (window as any).__got as Float32Array[]; let s = ''; for (const c of got) { const u = new Uint8Array(c.buffer); for (let k = 0; k < u.length; k += 8192) s += String.fromCharCode(...u.subarray(k, k + 8192)); } return [(window as any).__rate as number, btoa(s)] as const; });
    const raw = Buffer.from(text, 'base64'), x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), r = repeats(x, rate);
    let clicks = 0, usual = 1e-4; for (let i = 1; i < x.length; i++) { const d = Math.abs(x[i] - x[i - 1]); if (i > rate && d > usual * 15) clicks++; usual += (d - usual) / 400; }
    const ok = x.length > 25 * rate && r.like < 0.1 && !clicks; console.log(`island: ${ok ? 'ok' : 'FAILED'} the sea never repeats itself or clicks (${Math.round(x.length / rate)} s heard, most alike ${r.like.toFixed(2)} after ${r.after.toFixed(2)} s, ${clicks} clicks)`); if (!ok) failures.push('island: the sea repeats or clicks');
  } finally { await browser.close(); server.close(); }
}
// The sound is the same on both, so it's measured once.
const quiet = island(), all = await Promise.all([walk('pc', 'settings'), walk('phone', 'settings'), walk('pc', 'moments'), walk('pc', 'shows')]), L = Object.assign({}, ...all);
if (!(L.big?.rms > L.villager?.rms && L.usual?.rms > L.villager?.rms && L.villager?.rms > L.calm?.rms)) failures.push('bigger moments should be louder: eruption, villager, calm island'); else console.log('ok bigger moments are louder: eruption, villager, calm island');
await quiet;
if (failures.length) { console.error(`\n${failures.length} problems:\n${failures.join('\n')}`); process.exit(1); }
console.log('\nSound, settings and explanations all work.');
