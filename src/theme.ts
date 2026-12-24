/** Every color and font on the page. Plain stand-ins for the sandbox: art direction replaces this file. */
export const theme = {
  sky: ['#bfe4ee', '#8cc7e6', '#3b6fb5', '#1a2452', '#0d1130'],
  sea: '#6fb7c9', sand: '#ecd9a6', grass: '#9cc977', tile: '#c8a878', tileFull: '#f2c744', tileEmpty: '#b5d694', tilePick: '#ffffff',
  rock: '#87695a', lava: '#ff7a2f', lavaHot: '#ffd166', smoke: '#6d6470',
  stalk: '#5b9a46', corn: '#f6c93b', egg: '#fff6e3', chicken: '#ffffff', comb: '#d8432f', calf: '#c98f5e', cow: '#7a4b32', patch: '#f7efe4', hay: '#e2b84a', goat: '#d9d4cc', horn: '#6b5a48', fence: '#a07a4e', drop: '#fff1a8',
  ashBody: '#5c5a63', ashHead: '#76737e', ember: '#ff9b4a', leaf: '#4f8f55', trunk: '#7c5a3c', cloud: '#ffffff', moon: '#e9e6da', crater: '#c9c5b6', mars: '#d4714a', marsDark: '#a94f33', neptune: '#4d7be0', neptuneDark: '#365bb8',
  ink: '#2b2430', paper: '#fff9ec', line: '#d9c9a8', button: '#ffffff', erupt: '#d8432f', eruptText: '#ffffff', good: '#2f7d4f', muted: '#75695f',
  font: 'system-ui, "Segoe UI", Roboto, sans-serif',
};
for (const [k, v] of Object.entries(theme)) if (typeof v === 'string') document.documentElement.style.setProperty(`--${k}`, v);
