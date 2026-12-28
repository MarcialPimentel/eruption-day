# The long walk in the simulator

Written by `npm run sim:walk`. The players are pretend, and how they press and choose is a guess (`sim/walk/player.ts`). "Live" is today's game, grow the volcano, played by its own pretend player of the same name on the same timing (`sim/walk/live.ts`); nothing of the live game is changed. Every number is a proposal.

## Verdict

The question: **does growth stay lively between one new kind and the next, without running too hot by minute 60?**

**NO, not as it stands.** On the 2 timings the numbers were tuned on, 16 and 14 of 18 bands are met. On the 3 fresh timings: 13, 13, 13. 10 of 18 bands hold on every timing.

What fails, and on how many of the five timings:

- The whole game for the player like Marz, at the page: wanted 106 min to 144 min; got 109 min, **105 min**, 120 min, 122 min, **102 min** (missed on 2 of 5)
- The whole game for a builder who never leaves: wanted 1.6 h to 2.2 h; got 1.68 h, 1.69 h, **1.59 h**, 1.71 h, **1.48 h** (missed on 2 of 5)
- Lively: the Marz-like player's longest wait for something worth buying, in any 15 minutes: wanted at most 5 min; got 4.93 min, 4 min, **6.6 min**, **5.93 min**, 3.33 min (missed on 2 of 5)
- No flat stretch: the same, for the Marz-like player: wanted at most 5 min; got 4 min, 4 min, **6 min**, 5 min, 4 min (missed on 1 of 5)
- Not too hot or cold: the same by minute 90 (the builder): wanted at most 1; got 0.675, **1.07**, 0.969, **1.68**, **1.58** (missed on 3 of 5)
- Not too hot or cold: the same by minute 60 (the Marz-like player): wanted at most 1; got **1.68**, **1.55**, **1.98**, **1.92**, **1.55** (missed on 5 of 5)
- Not too hot or cold: the same by minute 90 (the Marz-like player): wanted at most 1; got 0.583, 0.587, 0.859, **1.04**, 0.694 (missed on 1 of 5)
- Courses matter: how many times longer a player who builds only when the mountain is too small takes than the builder: wanted at least 1.1; got **1**, **1.01**, **0.998**, **1**, **0.921** (missed on 5 of 5)

What this means, what was tried and the best fix are written by hand at the foot of this page.

## The bands

From `docs/balance/walk-targets.json`. They were written before any tuning and not moved afterwards. Bold is a miss.

