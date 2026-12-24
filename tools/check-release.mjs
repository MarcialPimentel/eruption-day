// What a release may hold: the page and its scripts and styles, nothing else. The test scene, the systems page the new game's rules (src/next) and the art mock-up (src/art) must never be in it.
import { readdirSync, readFileSync } from 'node:fs';
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/'));
const extra = files.filter((f) => !/^dist\/(index\.html|assets\/[\w-]+\.(js|css))$/.test(f));
const all = files.map((f) => readFileSync(f, 'utf8')).join('\n');
const found = ['test-scene', '__tuning', '__game', 'systems-page', 'docs/systems', 'quickLearn', 'lost space glove', 'eruption-day-new', '__art', 'Art mock-up'].filter((m) => all.includes(m));
if (!all.includes('Erupt') || found.length || extra.length) { console.error(`Release check failed. Found: ${[...found, ...extra].join(', ') || 'no game'}`); process.exit(1); }
console.log(`Release check passed: only the game is in the build (${files.map((f) => f.slice(5)).join(', ')}).`);
