// The test scene must never be in a release build. Its marker text appears only in src/test-scene.
import { readdirSync, readFileSync } from 'node:fs';
const all = readdirSync('dist', { recursive: true }).filter((f) => /\.(js|css|html)$/.test(f)).map((f) => readFileSync(`dist/${f}`, 'utf8')).join('\n');
const found = ['test-scene', '__tuning', '__game'].filter((m) => all.includes(m));
if (!all.includes('Erupt') || found.length) { console.error(`Release check failed. Found: ${found.join(', ') || 'no game'}`); process.exit(1); }
console.log('Release check passed: no test scene in the build.');
