# Balance loop

_Made by `npm run balance` on 2026-12-27: 37 sim runs in 1.1 min. Search stopped: budget used up (runs kept back to prune). Targets and allowed settings: [targets.json](targets.json)._

**Worth trying: 2 changes; on fresh seeds, targets met go from 7 to 11 of 13 (miss score 45.05 → 2.16, lower is better).**

Nothing here is applied. Try the changes in the test scene (paste [loop-changes.json](loop-changes.json)) and keep the ones you like through a PR.

## Targets

Searched on 1 seeds; **checked** on 1 other seeds the search never saw, which is the number to trust.

| Target | Band | Today | Proposal (search seeds) | Today → proposal (checked) | Why |
| --- | --- | --- | --- | --- | --- |
| Walls full: eruptions where the Heat held was at or over what the walls took (the builder) | 30% – 70% | 96% | 55% | ❌ 93% → ✅ **45%** | Marz: the three uses of Heat should compete. Their run: 29 of 32. Claude's pick: Heat is the short thing about half the time |
| Spare Heat: the middle value of Heat held over what the walls took (the builder) | 0.5 – 5 | 30.19 | 1.95 | ❌ 46.08 → ✅ **0.64** | Marz's run held thousands of times what the walls took. Claude's pick |
| Forge share: of all Heat spent once the plane is broken, what the forge took (the builder) | 15% – 40% | 3% | 0% | ❌ 5% → ❌ **5%** | Marz's run: forging cost almost nothing beside the rest. Claude's pick |
| How far the Holds plan finishes behind the quickest plan | ≤ 15% | 16% | 11% | ❌ 16% → ✅ **11%** | Holding pressure has to be a real way to play. Claude's pick |
| Coming back from 30 minutes away: things broken in the first 5 minutes | ≤ 1 | 2 | 2 | ❌ 2 → ✅ **1** | Marz's run: two things and the first Big One within 5 minutes of coming back. Claude's pick |
| What 30 minutes away is worth: things broken 5 minutes after coming back, over things broken by staying and playing | 25% – 60% | 57% | 40% | ✅ 50% → ✅ **40%** | Marz: slow growth while away, lightly. Claude's pick |
| The whole game for a builder who never leaves | 1.6 h – 2.2 h | 1.83 h | 1.76 h | ✅ 1.83 h → ✅ **1.76 h** | Marz, 2026-12-25: about two hours to Jupiter |
| Waits that are shorter than the one before, for the builder | ≤ 1 | 2 | 2 | ❌ 2 → ❌ **2** | Each new thing should take longer than the last. One is short today (sky's edge to space station); no more than that |
| How many times longer a spammer takes than a builder | ≥ 1.3 | 6.55 | 6.82 | ✅ 6.55 → ✅ **6.82** | A test already holds this |
| The builder's longest stretch with nothing to buy, build or forge | ≤ 8 min | 2.8 min | 2.33 min | ✅ 2.8 min → ✅ **2.33 min** | A test already holds this |
| The longest stretch with nothing to buy, build or forge, for every plan that plays on purpose | ≤ 8 min | 5.13 min | 3.13 min | ✅ 5.67 min → ✅ **4 min** | Studio Head, 2026-12-27: Heat must never leave someone stuck with nothing to do. This outranks the bands above |
| The whole game for the player like Marz, at the page | 106 min – 144 min | 129.5 min | 114.9 min | ✅ 127.7 min → ✅ **126.23 min** | Studio Head, 2026-12-27: stay near Marz's own run, 124:46; more than about 15% either way is a miss. This outranks the bands above |
| Finishes without ever setting off a Big One (0 = no) | ≤ 0 | 0 | 0 | ✅ 0 → ✅ **0** | A test already holds this |

## Proposed changes

| Setting | Path | Today | Proposed |
| --- | --- | --- | --- |
| body.tall | `body.tall` | 2 | **2.4** |
| materials.comet.heat | `materials.comet.heat` | 600000000 | **45600000000** |

Allowed to change: body.tall (2–3.6), body.strength (30–240), materials.iron.heat (50000–20000000), materials.comet.heat (100000000–60000000000), away.rate (0.15–1).

## Search log

- body.tall: 2 → 2.4 (score 33.951 → 8.194, second block agrees)
- materials.comet.heat: 600000000 → 15600000000 (score 8.194 → 8.185, second block agrees)
- materials.comet.heat: 15600000000 → 30600000000 (score 8.185 → 8.176, second block agrees)
- materials.comet.heat: 30600000000 → 45600000000 (score 8.176 → 8.168, second block agrees)
- Prune: tried putting back 2 of 2 changes, 0 not needed.

## Caveats

- The sim's bots are the judge, so this tunes for bots. Read the targets as "bots land here", then playtest.
- The loop only moves the settings listed in targets.json, within their limits. Targets are design decisions: change them in targets.json, with the reason, not to make a run pass.

## What was done with it (written by hand, 2026-12-27)

**NOT APPLIED. None of the Heat numbers below are in the game.** After review the Studio Head held them for Marz. They are on the branch `claude/grow-heat-numbers`; the game keeps its old body and material numbers. Only the away rule shipped, and in a changed form: the first 60 seconds away count in full and the rest at half speed. The scores below were measured on that branch, with the earlier form of the away rule (a whole stretch of 60 seconds or more at the away rate), and are kept as the record of the proposal. Why held: the forge's share of Heat fell, and the numbers change the crater and walls of games under way.

One pass only, by the Studio Head's word: a rework of how Heat is made may replace this soon.

**The pass.** `npm run balance:grow`, 37 simulator runs. It tried the walls against the crater (`body.tall`), the starting walls (`body.strength`), what iron and comet iron cost to forge, and the away rate. There is no chance in the game, so its three blocks of seeds are three sets of player timings (`sim/grow/bands.ts`): it tuned on one, a second had to agree, and the table above is from the third.

**Proposed: `body.tall` 2 to 2.4** (and `body.wide` 2 to 1.67), with sand, basalt, iron and steel re-paced by `sim/grow/pace.ts`.

**Left out of the proposal: comet iron's forge cost, 600M to 45.6B.** The loop wanted it for a gain of 0.03 in a score of 8: 76 times the cost for a forge share that goes from 0.05% to 0.3%. Too big a change for nothing a player would feel.

**Picked by hand: `away.rate` 0.5.** The loop left it at 1, because with the walls changed the away band was already met on the timings it checked. Marz picked slowing, so four rates were measured once each on all three timings:

| Away rate | Things broken in the first 5 minutes back (tuned, second, checked) | Away against staying |
|---|---|---|
| 1 (no slowing) | 2, 3, 1 | 40%, 62%, 40% |
| 0.75 | 2, 3, 1 | 40%, 62%, 30% |
| 0.6 | 2, 3, 1 | 40%, 62%, 30% |
| 0.5 | 2, 3, 1 | 40%, 55%, 30% |
| 0.4 | 1, 3, 1 | 33%, 55%, 30% |

0.5 is the lightest that keeps "away against staying" inside 25% to 60% on all three. No rate fixed the first 5 minutes back.

**Final scores, on all three sets of timings** (tuned, second, checked):

| Band | Before | After | Met? |
|---|---|---|---|
| Walls full, 30% to 70% | 96%, 93%, 93% | 55%, 59%, 47% | yes |
| Spare Heat, 0.5 to 5 | 30, 21, 46 | 2.0, 2.1, 0.67 | yes |
| Forge share, 15% to 40% | 3.5%, 3.3%, 5.5% | 0.1%, 0%, 0.2% | **no, and lower than before** |
| Holds behind the quickest, at most 15% | 15.9% | 9.9% | yes |
| First 5 minutes back, at most 1 | 2, 3, 2 | 2, 3, 1 | **no** |
| Away against staying, 25% to 60% | 57%, 60%, 50% | 40%, 55%, 30% | yes |
| Builder, 1.6 to 2.2 hours | 1.83 | 1.72 | yes |
| Waits shorter than the one before, at most 1 | 2 | 2 | **no** (as before) |
| Limit: the player like Marz, 106 to 144 minutes | 129, 119, 128 | 127, 118, 128 | yes |
| Limit: nobody stuck over 8 minutes | 5.1 | 4.4, 3.9, 4.0 | yes |

**Two things to know.**

- **The product of the two halves is 4.008, not 4.** The loop's own run rounded `body.wide` to 1.67. With it at 1.6667 (product 4.000) the pace tool went wrong: it set iron, steel and comet iron to its limits, the builder finished in 1.55 hours and the player like Marz in 155 minutes, outside the limit. So the rounded pair is what was measured and what is on the branch. Over a whole 60-course mountain it makes an eruption about 6% harder than a clean 4 would.
- **The forge share fell.** The pace tool lowered steel's forge cost (23B to 7.5B Heat) to keep the comet on schedule, because Heat is now also wanted behind the walls. Raising what the forge takes and keeping the pace pull against each other with these knobs.
