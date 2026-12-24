/**
 * The new game's one theme file: every color and font on its page and in its world. The look is Volcanic Brutalism (docs/pipeline/03b-woodcut.md): a colored woodcut print, a cool world of jade and stone in solid black, with red and orange kept for the volcano.
 * It shares nothing with the first game's src/theme.ts, so changing it never touches /old.
 */
export const look = {
  sky: ['#83b5a0', '#39877a', '#205d59', '#153b30', '#0c1719'],
  sea: '#205d59', sand: '#eadfc0', grass: '#39877a', tile: '#153b30', tileFull: '#a9a64c', tileEmpty: '#1f5a45', tilePick: '#b9cdb0',
  rock: '#24383a', lava: '#f05a24', lavaHot: '#ff9c39', smoke: '#24383a',
  stalk: '#39877a', corn: '#d6d154', egg: '#eadfc0', chicken: '#eadfc0', comb: '#8c7450', calf: '#8c7450', cow: '#5e4e35', patch: '#eadfc0', hay: '#b59a5e', goat: '#94ac9f', horn: '#101e20', fence: '#8c7450', drop: '#ffd27a',
  ashBody: '#5e7f76', ashHead: '#94ac9f', ember: '#ff9c39', leaf: '#1f5a45', trunk: '#5e4e35', cloud: '#eadfc0', moon: '#eadfc0', crater: '#94ac9f', mars: '#d4714a', marsDark: '#5e4e35', neptune: '#4d7be0', neptuneDark: '#365bb8',
  // Menus are paper with a black key block. The hot buttons are the only hot things on them.
  ink: '#101e20', paper: '#eadfc0', line: '#3b4f49', button: '#f4ecd6', erupt: '#ff9c39', eruptText: '#101e20', big: '#701e24', bigText: '#ffd27a', good: '#205d59', muted: '#3b4f49',
  plank: '#101e20', plankLight: '#153b30', slab: '#eadfc0',
  // Titles, buttons and big numbers are the game's own cut capitals (letters.ts). Nunito is the pick for reading; its file waits for Marz's yes to a download, so the next names show until then.
  font: '"Nunito", system-ui, "Segoe UI", Roboto, sans-serif', display: '"Arial Black", system-ui, sans-serif',
  chair: '#b59a5e', balloon: '#39877a', basket: '#8c7450', piano: '#3b4f49', keys: '#eadfc0', barn: '#8c7450', roof: '#b59a5e', chief: '#eadfc0', chiefHat: '#39877a',
  soot: '#5e7f76', seed: '#1f5a45', find: '#83b5a0', skill: '#39877a', metal: '#94ac9f', panel: '#205d59', film: '#83b5a0', glove: '#eadfc0', kite: '#39877a', magma: '#c82d28',
  light: '#ffffff', bounce: '#8c7450', sun: '#ffd27a', star: '#eadfc0', shade: '#101e20', vein: '#5e4e35', shut: '#94ac9f',
};
// The page's styles read the same colors, as var(--name).
for (const [k, v] of Object.entries(look)) if (typeof v === 'string') document.documentElement.style.setProperty(`--${k}`, v);

/** The world's own inks, by what they are cut from. The same ten as Marz's color note, with paper, stone, wood and ripe beside them. */
export const world = {
  // The black everything is cut out of
  ink: '#101e20',
  // The island
  jungleDark: '#153b30', jungle: '#1f5a45', leaf: '#205d59', grass: '#39877a', grassLight: '#83b5a0',
  sand: '#eadfc0', sandWet: '#94ac9f', soil: '#153b30',
  // Teal: the sea, and everything the player owns or has done (capes, paint, marks on the sky, lanterns)
  seaShallow: '#39877a', sea: '#205d59', seaDeep: '#1a4a4a', foam: '#eadfc0', teal: '#39877a', tealDark: '#205d59', lantern: '#83b5a0',
  // Cut wood and stone
  basalt: '#205d59', basaltLight: '#83b5a0', wood: '#8c7450', woodDark: '#5e4e35', woodLight: '#b59a5e',
  // Woven and bleached things
  shell: '#eadfc0', fibre: '#c9b98f', thatch: '#94ac9f', cloud: '#eadfc0',
  // Ripe: ready to throw, and nothing else
  ripe: '#d6d154',
  // Heat: only the volcano
  lavaRed: '#c82d28', lava: '#f05a24', lavaHot: '#ff9c39', core: '#ffd27a', ember: '#ff9c39',
  // After the blast
  ash: '#94ac9f', smoke: '#24383a',
  // Animals and objects, kept off red
  hide: '#5e4e35', patch: '#eadfc0', goat: '#94ac9f', horn: '#101e20', feather: '#eadfc0', beak: '#8c7450', piano: '#101e20',
  // Villagers' capes by job. Never red.
  capes: ['#39877a', '#eadfc0', '#b59a5e', '#1f5a45', '#83b5a0'],
};

/** The sky and light for each time of day, and for the minutes around an eruption. */
export const sky = {
  day: { top: '#205d59', horizon: '#83b5a0', hemiSky: '#e6efe4', hemiGround: '#39584c', hemi: 1.15, sun: '#fff1d0', sunPower: 2.5, sea: 1 },
  night: { top: '#08191a', horizon: '#153b30', hemiSky: '#6fa89c', hemiGround: '#2a5a4e', hemi: 1.35, sun: '#9fd0c4', sunPower: 0.8, sea: 0.34 },
  storm: { top: '#060f10', horizon: '#153b30', hemiSky: '#6f8f88', hemiGround: '#17382f', hemi: 0.9, sun: '#ffd2a8', sunPower: 0.5, sea: 0.2 },
  glow: '#f05a24', space: '#060f10',
};
