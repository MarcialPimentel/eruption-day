// What a release may hold: the front page (index.html, the latest version), every version in server/versions.mjs, the test scene (test.html, at /?test), and their scripts and styles.
// Marz can only go back to a version that's still there, so a missing one stops the release.
// The versions after the first may also bring fonts, pictures, models and sound, within a size limit. The first game may not, and shares nothing.
// No version may touch another's save or link to another. Test tools may be in the test scene's own files and nowhere else, and no page a player opens may load those. The systems page and the art mock-up (art.html, src/art) stay out.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { asFront, latest, VERSIONS } from '../server/versions.mjs';
/** For fonts, pictures, models and sound, in MB. The server keeps every file in memory, so the total matters too. */
const MOST_EACH = 5, MOST_ALL = 25, EXTRA = /^assets\/[\w.-]+\.(woff2|webp|png|jpg|glb|mp3|ogg)$/;
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').slice(5)), wrong = [];
const read = (/** @type {string} */ f) => readFileSync(`dist/${f}`, 'utf8');
/** A page and every built file it can load, directly or not. @param {string} page */
const loads = (page) => { if (!existsSync(`dist/${page}`)) { wrong.push(`no ${page}`); return []; } const seen = new Set([page]); for (const f of seen) for (const x of files) if (x !== f && x.startsWith('assets/') && read(f).includes(x.slice(7))) seen.add(x); return [...seen]; };
const holds = (/** @type {string[]} */ list, /** @type {string} */ words) => list.some((f) => read(f).includes(words));
const hidden = (/** @type {string} */ page) => existsSync(`dist/${page}`) && /name="robots" content="noindex/.test(read(page));
/** What every name a version stores its game under starts with. @param {string} save */
const stem = (save) => (save === 'eruption-day-new-1' ? save : save.replace(/\d+$/, ''));

const pages = ['index.html', 'test.html', ...VERSIONS.map((v) => v.page)];
for (const f of files) if (!pages.includes(f) && !/^assets\/[\w-]+\.(js|css)$/.test(f) && !EXTRA.test(f)) wrong.push(`unexpected file ${f}`);
const all = VERSIONS.map((v) => ({ ...v, files: loads(v.page) })), front = loads('index.html'), test = loads('test.html'), old = all.find((v) => v.id === 'old')?.files ?? [];
const played = new Set([...front, ...all.flatMap((v) => v.files)]);

// The front page is the latest version, and nothing else.
if (front.length && existsSync(`dist/${latest.page}`) && read('index.html') !== asFront(read(latest.page))) wrong.push(`the front page is not ${latest.name}`);
if (front.length && !read('index.html').includes('<title>Eruption Day</title>')) wrong.push('the front page has the wrong title');
if (hidden('index.html')) wrong.push('the front page is hidden from search engines');

for (const v of all) {
  if (!holds(v.files, v.save)) wrong.push(`no ${v.name} at ${v.at}, or its save has a new name`);
  if (!hidden(v.page)) wrong.push(`${v.at} may be listed by search engines`);
  for (const o of VERSIONS) {
    if (o.id !== v.id && o.save !== v.reads && holds(v.files, stem(o.save))) wrong.push(`${v.at} touches ${o.at}'s save`);
    if (o.id !== v.id && ['"', "'", '`'].some((q) => holds(v.files, `${q}${o.at}${q}`))) wrong.push(`${v.at} links to ${o.at}`);
  }
  if (!['ash', 'before'].includes(v.id) && holds(v.files, 'Copy the run log')) wrong.push(`${v.at} has a button only for Marz`); // those two always showed it
  if (v.id !== 'old') { if (holds(v.files, 'eruption-day-tuning')) wrong.push(`${v.at} touches the first game's numbers`); for (const f of v.files) if (old.includes(f)) wrong.push(`${f} is shared with the first game`); }
}
for (const w of ['quickLearn', 'lost space glove', 'eruption-day-new']) if (holds(old, w)) wrong.push(`/old holds "${w}"`);

// The test scene: in its own files, with its own saves, and never downloaded by a player.
for (const w of ['test-scene', 'test scene: ', '?test', '__tuning', '__game', '__new', '__ash', '__coop', '__big', '__chain', '__grow', '__hotter']) for (const f of files) if (read(f).includes(w) && (played.has(f) || !test.includes(f))) wrong.push(`${w} is in ${f}, which players load`);
for (const f of files) if (/^assets\/test-/.test(f) ? played.has(f) || !test.includes(f) : test.includes(f) && f !== 'test.html' && !EXTRA.test(f)) wrong.push(`${f} is on the wrong side of the test scene`);
if (!holds(test, 'test-scene-key') || !holds(test, latest.save)) wrong.push("the test scene doesn't open the latest version's test tools");
if (!holds(test, 'test scene: ')) wrong.push('the test scene has no saves of its own');
if (!hidden('test.html')) wrong.push('the test scene may be listed by search engines');
for (const w of ['systems-page', 'docs/systems', '__art', 'Art mock-up']) if (holds(files, w)) wrong.push(`${w} is in the build`);

const extra = files.filter((f) => EXTRA.test(f)), mb = (/** @type {string} */ f) => statSync(`dist/${f}`).size / 1e6, total = extra.reduce((n, f) => n + mb(f), 0);
for (const f of extra) { if (old.includes(f)) wrong.push(`/old loads ${f}`); if (!played.has(f)) wrong.push(`no version loads ${f}`); if (mb(f) > MOST_EACH) wrong.push(`${f} is ${mb(f).toFixed(1)} MB, over ${MOST_EACH}`); }
if (total > MOST_ALL) wrong.push(`fonts, pictures, models and sound come to ${total.toFixed(1)} MB, over ${MOST_ALL}`);
if (wrong.length) { console.error(`Release check failed: ${wrong.join('; ')}`); process.exit(1); }
const code = (/** @type {string[]} */ list) => list.filter((f) => !EXTRA.test(f)).join(', ');
console.log(`Release check passed. Front page: ${latest.name} (${code(front)}).\n${all.map((v) => `${v.at}: ${code(v.files)}`).join('\n')}\nTest scene, at /?test only: ${code(test)}.${extra.length ? `\n${extra.length} fonts, pictures, models and sounds, ${total.toFixed(1)} MB.` : ''}`);
