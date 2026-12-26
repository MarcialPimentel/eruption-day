// @ts-nocheck
// npm run new: packs the front page (the Big One) into one file, play/eruption-day-new.html, and the versions before it into play/eruption-day-people.html, play/eruption-day-ash.html and play/eruption-day-before.html. The one-chain version goes into play/eruption-day-chain.html, and growing the volcano into play/eruption-day-grow.html.
// Double-click one to play: no server, no internet, and its own save. `new front`, `new people`, `new ash`, `new before`, `new chain` or `new grow` packs only that one.
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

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
const only = process.argv[2];
for (const [name, input, to] of [['front', 'index.html', 'new'], ['people', 'people.html', 'people'], ['ash', 'ash.html', 'ash'], ['before', 'before.html', 'before'], ['chain', 'chain.html', 'chain'], ['grow', 'grow.html', 'grow']]) if (!only || only === name) await pack(input, `play/eruption-day-${to}.html`);
