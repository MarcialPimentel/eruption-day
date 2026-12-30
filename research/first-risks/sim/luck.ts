/** npm run luck: replays each style's best plan 500 times with harvests up to 25% better or worse. */
import { fixes } from './experiments';
import { makeRules, play, withChanges, type RunName } from './model';
import { compare, STYLES, STYLE_NAMES } from './players';

const LUCK = 0.25, GAMES = 500;
for (const c of [{ name: 'Rules as written', changes: {} }, fixes.find((f) => f.name === 'Added-up score + upkeep and rot')!])
  for (const run of ['short', 'full'] as RunName[]) {
    const n = withChanges(c.changes);
    const plans = compare(makeRules(run, n), run === 'short' ? n.search.evalsShort : n.search.evalsFull, n.search.seed);
    const lucky = makeRules(run, withChanges({ ...c.changes, 'rules.harvestLuck': LUCK }));
    const scores = (k: keyof typeof plans) => Array.from({ length: GAMES }, (_, seed) => play(lucky, plans[k].plan, seed + 1).score);
    const all = Object.fromEntries([...STYLES, 'search' as const].map((k) => [k, scores(k)]));
    const wins = Array.from({ length: GAMES }, (_, i) =>
      Math.max(all.hoard[i], all.buildThenHoard[i], all.burst[i]) > Math.max(all.feedAll[i], all.balanced[i])).filter(Boolean).length;
    console.log(`\n${c.name}, ${run}: a hoarding style beat both feeding styles in ${((100 * wins) / GAMES).toFixed(0)}% of ${GAMES} games`);
    for (const [k, v] of Object.entries(all)) {
      v.sort((a, b) => a - b);
      console.log(`  ${STYLE_NAMES[k as keyof typeof STYLE_NAMES]}: middle ${Math.round(v[GAMES / 2])}, low ${Math.round(v[GAMES * 0.05])}, high ${Math.round(v[GAMES * 0.95])}`);
    }
  }
