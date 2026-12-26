// @ts-nocheck
// Part of npm run build: adds the other versions to dist/. grow.html is growing the volcano, which the server opens at /grow, chain.html is the one-chain version, which the server opens at /chain, people.html is the people version, which the server opens at /people, ash.html the ash loop, at /ash, before.html the village version, at /before,
// and old.html the first game, at /old. Each is built on its own, after the front page. The test scenes are left out.
import { build } from 'vite';
delete process.env.VITE_TEST_SCENE;
for (const input of ['grow.html', 'chain.html', 'people.html', 'ash.html', 'before.html', 'old.html']) await build({ logLevel: 'warn', build: { emptyOutDir: false, chunkSizeWarningLimit: 900, rolldownOptions: { input } } });
