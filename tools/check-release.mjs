// What a release may hold: the front page (today's game), the new game's early version (next.html, at /next), and their scripts and styles.
// The new game may also bring fonts, pictures, models and sound, within a size limit. The front page may not.
// The front page must never load or point to the new game, and no page may hold a test scene the systems page or the art mock-up (art.html, src/art).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
/** For the new game's fonts, pictures, models and sound, in MB. The server keeps every file in memory, so the total matters too. */
const MOST_EACH = 5, MOST_ALL = 25, EXTRA = /^assets\/[\w.-]+\.(woff2|webp|png|jpg|glb|mp3|ogg)$/;
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').slice(5)), wrong = [];
const read = (/** @type {string} */ f) => readFileSync(`dist/${f}`, 'utf8');
/** A page and every built file it can load, directly or not. @param {string} page */
const loads = (page) => { const seen = new Set([page]); for (const f of seen) for (const x of files) if (x !== f && x.startsWith('assets/') && read(f).includes(x.slice(7))) seen.add(x); return [...seen]; };
for (const f of files) if (!/^((index|next)\.html|assets\/[\w-]+\.(js|css))$/.test(f) && !EXTRA.test(f)) wrong.push(`unexpected file ${f}`);
const front = existsSync('dist/index.html') ? loads('index.html') : [], next = existsSync('dist/next.html') ? loads('next.html') : [];
const holds = (/** @type {string[]} */ list, /** @type {string} */ words) => list.some((f) => read(f).includes(words));
for (const w of ['test-scene', '__tuning', '__game', '__new', 'systems-page', 'docs/systems', '__art', 'Art mock-up']) if (holds(files, w)) wrong.push(`${w} is in the build`);
if (!holds(front, 'Erupt')) wrong.push('no front page');
for (const w of ['quickLearn', 'lost space glove', 'eruption-day-new', 'next.html', '"/next']) if (holds(front, w)) wrong.push(`the front page holds "${w}"`);
if (!holds(next, 'lost space glove') || !holds(next, 'eruption-day-new')) wrong.push('no new game at /next');
if (!next.length || !/<title>[^<]*early build/.test(read('next.html')) || !read('next.html').includes('Early version')) wrong.push('/next is not labelled as an early version');
if (!next.length || !/name="robots" content="noindex/.test(read('next.html'))) wrong.push('/next may be listed by search engines');
for (const w of ['eruption-day-sandbox', 'eruption-day-tuning']) if (holds(next, w)) wrong.push(`/next touches the front page's save (${w})`);
for (const f of front) if (next.includes(f)) wrong.push(`${f} is shared by both pages`);
const extra = files.filter((f) => EXTRA.test(f)), mb = (/** @type {string} */ f) => statSync(`dist/${f}`).size / 1e6, all = extra.reduce((n, f) => n + mb(f), 0);
for (const f of extra) { if (front.includes(f)) wrong.push(`the front page loads ${f}`); if (!next.includes(f)) wrong.push(`nothing loads ${f}`); if (mb(f) > MOST_EACH) wrong.push(`${f} is ${mb(f).toFixed(1)} MB, over ${MOST_EACH}`); }
if (all > MOST_ALL) wrong.push(`fonts, pictures, models and sound come to ${all.toFixed(1)} MB, over ${MOST_ALL}`);
if (wrong.length) { console.error(`Release check failed: ${wrong.join('; ')}`); process.exit(1); }
console.log(`Release check passed. Front page: ${front.join(', ')}. Early version at /next: ${next.join(', ')}.${extra.length ? ` ${extra.length} fonts, pictures, models and sounds, ${all.toFixed(1)} MB.` : ''}`);
