/**
 * The proposed look, in one file: every color and font of the art mock-up. On approval this replaces src/theme.ts and src/next/page/look.ts.
 * Rule of the palette: the island is green, teal, wood and shell. Red, orange and hot gold belong to the volcano and to what it has just touched, nowhere else.
 */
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
  storm: { top: '#020d0c', horizon: '#0b2b25', hemiSky: '#6f8f88', hemiGround: '#17382f', hemi: 0.9, sun: '#ffd2a8', sunPower: 0.5, sea: 0.45 },
  glow: '#ff6a2a', space: '#03090d',
};

/** Menus and the HUD. Light is shell paper with deep-green ink; dark is the jungle at night with shell ink. */
export const ui = {
  day: { paper: '#f4ebd0', paper2: '#e7d9b0', ink: '#0e2a25', muted: '#44584f', line: '#a88f55', accent: '#17a398', onAccent: '#06201c', accentText: '#0a5f5b', heat: '#c7301f', onHeat: '#fff6e3', good: '#1b6341', wood: '#5a3920', onWood: '#f4ebd0' },
  night: { paper: '#0f2b27', paper2: '#16392f', ink: '#f4ebd0', muted: '#a9bdb0', line: '#2f6157', accent: '#3fd0bf', onAccent: '#06201c', accentText: '#6fe6d6', heat: '#ff6a3c', onHeat: '#200a05', good: '#8fd694', wood: '#2c1c10', onWood: '#f4ebd0' },
};
export type Mode = 'day' | 'night';

/** Type. Both picks are free to bundle (SIL Open Font License). They are not in the repo yet, so the mock-up shows the stand-ins after them. */
export const fonts = {
  display: '"Lilita One", "Arial Black", "Segoe UI Black", Impact, system-ui, sans-serif',
  body: '"Nunito", "Segoe UI", system-ui, Roboto, sans-serif',
};

/** Every place words sit on a color: [words, background]. The test holds each to 4.5 to 1. */
export const pairs: [keyof typeof ui.day, keyof typeof ui.day][] = [
  ['ink', 'paper'], ['ink', 'paper2'], ['muted', 'paper'], ['muted', 'paper2'], ['accentText', 'paper'], ['onAccent', 'accent'], ['onHeat', 'heat'], ['good', 'paper'], ['onWood', 'wood'],
];

/** How strongly two colors differ, from 1 (the same) to 21 (black on white). */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Puts one mode's menu colors and the fonts on the page, as CSS variables. */
export function applyTheme(mode: Mode) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(ui[mode])) root.style.setProperty(`--${k}`, v);
  for (const k of ['teal', 'tealDark', 'lava', 'lavaHot', 'lavaRed', 'ripe', 'shell', 'woodLight'] as const) root.style.setProperty(`--w-${k}`, world[k]);
  root.style.setProperty('--display', fonts.display); root.style.setProperty('--body', fonts.body);
  root.dataset.mode = mode;
}
