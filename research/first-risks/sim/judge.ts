import { play, type Rules, type YearLog } from './model';
import type { Comparison } from './players';

export interface Verdict {
  scores: Record<string, number>; options: Record<string, number | undefined>;
  hoardVsFeed: number;   // best hoarding style / best feeding style. Above 1, hoarding wins
  feedAllVsBest: number; // feed-everything / best line found. Near 1, there's nothing to decide
  quietYears: number;    // years before the last in which the best line feeds under 10% of what it has
  avgFed: number;        // average share fed in those years, best line
  shares: number[]; heights: number[];
  hoardingBeaten: boolean; choiceAlive: boolean; showEveryYear: boolean; works: boolean;
}

/** The pass marks. Set before any fix was run. */
export const PASS = { hoardVsFeedMax: 0.9, feedAllVsBestMax: 0.95, quietShare: 0.1, quietYearsMaxPart: 0.25 };

export function judge(r: Rules, c: Comparison): Verdict {
  const log: YearLog[] = [];
  play(r, c.search.plan, 0, log);
  const shares = log.map((l) => (l.hadSize ? l.fedSize / l.hadSize : 0));
  const early = shares.slice(0, -1);
  const hoard = Math.max(c.hoard.score, c.buildThenHoard.score, c.burst.score);
  const feed = Math.max(c.feedAll.score, c.balanced.score);
  const quietYears = early.filter((x) => x < PASS.quietShare).length;
  const hoardVsFeed = hoard / feed, feedAllVsBest = c.feedAll.score / c.search.score;
  const hoardingBeaten = hoardVsFeed <= PASS.hoardVsFeedMax;
  const choiceAlive = feedAllVsBest <= PASS.feedAllVsBestMax;
  const showEveryYear = quietYears <= Math.floor(early.length * PASS.quietYearsMaxPart);
  return {
    scores: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round(v.score)])),
    options: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.option])),
    hoardVsFeed, feedAllVsBest, quietYears, avgFed: early.reduce((a, b) => a + b, 0) / early.length,
    shares, heights: log.map((l) => Math.round(l.height)),
    hoardingBeaten, choiceAlive, showEveryYear, works: hoardingBeaten && choiceAlive && showEveryYear,
  };
}
