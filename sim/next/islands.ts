/** Is one kind of island always the answer? Plays on from the same moment with different islands and compares how high each gets. */
import * as R from '../../src/next/rules';
import type { Numbers } from '../../src/next/numbers';
import { play, type Plan } from './player';

/** Moments to test, by the last thing broken. */
export const STAGES = [{ past: 'mountain', name: 'Middle of the Village' }, { past: 'balloon', name: 'End of the Village' }, { past: 'spy', name: 'Middle of the Island' }, { past: 'tv', name: 'End of the Island' }];
const F = R.FAMILIES;
/** One family, two, three or all four, in equal shares. */
export const PLANS: Plan[] = Array.from({ length: 15 }, (_, n) => Object.fromEntries(F.filter((_, i) => (n + 1) & (1 << i)).map((f) => [f, 1])) as Plan);
export const planName = (p: Plan) => (Object.keys(p).length === 4 ? 'all four' : Object.keys(p).join(' + '));
const MINUTES = 15;

export interface Ranked { stage: string; ranked: { plan: Plan; share: number }[] }
/** Each plan's best eruption over the next 15 minutes, as a share of the best plan's. No Big Ones, and nothing solid counts. */
export function rank(N: Numbers, seeds: number[]): Ranked[] {
  return STAGES.map(({ past, name }) => {
    const at = R.nth(N, past), total = PLANS.map(() => 0);
    // Nothing breaks during the test, so no island gets ahead by opening bigger things first.
    const still = structuredClone(N); still.sky[at].hits = Infinity;
    for (const seed of seeds) {
      const from = play(N, { seed, until: at }).game;
      PLANS.forEach((plan, i) => {
        const g = structuredClone(from), families = Object.keys(plan) as R.Family[];
        // Everyone starts with the same land, villagers, upgrades and Ash; only what's growing differs.
        g.plots = g.plots.map((p, n) => {
          const f = families[n % families.length], open = R.thingsOf(N).filter((t) => R.family(N, t) === f && R.isOpen(g, N, t)).pop() ?? 'corn';
          return R.newPlot(N, open, p?.villager ?? null);
        });
        const r = play(still, { seed: seed + 500, plan, from: g, limit: MINUTES * 60, bigOnes: false, until: 99 });
        total[i] += Math.log(Math.max(1, ...r.eruptions.map((e) => e.raw))) / seeds.length;
      });
    }
    const top = Math.max(...total);
    return { stage: name, ranked: PLANS.map((plan, i) => ({ plan, share: Math.exp(total[i] - top) })).sort((a, b) => b.share - a.share) };
  });
}
export const pureWins = (r: Ranked[]) => r.filter((s) => Object.keys(s.ranked[0].plan).length === 1).length;
export const runnerUp = (r: Ranked[]) => Math.min(...r.map((s) => s.ranked[1].share));
