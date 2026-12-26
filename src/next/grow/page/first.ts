/**
 * First steps for a new player, taught by playing (studio standard 6): one line at a time beside the island, with the thing it means marked.
 * A step ends when the player really does it, or skips it. Nothing waits for a step, and doing nothing ends none. How to play (howto.ts) stays as the reference.
 */
import { touch } from '../../page/hud/dom';
import * as R from '../rules';
import { play } from './game';
import { MATERIAL, ROW, SKY } from './words';

export interface Step { /** What ends it: the same word game.ts notes when it is done. */ id: string; /** Whether it can be done right now. */ ready(): boolean; words(): string; /** The button it means. */ at(): string }
const press = touch ? 'Tap' : 'Click', g = () => play.g, N = () => play.N;
/** The lowest living row above chickens that can be bought and never has been. */
const fresh = () => N().rows.findIndex((_, k) => k > 0 && g().rows[k] < 1 && R.most(g(), N(), 'rows', k) > 0);
const seam = () => R.seams(g(), N())[0] ?? -1, melt = () => N().materials.findIndex((_, m) => R.forged(N(), m) && R.opened(g(), N(), N().materials[m].opens) && R.nextMaterial(g(), N()) === m);

export const STEPS: Step[] = [
  { id: 'stoke', ready: () => g().eruptions < 1 && g().rows[0] < 1, words: () => `${press} the volcano to stoke it. Every press is a little Heat`, at: () => '#stoke' },
  { id: 'chicken', ready: () => R.most(g(), N(), 'rows', 0) > 0, words: () => `${press} Buy. Chickens warm the volcano, and they are what it throws`, at: () => '[data-row=chicken] .buy' },
  { id: 'erupt', ready: () => R.reaches(g(), N()), words: () => `${press} Erupt! It burns your chickens and your Heat to reach ${SKY[R.next(g(), N())!.id].the}`, at: () => '#erupt' },
  { id: 'row', ready: () => fresh() > 0, words: () => { const k = Math.max(1, fresh()), low = ROW[N().rows[k - 1].id].many.toLowerCase(); return `${ROW[N().rows[k].id].many} make ${low} by themselves, and they never go in. One costs Heat and ${N().rows[k].below} ${low}`; }, at: () => `[data-row=${N().rows[Math.max(1, fresh())].id}] .buy` },
  { id: 'dig', ready: () => seam() >= 0, words: () => `${press} the ${MATERIAL[N().materials[Math.max(0, seam())].id].ore.toLowerCase()} at the volcano's foot to dig it up`, at: () => `[data-seam=${N().materials[Math.max(0, seam())].id}]` },
  { id: 'build', ready: () => R.canBuild(g(), N()), words: () => 'Build a course. Wider fits more chickens. Taller holds more Heat. An eruption is one times the other', at: () => '[data-build=wide]' },
  { id: 'pick', ready: () => g().bombs.length > 0, words: () => `Hot rocks hold Ash. ${press} one to pick it up`, at: () => '[data-rock="0"]' },
  { id: 'digger', ready: () => R.most(g(), N(), 'dig', 0) > 0, words: () => 'Ash hires diggers. They dig every seam for you, even while you are away', at: () => '[data-dig=digger] .buy' },
  { id: 'forge', ready: () => melt() >= 0, words: () => { const m = N().materials[Math.max(0, melt())]; return `${MATERIAL[m.id].name} is forged from ${MATERIAL[m.id].ore.toLowerCase()}. The forge only works while the volcano is hot, so hold your Heat`; }, at: () => `[data-forge=${N().materials[Math.max(0, melt())].id}]` },
  { id: 'big', ready: () => R.canBig(g(), N()), words: () => 'The Big One melts the whole volcano down into Magma. Hold its button when you are ready', at: () => '#big-go' },
  { id: 'tree', ready: () => N().tree.some((t) => R.canGrow(g(), N(), t.id)), words: () => 'Magma grows the tree. What grows there is never lost', at: () => '#magma' },
  { id: 'leave', ready: () => g().broken >= 3, words: () => 'You can close the game whenever you like. It keeps growing and digging', at: () => '' },
];
/** The step to show, or null. Quiet while something is happening on the island. */
export const stepNow = (): Step | null => (play.show || play.back || R.isOver(g(), N()) ? null : STEPS.find((s) => !play.did.includes(s.id) && s.ready()) ?? null);