| Band | Wanted | Tuned on: tuned | Tuned on: second | Fresh: checked | Fresh: slow | Fresh: quick | Why |
|---|---|---|---|---|---|---|---|
| The whole game for the player like Marz, at the page | 106 min to 144 min | 109 min | **105 min** | 120 min | 122 min | **102 min** | Marz's own run of the live game: 124:46, 32 eruptions, 4 Big Ones. Studio Head, 2026-12-27 (Decision Log): more than about 15% either way is a miss |
| The whole game for a builder who never leaves | 1.6 h to 2.2 h | 1.68 h | 1.69 h | **1.59 h** | 1.71 h | **1.48 h** | Marz, 2026-12-25: about two hours to Jupiter. The same band as the live game's |
| Nobody stuck: the longest stretch with nothing to buy, build or forge, for every player who plays on purpose | at most 8 min | 5 min | 4 min | 6.67 min | 5.93 min | 4.07 min | Studio Head, 2026-12-27 (Decision Log): no plan that plays on purpose goes more than 8 minutes with nothing to buy, build or forge |
| Lively: the builder's longest wait for something worth buying, in any 15 minutes | at most 5 min | 2.73 min | 2.67 min | 2.53 min | 2.47 min | 2.53 min | Marz on the one-chain version: "there's just notihng for me to do right now". The proposal's own failing case was three minutes with nothing worth buying; the live game's worst over five timings is 3.7. Claude's pick: a few minutes means five at most |
| Lively: the Marz-like player's longest wait for something worth buying, in any 15 minutes | at most 5 min | 4.93 min | 4 min | **6.6 min** | **5.93 min** | 3.33 min | The same. The live game's worst over five timings is 6.0, at the very end |
| No flat stretch: the longest time at play in which Heat a second rose by less than a fifth (the builder) | at most 5 min | 4 min | 4 min | 4 min | 5 min | 3 min | The proposal (docs/fuel-rework.md): lines alone fail because 'from minute 10 to 15 Heat a second rises by a fifth'. So five minutes for a fifth is the failing case. The live game's worst over five timings is 3 |
| No flat stretch: the same, for the Marz-like player | at most 5 min | 4 min | 4 min | **6 min** | 5 min | 4 min | The same. The live game's worst over five timings is 7, just after the long break |
| Not too hot: things broken by minute 60, against the live game (the builder) | -1 to 1 | -1 | -1 | -1 | 0 | 1 | The proposal found the long walk far hotter than today by minute 60. Claude's pick: within one thing of the live game's pace |
| Not too hot: things broken by minute 90, against the live game (the builder) | -1 to 1 | 0 | 0 | 0 | 0 | 1 | The same |
| Not too hot: things broken by minute 60, against the live game (the Marz-like player) | -1 to 1 | 0 | 0 | -1 | -1 | 0 | The same |
| Not too hot: things broken by minute 90, against the live game (the Marz-like player) | -1 to 1 | 1 | 1 | 0 | 0 | 1 | The same |
| Not too hot or cold: the most Heat a second by minute 60, in powers of ten away from the live game's (the builder) | at most 1 | 0.392 | 0.939 | 0.292 | 0.115 | 0.881 | The forge's prices are the live game's, so Heat far above the live game's makes the forge free and Heat far below it shuts the forge. Claude's pick: within ten times either way |
| Not too hot or cold: the same by minute 90 (the builder) | at most 1 | 0.675 | **1.07** | 0.969 | **1.68** | **1.58** | The same |
| Not too hot or cold: the same by minute 60 (the Marz-like player) | at most 1 | **1.68** | **1.55** | **1.98** | **1.92** | **1.55** | The same |
| Not too hot or cold: the same by minute 90 (the Marz-like player) | at most 1 | 0.583 | 0.587 | 0.859 | **1.04** | 0.694 | The same |
| The forge matters: how many times longer a player who never forges takes than the builder | at least 1.25 | 4.75 | 4.73 | 5.02 | 4.67 | 5.42 | Marz liked 'our approach with the materials'; the proposal keeps the forge. Claude's pick: at least a quarter longer without it |
| Courses matter: how many times longer a player who builds only when the mountain is too small takes than the builder | at least 1.1 | **1** | **1.01** | **0.998** | **1** | **0.921** | Marz: 'I like the idea of having to make the volcano bigger as a dump to progress'. In the long walk a course is also more road. Claude's pick: building past need saves at least a tenth of the game |
| Waiting matters: how many times longer a player who erupts the moment it can takes than the builder, who lets the fire climb | at least 1.3 | 4.75 | 4.73 | 5.02 | 4.67 | 5.42 | The live game holds this in a test (a spammer finishes at least 1.3 times later) |

The timings: tuned (2 presses a second, the builder holds 50% of what the walls take, the Marz-like player lets 300 seconds pass between eruptions, a line is worth lengthening if it pays back in 10 minutes); second (1.7 presses a second, the builder holds 60% of what the walls take, the Marz-like player lets 240 seconds pass between eruptions, a line is worth lengthening if it pays back in 7.5 minutes); checked (2.4 presses a second, the builder holds 40% of what the walls take, the Marz-like player lets 400 seconds pass between eruptions, a line is worth lengthening if it pays back in 15 minutes); slow (1.2 presses a second, the builder holds 70% of what the walls take, the Marz-like player lets 360 seconds pass between eruptions, a line is worth lengthening if it pays back in 5 minutes); quick (3 presses a second, the builder holds 30% of what the walls take, the Marz-like player lets 200 seconds pass between eruptions, a line is worth lengthening if it pays back in 20 minutes).

## When each thing breaks, against the live game

Minutes at the game. Marz's own run of the live game is from the page's clock, which stops while the page is shut.

