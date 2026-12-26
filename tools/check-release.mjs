// What a release may hold: the front page (the Big One), the people version before it (people.html, at /people), growing the volcano (grow.html, at /grow), the one-chain version (chain.html, at /chain), the ash loop (ash.html, at /ash), the village version (before.html, at /before), the first game (old.html, at /old), and their scripts and styles.
// Marz can only go back to a version that's still there, so a missing one stops the release.
// The new game may also bring fonts, pictures, models and sound, within a size limit. The first game may not.
// No version may touch another's save, the first game may share nothing, and no page may hold a test scene, the systems page or the art mock-up (art.html, src/art).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
/** For the new game's fonts, pictures, models and sound, in MB. The server keeps every file in memory, so the total matters too. */
const MOST_EACH = 5, MOST_ALL = 25, EXTRA = /^assets\/[\w.-]+\.(woff2|webp|png|jpg|glb|mp3|ogg)$/;
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').slice(5)), wrong = [];
const read = (/** @type {string} */ f) => readFileSync(`dist/${f}`, 'utf8');
/** A page and every built file it can load, directly or not. @param {string} page */
const loads = (page) => { const seen = new Set([page]); for (const f of seen) for (const x of files) if (x !== f && x.startsWith('assets/') && read(f).includes(x.slice(7))) seen.add(x); return [...seen]; };
for (const f of files) if (!/^((index|grow|chain|people|ash|before|old)\.html|assets\/[\w-]+\.(js|css))$/.test(f) && !EXTRA.test(f)) wrong.push(`unexpected file ${f}`);
const front = existsSync('dist/index.html') ? loads('index.html') : [], chain = existsSync('dist/chain.html') ? loads('chain.html') : [], grow = existsSync('dist/grow.html') ? loads('grow.html') : [], people = existsSync('dist/people.html') ? loads('people.html') : [], ash = existsSync('dist/ash.html') ? loads('ash.html') : [], before = existsSync('dist/before.html') ? loads('before.html') : [], old = existsSync('dist/old.html') ? loads('old.html') : [];
const holds = (/** @type {string[]} */ list, /** @type {string} */ words) => list.some((f) => read(f).includes(words));
for (const w of ['test-scene', '__tuning', '__game', '__new', '__ash', '__coop', '__big', '__chain', '__grow', 'systems-page', 'docs/systems', '__art', 'Art mock-up']) if (holds(files, w)) wrong.push(`${w} is in the build`);
if (!holds(front, 'eruption-day-new-big-1')) wrong.push('the front page is not the Big One');
if (!holds(chain, 'eruption-day-new-chain-1')) wrong.push('no one-chain version at /chain, or its save has a new name');
for (const w of ['eruption-day-new-1', 'eruption-day-new-ash', 'eruption-day-new-people', 'eruption-day-new-big', 'Copy the run log']) if (holds(chain, w)) wrong.push(`/chain touches another version's save, or has a button only for Marz (${w})`);
if (holds([...front, ...people, ...ash, ...before], 'eruption-day-new-chain')) wrong.push("another version touches the one chain's save");
if (!chain.length || !/name="robots" content="noindex/.test(read('chain.html'))) wrong.push('/chain may be listed by search engines');
if (!holds(grow, 'eruption-day-new-grow-1')) wrong.push('no grow-the-volcano version at /grow, or its save has a new name');
for (const w of ['eruption-day-new-1', 'eruption-day-new-ash', 'eruption-day-new-people', 'eruption-day-new-big', 'eruption-day-new-chain', 'Copy the run log']) if (holds(grow, w)) wrong.push(`/grow touches another version's save, or has a button only for Marz (${w})`);
if (holds([...front, ...people, ...ash, ...before, ...chain], 'eruption-day-new-grow')) wrong.push("another version touches the grow version's save");
if (!grow.length || !/name="robots" content="noindex/.test(read('grow.html'))) wrong.push('/grow may be listed by search engines');
if (!holds(people, 'eruption-day-new-people-1')) wrong.push('no people version at /people, or its save has a new name');
for (const w of ['eruption-day-new-1', 'eruption-day-new-ash', 'eruption-day-new-big']) if (holds(people, w)) wrong.push(`/people touches another version's save (${w})`);
if (!people.length || !/name="robots" content="noindex/.test(read('people.html'))) wrong.push('/people may be listed by search engines');
for (const w of ['eruption-day-new-1', 'eruption-day-new-ash']) if (holds(front, w)) wrong.push(`the front page touches an older version's save (${w})`);
if (holds(front, 'Copy the run log')) wrong.push("the front page has the run log button, which is only for Marz's own copies");
if (!holds(ash, 'eruption-day-new-ash-1')) wrong.push('no ash loop at /ash, or its save has a new name');
for (const w of ['eruption-day-new-1', 'eruption-day-new-people', 'eruption-day-new-big']) if (holds(ash, w)) wrong.push(`/ash touches another version's save (${w})`);
if (!ash.length || !/name="robots" content="noindex/.test(read('ash.html'))) wrong.push('/ash may be listed by search engines');
if (!holds(before, 'lost space glove') || !holds(before, 'eruption-day-new-1')) wrong.push('no village version at /before, or its save has a new name');
for (const w of ['eruption-day-new-ash', 'eruption-day-new-people', 'eruption-day-new-big']) if (holds(before, w)) wrong.push(`/before touches a newer version's save (${w})`);
if (!before.length || !/name="robots" content="noindex/.test(read('before.html'))) wrong.push('/before may be listed by search engines');
if (!front.length || !read('index.html').includes('<title>Eruption Day</title>')) wrong.push('the front page has the wrong title');
if (front.length && read('index.html').includes('noindex')) wrong.push('the front page is hidden from search engines');
for (const w of ['eruption-day-sandbox', 'eruption-day-tuning']) if (holds([...front, ...people, ...ash, ...before, ...chain, ...grow], w)) wrong.push(`a newer version touches the first game's save (${w})`);
if (!holds(old, 'Erupt') || !holds(old, 'eruption-day-sandbox-2')) wrong.push('no first game at /old, or its save has a new name');
for (const w of ['quickLearn', 'lost space glove', 'eruption-day-new']) if (holds(old, w)) wrong.push(`/old holds "${w}"`);
if (!old.length || !/name="robots" content="noindex/.test(read('old.html'))) wrong.push('/old may be listed by search engines');
for (const f of new Set([...front, ...people, ...ash, ...before, ...chain, ...grow])) if (old.includes(f)) wrong.push(`${f} is shared with the first game`);
const extra = files.filter((f) => EXTRA.test(f)), mb = (/** @type {string} */ f) => statSync(`dist/${f}`).size / 1e6, all = extra.reduce((n, f) => n + mb(f), 0);
for (const f of extra) { if (old.includes(f)) wrong.push(`/old loads ${f}`); if (![front, people, ash, before, chain, grow].some((v) => v.includes(f))) wrong.push(`nothing loads ${f}`); if (mb(f) > MOST_EACH) wrong.push(`${f} is ${mb(f).toFixed(1)} MB, over ${MOST_EACH}`); }
if (all > MOST_ALL) wrong.push(`fonts, pictures, models and sound come to ${all.toFixed(1)} MB, over ${MOST_ALL}`);
if (wrong.length) { console.error(`Release check failed: ${wrong.join('; ')}`); process.exit(1); }
console.log(`Release check passed. Front page: ${front.join(', ')}. Growing the volcano at /grow: ${grow.join(', ')}. The one-chain version at /chain: ${chain.join(', ')}. The people version at /people: ${people.join(', ')}. The ash loop at /ash: ${ash.join(', ')}. The village version at /before: ${before.join(', ')}. The first game at /old: ${old.join(', ')}.${extra.length ? ` ${extra.length} fonts, pictures, models and sounds, ${all.toFixed(1)} MB.` : ''}`);
