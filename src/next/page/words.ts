/** Every name and line in the new game. */
import type { Family, Game, Node, ShopItem, Thing } from '../rules';
import * as R from '../rules';
import type { Numbers } from '../numbers';

export const THING: Record<Thing, { icon: string; name: string }> = {
  corn: { icon: '🌽', name: 'Corn' }, chickens: { icon: '🐔', name: 'Chickens' }, goats: { icon: '🐐', name: 'Goats' }, cows: { icon: '🐄', name: 'Cows' },
  haystacks: { icon: '🌾', name: 'Haystacks' }, chairs: { icon: '🪑', name: 'Chairs' }, balloons: { icon: '🎈', name: 'Balloons' }, pianos: { icon: '🎹', name: 'Pianos' }, barns: { icon: '🛖', name: 'Barns' },
};
export const ROLE: Record<Family, string> = {
  quick: 'ripens fastest, and teaches villagers fastest', many: 'pays extra Ash', light: 'stays up there and helps the next few eruptions', heavy: 'the most size for its space',
};
export const TOUCH: Record<Family, (t: string, tap: string, swipe: string) => string> = {
  quick: (t, _tap, swipe) => `${swipe} the ripe ${t}`, many: (t, tap) => `${tap} the ${t} that are ready`,
  light: (t) => `Drag the ${t} up past the fence`, heavy: (t) => (t === 'cows' ? 'Drag the hay to a hungry cow' : `Drag the planks to the ${t}`),
};
export const ITEM: Record<ShopItem, { icon: string; name: string; does: string }> = {
  heat: { icon: '🔥', name: 'Hotter fire', does: 'every eruption goes higher' }, soil: { icon: '🪱', name: 'Richer soil', does: 'everything ripens faster' },
  room: { icon: '📦', name: 'More room', does: 'every plot holds more' }, school: { icon: '🏫', name: 'School', does: 'villagers learn faster' },
};
/** By the target's id in numbers.json. A test checks that every target a player can reach is here. */
export const SKY: Record<string, { icon: string; the: string; broke: string }> = {
  treetops: { icon: '🐦', the: 'the seagull', broke: 'The seagull is fine. It smells of toast and will not talk about it.' },
  kite: { icon: '🪁', the: 'the kite', broke: "Somebody's kite is gone. The string is still up there." },
  clouds: { icon: '☁️', the: 'the clouds', broke: 'There is a hole in the cloud. It rains sideways now.' },
  mountain: { icon: '🏔️', the: 'the mountain top', broke: 'The next mountain over is a bit shorter.' },
  jet: { icon: '✈️', the: 'the passenger jet', broke: 'The jet is fine. The passengers have written a letter.' },
  balloon: { icon: '🌡️', the: 'the weather balloon', broke: 'The weather balloon’s last report: hot.' },
  edge: { icon: '🌌', the: 'the edge of space', broke: 'You broke the edge of space. It was only ever a line.' },
  station: { icon: '🛰️', the: 'the space station', broke: 'The space station has moved over. It wants its boot back.' },
  glove: { icon: '🧤', the: 'the lost space glove', broke: 'The lost glove is now two lost half gloves.' },
  spy: { icon: '🔭', the: 'the spy satellite', broke: 'The spy satellite saw everything. Not any more.' },
};
/** The words for a target by its place in the sky. */
export const skyOf = (N: Numbers, i: number) => SKY[N.sky[i].id];
/** The scales, by their id in numbers.json. */
export const PLACE: Record<string, string> = { village: 'The Village', island: 'The Island' };
/** Things that wash up. Only a joke for now: the Almanac comes later. */
export const FINDS = ['a boot from the space station', 'a slightly melted flag', 'half a glove', 'a very hot spoon', "a pilot's hat", 'a kite string, no kite', 'a chair that made it', 'one surprised fish'];
export const VILLAGERS = ['Olm', 'Pip', 'Cinder', 'Moss', 'Tuck', 'Bramble', 'Sooty', 'Fern', 'Pebble', 'Wick', 'Dusty', 'Clod', 'Ember', 'Nettle'];
export const nameOf = (i: number) => VILLAGERS[i % VILLAGERS.length];

const times = (n: number) => `×${Math.round(n * 100) / 100}`, more = (n: number) => `${Math.round((n - 1) * 100)}%`;
export const NODE: Record<Node, { icon: string; name: string; does: (n: number) => string }> = {
  hotter: { icon: '🌋', name: 'Hotter magma', does: (n) => `Every eruption goes ${times(n)} as high` },
  hottest: { icon: '☄️', name: 'Hottest magma', does: (n) => `Every eruption goes ${times(n)} as high` },
  double: { icon: '💥', name: 'Second blast', does: (n) => `A hit counts as ${n}` },
  field: { icon: '🌱', name: 'Packed lunch', does: (n) => `Start after each Big One with ${n} more Ash` },
  deepsoil: { icon: '🪨', name: 'Deep soil', does: (n) => `Everything ripens ${more(n)} faster` },
  bigplots: { icon: '🧺', name: 'Big plots', does: (n) => `Every plot holds ${times(n)} as much` },
  learners: { icon: '🎓', name: 'Quick learners', does: (n) => `Villagers learn ${times(n)} as fast` },
  nimble: { icon: '🏃', name: 'Nimble hands', does: (n) => `Villagers work ${more(n)} faster` },
  second: { icon: '🎭', name: 'Second job', does: () => 'A villager who changes jobs remembers the old one' },
  dust: { icon: '🌫️', name: 'Finer dust', does: (n) => `Every eruption pays ${times(n)} the Ash` },
  longer: { icon: '🪐', name: 'Longer up there', does: (n) => `Light things stay up for ${n} more eruptions` },
  trophies: { icon: '🏆', name: 'Trophies', does: (n) => `Breaking something pays ${times(n)} the Ash` },
  swipe: { icon: '🖐️', name: 'Wide hands', does: (n) => `One touch gathers ${n}` },
  deals: { icon: '🗺️', name: 'Cheap land', does: (n) => `Land costs ${Math.round((1 - n) * 100)}% less` },
  armful: { icon: '🧑‍🌾', name: 'Armfuls', does: (n) => `One touch gathers ${n} times as many again` },
};

/** What breaking the last thing gave, in a few words each. */
export function gifts(g: Game, N: Numbers, broke: number): string[] {
  const id = N.sky[broke].id, out: string[] = [];
  if (R.offers(g, N) && (broke + 1) % Math.max(1, N.villagers.every) === 0) out.push(`${nameOf(g.villagers.length + R.offers(g, N) - 1)} wants to join, for some Ash`);
  for (const t of R.thingsOf(N)) if (N.things[t].opens === id) out.push(`new to grow: ${THING[t].icon} ${THING[t].name}`);
  for (const s of R.itemsOf(N)) if (N.shop[s].opens === id) out.push(`new in the shop: ${ITEM[s].icon} ${ITEM[s].name}`);
  if (N.beach.opens === id) out.push('the beach is open');
  if (N.bigOne.opens === id) out.push('the Big One is ready');
  if (g.bigOnes && R.nodesOf(N).some((x) => N.tree[x].opens === id)) out.push('new upgrades inside the mountain');
  return out;
}
