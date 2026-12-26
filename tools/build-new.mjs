// @ts-nocheck
// npm run new: packs each version in server/versions.mjs but the first game into one file, like play/eruption-day-chain.html.
// Double-click one to play: no server, no internet, and its own save. `new big` or any other id packs only that one, and `new front` the latest.
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { LATEST, VERSIONS } from '../server/versions.mjs';

process.env.VITE_TEST_SCENE = '1'; // Marz's own copy keeps the test scene

async function pack(input, to) {
  const out = await build({ logLevel: 'warn', build: { write: false, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 2000, rolldownOptions: { input, output: { codeSplitting: false } } } });
  const files = (Array.isArray(out) ? out[0] : out).output, text = (f) => (f.type === 'chunk' ? f.code : String(f.source));
  const css = files.filter((f) => f.fileName.endsWith('.css')).map(text).join('\n'), js = files.filter((f) => f.type === 'chunk');
  if (js.length !== 1) throw new Error(`expected one script, found ${js.length}`);
  const page = text(files.find((f) => f.fileName === input))
    .replace(/<link rel="stylesheet"[^>]*>/g, () => `<style>${css}</style>`)
    .replace(/\s*<script type="module"[^>]*><\/script>/, '')
    .replace('</body>', () => `<script type="module">${js[0].code.replaceAll('</script', '<\\/script')}</script>\n</body>`);
  if (/(src|href)="[./]/.test(page.replace(/<script[\s\S]*<\/script>/, ''))) throw new Error('something was left outside the file');
  mkdirSync('play', { recursive: true });
  writeFileSync(to, page);
  console.log(`${to}, ${Math.round(page.length / 1024)} KB`);
}
const only = process.argv[2] === 'front' ? LATEST : process.argv[2];
for (const v of VERSIONS) if (v.id !== 'old' && (!only || only === v.id)) await pack(v.page, `play/eruption-day-${v.id}.html`);