| Thing | The builder, long walk | The builder, live | Like Marz, long walk | Like Marz, live | Marz, for real (live) |
|---|---|---|---|---|---|
| dragonfly | 0.6 min | 0.4 min | 0.5 min | 0.4 min | 0:30 |
| seagull | 0.7 min | 0.9 min | 0.6 min | 1.0 min | 1:10 |
| kite | 7.1 min | 5.4 min | 10 min | 7.6 min | 8:43 |
| clouds | 20 min | 14 min | 24 min | 15 min | 12:26 |
| plane | 23 min | 17 min | 28 min | 20 min | 20:04 |
| edge | 35 min | 22 min | 50 min | 41 min | 43:22 |
| station | 47 min | 34 min | 60 min | 41 min | 45:26 |
| moon | 65 min | 52 min | 84 min | 76 min | 76:36 |
| comet | 72 min | 66 min | 89 min | 1.6 h | 113:59 |
| jupiter | 1.7 h | 1.8 h | 1.8 h | 2.2 h | 124:46 |
| Eruptions, Big Ones | 84, 6 | 69, 6 | 40, 5 | 41, 5 | 32, 4 |

## Heat a second, the builder

The most there has been by that minute, and in brackets what it is at that very minute (a Big One drops it to nothing for a while, in both games). For the long walk it is counted with the fire fully lit. A game that has finished by a minute shows its last value.

| Minute | 5 | 10 | 15 | 30 | 45 | 60 | 90 | 120 |
|---|---|---|---|---|---|---|---|---|
| Long walk | 158 (158) | 510 (510) | 1044 (1044) | 1.2e5 (1.2e5) | 8.0e5 (8.0e5) | 2.8e7 (2.8e7) | 1.8e11 (1.8e11) | 5.8e11 (5.8e11) |
| Live | 204 (204) | 5751 (5751) | 6.1e4 (6.1e4) | 2.4e5 (5.6e4) | 8.0e5 (1.2e5) | 1.1e7 (3.3e6) | 3.8e10 (3.8e10) | 8.7e10 (8.7e10) |
| Long walk over live | 1/1.3 | 1/11 | 1/59 | 1/2.0 | 1/1.0 | 2.5 times | 4.7 times | 6.6 times |
| Things broken: long walk, live | 2, 2 | 3, 3 | 3, 4 | 5, 6 | 6, 7 | 7, 8 | 9, 9 | 10, 10 |

Longest flat stretch (Heat a second up by less than a fifth, at play on one mountain): long walk 4 min from minute 24; live 2 min from minute 17.

## Heat a second, the player like Marz

The most there has been by that minute, and in brackets what it is at that very minute (a Big One drops it to nothing for a while, in both games). For the long walk it is counted with the fire fully lit. A game that has finished by a minute shows its last value.

| Minute | 5 | 10 | 15 | 30 | 45 | 60 | 90 | 120 |
|---|---|---|---|---|---|---|---|---|
| Long walk | 125 (125) | 250 (250) | 820 (820) | 9.4e4 (9.4e4) | 9.4e4 (9.4e4) | 6.2e6 (6.2e6) | 9.7e8 (1.9e7) | 1.4e12 (1.4e12) |
| Live | 332 (332) | 4426 (4426) | 2.1e5 (2.1e5) | 8.7e6 (8.7e6) | 8.7e6 (8.7e6) | 3.0e8 (3.0e8) | 3.7e9 (1.1e6) | 7.4e10 (7.4e10) |
| Long walk over live | 1/2.7 | 1/18 | 1/255 | 1/92 | 1/93 | 1/48 | 1/3.8 | 19 times |
| Things broken: long walk, live | 2, 2 | 2, 3 | 3, 3 | 5, 5 | 5, 7 | 7, 7 | 9, 8 | 10, 9 |

Longest flat stretch (Heat a second up by less than a fifth, at play on one mountain): long walk 4 min from minute 100; live 5 min from minute 42.

## Something to buy, the builder

For each 15 minutes at the game: purchases a minute (a line lengthened, a digger hired, a course built, blocks forged or a branch grown, each press counted once), and the longest wait between two. Time with nobody playing is left out.

| Minutes | Long walk: purchases a minute | Long walk: longest wait | Live: purchases a minute | Live: longest wait |
|---|---|---|---|---|
| 0 to 15 | 4.7 | 1.5 min | 4.9 | 1.0 min |
| 15 to 30 | 4.0 | 2.4 min | 4.3 | 1.6 min |
| 30 to 45 | 10.6 | 1.3 min | 5.2 | 1.1 min |
| 45 to 60 | 16.1 | 0.6 min | 11.2 | 0.4 min |
| 60 to 75 | 29.3 | 1.2 min | 9.1 | 0.9 min |
| 75 to 90 | 14.4 | 1.1 min | 3.7 | 1.9 min |
| 90 to 105 | 17.2 | 2.7 min | 5.1 | 1.6 min |
| 105 to 120 |  |  | 1.4 | 2.5 min |

