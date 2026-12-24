/**
 * The new game's one theme file: every color and font on its page and in its world. The look is the carved island (docs/pipeline/03-art.md): a green and teal world cut from wood and stone, with red, orange and hot gold kept for the volcano.
 * It shares nothing with the live game's src/theme.ts, so changing it never touches the front page.
 */
export const look = {
  sky: ['#bfe4ee', '#8cc7e6', '#3b6fb5', '#1a2452', '#0d1130'],
  sea: '#1596a0', sand: '#e9d9a8', grass: '#2f7d4a', tile: '#3b2e22', tileFull: '#b9a24e', tileEmpty: '#58a052', tilePick: '#6ff2df',
  rock: '#2b2f33', lava: '#ff5a1f', lavaHot: '#ffb02e', smoke: '#3a3f42',
  stalk: '#58a052', corn: '#e6d43a', egg: '#f4ebd0', chicken: '#f8f2dd', comb: '#d99a2b', calf: '#8a5a35', cow: '#5b3a26', patch: '#f1e6cf', hay: '#e0a92e', goat: '#cfc9b8', horn: '#3d342b', fence: '#8a5a35', drop: '#fff1a8',
  ashBody: '#5c5a63', ashHead: '#76737e', ember: '#ff7a3a', leaf: '#1e6b45', trunk: '#5a3920', cloud: '#f7f3e3', moon: '#e9e6da', crater: '#c9c5b6', mars: '#d4714a', marsDark: '#a94f33', neptune: '#4d7be0', neptuneDark: '#365bb8',
  ink: '#0e2a25', paper: '#f4ebd0', line: '#a88f55', button: '#fbf4dd', erupt: '#c7301f', eruptText: '#fff6e3', good: '#1b6341', muted: '#44584f',
  // Nunito and Lilita One are the picked look. Their files wait for Marz's yes to a download, so the next names in each list show until then.
  // The tray is a plank of dark wood and its buttons are shell slabs.
  plank: '#5a3920', plankLight: '#8a5a35', slab: '#e7d9b0',
  font: '"Nunito", system-ui, "Segoe UI", Roboto, sans-serif', display: '"Lilita One", "Arial Black", system-ui, sans-serif',
  chair: '#b98552', balloon: '#19b5a5', basket: '#8a5a35', piano: '#22262a', keys: '#f4ebd0', barn: '#8a5a35', roof: '#b9a24e', chief: '#f4ebd0', chiefHat: '#19b5a5',
  soot: '#5c5a63', seed: '#58a052', find: '#7fc8e0', skill: '#19b5a5', metal: '#c3ccd6', panel: '#0c6e6a', film: '#bfeee0', glove: '#f7efe4', kite: '#19b5a5', magma: '#d42a1e',
  light: '#ffffff', bounce: '#b9a98c', sun: '#fff3d9', star: '#ffffff', shade: '#000000', vein: '#5b463c', shut: '#b7a79a',
};
// The page's styles read the same colors, as var(--name).
for (const [k, v] of Object.entries(look)) if (typeof v === 'string') document.documentElement.style.setProperty(`--${k}`, v);

/** The carved world's own colors, by what they are cut from. */
export const world = {
  // The island
  jungleDark: '#0b3528', jungle: '#14503a', leaf: '#1e6b45', grass: '#2f7d4a', grassLight: '#58a052',
  sand: '#e9d9a8', sandWet: '#c9b987', soil: '#3b2e22',
  // Teal: the sea, and everything the player owns or has done (capes, paint, marks on the sky, lanterns)
  seaShallow: '#45cdbb', sea: '#1596a0', seaDeep: '#0b5f78', foam: '#eafff6', teal: '#19b5a5', tealDark: '#0c6e6a', lantern: '#6ff2df',
  // Cut wood and stone
  basalt: '#2b2f33', basaltLight: '#4a5057', wood: '#8a5a35', woodDark: '#5a3920', woodLight: '#b98552',
  // Woven and bleached things
  shell: '#f4ebd0', fibre: '#d9c48e', thatch: '#b9a24e', cloud: '#f7f3e3',
  // Ripe: a green-gold that never reads as heat
  ripe: '#e6d43a',
  // Heat: only the volcano
  lavaRed: '#d42a1e', lava: '#ff5a1f', lavaHot: '#ffb02e', core: '#ffe9c2', ember: '#ff7a3a',
  // After the blast
  ash: '#8e9793', smoke: '#3a3f42',
  // Animals and objects, kept off red
  hide: '#5b3a26', patch: '#f1e6cf', goat: '#cfc9b8', horn: '#3d342b', feather: '#f8f2dd', beak: '#d99a2b', piano: '#22262a',
  // Villagers' capes by job. Never red.
  capes: ['#19b5a5', '#f4ebd0', '#d9a441', '#58a052', '#7fc8e0'],
};

/** The sky and light for each time of day, and for the minutes around an eruption. */
export const sky = {
  day: { top: '#2f8fb8', horizon: '#bfeee0', hemiSky: '#dff7f0', hemiGround: '#3c6a4a', hemi: 1.15, sun: '#fff1d0', sunPower: 2.3, sea: 1 },
  night: { top: '#04161d', horizon: '#0e4a4e', hemiSky: '#3f8f95', hemiGround: '#0b2a26', hemi: 0.75, sun: '#9fd8e6', sunPower: 0.7, sea: 0.34 },
  storm: { top: '#020d0c', horizon: '#0b2b25', hemiSky: '#6f8f88', hemiGround: '#17382f', hemi: 0.9, sun: '#ffd2a8', sunPower: 0.5, sea: 0.2 },
  glow: '#ff6a2a', space: '#02100e',
};
