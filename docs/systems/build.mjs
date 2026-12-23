// Builds the systems page from the game itself: the real rules, numbers, simulator report and pretend player's hands.
// `node docs/systems/build.mjs` writes systems-page/index.html. With --check it only looks for things the page has missed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
const root = new URL('../../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const page = read('docs/systems/page.html'), data = JSON.parse(read('src/data/tuning.json')), notes = JSON.parse(read('docs/systems/notes.json'));
const problems = [], need = (ok, what) => { if (!ok) problems.push(what); };

// Every group of numbers needs a place on the page, so a new system can't be left out.
const groups = new Set(Object.values(data).map((e) => e.group)), covered = new Set([...page.matchAll(/data-groups="([^"]*)"/g)].flatMap((m) => m[1].split('|')));
for (const g of groups) need(covered.has(g), `"${g}" is in the game but on no section of the page (data-groups)`);
for (const g of covered) need(groups.has(g), `The page has a section for "${g}", which the game no longer has`);
for (const [, k] of page.matchAll(/data-v="(\w+)"/g)) need(k in data, `The page shows "${k}", which is not a setting`);
const ids = new Set([...page.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]));
for (const n of [...notes.calls, ...notes.questions]) need(ids.has(n.at), `notes.json points to "${n.at}", which is not a section`);

const code = stripTypeScriptTypes(read('src/core/rules.ts')), names = [...code.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
const rules = `(()=>{${code.replace(/^export /gm, '')}\nreturn {${names.join(',')}}})()`;
const row = read('docs/balance/report.md').match(/^\| New player, buys a mix \|(.*)\|$/m)?.[1].split('|').map((s) => s.trim());
need(row?.length === 7, 'The simulator report has no "New player, buys a mix" row');
const hands = read('sim/player.ts').match(/\bnew: \{([^}]*)\}/)?.[1];
need(hands, 'sim/player.ts has no "new" hand speeds');
if (problems.length) { console.error(`The systems page is out of date:\n- ${problems.join('\n- ')}`); process.exit(1); }
if (process.argv.includes('--check')) { console.log('The systems page covers every system.'); process.exit(0); }

const commit = execSync('git log -1 --format=%h -- src sim docs/balance', { cwd: root }).toString().trim();
const safe = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
const game = `const DATA=${safe(data)},NOTES=${safe(notes)},SIM=${safe(row)},HANDS={${hands}},BUILD=${safe({ commit, date: new Date().toLocaleDateString('en-CA') })};\nconst R=${rules};`;
mkdirSync(new URL('systems-page/', root), { recursive: true });
writeFileSync(new URL('systems-page/index.html', root), page.replace('/*GAME*/', () => game));
console.log(`Wrote systems-page/index.html from ${commit}`);
