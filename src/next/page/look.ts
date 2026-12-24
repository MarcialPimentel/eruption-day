/** The new game's few extra colors, on top of the sandbox's stand-ins in src/theme.ts. Art direction (step 2) replaces both. */
import { theme } from '../../theme';

export const look = {
  ...theme,
  chair: '#b5764a', balloon: '#e2574c', basket: '#a07a4e', piano: '#3a3340', keys: '#fff6e3', barn: '#b8423a', roof: '#6b4a3a', chief: '#f2c744', chiefHat: '#d8432f',
  soot: '#5c5a63', seed: '#7cc35a', find: '#8f6fd6', skill: '#2f7d4f', metal: '#c3ccd6', panel: '#3f6fb5', film: '#bfe4ee', glove: '#f7efe4', kite: '#e2574c', magma: '#c2402c',
};
for (const k of ['magma', 'find', 'seed'] as const) document.documentElement.style.setProperty(`--${k}`, look[k]);
