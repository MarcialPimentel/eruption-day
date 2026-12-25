/** Every name and line in the coop loop. */
import * as F from '../../page/format';
import type { Numbers } from '../numbers';
import * as R from '../rules';

export const ONE: Record<R.Animal, [string, string]> = { chickens: ['chicken', 'chickens'], goats: ['goat', 'goats'], cows: ['cow', 'cows'] };
export const NAME: Record<R.Thing, { icon: string; name: string }> = {
  chickens: { icon: 'chickens', name: 'Coop' }, goats: { icon: 'goats', name: 'Goat pen' }, cows: { icon: 'cows', name: 'Cow barn' }, huts: { icon: 'room', name: 'Hut' },
  feeder: { icon: 'corn', name: 'Corn feeder' }, bellows: { icon: 'heat', name: 'Bellows' }, sieve: { icon: 'dust', name: 'Ash sieve' },
  startle: { icon: 'double', name: 'Aftershock' }, embers: { icon: 'hottest', name: 'Embers' }, quiet: { icon: 'longer', name: 'Deep sleep' },
};
export const JOB: Record<R.Job, { name: string; icon: string; now: string }> = { herd: { name: 'Herding', icon: 'chickens', now: 'Herding' }, dig: { name: 'Digging', icon: 'stone', now: 'Digging' }, stoke: { name: 'Stoking', icon: 'heat', now: 'Stoking' } };
export const COIN: Record<R.Coin, { name: string; tab: string }> = { ash: { name: 'Ash', tab: 'Build' }, stone: { name: 'Stone', tab: 'Machines' }, magma: { name: 'Magma', tab: 'Mountain' } };
export const several = (n: number, a: R.Animal) => `${F.count(n)} ${ONE[a][n === 1 ? 0 : 1]}`;
/** One place after the point under 10, for speeds and "times". */
export const few = (n: number) => (n < 10 ? String(Math.round(n * 10) / 10) : F.count(n));
const more = (n: number) => `${Math.round((n - 1) * 100)}%`;
/** What one more would do, with the game's own numbers. */
export function does(g: R.Game, N: Numbers, t: R.Thing): string {
  if (t === 'huts') return 'One more person to put to work';
  if (R.isAnimal(N, t)) {
    const a = N.animals[t], one = structuredClone(g); one.homes[t]++; const each = R.rate(one, N, t) - R.rate(g, N, t), n = Math.round(each * 100) / 100;
    return `+${n < 1 ? n : few(n)} ${ONE[t][n === 1 ? 0 : 1]} a second${t === 'chickens' ? '' : t === 'goats' ? `. Go high: each lifts like ${few(a.lift)} chickens` : `. Pay well: ${few(a.ash)} Ash each`}`;
  }
  const n = (t in N.gifts ? g.gifts[t as R.Gift] : 0) + 1;
  switch (t) {
    case 'feeder': return `All animals come ${more(N.machines.feeder.power)} faster`;
    case 'bellows': return `Eruptions go ${more(N.machines.bellows.power)} higher`;
    case 'sieve': return `Everything gives ${more(N.machines.sieve.power)} more Ash`;
    case 'startle': return `Half of what goes up lands back in the pile, up to ${Math.round(N.gifts.startle.power * n)} seconds' worth`;
    case 'embers': return `${Math.round((1 - (1 - N.gifts.embers.power) ** n) * 100)}% of the stoking stays after an eruption`;
    default: return `+${Math.round(N.gifts.quiet.power * n * 100)}% Ash for every 30 seconds since the last eruption`;
  }
}
/** What a job is doing right now. */
export function doing(g: R.Game, N: Numbers, j: R.Job): string {
  if (j === 'herd') return g.jobs.herd ? `animals ${more(1 + N.jobs.herd.power * g.jobs.herd)} faster` : 'animals come faster';
  if (j === 'dig') return g.jobs.dig ? `+${few(R.stoneRate(g, N))} Stone a second` : 'Stone for machines';
  const h = R.heatOf(g, N); return h >= 1.05 ? `next one ${more(h)} higher` : 'the next one goes higher';
}
/** What breaking something opened. */
export const gained = (N: Numbers, sky: string): string => {
  const open = R.thingsOf(N).filter((t) => R.opensAt(N, t) === sky && (!(t in N.gifts) || t === 'embers')).map((t) => NAME[t].name), jobs = R.jobsOf(N).filter((j) => N.jobs[j].opens === sky).map((j) => JOB[j].name), list = (x: string[]) => x.join(', ').replace(/, ([^,]*)$/, ' and $1');
  return [`${N.joins.people === 1 ? 'Someone joins' : `${['No', 'One', 'Two', 'Three', 'Four'][N.joins.people] ?? N.joins.people} people join`} you.`, jobs.length ? `New work: ${list(jobs)}.` : '', open.length ? `New to buy: ${list(open)}.` : ''].filter(Boolean).join(' ');
};