## Something to buy, the player like Marz

For each 15 minutes at the game: purchases a minute (a line lengthened, a digger hired, a course built, blocks forged or a branch grown, each press counted once), and the longest wait between two. Time with nobody playing is left out.

| Minutes | Long walk: purchases a minute | Long walk: longest wait | Live: purchases a minute | Live: longest wait |
|---|---|---|---|---|
| 0 to 15 | 4.5 | 1.7 min | 3.8 | 2.5 min |
| 15 to 30 | 3.8 | 2.7 min | 0.8 | 2.7 min |
| 30 to 45 |  |  | 6.5 | 1.1 min |
| 45 to 60 | 21.1 | 0.5 min | 5.8 | 1.1 min |
| 60 to 75 | 18.4 | 1.8 min | 7.9 | 0.9 min |
| 75 to 90 | 35.3 | 0.5 min | 13.0 | 0.7 min |
| 90 to 105 | 13.6 | 4.9 min | 6.7 | 0.7 min |
| 105 to 120 | 1.9 | 4.1 min | 1.9 | 2.4 min |
| 120 to 135 |  |  | 0.4 | 4.9 min |

## Every player, the whole game

On the first timing. The live game has no player who never forges, never uses the gate (it has none) or builds only at need.

| Player | Long walk: finished | Eruptions | Big Ones | Times the gate was used | Longest with nothing to buy, build or forge | Live: finished | Live: eruptions, Big Ones |
|---|---|---|---|---|---|---|---|
| Builds: erupts on the beat, builds every course it can | 1.7 h | 84 | 6 | 1 | 2.7 min | 1.8 h | 69, 6 |
| Like Marz: buys and forges all it can, erupts to break things, takes Marz's breaks | 1.8 h | 40 | 5 | 2 | 5.0 min | 2.2 h | 41, 5 |
| Hands off: one press every ten seconds | 2.1 h | 112 | 7 | 1 | 2.9 min | 2.1 h | 84, 8 |
| Careless: erupts at random | 1.8 h | 35 | 8 | 2 | 4.1 min | 2.0 h | 38, 7 |
| Never waits: erupts the moment it can | not in 8.0 h (5 of 10) | 2377 | 0 | 0 | 4.0 h | not in 12.0 h (2 of 10) | 1544, 0 |
| Never sets off a Big One | not in 8.0 h (9 of 10) | 269 | 0 | 4 | 20 min | not in 12.0 h (9 of 10) | 295, 0 |
| Only waits: erupts once the fire is up, the crater has settled and the walls are full | 1.7 h | 83 | 6 | 1 | 2.7 min |  |  |
| Never uses the gate | 1.6 h | 84 | 6 | 0 | 2.5 min |  |  |
| Never forges | not in 8.0 h (5 of 10) | 489 | 0 | 0 | 4.3 h |  |  |
| Never builds past need: a course only when the mountain is too small | 1.7 h | 84 | 6 | 1 | 2.7 min |  |  |

Players who play on purpose (builds, like marz, hands off, careless, only waits, never uses the gate) are the ones the "nobody stuck" band counts. A game not finished in 8 hours at the page is stopped there.

## What the forge, courses, waiting and the gate are each worth

The same player with and without. The last column but one is how many minutes later each thing in the sky breaks without it, in order.

