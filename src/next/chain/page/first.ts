/**
 * First steps for a new player, taught by playing (studio standard 6): one line at a time beside the island, with the button it means marked.
 * A step ends when the player really does it, or skips it. Nothing waits for a step, and doing nothing ends none. How to play (howto.ts) stays as the reference.
 */
import { touch } from '../../page/hud/dom';
import { NAME } from '../names';
import * as R from '../rules';
import { play } from './game';
import { SKY } from './words';

export interface Step { /** What ends it: the same word game.ts notes when it is done. */ id: string; /** Whether it can be done right now. */ ready(): boolean; words(): string; /** The button it means. */ at(): string }
const press = touch ? 'Tap' : 'Click', g = () => play.g, N = () => play.N, name = (k: number) => NAME[N().rows[k].id];
/** The lowest row that has never been bought, if it can be. */
const fresh = () => { const k = g().reached; return k > 0 && R.listed(g(), N(), k) ? k : -1; }, buyOf = (k: number) => `[data-row=${N().rows[Math.max(0, k)].id}] .buy`;
const gift = () => N().rows.findIndex((_, k) => R.canGive(g(), N(), k)), quick = () => N().rows.map((_, k) => R.canSpeed(g(), N(), k)).lastIndexOf(true);

export const STEPS: Step[] = [
  { id: 'chicken', ready: () => R.most(g(), N(), 0) > 0 && g().rows[0] < 1, words: () => `${press} Buy. Chickens warm the mountain`, at: () => buyOf(0) },
  { id: 'more', ready: () => g().rows[0] >= 1 && R.most(g(), N(), 0) > 0, words: () => 'Their Heat buys more chickens. Buy gets as many as you can pay for', at: () => buyOf(0) },
  { id: 'erupt', ready: () => R.reaches(g(), N()), words: () => `The bar is full: ${press.toLowerCase()} Erupt! to throw everything at ${SKY[R.next(g(), N())!.id].the}`, at: () => '#erupt' },
  { id: 'row', ready: () => fresh() > 0, words: () => { const k = Math.max(1, fresh()); return `${name(k).many} make ${name(k - 1).many.toLowerCase()} by themselves. One costs Heat and ${N().rows[k].below} ${name(k - 1).many.toLowerCase()}`; }, at: () => (R.most(g(), N(), fresh()) ? buyOf(fresh()) : '') },
  { id: 'gift', ready: () => gift() >= 0, words: () => 'Ash buys gifts that last. Breed: this row stays faster. Keep: some of this row survives every eruption', at: () => `[data-gift=${N().rows[Math.max(0, gift())].id}] .breed` },
  { id: 'fast', ready: () => g().reached > 1 && quick() >= 0, words: () => '×2 makes a row twice as fast, until you erupt', at: () => `[data-row=${N().rows[Math.max(0, quick())].id}] .fast` },
  { id: 'choose', ready: () => play.did.includes('gift') && R.canErupt(g(), N()) && R.ashFor(N(), R.pile(g(), N())) > 0, words: () => 'You choose every time: erupt early for Ash, or wait and break the next thing', at: () => '' },
  { id: 'leave', ready: () => g().broken >= 4, words: () => 'You can close the game whenever you like. It keeps growing', at: () => '' },
];
/** The step to show, or null. Quiet while something is happening on the island. */
export const stepNow = (): Step | null => (play.show || play.back || R.isOver(g(), N()) ? null : STEPS.find((s) => !play.did.includes(s.id) && s.ready()) ?? null);
