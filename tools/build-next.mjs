// @ts-nocheck
// Part of npm run build: adds the new game's early version to dist/ as next.html, which the server opens at /next.
// It is built on its own, after the front page, so nothing here can change the front page's files. The test scene is left out.
import { build } from 'vite';
delete process.env.VITE_TEST_SCENE;
await build({ logLevel: 'warn', build: { emptyOutDir: false, chunkSizeWarningLimit: 900, rolldownOptions: { input: 'next.html' } } });
