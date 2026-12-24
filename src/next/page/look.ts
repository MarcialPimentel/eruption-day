/**
 * The new game's one theme file: every color and font on its page and in its world. Art direction replaces it.
 * It shares nothing with the live game's src/theme.ts, so changing it never touches the front page.
 */
export const look = {
  sky: ['#bfe4ee', '#8cc7e6', '#3b6fb5', '#1a2452', '#0d1130'],
  sea: '#6fb7c9', sand: '#ecd9a6', grass: '#9cc977', tile: '#c8a878', tileFull: '#f2c744', tileEmpty: '#b5d694', tilePick: '#ffffff',
  rock: '#87695a', lava: '#ff7a2f', lavaHot: '#ffd166', smoke: '#6d6470',
  stalk: '#5b9a46', corn: '#f6c93b', egg: '#fff6e3', chicken: '#ffffff', comb: '#d8432f', calf: '#c98f5e', cow: '#7a4b32', patch: '#f7efe4', hay: '#e2b84a', goat: '#d9d4cc', horn: '#6b5a48', fence: '#a07a4e', drop: '#fff1a8',
  ashBody: '#5c5a63', ashHead: '#76737e', ember: '#ff9b4a', leaf: '#4f8f55', trunk: '#7c5a3c', cloud: '#ffffff', moon: '#e9e6da', crater: '#c9c5b6', mars: '#d4714a', marsDark: '#a94f33', neptune: '#4d7be0', neptuneDark: '#365bb8',
  ink: '#2b2430', paper: '#fff9ec', line: '#d9c9a8', button: '#ffffff', erupt: '#d8432f', eruptText: '#ffffff', good: '#2f7d4f', muted: '#75695f',
  font: 'system-ui, "Segoe UI", Roboto, sans-serif',
  chair: '#b5764a', balloon: '#e2574c', basket: '#a07a4e', piano: '#3a3340', keys: '#fff6e3', barn: '#b8423a', roof: '#6b4a3a', chief: '#f2c744', chiefHat: '#d8432f',
  soot: '#5c5a63', seed: '#7cc35a', find: '#8f6fd6', skill: '#2f7d4f', metal: '#c3ccd6', panel: '#3f6fb5', film: '#bfe4ee', glove: '#f7efe4', kite: '#e2574c', magma: '#c2402c',
  light: '#ffffff', bounce: '#b9a98c', sun: '#fff3d9', star: '#ffffff', shade: '#000000', vein: '#5b463c', shut: '#b7a79a',
};
// The page's styles read the same colors, as var(--name).
for (const [k, v] of Object.entries(look)) if (typeof v === 'string') document.documentElement.style.setProperty(`--${k}`, v);
