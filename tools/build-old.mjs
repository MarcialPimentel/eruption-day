// @ts-nocheck
// Part of npm run build: adds the earlier versions to dist/. ash.html is the ash loop, which the server opens at /ash, before.html the village version, at /before,
// and old.html the first game, at /old. Each is built on its own, after the front page. The test scenes are left out.
import { build } from 'vite';
delete process.env.VITE_TEST_SCENE;
for (const input of ['ash.html', 'before.html', 'old.html']) await build({ logLevel: 'warn', build: { emptyOutDir: false, chunkSizeWarningLimit: 900, rolldownOptions: { input } } });
