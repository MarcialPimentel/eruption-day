/** Volcanic Jade: every colour of the woodcut look. World colours are plates of ink; the names are the only thing the drawings use. */
export const tones = {
  // The key block: the black that defines everything
  ink: '#101E20',
  // Cool plates: the land, the sea, the stone
  deep: '#153B30', leaf: '#1F5A45', teal: '#205D59', jade: '#39877A', mint: '#83B5A0', stone: '#5E7F76', stoneLit: '#94AC9F',
  // The paper
  bone: '#EADFC0',
  // Planks, posts and trunks
  wood: '#8C7450',
  // Ripe: ready to throw, and nothing else
  ripe: '#D6D154',
  // Hot plates: the volcano, and what it has touched
  crimson: '#701E24', magma: '#C82D28', orange: '#F05A24', ember: '#FF9C39', core: '#FFD27A',
} as const;
export type Tone = keyof typeof tones;
export const hot: Tone[] = ['crimson', 'magma', 'orange', 'ember', 'core'];
/** Menus are paper by day and jungle by night. Text pairs are checked at 4.5 to 1 in tests/woodcut-theme.test.ts. */
export const menus = {
  day: { paper: '#EADFC0', text: '#101E20', soft: '#3B4F49', accent: '#205D59', onAccent: '#EADFC0' },
  night: { paper: '#153B30', text: '#EADFC0', soft: '#A9CDBB', accent: '#83B5A0', onAccent: '#101E20' },
  erupt: { fill: '#FF9C39', text: '#101E20' }, big: { fill: '#701E24', text: '#FFD27A' },
};
