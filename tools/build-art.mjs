// @ts-nocheck
// npm run art and npm run art:woodcut: pack an art mock-up into one file in docs/art. Double-click it: no server, no internet. It is never part of the public build.
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const [from = 'art.html', to = 'eruption-day-mockup.html', size = 'size.json'] = process.argv.slice(2);
const out = await build({ logLevel: 'warn', build: { write: false, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 2000, rolldownOptions: { input: from } } });
const files = (Array.isArray(out) ? out[0] : out).output, text = (f) => (f.type === 'chunk' ? f.code : String(f.source));
const css = files.filter((f) => f.fileName.endsWith('.css')).map(text).join('\n'), js = files.filter((f) => f.type === 'chunk');
if (js.length !== 1) throw new Error(`expected one script, found ${js.length}`);
const page = text(files.find((f) => f.fileName === from))
  .replace(/<link rel="stylesheet"[^>]*>/g, () => `<style>${css}</style>`)
  .replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace('</body>', () => `<script type="module">${js[0].code.replaceAll('</script', '<\\/script')}</script>\n</body>`);
if (/(src|href)="[./]/.test(page.replace(/<script[\s\S]*<\/script>/, ''))) throw new Error('something was left outside the file');
mkdirSync('docs/art', { recursive: true });
writeFileSync(`docs/art/${to}`, page);
const gz = Math.round(gzipSync(js[0].code).length / 1024);
writeFileSync(`docs/art/${size}`, `${JSON.stringify({ pageKB: Math.round(page.length / 1024), scriptGzipKB: gz })}\n`);
console.log(`docs/art/${to}, ${Math.round(page.length / 1024)} KB (script ${gz} KB zipped)`);