| | With | Without | Whole game | Each thing, minutes later without | On all five timings: times longer without |
|---|---|---|---|---|---|
| The forge | Builds: 1.7 h | Never forges: not in 8.0 h (5 of 10) | never finishes without | +0, +0, +0, +0, +0, never, never, never, never, never | 4.75, 4.73, 5.02, 4.67, 5.42 |
| Courses past need | Builds: 1.7 h | Never builds past need: 1.7 h | 0% longer without | +0, +0, +0, +0, +0, -0, -1, +0, +0, +0 | 1, 1.01, 0.998, 1, 0.921 |
| Waiting for the fire | Builds: 1.7 h | Never waits: not in 8.0 h (5 of 10) | never finishes without | +0, +0, +2, +8, +11, never, never, never, never, never | 4.75, 4.73, 5.02, 4.67, 5.42 |
| Waiting for everything | Only waits: 1.7 h | Builds: 1.7 h | 0% longer without | -0, -0, -0, +0, -0, -0, -0, -0, -1, +0 | 1, 0.983, 0.984, 1, 1.17 |
| The gate | Builds: 1.7 h | Never uses the gate: 1.6 h | -3% longer without | +0, +0, +0, +0, +0, +6, -1, -0, -0, -3 | 0.973, 1, 0.906, 1.07, 0.95 |

"Times longer" counts a game not finished in 8 hours as 8 hours, so it understates a player who never finishes. The first three rows are bands; the last two are not.

## What the lines are doing

Not bands. On each of the five timings, for the builder and then the player like Marz.

- Share of the minutes (from minute 5) at which the lines send more than the crater can burn, so the crater and not the lines sets Heat a second: builder 97%, 96%, 99%, 94%, 99%; like Marz 95%, 96%, 97%, 95%, 96%.
- Longest wait between two lengthenings of a line, in minutes at play: builder 8.53, 7.07, 7.07, 10.4, 6.6; like Marz 6.4, 4.93, 6.67, 13, 6.2.
- Share of the builder's purchases that are a line lengthened: 35%, 36%, 36%, 40%, 34%.

## The numbers as they stand

One length of a line gives 4.8 times the Heat a second of the kind below and fills 4.4 times the room. Every course makes the road 16% longer, and 0.04 of its first length longer besides. A long line gets nothing extra for its length. 15 courses of each material (the live game: 10), for the same mountain in the end. The gate heaps 3 craters. A wreck takes 0.5 of the crater and burns into 2 times what the walls hold.

| Kind | Opens with | First length costs | Sends a second, each length | Heat each | Room each (in chickens) | Burns in | Heat a second, each length | Kindling: of the kind below for each one |
|---|---|---|---|---|---|---|---|---|
| chicken | the start | 10 | 1 | 1 | 0.135 | 2 s | 1 |  |
| cow | dragonfly | 150 | 0.3 | 16 | 0.99 | 4 s | 4.8 | 2 |
| barn | kite | 4000 | 0.1 | 230 | 8.71 | 6 s | 23 | 2 |
| village | clouds | 1.2e5 | 0.03 | 3690 | 85.2 | 9 s | 111 | 2 |
| town | edge | 4.0e6 | 0.01 | 5.3e4 | 723 | 14 s | 531 | 2 |
| mountain | station | 1.5e8 | 0.003 | 8.5e5 | 7420 | 20 s | 2547 | 2 |
| moonrock | moon | 6.0e9 | 0.001 | 1.2e7 | 6.5e4 | 30 s | 1.2e4 | 2 |
| cometfall | comet | 2.5e11 | 0.0003 | 2.0e8 | 6.4e5 | 45 s | 5.9e4 | 2 |

<!-- written by hand below this line; `npm run sim:walk` keeps it -->

## What it means (Claude, 2026-12-27)

**The short answer is no, but not for the reason we feared.** The fear was a game that stalls between new kinds, or one that runs far too hot by minute 60. With the road growing 16% a course it does neither: the builder never waits more than 2.7 minutes for something worth buying, and Heat a second never sits flat for more than 5 (6, once, for the player like Marz). What goes wrong is the shape of the heat and where the growth comes from.

