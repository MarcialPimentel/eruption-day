/**
 * npm run soak:grow -- [minutes=20] [moment="Steel mountain"] [size=1920x1080] [ratio=1] [speed=1] [every=30] [log=0] [twin] [big] [soft] [name=run] [file=play/eruption-day-grow.html]
 * Leaves the packed grow-the-volcano version playing in a hidden, muted Chrome and writes down, every `every` seconds, everything that could grow or slow:
 * memory (the page's own, and the browser's page and graphics processes as Task Manager counts them), parts of the page, what the graphics card holds,
 * how much is sent to the graphics card each frame, every list in the page's state, the size of the save, and how long frames take.
 * It plays the page's own buttons: Erupt whenever it can, hot rocks, digging, and now and then buying, forging and building. `big` also sets off a Big One every five minutes.
 * `log=2000` starts with the run log already that many lines long, as it is after hours of play. `twin` opens a second copy beside it, to see what a second heavy page does to the frames. The table goes to walk-pictures/grow/soak-<name>.json.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Page } from 'playwright-core';

const args = process.argv.slice(2), opt = (k: string, d: string) => args.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1) ?? d, has = (k: string) => args.includes(k);
const minutes = Number(opt('minutes', '20')), moment = opt('moment', 'Steel mountain'), [w, h] = opt('size', '1920x1080').split('x').map(Number), ratio = Number(opt('ratio', '1')), speed = Number(opt('speed', '1')), every = Number(opt('every', '30')), name = opt('name', 'run'), logLines = Number(opt('log', '0'));
const soft = has('soft'), out = 'walk-pictures/grow/'; mkdirSync(out, { recursive: true });
const file = `file:///${resolve(opt('file', 'play/eruption-day-grow.html')).replaceAll('\\', '/')}`, failures: string[] = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-precise-memory-info', ...(soft ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'])] });

/** Counts what is sent to the graphics card, before the page's own script runs. */
const COUNT = `window.__name = (f) => f; Element.prototype.requestPointerLock = () => Promise.resolve();
  window.__sent = { bytes: 0, calls: 0, textures: 0, targets: 0 };
  { const P = WebGL2RenderingContext.prototype, sub = P.bufferSubData, data = P.bufferData, tex = P.texImage2D, texSub = P.texSubImage2D, S = window.__sent;
    const size = (d, from, n) => (typeof d === 'number' ? d : !d ? 0 : n ? n * (d.BYTES_PER_ELEMENT || 1) : d.byteLength - (from || 0) * (d.BYTES_PER_ELEMENT || 1));
    P.bufferSubData = function (t, at, d, from, n) { S.calls++; S.bytes += size(d, from, n); return sub.apply(this, arguments); };
    P.bufferData = function (t, d, u, from, n) { S.calls++; S.bytes += size(d, from, n); return data.apply(this, arguments); };
    P.texImage2D = function () { S.textures++; return tex.apply(this, arguments); }; P.texSubImage2D = function () { S.textures++; return texSub.apply(this, arguments); };
    const ms = P.renderbufferStorageMultisample; P.renderbufferStorageMultisample = function () { S.targets++; return ms.apply(this, arguments); }; }`;

async function open(label: string): Promise<Page> {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: ratio })).newPage(); page.setDefaultTimeout(20000);
  await page.addInitScript(COUNT); page.on('pageerror', (e) => failures.push(`${label}: page error ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') failures.push(`${label}: console ${m.text()}`); });
  await page.goto(file, { timeout: 60000 }); await page.waitForFunction(() => '__grow' in window, null, { timeout: 60000 }); await page.waitForTimeout(500); await page.keyboard.press('Enter');
  await page.evaluate(([moment, speed, logLines]) => {
    const c = (window as any).__grow; c.jumpTo(moment); c.play.speed = speed; for (let i = 0; i < logLines; i++) c.play.log.push(`${String(i).padStart(6)}  bought 12 chickens, 3.4 million heat left, and so on for a line of the usual length`);
    // Every frame's length, and how long the page's own frame took of it.
    const F = ((window as any).__frames = { ms: [] as number[], last: 0 }); const tick = (now: number) => { if (F.last) F.ms.push(now - F.last); F.last = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }, [moment, speed, logLines] as const);
  return page;
}
/** One turn at the page's own buttons, about once a second. */
const turn = (page: Page, n: number, big: boolean) => page.evaluate(([n, big]) => {
  const c = (window as any).__grow, { play, R } = c, { g, N } = play, press = (s: string) => { const b = document.querySelector<HTMLButtonElement>(s); if (b && !b.disabled && !b.hidden) { b.click(); return true; } return false; };
  if (R.isOver(g, N)) return 'over'; if (play.show) return 'show';
  for (let i = 0; i < 2; i++) press('[data-rock="0"]'); c.stoke(); c.stoke();
  if (big && R.canBig(g, N)) { c.bigOne(); return 'big'; }
  if (press('#erupt')) return 'erupt';
  for (const s of R.seams(g, N)) press(`[data-seam=${N.materials[s].id}]`);
  if (n % 5 === 0) {
    for (const t of N.tree) if (R.canGrow(g, N, t.id)) document.querySelector<HTMLButtonElement>(`#tree [data-tree=${t.id}]`)?.click();
    const m = R.nextMaterial(g, N); if (m >= 0 && R.forged(N, m)) press(`[data-forge=${N.materials[m].id}]`);
    if (R.canBuild(g, N)) press('[data-build]');
    for (let k = N.diggers.length - 1; k >= 0; k--) press(`[data-dig=${N.diggers[k].id}] .buy`);
    for (let k = N.rows.length - 1; k >= 0; k--) if (press(`[data-row=${N.rows[k].id}] .buy`)) break;
  }
  return '';
}, [n, big] as const);

