// @ts-nocheck
// Part of npm run build: adds the first game to dist/ as old.html, which the server opens at /old.
// It is built on its own, after the front page, so the two games share no files. The test scene is left out.
import { build } from 'vite';
delete process.env.VITE_TEST_SCENE;
await build({ logLevel: 'warn', build: { emptyOutDir: false, chunkSizeWarningLimit: 900, rolldownOptions: { input: 'old.html' } } });
