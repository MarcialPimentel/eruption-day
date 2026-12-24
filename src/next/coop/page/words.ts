/** Every name and line in the coop loop. */
import * as F from '../../page/format';
import type { Numbers } from '../numbers';
import * as R from '../rules';

export const ONE: Record<R.Animal, [string, string]> = { chickens: ['chicken', 'chickens'], goats: ['goat', 'goats'], cows: ['cow', 'cows'] };
export const NAME: Record<R.Thing, { icon: string; name: string; home: string }> = {
  chickens: { icon: 'chickens', name: 'Coop', home: 'coops' }, goats: { icon: 'goats', name: 'Goat pen', home: 'goat pens' }, cows: { icon: 'cows', name: 'Cow barn', home: 'cow barns' },
  feeder: { icon: 'corn', name: 'Corn feeder', home: '' }, bellows: { icon: 'heat', name: 'Bellows', home: '' }, sieve: { icon: 'dust', name: 'Ash sieve', home: '' },
};
export const several = (n: number, a: R.Animal) => `${F.count(n)} ${ONE[a][n === 1 ? 0 : 1]}`;
const few = (n: number) => String(Math.round(n * 10) / 10), times = (n: number) => (n === 2 ? 'twice' : `${few(n)} times`);
/** What one more would do, with the game's own numbers. */
export function does(g: R.Game, N: Numbers, t: R.Thing): string {
  if (R.isAnimal(N, t)) { const a = N.animals[t], each = a.rate * N.machines.feeder.power ** g.machines.feeder; return `+${few(each)} ${ONE[t][each === 1 ? 0 : 1]} a second${a.lift > 1 ? `. Each lifts like ${few(a.lift)} chickens` : ''}`; }
  const p = times(N.machines[t].power);
  return { feeder: `All your animals come ${p} as fast`, bellows: `Eruptions go ${p} as high`, sieve: `Everything gives ${p} the Ash` }[t];
}
/** What breaking something opened. */
export const gained = (N: Numbers, sky: string): string => { const open = [...R.animalsOf(N), ...R.machinesOf(N)].filter((t) => (R.isAnimal(N, t) ? N.animals[t] : N.machines[t]).opens === sky).map((t) => NAME[t].name); return open.length ? `New to buy: ${open.join(' and ')}.` : ''; };
