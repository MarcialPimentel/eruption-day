#!/usr/bin/env node
/**
 * Balance loop (studio standard 1): runs the game's own sim, scores it against the target bands in
 * docs/balance/targets.json, nudges the allowed tuning values, and repeats until every band is met
 * or the budget runs out. Then it checks the winner on seeds it never tuned on, and writes:
 *
 *   docs/balance/loop.md             before → after for every target, the proposed changes, the verdict
 *   docs/balance/loop-changes.json   the changes in the test scene's "Copy changes" format
 *
 * It never edits game data: a person (or Claude, in a PR) applies the changes they agree with.
 * The judge is the sim, not the agent.
 *
 *   npm run balance                  search, check, write the report
 *   npm run balance -- --check       score today's numbers only (no search), print it
 *   npm run balance -- --max-runs 40 a smaller budget
 *
 * The same file works in every game. What a game's sim must offer (the contract):
 *   sim --tuning <file>                                   every tunable: { path: { label, value, min, max, step } }
 *   sim --json <file> --seeds N --first-seed S [--changes <file>] [sim.args from targets.json]
 *                                                         flat measures { "win.2.steady": 0.8, ... }, no report;
 *                                                         exits non-zero if a change doesn't apply
 * Use sim.args to play only what the targets score, and spend the time on more seeds instead.
 * Three seed blocks keep the search honest: it nudges on one, keeps a nudge only if a second block
 * agrees (out of ~100 tries, one block alone always finds a lucky one), and the verdict comes from
 * a third block it never saw.
 * The search stops early enough to leave runs for the prune step (putting back changes the result
 * doesn't need), so a proposal is pruned even when the budget runs out.
 * Master copy: the test-scene skill. Change it there, then copy it into games.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const targetsPath = opt("targets") ?? "docs/balance/targets.json";
const plan = JSON.parse(readFileSync(targetsPath, "utf8"));
const sim = { command: ["npm", "run", "--silent", "sim", "--"], args: [], seeds: 40, firstSeed: 1, confirmFirstSeed: 2001, checkSeeds: 100, checkFirstSeed: 1001, ...plan.sim };
const budget = { maxRuns: 120, maxMinutes: 30, ...plan.budget };
if (opt("max-runs")) budget.maxRuns = Number(opt("max-runs"));
const margin = plan.margin ?? 0.1; // search aims this share of each band inside its edges, so a near-miss on new seeds still passes
const outMd = plan.report ?? "docs/balance/loop.md";
const outJson = plan.changesFile ?? "docs/balance/loop-changes.json";
const tmp = mkdtempSync(join(tmpdir(), "balance-loop-"));

// ---------- running the sim ----------

let runs = 0;
const started = Date.now();
const minutes = () => (Date.now() - started) / 60000;

/** Quote one word for cmd.exe, only when it needs it (a quoted bare "npm" makes npm.cmd look in the wrong folder). */
export function quoteForCmd(word) {
  if (word !== "" && !/[\s"&|<>^()%!,;=]/.test(word)) return word;
  return `"${word.replace(/(\\*)"/g, '$1$1""').replace(/(\\+)$/, "$1$1")}"`;
}

function runSim(extra) {
  const words = [...sim.command, ...extra];
  const opts = { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] };
  // Windows can only start npm (npm.cmd) through a shell, and a shell splits unquoted paths at spaces.
  const r =
    process.platform === "win32"
      ? spawnSync(words.map(quoteForCmd).join(" "), { ...opts, shell: true })
      : spawnSync(words[0], words.slice(1), opts);
  if (r.status !== 0) throw new Error(`sim failed (${words.join(" ")}):\n${r.stderr || r.stdout || r.error?.message}`);
}

function measure(changes, seeds, firstSeed) {
  runs++;
  const out = join(tmp, `m${runs}.json`);
  const extra = [...sim.args, "--json", out, "--seeds", String(seeds), "--first-seed", String(firstSeed)];
  if (Object.keys(changes).length) {
    const file = join(tmp, `c${runs}.json`);
    writeFileSync(file, JSON.stringify(changes));
    extra.push("--changes", file);
  }
  runSim(extra);
  return JSON.parse(readFileSync(out, "utf8"));
}

// ---------- the judge ----------

/** How far a value is outside a band, in band-widths (0 = inside). Missing values count as a full miss. */
export function miss(t, v, shrink = 0) {
  if (v === null || v === undefined || !Number.isFinite(v)) return 1;
  const width = t.min !== undefined && t.max !== undefined ? t.max - t.min : Math.abs(t.min ?? t.max) || 1;
  const pad = shrink * width;
  if (t.min !== undefined && v < t.min + pad) return (t.min + pad - v) / width;
  if (t.max !== undefined && v > t.max - pad) return (v - (t.max - pad)) / width;
  return 0;
}

export function score(targets, m, shrink = 0) {
  return targets.reduce((sum, t) => sum + (t.weight ?? 1) * miss(t, m[t.measure], shrink), 0);
}

// ---------- the search ----------

function main() {
  const tuningFile = join(tmp, "tuning.json");
  runSim(["--tuning", tuningFile]);
  const tuning = JSON.parse(readFileSync(tuningFile, "utf8"));

  const knobs = plan.knobs.map((k) => {
    const spec = typeof k === "string" ? { path: k } : k;
    const t = tuning[spec.path];
    if (!t) throw new Error(`targets.json names "${spec.path}", which isn't in the game's tuning list.`);
    const drift = spec.maxChange ?? plan.maxChange ?? 0.5; // never move a value more than this share from today's
    const lo = Math.max(t.min, spec.min ?? -Infinity, t.value - Math.abs(t.value) * drift);
    const hi = Math.min(t.max, spec.max ?? Infinity, t.value + Math.abs(t.value) * drift);
    const step = spec.step ?? t.step;
    const round = (v) => Number((Math.round(v / step) * step).toFixed(6));
    return { ...t, path: spec.path, step, lo: Math.max(round(lo), t.min), hi: Math.min(round(hi), t.max) };
  });
  const snap = (k, v) => {
    const s = Math.round(v / k.step) * k.step;
    return Number(Math.min(k.hi, Math.max(k.lo, s)).toFixed(6));
  };
  const changesOf = (vals) => Object.fromEntries(knobs.filter((k) => vals[k.path] !== k.value).map((k) => [k.path, vals[k.path]]));
  const targets = plan.targets;

  const base = measure({}, sim.seeds, sim.firstSeed);
  const baseScore = score(targets, base);
  console.log(`Today's numbers: score ${baseScore.toFixed(3)} (0 = every band met), ${targets.filter((t) => miss(t, base[t.measure]) > 0).length} of ${targets.length} targets missed.`);
  if (args.includes("--check")) return printCheck(targets, base);

  let vals = Object.fromEntries(knobs.map((k) => [k.path, k.value]));
  let best = { m: base, s: score(targets, base, margin) };
  const confirmBase = measure({}, sim.seeds, sim.confirmFirstSeed);
  let bestConfirm = score(targets, confirmBase, margin);
  let rejected = 0;
  const log = [];
  // Is there budget for this many more runs? Time is judged by the average run so far.
  const canAfford = (n) => runs + n <= budget.maxRuns && minutes() + (n * minutes()) / runs <= budget.maxMinutes;
  // Trying a set of values costs up to 2 runs, and pruning it afterwards up to 2 per changed setting.
  const costWithPrune = (v) => 2 + 2 * Object.keys(changesOf(v)).length;
  let budgetUsedUp = false;

  // Coordinate search: nudge one value at a time, keep it if the score drops, then try smaller nudges.
  search: for (const frac of [0.25, 0.12, 0.05]) {
    let improved = true;
    while (improved) {
      improved = false;
      for (const k of knobs) {
        const delta = Math.max(k.step, (k.hi - k.lo) * frac);
        for (const dir of [1, -1]) {
          if (best.s === 0) break search;
          const v = snap(k, vals[k.path] + dir * delta);
          if (v === vals[k.path]) continue;
          const trial = { ...vals, [k.path]: v };
          if (!canAfford(costWithPrune(trial))) {
            budgetUsedUp = true;
            break search;
          }
          const m = measure(changesOf(trial), sim.seeds, sim.firstSeed);
          const s = score(targets, m, margin);
          if (s < best.s - 1e-3) {
            const c = score(targets, measure(changesOf(trial), sim.seeds, sim.confirmFirstSeed), margin);
            if (c >= bestConfirm - 1e-3) {
              rejected++;
              continue;
            }
            bestConfirm = c;
            log.push(`${k.label}: ${vals[k.path]} → ${v} (score ${best.s.toFixed(3)} → ${s.toFixed(3)}, second block agrees)`);
            console.log(`  run ${runs}: ${log.at(-1)}`);
            vals = trial;
            best = { m, s };
            improved = true;
            break;
          }
        }
      }
    }
  }

  // Prune: put back any change the result doesn't need, so the proposal is as small as it can be.
  const searchStopped = best.s === 0 ? "every band met (with margin)" : budgetUsedUp ? "budget used up (runs kept back to prune)" : "no nudge helped any more";
  const found = Object.keys(changesOf(vals)).length;
  let unpruned = 0;
  for (const k of knobs) {
    if (vals[k.path] === k.value) continue;
    if (!canAfford(2)) {
      unpruned++; // only when runs got slower than the average the search planned with
      continue;
    }
    const trial = { ...vals, [k.path]: k.value };
    const m = measure(changesOf(trial), sim.seeds, sim.firstSeed);
    const s = score(targets, m, margin);
    const c = s <= best.s + 1e-3 ? score(targets, measure(changesOf(trial), sim.seeds, sim.confirmFirstSeed), margin) : Infinity;
    if (c <= bestConfirm + 1e-3) {
      bestConfirm = c;
      log.push(`${k.label}: back to ${k.value}, not needed`);
      vals = trial;
      best = { m, s };
    }
  }

  const changes = changesOf(vals);
  if (found) {
    const back = found - Object.keys(changes).length;
    log.push(`Prune: tried putting back ${found - unpruned} of ${found} changes, ${back} not needed.${unpruned ? ` Out of time for the other ${unpruned}.` : ""}`);
  }

  // Check on seeds the search never saw: today's numbers and the proposal, more seeds each.
  console.log(`Checking on ${sim.checkSeeds} new seeds…`);
  const checkBase = measure({}, sim.checkSeeds, sim.checkFirstSeed);
  const checkNew = Object.keys(changes).length ? measure(changes, sim.checkSeeds, sim.checkFirstSeed) : checkBase;
  if (rejected) log.push(`${rejected} nudge${rejected === 1 ? "" : "s"} looked better on the search seeds but not on the second block, so ${rejected === 1 ? "it was" : "they were"} dropped.`);
  write({ targets, knobs, changes, base, best: best.m, checkBase, checkNew, log, searchStopped });
  return 0;
}

// ---------- output ----------

const fmt = (t, v) => {
  if (v === null || v === undefined || !Number.isFinite(v)) return "–";
  if (t.unit === "%") return `${Math.round(v * 100)}%`;
  return `${Number(v.toFixed(2))}${t.unit ? ` ${t.unit}` : ""}`;
};
const band = (t) => (t.min !== undefined && t.max !== undefined ? `${fmt(t, t.min)} – ${fmt(t, t.max)}` : t.min !== undefined ? `≥ ${fmt(t, t.min)}` : `≤ ${fmt(t, t.max)}`);
const ok = (t, v) => (miss(t, v) === 0 ? "✅" : "❌");

function printCheck(targets, m) {
  for (const t of targets) console.log(`  ${ok(t, m[t.measure])} ${t.label ?? t.measure}: ${fmt(t, m[t.measure])} (target ${band(t)})`);
}

function write({ targets, knobs, changes, base, best, checkBase, checkNew, log, searchStopped }) {
  const metBefore = targets.filter((t) => miss(t, checkBase[t.measure]) === 0).length;
  const metAfter = targets.filter((t) => miss(t, checkNew[t.measure]) === 0).length;
  const broken = targets.filter((t) => miss(t, checkBase[t.measure]) === 0 && miss(t, checkNew[t.measure]) > 0);
  const scoreBefore = score(targets, checkBase);
  const scoreAfter = score(targets, checkNew);
  const n = Object.keys(changes).length;
  const good = n > 0 && scoreAfter < scoreBefore - 1e-3 && broken.length === 0;
  const verdict =
    n === 0
      ? `No change proposed: ${metBefore} of ${targets.length} targets met today, and no allowed nudge improved on that.`
      : `${good ? "Worth trying" : "Don't apply"}: ${n} change${n === 1 ? "" : "s"}; on fresh seeds, targets met go from ${metBefore} to ${metAfter} of ${targets.length} (miss score ${scoreBefore.toFixed(2)} → ${scoreAfter.toFixed(2)}, lower is better).` +
        (broken.length ? ` It breaks ${broken.map((t) => t.label ?? t.measure).join(", ")}, which pass today.` : "") +
        (!good && !broken.length ? " It isn't better on fresh seeds: the search was fooled by lucky dives." : "");
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const lines = [
    "# Balance loop",
    "",
    `_Made by \`npm run balance\` on ${date}: ${runs} sim runs in ${minutes().toFixed(1)} min. Search stopped: ${searchStopped}. Targets and allowed settings: [targets.json](targets.json)._`,
    "",
    `**${verdict}**`,
    "",
    "Nothing here is applied. Try the changes in the test scene (paste [loop-changes.json](loop-changes.json)) and keep the ones you like through a PR.",
    "",
    "## Targets",
    "",
    `Searched on ${sim.seeds} seeds; **checked** on ${sim.checkSeeds} other seeds the search never saw, which is the number to trust.`,
    "",
    "| Target | Band | Today | Proposal (search seeds) | Today → proposal (checked) | Why |",
    "| --- | --- | --- | --- | --- | --- |",
    ...targets.map(
      (t) =>
        `| ${t.label ?? t.measure} | ${band(t)} | ${fmt(t, base[t.measure])} | ${fmt(t, best[t.measure])} | ${ok(t, checkBase[t.measure])} ${fmt(t, checkBase[t.measure])} → ${ok(t, checkNew[t.measure])} **${fmt(t, checkNew[t.measure])}** | ${t.why ?? ""} |`,
    ),
    "",
    "## Proposed changes",
    "",
    ...(n
      ? ["| Setting | Path | Today | Proposed |", "| --- | --- | --- | --- |", ...knobs.filter((k) => k.path in changes).map((k) => `| ${k.label} | \`${k.path}\` | ${k.value} | **${changes[k.path]}** |`)]
      : ["None."]),
    "",
    "Allowed to change: " + knobs.map((k) => `${k.label} (${k.lo}–${k.hi})`).join(", ") + ".",
    "",
    "## Search log",
    "",
    ...(log.length ? log.map((l) => `- ${l}`) : ["- No nudge improved the score."]),
    "",
    "## Caveats",
    "",
    "- The sim's bots are the judge, so this tunes for bots. Read the targets as \"bots land here\", then playtest.",
    "- The loop only moves the settings listed in targets.json, within their limits. Targets are design decisions: change them in targets.json, with the reason, not to make a run pass.",
    "",
  ];
  mkdirSync(dirname(outMd), { recursive: true });
  writeFileSync(outMd, lines.join("\n"));
  writeFileSync(outJson, JSON.stringify(changes, null, 2) + "\n");
  console.log(`\n${verdict.replace(/\*\*/g, "")}\nReport: ${outMd}  Changes: ${outJson}`);
  printCheck(targets, checkNew);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main();
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
