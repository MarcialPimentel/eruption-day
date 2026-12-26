// @ts-check
/**
 * The whole live game in one small process: the built page (dist/), /healthz with the build, and player
 * feedback. No dependencies. The page is read into memory at the start, so no request ever touches a file.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { FeedbackStore, feedbackRoutes } from './feedback.mjs';
import { log } from './log.mjs';

const BUILD = process.env.BUILD_ID || 'dev';
const PORT = Number(process.env.PORT || 8080);
const DIST = process.env.DIST_DIR || 'dist';
const KEY = process.env.FEEDBACK_KEY || '';

/** @type {Record<string, string>} */
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webp': 'image/webp', '.glb': 'model/gltf-binary',
};

/** @type {Map<string, { body: Buffer, zipped: Buffer | null, type: string, cache: string }>} */
const files = new Map();
for (const f of readdirSync(DIST, { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue;
  const full = join(f.parentPath, f.name);
  const at = `/${relative(DIST, full).replaceAll('\\', '/')}`;
  const body = readFileSync(full);
  files.set(at, {
    body,
    zipped: /\.(html|js|css|svg)$/.test(at) ? gzipSync(body) : null,
    type: TYPES[extname(at)] ?? 'application/octet-stream',
    // Files in assets/ carry a fingerprint in their name. Everything else is checked each visit, so an update shows at once.
    cache: at.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
}
if (!files.has('/index.html')) throw new Error(`No index.html in ${DIST}. Run npm run build first.`);

const feedback = feedbackRoutes(new FeedbackStore(join(process.env.DATA_DIR || 'data', 'feedback.json')), KEY);
if (!KEY) log('No FEEDBACK_KEY: players can send notes, but the inbox is closed.');

/** @param {import('node:http').IncomingMessage} req @param {import('node:http').ServerResponse} res */
async function answer(req, res) {
  let url, path;
  try {
    url = new URL(req.url ?? '/', 'http://x');
    path = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  res.setHeader('x-content-type-options', 'nosniff');
  if (path === '/healthz') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ok: true, build: BUILD }));
    return;
  }
  if (await feedback(req, res, url)) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' }).end();
    return;
  }
  // The newest version is the front page. The one-chain version, being tried out, is at /chain, and growing the volcano, the one after it, at /grow. The people version before it is kept at /people, the ash loop at /ash, the village version at /before and the first game at /old, each with its own save. /next was the new game's address
  // before it went live: like any address that isn't a page, it goes to the front page, where its save is waiting.
  const file = files.get(path === '/' ? '/index.html' : /^\/chain\/?$/.test(path) ? '/chain.html' : /^\/grow\/?$/.test(path) ? '/grow.html' : /^\/people\/?$/.test(path) ? '/people.html' : /^\/ash\/?$/.test(path) ? '/ash.html' : /^\/old\/?$/.test(path) ? '/old.html' : /^\/before\/?$/.test(path) ? '/before.html' : path);
  if (!file) {
    // A mistyped address goes to the game. A missing file is just missing.
    if (extname(path)) res.writeHead(404).end();
    else res.writeHead(302, { location: '/' }).end();
    return;
  }
  const zip = file.zipped && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? '')) ? file.zipped : null;
  const body = zip ?? file.body;
  res.writeHead(200, { 'content-type': file.type, 'content-length': body.length, 'cache-control': file.cache, vary: 'accept-encoding', ...(zip ? { 'content-encoding': 'gzip' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : body);
}

const server = createServer((req, res) => {
  // A visitor who hangs up, or anything unexpected while answering, ends that one request only.
  req.on('error', () => {});
  res.on('error', () => {});
  answer(req, res).catch((err) => {
    log('request failed', err);
    if (res.headersSent) res.destroy();
    else res.writeHead(500).end();
  });
});
server.requestTimeout = 30_000;
server.listen(PORT, () => {
  const at = server.address();
  log(`Eruption Day ${BUILD} on http://localhost:${at && typeof at === 'object' ? at.port : PORT} (${files.size} files)`);
});

// A deploy stops this process. Take no new visitors, finish what's being answered (a note still arriving
// is saved first), and be gone well inside the 5 seconds the hub allows.
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  log('Stopping.');
  server.close(() => process.exit(0));
  setInterval(() => server.closeIdleConnections(), 50);
  setTimeout(() => process.exit(0), 3500);
}
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, stop);
