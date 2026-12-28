import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { FeedbackStore, feedbackRoutes } from './server/feedback.mjs';
import { problems } from './src/core/tuning';
import { asText, withChanges } from './src/next/numbers';
import * as ash from './src/next/ash/numbers';
import * as chain from './src/next/chain/numbers';
import * as grow from './src/next/grow/numbers';
import * as hotter from './src/next/hotter/numbers';
import { latest, pageAt } from './server/versions.mjs';

const file = fileURLToPath(new URL('./src/data/tuning.json', import.meta.url)), newFile = fileURLToPath(new URL('./src/next/numbers.json', import.meta.url)), ashFile = fileURLToPath(new URL('./src/next/ash/numbers.json', import.meta.url)), chainFile = fileURLToPath(new URL('./src/next/chain/numbers.json', import.meta.url)), growFile = fileURLToPath(new URL('./src/next/grow/numbers.json', import.meta.url)), hotterFile = fileURLToPath(new URL('./src/next/hotter/numbers.json', import.meta.url));

/** Dev only: keeps feedback notes in data/ (inbox key: dev), and lets the test scene save tuned numbers into the data file. Only this PC may do it, not a phone on the Wi-Fi. */
const saveTuning = (): Plugin => ({
  name: 'save-tuning',
  apply: 'serve',
  configureServer(server) {
    const feedback = feedbackRoutes(new FeedbackStore('data/feedback.json'), 'dev');
    server.middlewares.use((req, res, next) => { feedback(req, res, new URL(req.originalUrl ?? '/', 'http://x')).then((done) => done || next(), next); });
    // The new game's test scene saves into its own file, never the live game's.
    const accept = (path: string, write: (changes: Record<string, unknown>) => void) => server.middlewares.use(path, (req, res) => {
      const reply = (code: number, text: string) => { res.statusCode = code; res.end(text); };
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
      if (req.method !== 'POST' || !local || req.headers.origin !== `http://${req.headers.host}`) return reply(403, 'Saving works only on the PC that runs the game. Use Copy changes instead.');
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 20000) req.destroy(); });
      req.on('end', () => {
        try {
          write(JSON.parse(body));
          reply(200, 'saved');
        } catch (e) { reply(400, e instanceof SyntaxError ? 'That could not be read' : (e as Error).message); }
      });
    });
    accept('/__tuning', (changes) => {
      const bad = problems(changes);
      if (bad.length) throw new Error(bad.join('. '));
      const data = JSON.parse(readFileSync(file, 'utf8'));
      for (const k of Object.keys(changes)) data[k].value = changes[k];
      writeFileSync(file, `{\n${Object.entries(data).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
    });
    accept('/__new-numbers', (changes) => writeFileSync(newFile, asText(withChanges(changes, JSON.parse(readFileSync(newFile, 'utf8'))))));
    accept('/__ash-numbers', (changes) => writeFileSync(ashFile, ash.asText(ash.withChanges(changes, JSON.parse(readFileSync(ashFile, 'utf8'))))));
    accept('/__grow-numbers', (changes) => writeFileSync(growFile, grow.asText(grow.withChanges(changes, JSON.parse(readFileSync(growFile, 'utf8'))))));
    accept('/__hotter-numbers', (changes) => writeFileSync(hotterFile, hotter.asText(hotter.withChanges(changes, JSON.parse(readFileSync(hotterFile, 'utf8'))))));
    accept('/__chain-numbers', (changes) => writeFileSync(chainFile, chain.asText(chain.withChanges(changes, JSON.parse(readFileSync(chainFile, 'utf8'))))));
  },
});

/** Dev only: the systems page at /systems, built from the current rules and numbers each time it's opened. */
const systemsPage = (): Plugin => ({
  name: 'systems-page',
  apply: 'serve',
  configureServer(server) {
    const script = fileURLToPath(new URL('./docs/systems/build.mjs', import.meta.url));
    server.middlewares.use('/systems', (_req, res) => {
      execFile(process.execPath, ['--no-warnings', script, '--print'], { maxBuffer: 1e7 }, (err, page, why) => {
        res.statusCode = err ? 500 : 200;
        res.setHeader('Content-Type', `text/${err ? 'plain' : 'html'}; charset=utf-8`);
        res.setHeader('Cache-Control', 'no-store');
        res.end(err ? why : page);
      });
    });
  },
});

/** The latest version's page for the test scene (src/test-page): its markup, and a way to start its script. It follows LATEST in server/versions.mjs. */
const latestPage = (): Plugin => ({
  name: 'latest-page',
  resolveId: (id) => (id === 'virtual:latest-page' ? '\0latest-page' : null),
  load(id) {
    if (id !== '\0latest-page') return null;
    const found = /<body>([\s\S]*)<script type="module" src="([^"]+)"><\/script>/.exec(readFileSync(fileURLToPath(new URL(latest.page, import.meta.url)), 'utf8'));
    if (!found) throw new Error(`${latest.page} needs a body that ends with its script`);
    return `export const body = ${JSON.stringify(found[1])}; export const start = () => import(${JSON.stringify(found[2])});`;
  },
});

/** Dev only: the same addresses as the live server, so /, /?test, /big and the rest open the same pages. */
const addresses = (): Plugin => ({
  name: 'addresses',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const url = new URL(req.url ?? '/', 'http://x'), page = pageAt(url.pathname, url.searchParams);
      if (page) req.url = `/${page === 'index.html' ? latest.page : page}${url.search}`;
      next();
    });
  },
});

export default defineConfig({
  assetsInclude: ['**/*.glb'],
  plugins: [saveTuning(), systemsPage(), latestPage(), addresses()], build: { chunkSizeWarningLimit: 900 }, test: { include: ['tests/**/*.test.ts'] } });