type Row = Record<string, number>;
const page = await open('page'), twin = has('twin') ? await open('twin') : null, cdp = await page.context().newCDPSession(page), top = await browser.newBrowserCDPSession();
await cdp.send('Performance.enable');
/** The browser's processes as Task Manager counts them, in MB: this page's (all the pages', with a twin) and the graphics one. */
async function processes(): Promise<{ pages: number; gpu: number }> {
  try {
    const { processInfo } = await top.send('SystemInfo.getProcessInfo'), ids = processInfo.filter((p) => p.type === 'renderer' || p.type === 'GPU');
    const text = execFileSync('powershell', ['-NoProfile', '-Command', `Get-Process -Id ${ids.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id) $($_.PrivateMemorySize64)" }`], { encoding: 'utf8' });
    const mb = new Map(text.trim().split(/\r?\n/).map((l) => { const [id, n] = l.trim().split(' '); return [Number(id), Number(n) / 1048576] as const; })), sum = (type: string) => Math.round(ids.filter((p) => p.type === type).reduce((a, p) => a + (mb.get(p.id) ?? 0), 0));
    return { pages: sum('renderer'), gpu: sum('GPU') };
  } catch { return { pages: -1, gpu: -1 }; }
}
let was: Row | null = null;
async function sample(at: number): Promise<Row> {
  await cdp.send('HeapProfiler.collectGarbage');
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value])), p = await processes();
  const inPage = await page.evaluate(() => {
    const c = (window as any).__grow, F = (window as any).__frames, S = (window as any).__sent, ms: number[] = F.ms.splice(0).sort((a: number, b: number) => a - b), sent = { ...S }; S.bytes = S.calls = S.textures = S.targets = 0;
    // Every list in the page's state, however deep, by where it is.
    const lists: Record<string, number> = {}, seen = new Set<unknown>(), walk = (o: any, path: string, deep: number) => { if (!o || typeof o !== 'object' || seen.has(o) || deep > 4 || o instanceof Node) return; seen.add(o); if (Array.isArray(o) || o instanceof Set || o instanceof Map) { lists[path] = Array.isArray(o) ? o.length : o.size; if (!Array.isArray(o) || o.length > 50) return; } for (const k of Object.keys(o)) if (k !== 'N') walk(o[k], `${path}.${k}`, deep + 1); };
    walk(c.play, 'play', 0); walk(c.app, 'app', 0);
    const sum = ms.reduce((a, b) => a + b, 0), { g } = c.play, t0 = performance.now(); for (let i = 0; i < 5; i++) c.save(); const saveMs = (performance.now() - t0) / 5;
    return { frames: ms.length, avg: sum / Math.max(1, ms.length), p95: ms[Math.floor(ms.length * 0.95)] ?? 0, worst: ms.at(-1) ?? 0, late: ms.filter((x) => x > 25).length, slow: ms.filter((x) => x > 50).length, sent, lists, saveMs, dom: document.querySelectorAll('*').length, save: (localStorage.getItem('eruption-day-new-grow-1') ?? '').length,
      cost: c.world.cost(), held: c.world.held?.() ?? {}, quality: c.world.quality?.() ?? null, eruptions: g.eruptions, courses: g.wide + g.tall, bigs: g.bigs, broken: g.broken, played: c.play.played };
  });
  const row: Row = { at, heapMB: m.JSHeapUsedSize / 1048576, pagesMB: p.pages, gpuMB: p.gpu, nodes: m.Nodes, dom: inPage.dom, listeners: m.JSEventListeners, geometries: inPage.held.geometries ?? -1, textures: inPage.held.textures ?? -1, programs: inPage.held.programs ?? -1, draws: inPage.cost.draws, triangles: inPage.cost.triangles,
    frames: inPage.frames, avgMs: inPage.avg, p95Ms: inPage.p95, worstMs: inPage.worst, late: inPage.late, slow: inPage.slow, sentKBPerFrame: inPage.sent.bytes / 1024 / Math.max(1, inPage.frames), sendsPerFrame: inPage.sent.calls / Math.max(1, inPage.frames), textureSends: inPage.sent.textures, bigBuffersMade: inPage.sent.targets,
    scriptMsPerFrame: was ? ((m.ScriptDuration - was.script) * 1000) / Math.max(1, inPage.frames) : 0, taskMsPerFrame: was ? ((m.TaskDuration - was.task) * 1000) / Math.max(1, inPage.frames) : 0, script: m.ScriptDuration, task: m.TaskDuration,
    saveKB: inPage.save / 1024, saveMs: inPage.saveMs, eruptions: inPage.eruptions, courses: inPage.courses, bigs: inPage.bigs, broken: inPage.broken, level: inPage.quality?.level ?? 0, levelChanges: inPage.quality?.changes ?? 0, buffersMade: inPage.held.buffers ?? -1, ...Object.fromEntries(Object.entries(inPage.lists).map(([k, n]) => [`list ${k}`, n])) };
  was = row; return row;
}
const rows: Row[] = [], began = Date.now(), f = (n: number, d = 1) => n.toFixed(d).padStart(7);
console.log(`Soak: ${minutes} min at "${moment}", ${w}x${h} x${ratio}, speed x${speed}${twin ? ', with a second copy open' : ''}${soft ? ', drawn without the graphics card' : ''}`);
console.log('    min  heapMB pagesMB   gpuMB   nodes  geoms   texs  progs  draws   avgMs   p95Ms worstMs  late>25 sentKB/f scriptMs erupts     log');
await sample(0); let n = 0, next = every, lastBig = 0, ended = 0;
while ((Date.now() - began) / 1000 < minutes * 60) {
  const secs = (Date.now() - began) / 1000, big = has('big') && secs - lastBig > 300;
  const did = await turn(page, n++, big).catch((e) => { failures.push(`turn: ${(e as Error).message}`); return ''; }); if (did === 'big') lastBig = secs;
  if (did === 'over' && !ended++) console.log('  (everything is broken: jumping back to the moment)'); if (did === 'over') await page.evaluate((m) => (window as any).__grow.jumpTo(m), moment);
  if (twin) await turn(twin, n, false).catch(() => '');
  if (secs >= next) {
    next += every; const r = await sample(secs); rows.push(r);
    console.log(`${f(r.at / 60)} ${f(r.heapMB)} ${f(r.pagesMB, 0)} ${f(r.gpuMB, 0)} ${f(r.nodes, 0)} ${f(r.geometries, 0)} ${f(r.textures, 0)} ${f(r.programs, 0)} ${f(r.draws, 0)} ${f(r.avgMs, 2)} ${f(r.p95Ms, 2)} ${f(r.worstMs)}  ${f(r.late, 0)}  ${f(r.sentKBPerFrame)}  ${f(r.scriptMsPerFrame, 2)} ${f(r.eruptions, 0)} ${f(r['list play.log'] ?? 0, 0)}`);
  }
  await page.waitForTimeout(1000);
}
// What grew: the mean of the last quarter against the first, for everything counted.
const q = Math.max(1, Math.floor(rows.length / 4)), mean = (list: Row[], k: string) => list.reduce((a, r) => a + (r[k] ?? 0), 0) / list.length, first = rows.slice(0, q), last = rows.slice(-q), summary: Record<string, { first: number; last: number }> = {};
for (const k of Object.keys(rows.at(-1) ?? {})) if (!['at', 'script', 'task'].includes(k)) summary[k] = { first: Number(mean(first, k).toFixed(2)), last: Number(mean(last, k).toFixed(2)) };
console.log(`\nFirst quarter against last quarter (${q} samples each):`); for (const [k, v] of Object.entries(summary)) console.log(`  ${k.padEnd(24)} ${String(v.first).padStart(12)} -> ${String(v.last).padStart(12)}${v.first && Math.abs(v.last / v.first - 1) > 0.15 ? '   <- changed' : ''}`);
const all = rows.reduce((a, r) => ({ frames: a.frames + r.frames, late: a.late + r.late, slow: a.slow + r.slow, worst: Math.max(a.worst, r.worstMs) }), { frames: 0, late: 0, slow: 0, worst: 0 });
console.log(`\nFrames: ${all.frames} in all (${(all.frames / (rows.length * every)).toFixed(1)} a second), ${all.late} over 25 ms, ${all.slow} over 50 ms, worst ${all.worst.toFixed(0)} ms`);
writeFileSync(`${out}soak-${name}.json`, JSON.stringify({ minutes, moment, size: `${w}x${h}`, ratio, speed, twin: !!twin, soft, summary, frames: all, rows }, null, 1));
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
console.log(failures.length ? `\nErrors on the page:\n- ${[...new Set(failures)].slice(0, 12).join('\n- ')}` : '\nNo errors on the page.'); process.exit(failures.length ? 1 : 0);
