import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { FeedbackStore, feedbackRoutes } from './server/feedback.mjs';
import { problems } from './src/core/tuning';

const file = fileURLToPath(new URL('./src/data/tuning.json', import.meta.url));

/** Dev only: keeps feedback notes in data/ (inbox key: dev), and lets the test scene save tuned numbers into the data file. Only this PC may do it, not a phone on the Wi-Fi. */
const saveTuning = (): Plugin => ({
  name: 'save-tuning',
  apply: 'serve',
  configureServer(server) {
    const feedback = feedbackRoutes(new FeedbackStore('data/feedback.json'), 'dev');
    server.middlewares.use((req, res, next) => { feedback(req, res, new URL(req.originalUrl ?? '/', 'http://x')).then((done) => done || next(), next); });
    server.middlewares.use('/__tuning', (req, res) => {
      const reply = (code: number, text: string) => { res.statusCode = code; res.end(text); };
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
      if (req.method !== 'POST' || !local || req.headers.origin !== `http://${req.headers.host}`) return reply(403, 'Saving works only on the PC that runs the game. Use Copy changes instead.');
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 20000) req.destroy(); });
      req.on('end', () => {
        try {
          const changes = JSON.parse(body), bad = problems(changes);
          if (bad.length) return reply(400, bad.join('. '));
          const data = JSON.parse(readFileSync(file, 'utf8'));
          for (const k of Object.keys(changes)) data[k].value = changes[k];
          writeFileSync(file, `{\n${Object.entries(data).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
          reply(200, 'saved');
        } catch { reply(400, 'That could not be read'); }
      });
    });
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

export default defineConfig({ plugins: [saveTuning(), systemsPage()], build: { chunkSizeWarningLimit: 900 }, test: { include: ['tests/**/*.test.ts'] } });
