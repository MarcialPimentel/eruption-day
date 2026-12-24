// @ts-nocheck
// npm run new: packs the front page (the ash loop) into one file, play/eruption-day-new.html, and the version before it into play/eruption-day-before.html.
// Double-click one to play: no server, no internet, and its own save. `new before` or `new front` packs only that one.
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
// npm run new:coop: only the coop test (coop.html), which isn't live.
if (only === 'coop') { await pack('coop.html', 'play/eruption-day-direction.html'); process.exit(0); }
if (only !== 'before') await pack('index.html', 'play/eruption-day-new.html');
if (only !== 'front') await pack('before.html', 'play/eruption-day-before.html');
