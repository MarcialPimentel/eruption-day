/** Every name and line in the Big One. */
import * as F from '../../page/format';
import { SKY as BASE } from '../../page/words';
import type { Numbers } from '../numbers';
import * as R from '../rules';

export const ONE: Record<R.Animal, [string, string]> = { chickens: ['chicken', 'chickens'], goats: ['goat', 'goats'], cows: ['cow', 'cows'], pianos: ['piano', 'pianos'], balloons: ['balloon', 'balloons'], barns: ['barn', 'barns'] };
export const NAME: Record<R.Thing, { icon: string; name: string }> = {
  chickens: { icon: 'chickens', name: 'Coop' }, goats: { icon: 'goats', name: 'Goat pen' }, cows: { icon: 'cows', name: 'Cow barn' }, pianos: { icon: 'pianos', name: 'Piano maker' }, balloons: { icon: 'balloons', name: 'Balloonist' }, barns: { icon: 'barns', name: 'Barn raisers' }, huts: { icon: 'room', name: 'Hut' },
  feeder: { icon: 'corn', name: 'Corn feeder' }, bellows: { icon: 'heat', name: 'Bellows' }, sieve: { icon: 'dust', name: 'Ash sieve' },
  startle: { icon: 'double', name: 'Aftershock' }, embers: { icon: 'hottest', name: 'Embers' }, quiet: { icon: 'longer', name: 'Deep sleep' }, vent: { icon: 'hotter', name: 'Side vent' }, lake: { icon: 'magma', name: 'Lava lake' }, breath: { icon: 'nimble', name: 'Long breath' }, cellar: { icon: 'field', name: 'Cellar' }, raising: { icon: 'barns', name: 'Barn raising' },
};
export const JOB: Record<R.Job, { name: string; icon: string; now: string }> = { herd: { name: 'Herding', icon: 'chickens', now: 'Herding' }, dig: { name: 'Digging', icon: 'stone', now: 'Digging' }, stoke: { name: 'Stoking', icon: 'heat', now: 'Stoking' } };
export const COIN: Record<R.Coin, { name: string; tab: string }> = { ash: { name: 'Ash', tab: 'Build' }, stone: { name: 'Stone', tab: 'Machines' }, magma: { name: 'Magma', tab: 'Mountain' } };
export const several = (n: number, a: R.Animal) => `${F.count(n)} ${ONE[a][n === 1 ? 0 : 1]}`;
/** One place after the point under 10, for speeds and "times". */
export const few = (n: number) => (n < 10 ? String(Math.round(n * 10) / 10) : F.count(n));
const more = (n: number) => `${Math.round((n - 1) * 100)}%`;
/** What one more would do, with the game's own numbers. */
export function does(g: R.Game, N: Numbers, t: R.Thing): string {
  if (t === 'huts') return 'One more person, who stays for good';
  if (R.isAnimal(N, t)) {
    const a = N.animals[t], one = structuredClone(g); one.homes[t]++; const each = R.rate(one, N, t) - R.rate(g, N, t), n = Math.round(each * 100) / 100;
    return `+${n < 1 ? n : few(n)} ${ONE[t][n === 1 ? 0 : 1]} a second${t === 'chickens' ? '' : t === 'goats' ? `. Go high: each lifts like ${few(a.lift)} chickens` : t === 'pianos' ? `. Heavy as ${few(a.lift)} chickens, and give ${few(N.piano.stone)} Stone each` : t === 'balloons' ? '. Carry everything else higher' : t === 'barns' ? '. Whole barns: high, and they pay well' : `. Pay well: ${few(a.ash)} Ash each`}`;
  }
  switch (t) {
    case 'feeder': return `All animals come ${more(N.machines.feeder.power)} faster`;
    case 'bellows': return `Eruptions go ${more(N.machines.bellows.power)} higher`;
    case 'sieve': return `Everything gives ${more(N.machines.sieve.power)} more Ash`;
    case 'startle': return `Half of what goes up lands back in the pile, up to ${Math.round(N.gifts.startle.power)} seconds' worth`;
    case 'embers': return `${Math.round(N.gifts.embers.power * 100)}% of the stoking stays after an eruption`;
    case 'quiet': return `+${Math.round(N.gifts.quiet.power * 100)}% Ash for every 30 seconds since the last eruption`;
    case 'vent': return 'The mountain puffs out Ash all the time, without an eruption';
    case 'lake': return 'The Stone you hold sends every eruption higher';
    case 'breath': return `Eruptions go ${Math.round(N.gifts.breath.power * 100)}% higher for every 30 seconds of quiet`;
    case 'cellar': return `${Math.round(N.gifts.cellar.power * 100)}% of your machines survive a Big One`;
    default: return 'Opens Barn raisers: throw in whole barns';
  }
}
/** What a job is doing right now. */
export function doing(g: R.Game, N: Numbers, j: R.Job): string {
  if (j === 'herd') return g.jobs.herd ? `animals ${more(1 + N.jobs.herd.power * g.jobs.herd)} faster` : 'animals come faster';
  if (j === 'dig') return g.jobs.dig ? `+${few(R.stoneRate(g, N))} Stone a second` : 'Stone for machines';
  const h = R.heatOf(g, N); return h >= 1.05 ? `next one ${more(h)} higher` : 'the next one goes higher';
}
/** The sky, the further things in it, and your own that a Big One left there. */
export const SKY: Record<string, { the: string; broke: string }> = { ...BASE,
  luna: { the: 'the Moon', broke: 'The Moon has one more crater. Nobody will notice.' },
  comet: { the: 'the comet', broke: 'The comet has turned round and gone home.' },
  mars: { the: 'Mars', broke: 'There is now life on Mars. It is mostly chickens.' },
  saturn: { the: 'Saturn', broke: 'Saturn has a piano in its rings.' },
  'old-feeder': { the: 'your old corn feeder', broke: 'Your old corn feeder came down.' }, 'old-coop': { the: 'your old coop', broke: 'Your old coop came down.' }, 'old-pen': { the: 'your old goat pen', broke: 'Your old goat pen came down, goat and all.' },
  'old-hut': { the: 'your old hut', broke: 'Somebody was still in your old hut.' }, 'old-barn': { the: 'your old cow barn', broke: 'Your old cow barn came down.' }, 'old-flag': { the: 'your old flag', broke: 'You are back above your old flag.' },
};
/** What waits for something that isn't in the sky. */
export const until = (id: string) => (id === 'flag' ? `Pass ${SKY['old-flag'].the}` : `Break ${SKY[id].the}`);
/** What breaking something opened or gave back. `back` is how many of your own came down with it, and `first` that it never happened before. */
export const gained = (N: Numbers, sky: string, back = 0, first = false): string => {
  if (sky in N.left) { const of = N.left[sky as keyof Numbers['left']].of; return of === 'huts' ? 'They join you.' : of ? `${back} still good.` : first ? `New to build: ${NAME.balloons.name}.` : ''; }
  const open = R.thingsOf(N).filter((t) => R.opensAt(N, t) === sky).map((t) => NAME[t].name), jobs = R.jobsOf(N).filter((j) => N.jobs[j].opens === sky).map((j) => JOB[j].name), list = (x: string[]) => x.join(', ').replace(/, ([^,]*)$/, ' and $1');
  return [`${N.joins.people === 1 ? 'Someone joins' : `${['No', 'One', 'Two', 'Three', 'Four'][N.joins.people] ?? N.joins.people} people join`} you.`, jobs.length ? `New work: ${list(jobs)}.` : '', open.length ? `New to buy: ${list(open)}.` : '', N.big.opens === sky ? 'The mountain wants everything.' : ''].filter(Boolean).join(' ');
};
