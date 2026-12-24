/** Every name and line in the ash loop. */
import * as R from '../rules';
import type { Numbers } from '../numbers';

export const THING: Record<R.Thing, { one: string; many: string }> = {
  chickens: { one: 'chicken', many: 'chickens' }, goats: { one: 'goat', many: 'goats' }, cows: { one: 'cow', many: 'cows' }, pianos: { one: 'piano', many: 'pianos' },
};
export const TRUNK: Record<R.Trunk, string> = { fire: 'Fire', ash: 'Ash', village: 'Village' };
const more = (power: number) => `${Math.round((power - 1) * 100)}%`;
/** A step's icon, its name and what it does, with the game's own numbers. */
export function stepWords(N: Numbers, id: string, power: number): { icon: string; name: string; does: string } {
  if (id.startsWith('fire')) return { icon: 'heat', name: 'Hotter fire', does: `Eruptions go ${more(power)} higher` };
  if (id.startsWith('ash')) return { icon: 'dust', name: 'Finer ash', does: `${more(power)} more ash comes back` };
  const t = R.thingsOf(N), first = THING[t[0]].many, second = THING[t[1]].many;
  return ({
    armful: { icon: 'armful', name: 'Armful', does: `Each pull shapes ${N.hand.armful}` },
    helper: { icon: 'nimble', name: 'A helper', does: `A villager throws in ${N.things[t[0]].basket} ${first} every round` },
    baskets: { icon: 'room', name: 'Bigger baskets', does: `Helpers carry ${more(N.hand.baskets)} more` },
    second: { icon: 'second', name: 'Another helper', does: `Another villager throws in ${second}` },
    pull: { icon: 'learners', name: 'Longer pull', does: `The slingshot holds ${N.hand.pull}` },
  } as Record<string, { icon: string; name: string; does: string }>)[id];
}
/** What breaking a target opened, if anything. */
export const gained = (N: Numbers, sky: string): string | null => {
  const t = R.thingsOf(N).find((x) => N.things[x].opens === sky); if (!t) return null;
  return N.things[t].sling ? `The ash can make ${THING[t].many} now. Too big to throw, so here's a slingshot.` : `The ash can make ${THING[t].many} now.`;
};
export const several = (n: number, t: R.Thing) => `${n} ${n === 1 ? THING[t].one : THING[t].many}`;
