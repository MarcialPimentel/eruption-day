// @ts-check
/**
 * Every version of the game, newest first. This is the only list: the server, the build, the release check, the test scene (/?test) and the tests all read it.
 *
 * To add a version: make its page (like grow.html, with its script in src/next/...), and add one entry here. A test fails if a page or a game's main.ts isn't in the list.
 * To make it the front page: put its id in LATEST. Nothing else moves: every version keeps its own address and its own save.
 *
 * It sits in server/ because the live image holds only server/ and dist/.
 */

/**
 * @typedef {object} Version
 * @property {string} id
 * @property {string} at Its address, which never changes. The latest one also answers at /.
 * @property {string} page Its file, at the top of the repo.
 * @property {string} name
 * @property {string} line One line for the test scene's list.
 * @property {string} save The name its save is kept under. Players' games are there, so it never changes.
 * @property {string} [reads] Another version's save it may read, never write.
 */

/** The version on the front page. */
export const LATEST = 'hotter';

/** @type {Version[]} */
export const VERSIONS = [
  { id: 'hotter', at: '/hotter', page: 'hotter.html', name: 'Hotter (Eruption v4)', line: 'A volcano can only get as hot as its walls. Build them, burn everything, erupt, start on what is left.', save: 'eruption-day-new-hotter-1' },
  { id: 'grow', at: '/grow', page: 'grow.html', name: 'Grow the volcano', line: 'Start with a sandcastle of a volcano. Dig, forge and build it up, wide or tall, until it can break Jupiter.', save: 'eruption-day-new-grow-1' },
  { id: 'chain', at: '/chain', page: 'chain.html', name: 'The one chain', line: "Every row makes the row under it, from a chicken to a black hole. It grows while it's closed.", save: 'eruption-day-new-chain-1' },
  { id: 'big', at: '/big', page: 'big.html', name: 'The Big One', line: 'Put people to work, then throw in the whole island and start again on a bigger mountain.', save: 'eruption-day-new-big-1', reads: 'eruption-day-new-people-1' },
  { id: 'people', at: '/people', page: 'people.html', name: 'The people version', line: 'Put people to work while the pile grows, and choose when to erupt.', save: 'eruption-day-new-people-1' },
  { id: 'ash', at: '/ash', page: 'ash.html', name: 'The ash loop', line: 'Shape animals from ash and fling them into the volcano by hand.', save: 'eruption-day-new-ash-1' },
  { id: 'before', at: '/before', page: 'before.html', name: 'The village version', line: 'Plant plots, raise animals and grow a village that feeds the volcano.', save: 'eruption-day-new-1' },
  { id: 'old', at: '/old', page: 'old.html', name: 'The first game', line: 'Corn, chickens and cows on nine plots, in plain shapes.', save: 'eruption-day-sandbox-2' },
];

/** @type {Version} */
export const latest = /** @type {Version} */ (VERSIONS.find((v) => v.id === LATEST));

/** The front page is the latest version's own page, with the game's name as its title, and open to search engines. @param {string} html */
export const asFront = (html) => html.replace(/<title>[^<]*<\/title>/, '<title>Eruption Day</title>').replace(/[ \t]*<meta name="robots"[^>]*>\r?\n?/, '');

/** The page for an address, or null. /?test is the test scene. @param {string} path @param {URLSearchParams} query */
export const pageAt = (path, query) => (path === '/' ? (query.has('test') ? 'test.html' : 'index.html') : VERSIONS.find((v) => path === v.at || path === `${v.at}/`)?.page ?? null);
