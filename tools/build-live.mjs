// @ts-nocheck
// Part of npm run build: puts the live site in dist/. Each version in server/versions.mjs is built on its own, without its test tools.
// The front page (index.html) is the latest version's page under the game's own title, with the same files, so / and its own address play the same game.
// Last comes the test scene (test.html, at /?test), the only page with test tools in it. Its scripts and styles all start with test-, and no other page loads them.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { asFront, latest, VERSIONS } from '../server/versions.mjs';

const make = (input, name, emptyOutDir = false) => build({ logLevel: 'warn', build: { emptyOutDir, chunkSizeWarningLimit: 900, rolldownOptions: { input, output: {
  entryFileNames: `assets/${name}-[hash].js`, chunkFileNames: `assets/${name}-[hash].js`, assetFileNames: (f) => (f.names?.[0]?.endsWith('.css') ? `assets/${name}-[hash][extname]` : 'assets/[name]-[hash][extname]'),
} } } });
delete process.env.VITE_TEST_SCENE;
// The latest one's files are called front-, so the Windows app can pack just the front page (desktop/package.json).
for (const [i, v] of VERSIONS.entries()) await make(v.page, v === latest ? 'front' : v.id, i === 0);
writeFileSync('dist/index.html', asFront(readFileSync(`dist/${latest.page}`, 'utf8')));
process.env.VITE_TEST_SCENE = '1'; process.env.VITE_BUILD_ID = `${process.env.VITE_BUILD_ID || 'local'} test scene`; // so a note sent from it says so
await make('test.html', 'test');
