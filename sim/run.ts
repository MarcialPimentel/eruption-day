/** npm run sim [-- --changes file.json]: plays whole games headless and writes docs/balance/report.md. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defaults, problems, type Tuning } from '../src/core/tuning';
import { play, STYLES, type Hand, type Result } from './player';

const at = process.argv.indexOf('--changes');
const changes = at > 0 ? JSON.parse(readFileSync(process.argv[at + 1], 'utf8')) : {};
const bad = problems(changes);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const T: Tuning = { ...defaults(), ...changes };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const high = (m: number) => (m >= 1e4 ? `${Math.round(m / 1000).toLocaleString('en-US')} km` : `${Math.round(m)} m`);
const FILLS = [0.5, 0.65, 0.8, 0.95];
/** Each style gets its own best moment to erupt, so no style loses just because of that habit. */
const best = (t: Tuning, style: Result['style'], hand: Hand) => FILLS.map((f) => play(t, style, hand, f)).sort((a, b) => Number(b.won) - Number(a.won) || a.real - b.real)[0];
const row = (name: string, r: Result) => `| ${name} | ${clock(r.first)} | ${r.goals.map(clock).concat(Array(4 - r.goals.length).fill('never')).join(' | ')} | ${r.eruptions} | ${Math.round(r.busy * 100)}% |`;
const head = '| Player | First eruption | Treetops | Clouds | Space | Moon | Eruptions | Time with something to do |\n|---|---|---|---|---|---|---|---|';

const typical = play(T, 'mix', 'new'), quick = play(T, 'mix', 'quick');
const styles = STYLES.map((s) => best(T, s, 'new'));
const variants: [string, Partial<Tuning>][] = [
  ['As set', {}], ['Hard wipe: buildings go too', { keepBuildings: 0 }], ['Helper prices multiply', { helperMultiplies: 1 }], ['No free helper', { helperFree: 0 }], ['Ungathered crops are lost', { feedUngathered: 0 }],
];
/** The same new player, with and without ever gathering by hand. Each gets their best moment to erupt. */
const hands = ([['Ungathered crops go in', 1], ['Ungathered crops are lost', 0]] as const).flatMap(([name, on]) => [true, false].map((gathers) => {
  const r = [0.1, 0.2, 0.35, ...FILLS].map((f) => play({ ...T, feedUngathered: on }, 'mix', 'new', f, 1800, gathers)).sort((a, b) => Number(b.won) - Number(a.won) || a.real - b.real)[0];
  return row(`${name}, ${gathers ? 'gathers by hand' : 'never gathers'}`, r);
}));
/** The feeding rule beside today's rules. "Fastest" may erupt as early as the rule allows. */
const feeding = ([['Today', {}], [`Needs ${T.feedingShare}% full`, { needsFeeding: 1 }], ['Ungathered crops are lost', { feedUngathered: 0 }]] as [string, Partial<Tuning>][]).flatMap(([name, v]) => {
  const t = { ...T, ...v }, quickest = (hand: Hand, gathers = true) => [0.1, 0.2, 0.35, ...FILLS].map((f) => play(t, 'mix', hand, f, 1800, gathers)).sort((a, b) => Number(b.won) - Number(a.won) || a.real - b.real)[0];
  const rows: [string, Result][] = [['new player', play(t, 'mix', 'new')], ['new player, fastest', quickest('new')], ['quick player, fastest', quickest('quick')], ['never gathers', quickest('new', false)]];
  return rows.map(([who, r]) => `| ${name} | ${who} | ${r.eruptions ? clock(r.first) : 'never'} | ${r.won ? clock(r.real) : 'never'} | ${r.eruptions} |`);
});
const fastest = [...styles].filter((r) => r.won).sort((a, b) => a.real - b.real);
const text = `# Balance report

_Written by \`npm run sim\`.${Object.keys(changes).length ? ` With changes: \`${JSON.stringify(changes)}\`.` : ''} The players are pretend: their hand speeds are guesses, so trust comparisons more than exact times._

## A whole game

${head}
${row('New player, buys a mix', typical)}
${row('Quick player, buys a mix', quick)}

Targets: first eruption at about 0:30, the Moon at about 5:00. Times include the eruption shows.

New player's eruptions: ${typical.heights.map(high).join(' → ')}.

## Does one way of spending always win?

Each way uses the best of four habits for when to erupt.

${head}
${styles.map((r) => row(r.style, r)).join('\n')}

${fastest.length > 1 ? `Fastest: **${fastest[0].style}** (${clock(fastest[0].real)}), then ${fastest[1].style} (${clock(fastest[1].real)}).` : 'Fewer than two ways reach the Moon.'} "Magma only" buys nothing but height upgrades; if it won, plots and helpers wouldn't matter.

## Does gathering by hand matter?

${head}
${hands.join('\n')}

Each player here also gets to erupt as early as suits them. Helpers still work for the one who never gathers. If the two rows for a rule match, hands don't matter: the quickest game is to erupt as soon as things ripen.

## Volcano needs feeding first

| Rule | Player | First eruption | Moon | Eruptions |
|---|---|---|---|---|
${feeding.join('\n')}

The first "new player" waits until the island is 80% full.

## Rule versions

${head}
${variants.map(([n, v]) => row(n, play({ ...T, ...v }, 'mix', 'new'))).join('\n')}

"Time with something to do" is the share of growing time when the player is working, moving or buying, not waiting.
`;
mkdirSync('docs/balance', { recursive: true });
if (!Object.keys(changes).length) writeFileSync('docs/balance/report.md', text);
console.log(text);
