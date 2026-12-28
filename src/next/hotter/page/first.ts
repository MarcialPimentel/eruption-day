/**
 * First steps for a new player, taught by playing (studio standard 6): one line at a time beside the island, with the thing it means marked.
 * They run to the first eruption and what it left behind. A step ends when the player really does it, or skips it. Nothing waits for a step, and doing nothing ends none. How to play (howto.ts) stays as the reference.
 */
import { touch } from '../../page/hud/dom';
import * as R from '../rules';
import { play } from './game';
import { FUEL, MATERIAL, SKY } from './words';

export interface Step { /** What ends it: the same word game.ts notes when it is done. */ id: string; /** Whether it can be done right now. */ ready(): boolean; words(): string; /** The button it means. */ at(): string }
const press = touch ? 'Tap' : 'Click', g = () => play.g, N = () => play.N, seam = () => R.seams(g(), N())[0] ?? 0, ore = () => N().materials[seam()].id;

export const STEPS: Step[] = [
  { id: 'stoke', ready: () => g().fuel < 0, words: () => `${press} the volcano to stoke it. Every press is a little Heat`, at: () => '#stoke' },
  { id: 'fuel', ready: () => R.mostFuel(g(), N(), 0) > 0, words: () => `Spend Heat to send hay up the road. It burns, and brings more Heat every second`, at: () => '#road .next' },
  { id: 'dig', ready: () => g().fuel >= 0, words: () => `${press} the ${MATERIAL[ore()].ore.toLowerCase()} at the volcano's foot to dig it up`, at: () => `[data-seam=${ore()}]` },
  { id: 'build', ready: () => R.canBuild(g(), N()), words: () => 'Build a course. A volcano can only get as hot as its walls can hold', at: () => '[data-build]' },
  { id: 'hotter', ready: () => [1, 2].some((k) => R.mostFuel(g(), N(), k) > 0), words: () => `Hot enough for something bigger. ${FUEL[N().fuels[Math.max(1, R.offered(g(), N()))].id].many} burn far better than what came before`, at: () => '#road .next' },
  { id: 'erupt', ready: () => R.reaches(g(), N()) && R.canErupt(g(), N()), words: () => `All this Heat would reach ${SKY[R.next(g(), N())!.id].the}. ${press} Erupt to see what it costs and what it leaves`, at: () => '#erupt' },
  { id: 'digger', ready: () => R.mostDig(g(), N(), 0) > 0, words: () => 'The Ash it left hires a digger. They dig every mountain from now on, even while you are away', at: () => '[data-dig=digger] .buy' },
  { id: 'tree', ready: () => N().tree.some((t) => R.canGrow(g(), N(), t.id)), words: () => 'It left Magma too. Magma grows the tree, and what grows there is never lost', at: () => '#magma' },
  { id: 'forge', ready: () => R.mostForge(g(), N()) > 0, words: () => { const m = MATERIAL[N().materials[Math.max(0, R.nextMaterial(g(), N()))].id]; return `Hot enough to melt ${m.ore.toLowerCase()} into ${m.name.toLowerCase()}. It spends Heat, and it makes far stronger walls`; }, at: () => '[data-forge]' },
  { id: 'leave', ready: () => g().broken >= 2, words: () => 'You can close the game whenever you like. It keeps burning and digging', at: () => '' },
];
/** The step to show, or null. Quiet while something is happening on the island. */
export const stepNow = (): Step | null => (play.show || play.back || R.isOver(g(), N()) ? null : STEPS.find((s) => !play.did.includes(s.id) && s.ready()) ?? null);
