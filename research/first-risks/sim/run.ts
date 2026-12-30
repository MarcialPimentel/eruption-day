/**
 * npm run sim                         rules as written, then every fix
 * npm run sim -- vary                 the uncertain numbers, rules as written
 * npm run sim -- vary "<fix name>"    the uncertain numbers, with that fix on
 * npm run sim -- grid                 every mix of scoring, housing and upkeep at several strengths
 * npm run sim -- payoff               the closest fix, with keeping made more rewarding
 * npm run sim -- lengths              runs of 8 to 15 years
 * Uses a third of the PC's cores. Results land in results/<name>.json.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { constants, cpus, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { base, fixes, grid, lengths, payoff, varyBase, varyFix, type Case } from './experiments';
import { judge } from './judge';
import type { Row } from './run-types';
import { makeRules, withChanges, type RunName } from './model';
import { compare, type Comparison } from './players';

const args = process.argv.slice(2);
const shard = args[0] === '--shard' ? Number(args[1]) : -1;
const of = shard >= 0 ? Number(args[2]) : 0;
const rest = shard >= 0 ? args.slice(3) : args;
const SEEDS = rest[0] === 'grid' || rest[0] === 'payoff' ? 1 : 3;
const cases: Case[] = rest[0] === 'grid' ? grid : rest[0] === 'payoff' ? payoff : rest[0] === 'lengths' ? lengths : rest[0] === 'vary' ? (rest[1] ? varyFix(rest[1]) : varyBase) : [base, ...fixes];
const jobs = ((rest[0] === 'lengths' ? ['full'] : ['full', 'short']) as RunName[]).flatMap((run) => cases.map((c) => ({ run, c })));


if (shard >= 0) {
  setPriority(constants.priority.PRIORITY_LOW); // stay out of the way of whoever is using the PC
  jobs.forEach(({ run, c }, i) => {
    if (i % of !== shard) return;
    const n = withChanges(c.changes);
    const r = makeRules(run, n);
    const evals = run === 'short' ? n.search.evalsShort : n.search.evalsFull;
    let best: Comparison | null = null;
    const seedScores: number[] = [];
    for (let k = 0; k < SEEDS; k++) {
      const found = compare(r, evals, n.search.seed + k);
      seedScores.push(Math.round(found.search.score));
      if (!best) best = found;
      else for (const key of Object.keys(found) as (keyof Comparison)[]) if (found[key].score > best[key].score) best[key] = found[key];
    }
    const row: Row = { run, group: c.group, name: c.name, verdict: judge(r, best!), seedScores, plan: best!.search.plan };
    process.stdout.write(JSON.stringify({ i, row }) + '\n');
  });
} else {
  const n = Math.max(1, Math.floor(cpus().length / 3));
  const rows: Row[] = [];
  const t = Date.now();
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise<void>((done, fail) => {
    const p = spawn(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), '--shard', String(k), String(n), ...rest], { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
    let buf = '';
    p.stdout.on('data', (d) => (buf += d));
    p.on('close', (code) => {
      if (code) return fail(new Error(`worker ${k} failed`));
      for (const line of buf.trim().split('\n').filter(Boolean)) { const { i, row } = JSON.parse(line); rows[i] = row; }
      done();
    });
  })));
  const name = ['grid', 'payoff', 'lengths'].includes(rest[0]) ? rest[0] : rest[0] === 'vary' ? (rest[1] ? 'vary-fix' : 'vary-base') : 'fixes';
  const dir = fileURLToPath(new URL('../results/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  // One case per line keeps the files small and the diffs readable.
  writeFileSync(`${dir}${name}.json`, `{"fix":${JSON.stringify(rest[1] ?? null)},"rows":[\n${rows.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
  console.log(`${rows.length} cases, ${((Date.now() - t) / 1000).toFixed(0)}s, ${n} workers`);
  for (const run of ['short', 'full'] as RunName[]) {
    if (!rows.some((x) => x.run === run)) continue;
    console.log(`\n### ${run === 'short' ? '5 years' : rest[0] === 'lengths' ? 'Full rules' : '20 years'}\n`);
    console.log('| Case | Feed everything | Balanced | Hoard to the end | Build, then hoard | Burst | Search player | Hoarding vs feeding | Feed-all vs best | Quiet years | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|');
    for (const { run: rr, name: nm, verdict: v } of rows) {
      if (rr !== run) continue;
      const f = (k: string) => v.scores[k].toLocaleString('en-US');
      const why = v.works ? 'works' : [!v.hoardingBeaten && 'hoarding not beaten', !v.choiceAlive && 'feeding all is best', !v.showEveryYear && 'too many quiet years'].filter(Boolean).join(', ');
      console.log(`| ${nm} | ${f('feedAll')} | ${f('balanced')} (${v.options.balanced! * 100}%) | ${f('hoard')} | ${f('buildThenHoard')} (${v.options.buildThenHoard}) | ${f('burst')} (${v.options.burst}) | ${f('search')} | ${v.hoardVsFeed.toFixed(2)} | ${v.feedAllVsBest.toFixed(2)} | ${v.quietYears} | ${why} |`);
    }
  }
}
