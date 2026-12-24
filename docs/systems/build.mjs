// Builds the systems page from the game itself: the real rules, numbers, simulator report and pretend player's hands.
// `node docs/systems/build.mjs` writes systems-page/index.html. With --print it prints the page instead: the dev server uses that for /systems.
// Numbers and rules are always current. The words are updated on request, so the page itself says when a system isn't explained yet.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
const root = new URL('../../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const page = read('docs/systems/page.html'), data = JSON.parse(read('src/data/tuning.json')), notes = JSON.parse(read('docs/systems/notes.json'));
const problems = [], missing = [], need = (ok, what) => { if (!ok) problems.push(what); };

// A group of numbers with no section is listed at the top of the page, so nothing goes missing quietly.
const groups = new Set(Object.values(data).map((e) => e.group)), covered = new Set([...page.matchAll(/data-groups="([^"]*)"/g)].flatMap((m) => m[1].split('|')));
for (const g of groups) if (!covered.has(g)) missing.push(g);
for (const g of covered) need(groups.has(g), `The page has a section for "${g}", which the game no longer has`);
for (const [, k] of page.matchAll(/data-v="(\w+)"/g)) need(k in data, `The page shows "${k}", which is not a setting`);
const ids = new Set([...page.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]));
for (const n of [...notes.calls, ...notes.questions]) need(ids.has(n.at), `notes.json points to "${n.at}", which is not a section`);

const code = stripTypeScriptTypes(read('src/core/rules.ts')), names = [...code.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
const rules = `(()=>{${code.replace(/^export /gm, '')}\nreturn {${names.join(',')}}})()`;
const row = read('docs/balance/report.md').match(/^\| New player, buys a mix \|(.*)\|$/m)?.[1].split('|').map((s) => s.trim());
need(row?.length === 9, 'The simulator report has no "New player, buys a mix" row');
const hands = read('sim/player.ts').match(/\bnew: \{([^}]*)\}/)?.[1];
need(hands, 'sim/player.ts has no "new" hand speeds');
if (problems.length) { console.error(`The systems page can't be built:\n- ${problems.join('\n- ')}`); process.exit(1); }
const live = process.argv.includes('--print');

const commit = execSync('git log -1 --format=%h -- src sim docs/balance', { cwd: root }).toString().trim();
const safe = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
const game = `const DATA=${safe(data)},NOTES=${safe(notes)},SIM=${safe(row)},HANDS={${hands}},MISSING=${safe(missing)},BUILD=${safe({ live, commit, date: new Date().toLocaleDateString('en-CA') })};\nconst R=${rules};`;
const html = page.replace('/*GAME*/', () => game);
if (live) process.stdout.write(html);
else {
  mkdirSync(new URL('systems-page/', root), { recursive: true });
  writeFileSync(new URL('systems-page/index.html', root), html);
  console.log(`Wrote systems-page/index.html from ${commit}.${missing.length ? ` Not explained yet: ${missing.join(', ')}` : ''}`);
}
