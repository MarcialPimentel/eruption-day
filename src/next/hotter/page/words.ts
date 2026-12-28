/** Every line in Hotter, and its own short numbers. Names are in ../names.ts. */
import type { Numbers } from '../numbers';
import { DIGGER, FUEL, MATERIAL, SKY, TREE } from '../names';
import * as R from '../rules';

/** In the middle of a sentence. Mars keeps its capital. */
export const low = (s: string) => s[0].toLowerCase() + s.slice(1);
/** Short from the start: three figures and a letter or two. */
const UP = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];
export function count(n: number): string {
  if (!Number.isFinite(n)) return '∞'; if (n < 1000) return String(Math.floor(n + 1e-6));
  let i = Math.floor(Math.log10(n) / 3 + 1e-9), v = n / 1000 ** i; const show = (x: number) => (x >= 100 ? Math.floor(x + 1e-6).toString() : (Math.floor(x * (x >= 10 ? 10 : 100) + 1e-6) / (x >= 10 ? 10 : 100)).toString());
  if (v < 1) { i--; v *= 1000; } if (v >= 1000) { i++; v /= 1000; }
  return i < UP.length ? `${show(v)}${UP[i]}` : n.toExponential(1).replace('+', '');
}
/** For speeds and small piles: one place after the point while they are small. */
export const few = (n: number) => (n < 10 ? String(n < 0.1 ? Math.round(n * 1000) / 1000 : Math.round(n * 10) / 10) : count(n));
export const time = (s: number) => { const h = s / 3600; return s < 90 ? 'a minute' : h < 1 ? `${Math.round(s / 60)} minutes` : h < 1.5 ? 'an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`; };
export const seconds = (s: number) => (s < 90 ? `${Math.ceil(s)} s` : `${Math.round(s / 60)} min`);

export const several = (name: { one: string; many: string }, n: number) => `${count(n)} ${low(n === 1 ? name.one : name.many)}`;
/** The icon for each thing, from the shared set (page/hud/icons.ts). */
export const ICON: Record<string, string> = { hay: 'haystacks', cow: 'cows', barn: 'barns', village: 'old-hut', town: 'town', mountain: 'mountain', moon: 'luna', mars: 'mars', digger: 'digger', lift: 'balloon', drill: 'spy', sand: 'block-sand', rock: 'block-rock', basalt: 'block-basalt', iron: 'block-iron', steel: 'block-steel', comet: 'block-comet' };
/** Things in the sky that are drawn under another name in the shared set (page/world/targets.ts and page/hud/icons.ts). */
const ART: Record<string, string> = { plane: 'jet', moon: 'luna' };
export const art = (id: string) => ART[id] ?? id;
/** What the wreck of a thing gives, as one line. A test checks that every one but the last gives something. */
export function gives(N: Numbers, i: number): string {
  const id = N.sky[i].id, got = [...N.materials.filter((m) => m.opens === id).map((m) => `${MATERIAL[m.id].name} to build with`), ...N.fuels.filter((f) => f.opens === id).map((f) => `${FUEL[f.id].many} to burn`), ...N.diggers.filter((d) => d.opens === id).map((d) => `${DIGGER[d.id].many} to hire`)];
  return got.length ? `New: ${got.join(', ')}.` : '';
}
export const treeDoes = (N: Numbers, id: string) => { const p = N.tree.find((t) => t.id === id)!.power; return TREE[id].does.replace('×', id === 'start' ? low(FUEL[N.fuels[p].id].one) : String(p)); };
export const volcanoName = (g: R.Game, N: Numbers) => (R.tier(g, N) < 0 ? 'Heap of sand' : MATERIAL[N.materials[R.tier(g, N)].id].volcano);
export { DIGGER, FUEL, MATERIAL, SKY, TREE };
