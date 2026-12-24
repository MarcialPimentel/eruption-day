// @ts-nocheck
// Part of npm run build: adds the earlier versions to dist/. before.html is the village version, which the server opens at /before,
// and old.html the first game, at /old. Each is built on its own, after the front page. The test scenes are left out.
import { build } from 'vite';
delete process.env.VITE_TEST_SCENE;
for (const input of ['before.html', 'old.html']) await build({ logLevel: 'warn', build: { emptyOutDir: false, chunkSizeWarningLimit: 900, rolldownOptions: { input } } });
