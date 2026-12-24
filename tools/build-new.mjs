// @ts-nocheck
// npm run new: packs the new game into one file, play/eruption-day-new.html. Double-click it to play: no server, no internet, and its own save.
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

process.env.VITE_TEST_SCENE = '1'; // Marz's own copy keeps the test scene

const out = await build({ logLevel: 'warn', build: { write: false, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 2000, rolldownOptions: { input: 'index.html', output: { codeSplitting: false } } } });
const files = (Array.isArray(out) ? out[0] : out).output, text = (f) => (f.type === 'chunk' ? f.code : String(f.source));
const css = files.filter((f) => f.fileName.endsWith('.css')).map(text).join('\n'), js = files.filter((f) => f.type === 'chunk');
if (js.length !== 1) throw new Error(`expected one script, found ${js.length}`);
const page = text(files.find((f) => f.fileName === 'index.html'))
  .replace(/<link rel="stylesheet"[^>]*>/g, () => `<style>${css}</style>`)
  .replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace('</body>', () => `<script type="module">${js[0].code.replaceAll('</script', '<\\/script')}</script>\n</body>`);
if (/(src|href)="[./]/.test(page.replace(/<script[\s\S]*<\/script>/, ''))) throw new Error('something was left outside the file');
mkdirSync('play', { recursive: true });
writeFileSync('play/eruption-day-new.html', page);
console.log(`play/eruption-day-new.html, ${Math.round(page.length / 1024)} KB`);