1. **The growth comes from the mountain, not from the lines.** In 94% to 99% of the minutes the lines send more than the crater can burn. Late on they send 20 to 100 times more. So a longer line changes almost nothing after the first quarter of an hour, yet a third of all purchases are longer lines. What keeps the game lively is courses, the forge and diggers, as today. The walkers are the picture; the mountain is the game. That may be fine ("a mountain into the volcano"), but it is not what the proposal described, and Marz should know before a page is built on it.
2. **It is colder than today in the middle and hotter at the end.** For the player like Marz, Heat a second is roughly 35 to 250 times below the live game's from minute 15 to 60, on every timing. Today's game makes most of its Heat while Marz is away, because the chain keeps multiplying; the long walk earns an hour's Heat for an hour away, by design. Things still break at close to today's pace (within one thing at minutes 60 and 90 on every timing), so the forge is not shut. From minute 90 the builder runs 5 to 50 times hotter than today, on 3 timings of 5.
3. **The whole game sits at the short edge.** The builder takes 89 to 103 minutes (band: 96 to 132) and the player like Marz 102 to 122 (band: 106 to 144). The middle is slower than today (the edge of space at 35 minutes against 22) and the end is much faster (the comet 7 minutes after the Moon).
4. **Building past need does not exist.** The mountain is too small for the next thing at every moment of every game, so the player who builds only at need builds the same courses as the builder. Courses matter completely (no course, nothing breaks), but there is no choice in them. The band fails, and it should: Marz's "a dump to progress" wants building to be a choice.
5. **The gate is not worth using**, as the pretend player uses it: 0.91 to 1.07 times the game without it. The player may be using it badly; the simulator cannot tell a bad player from a weak rule here.

### What was tried

All on the two tuning timings, scored against the bands as written. Nothing found meets all 18.

| Tried | What happened |
|---|---|
| Lines alone: the road does not grow with courses | Nobody finishes in 5 hours. Heat a second flat for 130 to 280 minutes. The proposal's sum was right |
| The road 8% longer a course | The builder finishes; the player like Marz never does, with a flat stretch of about 3 hours |
| The road 16% a course (kept) | The best found. At 8% someone stalls. 12% and 22% play much the same and miss one or two more bands |
| The road growing by a straight amount a course, not a share | Does not replace the share. With 4% a course on top, the player like Marz still never finishes |
| Each kind worth 6 to 12 times the one below (kept: 4.8) | Lively, but the builder is done in 67 to 89 minutes and 2.5 to 8 powers of ten hotter than today at minute 60 |
| Each kind worth 3 times the one below | Too cold: flat stretches of 8 to 15 minutes |
| Things taking less room, so the lines and not the crater set the pace | The builder is done in 69 to 87 minutes, 2 to 5 powers of ten hot at minute 60 |
| Things taking more room | Flat stretches of 10 to 70 minutes; with much more, nobody finishes |
| Dearer courses (a 27% or 32% step, kept: 26%) | A longer game, but colder in the middle and no better at minute 90 |
| A rule of Claude's: a line sends twice as much at every 10th length | The builder is done in 69 to 74 minutes, 4 to 5 powers of ten hot at minute 60; the player like Marz flat for 8 to 12 minutes. Left switched off |

### The best fix

The road has to grow with the mountain, by about a sixth a course; that part is settled. What is left is a design call, not a number:

- **If the mountain being the growth is fine**, the next slice should say so in the rules: make a line's length cheap and few (a handful of lengths a kind, bought early), and let each kind be about the picture and the fire. Then the bands on Heat against the live game should be redrawn for a game with no chain, with a reason in the Decision Log. Not tested.
- **If the lines should be the growth**, the crater must stop being a limit on burning and be only what the eruption throws. Then lines alone are flat again (the proposal's sum), so each line needs its own multiplier, and the last row of the table says a simple one runs far too hot. Not tested beyond that row.

Claude's pick is the first. It keeps what Marz asked for and what the simulator shows working.

### Where a band may be wrong, and why it still fails here

- **Heat at minute 60 for the player like Marz** compares with a game whose Heat grows by itself while the page is shut. A game with no chain cannot match that and should not. The band was written before this was seen; it is left failing until Marz says how much being away should earn.
- **Courses matter** measures a choice the rules do not offer (point 4). The fault is in the rules, so it stays a miss.
- **Waiting matters** and **the forge matters** show the same number because both players never finish and are counted at 8 hours. Both pass by a wide margin.

### Not checked

- No page: nothing here has been seen or played. Whether a road of walkers reads well is unknown.
- The pretend players are guesses. Their game length moves by about 15% with small changes in timing, mostly through when a Big One falls.
- The full `npm run balance:walk` loop was not run to the end; `-- --check` works. Tuning was by grid and search (`sim/walk/grid.ts`, `sim/walk/tune.ts`), which also moved two settings the bands file does not list for the loop: the course price step and the straight part of the road.
- Kindling, the wreck and the fire's speed were not tuned; they are first guesses.
- Time away over a night, and saves from a half-built version.
