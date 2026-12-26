/**
 * First steps for a new player, taught by playing (studio standard 6): one line at a time beside the island, with the button it means marked.
 * A step ends when the player really does it, or skips it. Nothing waits for a step, and doing nothing ends none. How to play (howto.ts) stays as the reference.
 */
import { touch } from '../../page/hud/dom';
import * as R from '../rules';
import { play } from './game';
import { SKY } from './words';

export interface Step { /** What ends it: the same word game.ts notes when it is done. */ id: string; /** Whether it can be done right now. */ ready(tab: R.Coin): boolean; words(tab: R.Coin): string; /** The button it means. */ at(tab: R.Coin): string }
const press = touch ? 'Tap' : 'Click', g = () => play.g, N = () => play.N;
const some = (coin: R.Coin) => R.thingsOf(N()).some((t) => R.coinOf(N(), t) === coin && t !== 'huts' && R.canBuy(g(), N(), t));
/** There is someone to move to this job. */
const spare = (j: R.Job) => R.jobOpen(g(), N(), j) && g().jobs[j] < R.people(g(), N());

export const STEPS: Step[] = [
  { id: 'chickens', ready: () => R.canBuy(g(), N(), 'chickens'), words: () => `${press} Coop to buy one with your Ash`, at: () => '[data-thing=chickens]' },
  { id: 'erupt', ready: () => g().homes.chickens > 0, words: () => (g().pile.chickens < 6 ? 'Chickens pile up by themselves' : `${press} Erupt! whenever you like. More chickens go higher and bring more Ash`), at: () => (g().pile.chickens < 6 ? '' : '#erupt') },
  { id: 'more', ready: (tab) => tab === 'ash' && g().eruptions > 0 && R.canBuy(g(), N(), 'chickens'), words: () => 'Spend your Ash on more coops, and the pile grows faster', at: () => '[data-thing=chickens]' },
  { id: 'break', ready: () => g().eruptions > 0, words: () => `The bar at the top shows how high you'd go now. Fill it to break ${SKY[R.next(g(), N())!.id].the}`, at: () => '' },
  { id: 'dig', ready: () => spare('dig'), words: () => `People joined you. ${press} + on Digging: Stone builds machines`, at: () => '[data-job=dig] .plus' },
  { id: 'machine', ready: () => some('stone'), words: (tab) => (tab === 'stone' ? 'Pick a machine. Each makes every eruption better' : `You have Stone for a machine. ${press} Machines`), at: (tab) => (tab === 'stone' ? '' : '[data-tab=stone]') },
  { id: 'choose', ready: () => play.did.includes('machine') && R.canErupt(g(), N()), words: () => 'You choose every time: erupt soon for Ash, or hold for a bigger one that breaks something new', at: () => '' },
  { id: 'big', ready: () => R.canBig(g(), N()), words: () => 'Throw in everything you built, and start again on a bigger mountain', at: () => '#big-key' },
  { id: 'gift', ready: () => some('magma'), words: (tab) => (tab === 'magma' ? 'Pick what your mountain is good at. It stays for good' : `The Big One brought up Magma. ${press} Mountain`), at: (tab) => (tab === 'magma' ? '' : '[data-tab=magma]') },
  { id: 'stoke', ready: () => spare('stoke'), words: () => `${press} + on Stoking to send the next eruption higher`, at: () => '[data-job=stoke] .plus' },
];
/** The step to show, or null. Quiet while something is happening on the island. */
export const stepNow = (tab: R.Coin): Step | null => (play.show || play.fall || R.isOver(g(), N()) ? null : STEPS.find((s) => !play.did.includes(s.id) && s.ready(tab)) ?? null);
