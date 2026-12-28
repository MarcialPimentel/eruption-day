# The long walk in the simulator

Written by `npm run sim:walk`. The players are pretend, and how they press and choose is a guess (`sim/walk/player.ts`). "Live" is today's game, grow the volcano, played by its own pretend player of the same name on the same timing (`sim/walk/live.ts`); nothing of the live game is changed. Every number is a proposal.

## Verdict

The question: **does growth stay lively between one new kind and the next, without running too hot by minute 60?**

**NO, not as it stands.** On the 2 timings the numbers were tuned on, 13 and 14 of 22 bands are met. On the 6 fresh timings: 13, 14, 12, 15, 13, 13. 11 of 22 bands hold on every timing.

What fails, and on how many of the timings:

- The whole game for a builder who never leaves: wanted 1.6 h to 2.2 h; got **1.44 h**, **1.47 h**, **1.41 h**, **1.35 h**, **1.33 h**, **1.14 h**, **1.38 h**, **1.44 h** (missed on 8 of 8)
- No flat stretch: the same, for the Marz-like player: wanted at most 5 min; got 5 min, 4 min, **6 min**, 5 min, **11 min**, **6 min**, **7 min**, **7 min** (missed on 5 of 8)
- Not too hot: things broken by minute 60, against the live game (the builder): wanted -1 to 1; got 1, 1, 1, **2**, 1, 1, 1, 1 (missed on 1 of 8)
- Not too hot or cold: the most Heat a second by minute 60, in powers of ten away from the live game's (the builder): wanted at most 1; got **2.16**, **2.81**, **2.15**, **3.69**, **2.41**, **4.86**, **1.46**, **2.99** (missed on 8 of 8)
- Not too hot or cold: the same by minute 90 (the builder): wanted at most 1; got **1.52**, **2.32**, **1.41**, **3.3**, **1.46**, **2.04**, **1.31**, **2.3** (missed on 8 of 8)
- Not too hot or cold: the same by minute 60 (the Marz-like player): wanted at most 1; got **2.4**, **2.41**, **2.22**, **1.98**, **2.56**, **2.18**, **1.85**, **1.91** (missed on 8 of 8)
- Not too hot or cold: the same by minute 90 (the Marz-like player): wanted at most 1; got **1.08**, 0.898, 0.757, 0.579, **1.7**, 0.745, 0.456, 0.795 (missed on 2 of 8)
- Courses matter: how many times longer a player who builds only when the mountain is too small takes than the builder: wanted at least 1.1; got **1.02**, **0.837**, **0.878**, **1.02**, **1.03**, 1.18, **0.855**, **1.02** (missed on 7 of 8)
- Purchases are felt: of the times the builder lengthens a line, the share that raise Heat a second (with the fire fully lit) by at least 2%: wanted at least 0.75; got **0.568**, **0.572**, **0.579**, **0.592**, **0.587**, **0.624**, **0.581**, **0.57** (missed on 8 of 8)
- Purchases are felt: the same, for the Marz-like player: wanted at least 0.75; got **0.733**, **0.735**, **0.735**, **0.732**, **0.738**, **0.728**, **0.725**, **0.725** (missed on 8 of 8)
- The lines set the pace: the share of the builder's minutes at play, from minute 5, in which the crater burns all that arrives and what the lines send fills less than nine tenths of it: wanted at least 0.5; got **0.402**, **0.476**, **0.388**, 0.539, **0.333**, 0.5, **0.359**, **0.402** (missed on 6 of 8)

What this means, what was tried and the best fix are written by hand at the foot of this page.

## Slice 1 against slice 2

Slice 1 is the first set of rules (the road grows with every course, any length may be bought, the gate is on), played again here from its kept numbers (`sim/walk/slice1-numbers.json`). Slice 2 is the rules as they stand. Each cell is the range over the 8 timings, and on how many of them the band is met. The last four bands were added for slice 2.

| Band | Wanted | Slice 1 | met on | Slice 2 | met on |
|---|---|---|---|---|---|
| The whole game for the player like Marz, at the page | 106 min to 144 min | 99.2 min to 129 min | 5 of 8 | 127 min to 141 min | 8 of 8 |
| The whole game for a builder who never leaves | 1.6 h to 2.2 h | 1.48 h to 1.71 h | 4 of 8 | 1.14 h to 1.47 h | 0 of 8 |
| Nobody stuck: the longest stretch with nothing to buy, build or forge, for every player who plays on purpose | at most 8 min | 4 min to 7.53 min | 8 of 8 | 2.33 min to 3.6 min | 8 of 8 |
| Lively: the builder's longest wait for something worth buying, in any 15 minutes | at most 5 min | 2.2 min to 2.73 min | 8 of 8 | 1.07 min to 2.13 min | 8 of 8 |
| Lively: the Marz-like player's longest wait for something worth buying, in any 15 minutes | at most 5 min | 2.8 min to 7.53 min | 4 of 8 | 1.53 min to 1.93 min | 8 of 8 |
| No flat stretch: the longest time at play in which Heat a second rose by less than a fifth (the builder) | at most 5 min | 3 min to 5 min | 8 of 8 | 2 min to 3 min | 8 of 8 |
| No flat stretch: the same, for the Marz-like player | at most 5 min | 3 min to 6 min | 6 of 8 | 4 min to 11 min | 3 of 8 |
| Not too hot: things broken by minute 60, against the live game (the builder) | -1 to 1 | -1 to 1 | 8 of 8 | 1 to 2 | 7 of 8 |
| Not too hot: things broken by minute 90, against the live game (the builder) | -1 to 1 | 0 to 1 | 8 of 8 | 1 to 1 | 8 of 8 |
| Not too hot: things broken by minute 60, against the live game (the Marz-like player) | -1 to 1 | -1 to 0 | 8 of 8 | -1 to -1 | 8 of 8 |
| Not too hot: things broken by minute 90, against the live game (the Marz-like player) | -1 to 1 | 0 to 1 | 8 of 8 | 0 to 1 | 8 of 8 |
| Not too hot or cold: the most Heat a second by minute 60, in powers of ten away from the live game's (the builder) | at most 1 | 0.115 to 1.23 | 7 of 8 | 1.46 to 4.86 | 0 of 8 |
| Not too hot or cold: the same by minute 90 (the builder) | at most 1 | 0.675 to 1.92 | 3 of 8 | 1.31 to 3.3 | 0 of 8 |
| Not too hot or cold: the same by minute 60 (the Marz-like player) | at most 1 | 1.23 to 2.05 | 0 of 8 | 1.85 to 2.56 | 0 of 8 |
| Not too hot or cold: the same by minute 90 (the Marz-like player) | at most 1 | 0.583 to 1.15 | 6 of 8 | 0.456 to 1.7 | 6 of 8 |
| The forge matters: how many times longer a player who never forges takes than the builder | at least 1.25 | 4.67 to 5.42 | 8 of 8 | 5.44 to 7.01 | 8 of 8 |
| Courses matter: how many times longer a player who builds only when the mountain is too small takes than the builder | at least 1.1 | 0.921 to 1.1 | 1 of 8 | 0.837 to 1.18 | 1 of 8 |
| Waiting matters: how many times longer a player who erupts the moment it can takes than the builder, who lets the fire climb | at least 1.3 | 4.67 to 5.42 | 8 of 8 | 5.44 to 7.01 | 8 of 8 |
| Purchases are felt: of the times the builder lengthens a line, the share that raise Heat a second (with the fire fully lit) by at least 2% | at least 0.75 | 0.429 to 0.474 | 0 of 8 | 0.568 to 0.624 | 0 of 8 |
| Purchases are felt: the same, for the Marz-like player | at least 0.75 | 0.386 to 0.442 | 0 of 8 | 0.725 to 0.738 | 0 of 8 |
| The lines set the pace: the share of the builder's minutes at play, from minute 5, in which the crater burns all that arrives and what the lines send fills less than nine tenths of it | at least 0.5 | 0.011 to 0.0412 | 0 of 8 | 0.333 to 0.539 | 2 of 8 |
| The lines set the pace: the same, for the Marz-like player | at least 0.5 | 0.0242 to 0.0526 | 0 of 8 | 0.715 to 0.838 | 8 of 8 |
| **Bands met on every timing** | | | **9 of 22** | | **11 of 22** |

## The bands

From `docs/balance/walk-targets.json`. The first 18 were written before any tuning of slice 1 and the last four before the first run of the slice 2 rules; none was moved afterwards. Bold is a miss. The `why` of each band is in that file.

| Band | Wanted | Tuned on: tuned | Tuned on: second | Fresh: checked | Fresh: slow | Fresh: quick | Fresh: late | Fresh: eager | Fresh: steady |
|---|---|---|---|---|---|---|---|---|---|
| The whole game for the player like Marz, at the page | 106 min to 144 min | 131 min | 130 min | 131 min | 131 min | 141 min | 127 min | 128 min | 127 min |
| The whole game for a builder who never leaves | 1.6 h to 2.2 h | **1.44 h** | **1.47 h** | **1.41 h** | **1.35 h** | **1.33 h** | **1.14 h** | **1.38 h** | **1.44 h** |
| Nobody stuck: the longest stretch with nothing to buy, build or forge, for every player who plays on purpose | at most 8 min | 2.53 min | 2.6 min | 3 min | 2.33 min | 3.6 min | 3.27 min | 3.27 min | 2.53 min |
| Lively: the builder's longest wait for something worth buying, in any 15 minutes | at most 5 min | 2.07 min | 1.2 min | 2.13 min | 2 min | 1.07 min | 1.8 min | 1.2 min | 2.07 min |
| Lively: the Marz-like player's longest wait for something worth buying, in any 15 minutes | at most 5 min | 1.8 min | 1.6 min | 1.7 min | 1.93 min | 1.53 min | 1.93 min | 1.67 min | 1.87 min |
| No flat stretch: the longest time at play in which Heat a second rose by less than a fifth (the builder) | at most 5 min | 2 min | 3 min | 3 min | 2 min | 2 min | 3 min | 3 min | 2 min |
| No flat stretch: the same, for the Marz-like player | at most 5 min | 5 min | 4 min | **6 min** | 5 min | **11 min** | **6 min** | **7 min** | **7 min** |
| Not too hot: things broken by minute 60, against the live game (the builder) | -1 to 1 | 1 | 1 | 1 | **2** | 1 | 1 | 1 | 1 |
| Not too hot: things broken by minute 90, against the live game (the builder) | -1 to 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Not too hot: things broken by minute 60, against the live game (the Marz-like player) | -1 to 1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 |
| Not too hot: things broken by minute 90, against the live game (the Marz-like player) | -1 to 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| Not too hot or cold: the most Heat a second by minute 60, in powers of ten away from the live game's (the builder) | at most 1 | **2.16** | **2.81** | **2.15** | **3.69** | **2.41** | **4.86** | **1.46** | **2.99** |
| Not too hot or cold: the same by minute 90 (the builder) | at most 1 | **1.52** | **2.32** | **1.41** | **3.3** | **1.46** | **2.04** | **1.31** | **2.3** |
| Not too hot or cold: the same by minute 60 (the Marz-like player) | at most 1 | **2.4** | **2.41** | **2.22** | **1.98** | **2.56** | **2.18** | **1.85** | **1.91** |
| Not too hot or cold: the same by minute 90 (the Marz-like player) | at most 1 | **1.08** | 0.898 | 0.757 | 0.579 | **1.7** | 0.745 | 0.456 | 0.795 |
| The forge matters: how many times longer a player who never forges takes than the builder | at least 1.25 | 5.56 | 5.44 | 5.69 | 5.93 | 6 | 7.01 | 5.79 | 5.55 |
| Courses matter: how many times longer a player who builds only when the mountain is too small takes than the builder | at least 1.1 | **1.02** | **0.837** | **0.878** | **1.02** | **1.03** | 1.18 | **0.855** | **1.02** |
| Waiting matters: how many times longer a player who erupts the moment it can takes than the builder, who lets the fire climb | at least 1.3 | 5.56 | 5.44 | 5.69 | 5.93 | 6 | 7.01 | 5.79 | 5.55 |
| Purchases are felt: of the times the builder lengthens a line, the share that raise Heat a second (with the fire fully lit) by at least 2% | at least 0.75 | **0.568** | **0.572** | **0.579** | **0.592** | **0.587** | **0.624** | **0.581** | **0.57** |
| Purchases are felt: the same, for the Marz-like player | at least 0.75 | **0.733** | **0.735** | **0.735** | **0.732** | **0.738** | **0.728** | **0.725** | **0.725** |
| The lines set the pace: the share of the builder's minutes at play, from minute 5, in which the crater burns all that arrives and what the lines send fills less than nine tenths of it | at least 0.5 | **0.402** | **0.476** | **0.388** | 0.539 | **0.333** | 0.5 | **0.359** | **0.402** |
| The lines set the pace: the same, for the Marz-like player | at least 0.5 | 0.787 | 0.817 | 0.722 | 0.762 | 0.838 | 0.715 | 0.815 | 0.764 |

The timings: tuned (2 presses a second, the builder holds 50% of what the walls take, the Marz-like player lets 300 seconds pass between eruptions, a line is worth lengthening if it pays back in 10 minutes); second (1.7 presses a second, the builder holds 60% of what the walls take, the Marz-like player lets 240 seconds pass between eruptions, a line is worth lengthening if it pays back in 7.5 minutes); checked (2.4 presses a second, the builder holds 40% of what the walls take, the Marz-like player lets 400 seconds pass between eruptions, a line is worth lengthening if it pays back in 15 minutes); slow (1.2 presses a second, the builder holds 70% of what the walls take, the Marz-like player lets 360 seconds pass between eruptions, a line is worth lengthening if it pays back in 5 minutes); quick (3 presses a second, the builder holds 30% of what the walls take, the Marz-like player lets 200 seconds pass between eruptions, a line is worth lengthening if it pays back in 20 minutes); late (1.5 presses a second, the builder holds 80% of what the walls take, the Marz-like player lets 450 seconds pass between eruptions, a line is worth lengthening if it pays back in 6.666666666666667 minutes); eager (2.7 presses a second, the builder holds 20% of what the walls take, the Marz-like player lets 150 seconds pass between eruptions, a line is worth lengthening if it pays back in 12.5 minutes); steady (2 presses a second, the builder holds 55% of what the walls take, the Marz-like player lets 330 seconds pass between eruptions, a line is worth lengthening if it pays back in 8.666666666666666 minutes).

## When each thing breaks, against the live game

Minutes at the game. Marz's own run of the live game is from the page's clock, which stops while the page is shut.

| Thing | The builder, long walk | The builder, live | Like Marz, long walk | Like Marz, live | Marz, for real (live) |
|---|---|---|---|---|---|
| dragonfly | 0.4 min | 0.4 min | 0.4 min | 0.4 min | 0:30 |
| seagull | 0.5 min | 0.9 min | 0.5 min | 1.0 min | 1:10 |
| kite | 1.6 min | 5.4 min | 2.6 min | 7.6 min | 8:43 |
| clouds | 7.4 min | 14 min | 6.8 min | 15 min | 12:26 |
| plane | 14 min | 17 min | 16 min | 20 min | 20:04 |
| edge | 14 min | 22 min | 38 min | 41 min | 43:22 |
| station | 28 min | 34 min | 65 min | 41 min | 45:26 |
| moon | 29 min | 52 min | 84 min | 76 min | 76:36 |
| comet | 56 min | 66 min | 1.6 h | 1.6 h | 113:59 |
| jupiter | 86 min | 1.8 h | 2.2 h | 2.2 h | 124:46 |
| Eruptions, Big Ones | 66, 5 | 69, 6 | 39, 5 | 41, 5 | 32, 4 |

## Heat a second, the builder

The most there has been by that minute, and in brackets what it is at that very minute (a Big One drops it to nothing for a while, in both games). For the long walk it is counted with the fire fully lit. A game that has finished by a minute shows its last value.

| Minute | 5 | 10 | 15 | 30 | 45 | 60 | 90 | 120 |
|---|---|---|---|---|---|---|---|---|
| Long walk | 317 (317) | 1157 (1157) | 7.6e4 (7.6e4) | 4.8e7 (1.9e5) | 2.2e8 (2.2e8) | 1.6e9 (1.5e9) | 1.2e12 (1.2e12) | 1.2e12 (1.2e12) |
| Live | 204 (204) | 5751 (5751) | 6.1e4 (6.1e4) | 2.4e5 (5.6e4) | 8.0e5 (1.2e5) | 1.1e7 (3.3e6) | 3.8e10 (3.8e10) | 8.7e10 (8.7e10) |
| Long walk over live | 1.6 times | 1/5.0 | 1.2 times | 198 times | 275 times | 143 times | 33 times | 14 times |
| Things broken: long walk, live | 3, 2 | 4, 3 | 6, 4 | 8, 6 | 8, 7 | 9, 8 | 10, 9 | 10, 10 |

Longest flat stretch (Heat a second up by less than a fifth, at play on one mountain): long walk 2 min from minute 18; live 2 min from minute 17.

## Heat a second, the player like Marz

The most there has been by that minute, and in brackets what it is at that very minute (a Big One drops it to nothing for a while, in both games). For the long walk it is counted with the fire fully lit. A game that has finished by a minute shows its last value.

| Minute | 5 | 10 | 15 | 30 | 45 | 60 | 90 | 120 |
|---|---|---|---|---|---|---|---|---|
| Long walk | 163 (163) | 1157 (1157) | 2764 (2764) | 3.8e4 (3.8e4) | 1.3e5 (1.3e5) | 1.2e6 (1.2e6) | 3.1e8 (3.1e8) | 8.9e11 (8.9e11) |
| Live | 332 (332) | 4426 (4426) | 2.1e5 (2.1e5) | 8.7e6 (8.7e6) | 8.7e6 (8.7e6) | 3.0e8 (3.0e8) | 3.7e9 (1.1e6) | 7.4e10 (7.4e10) |
| Long walk over live | 1/2.0 | 1/3.8 | 1/76 | 1/231 | 1/66 | 1/252 | 1/12 | 12 times |
| Things broken: long walk, live | 3, 2 | 4, 3 | 4, 3 | 5, 5 | 6, 7 | 6, 7 | 8, 8 | 9, 9 |

Longest flat stretch (Heat a second up by less than a fifth, at play on one mountain): long walk 5 min from minute 42; live 5 min from minute 42.

## Something to buy, the builder

For each 15 minutes at the game: purchases a minute (a line lengthened, a digger hired, a course built, blocks forged or a branch grown, each press counted once), and the longest wait between two. Time with nobody playing is left out.

| Minutes | Long walk: purchases a minute | Long walk: longest wait | Live: purchases a minute | Live: longest wait |
|---|---|---|---|---|
| 0 to 15 | 8.9 | 1.1 min | 4.9 | 1.0 min |
| 15 to 30 | 29.9 | 1.0 min | 4.3 | 1.6 min |
| 30 to 45 | 19.3 | 0.6 min | 5.2 | 1.1 min |
| 45 to 60 | 42.5 | 0.3 min | 11.2 | 0.4 min |
| 60 to 75 | 25.6 | 2.1 min | 9.1 | 0.9 min |
| 75 to 90 | 62.6 | 0.5 min | 3.7 | 1.9 min |
| 90 to 105 |  |  | 5.1 | 1.6 min |
| 105 to 120 |  |  | 1.4 | 2.5 min |

## Something to buy, the player like Marz

For each 15 minutes at the game: purchases a minute (a line lengthened, a digger hired, a course built, blocks forged or a branch grown, each press counted once), and the longest wait between two. Time with nobody playing is left out.

| Minutes | Long walk: purchases a minute | Long walk: longest wait | Live: purchases a minute | Live: longest wait |
|---|---|---|---|---|
| 0 to 15 | 4.2 | 1.8 min | 3.8 | 2.5 min |
| 15 to 30 | 43.1 | 0.8 min | 0.8 | 2.7 min |
| 30 to 45 | 5.1 | 1.6 min | 6.5 | 1.1 min |
| 45 to 60 | 13.1 | 1.5 min | 5.8 | 1.1 min |
| 60 to 75 | 21.1 | 1.1 min | 7.9 | 0.9 min |
| 75 to 90 | 26.1 | 0.6 min | 13.0 | 0.7 min |
| 90 to 105 | 45.1 | 0.6 min | 6.7 | 0.7 min |
| 105 to 120 | 8.9 | 0.6 min | 1.9 | 2.4 min |
| 120 to 135 | 3.9 | 0.6 min | 0.4 | 4.9 min |

## Every player, the whole game

On the first timing. The live game has no player who never forges, never uses the gate (it has none) or builds only at need.

| Player | Long walk: finished | Eruptions | Big Ones | Times the gate was used | Longest with nothing to buy, build or forge | Live: finished | Live: eruptions, Big Ones |
|---|---|---|---|---|---|---|---|
| Builds: erupts on the beat, builds every course it can | 86 min | 66 | 5 | 0 | 2.1 min | 1.8 h | 69, 6 |
| Like Marz: buys and forges all it can, erupts to break things, takes Marz's breaks | 2.2 h | 39 | 5 | 0 | 1.8 min | 2.2 h | 41, 5 |
| Hands off: one press every ten seconds | 1.6 h | 78 | 8 | 0 | 2.1 min | 2.1 h | 84, 8 |
| Careless: erupts at random | 1.6 h | 28 | 6 | 0 | 2.5 min | 2.0 h | 38, 7 |
| Never waits: erupts the moment it can | not in 8.0 h (8 of 10) | 2393 | 6 | 0 | 1.5 h | not in 12.0 h (2 of 10) | 1544, 0 |
| Never sets off a Big One | not in 8.0 h (9 of 10) | 253 | 0 | 0 | 5.0 min | not in 12.0 h (9 of 10) | 295, 0 |
| Only waits: erupts once the fire is up, the crater has settled and the walls are full | 84 min | 64 | 5 | 0 | 1.2 min |  |  |
| Never uses the gate | 86 min | 66 | 5 | 0 | 2.1 min |  |  |
| Never forges | not in 8.0 h (6 of 10) | 489 | 4 | 0 | 3.1 h |  |  |
| Never builds past need: a course only when the mountain is too small | 88 min | 67 | 5 | 0 | 1.3 min |  |  |

Players who play on purpose (builds, like marz, hands off, careless, only waits, never uses the gate) are the ones the "nobody stuck" band counts. A game not finished in 8 hours at the page is stopped there.

## What the forge, courses and waiting are each worth

The same builder with and without, on the first timing. The band's own number counts a game not finished in 8 hours as 8 hours; the third column lets the game run for 40 hours to give a finite answer where there is one.

| | With | Without, given 40 hours | The band's number on every timing (times longer without) |
|---|---|---|---|
| The forge | 86 min | never: after 40 hours it has broken 6 of 10, the last at 14 min | 5.56, 5.44, 5.69, 5.93, 6, 7.01, 5.79, 5.55 |
| Courses past need | 86 min | 88 min (1.0 times the builder) | 1.02, 0.837, 0.878, 1.02, 1.03, 1.18, 0.855, 1.02 |
| Waiting for the fire | 86 min | never: after 40 hours it has broken 8 of 10, the last at 1.6 h | 5.56, 5.44, 5.69, 5.93, 6, 7.01, 5.79, 5.55 |
| Waiting for everything (not a band) | Only waits: 84 min | Builds: 86 min | 1.03, 1.23, 1.01, 0.889, 1.22, 1.01, 1.01, 1.03 |

The gate is switched off in this slice (`gate.on` is 0 in the numbers; its rules are still in `rules.ts`), so the player who never uses it plays the same game as the builder.

## What the lines are doing

Not bands. On each of the 8 timings, for the builder and then the player like Marz.

- Share of the minutes (from minute 5) at which the lines send more than the crater can burn, so the crater and not the lines sets Heat a second: builder 0%, 0%, 0%, 0%, 0%, 0%, 0%, 0%; like Marz 0%, 0%, 0%, 0%, 0%, 0%, 0%, 0%.
- Longest wait between two lengthenings of a line, in minutes at play: builder 3.27, 3.47, 3.2, 2, 3.07, 1.87, 3.27, 3.27; like Marz 3.8, 3.47, 3.67, 2.93, 4.93, 5, 3.87, 5.13.
- Share of the builder's purchases that are a line lengthened: 66%, 65%, 66%, 68%, 66%, 68%, 66%, 66%.

## The numbers as they stand

One length of a line gives 11.7 times the Heat a second of the kind below and fills 5 times the room, so a kind gives 2.34 times the Heat for the room it takes. Each length costs 1.262 times the last and sends 1.15 times as much as the last (and one length more). A course does not make a line send more: it is room only. A line cannot be lengthened past what the crater can burn. A mountain throws 10 times as hard as its size alone, so a thing can be broken by a smaller mountain than before. 15 courses of each material (the live game: 10), for the same mountain in the end. The gate is switched off. A wreck takes 0.5 of the crater and burns into 2 times what the walls hold. Away: the first 60 seconds in full, the rest at 0.5 (the live game's rule).

| Kind | Opens with | First length costs | Sends a second, each length | Heat each | Room each (in chickens) | Burns in | Heat a second, each length | Kindling: of the kind below for each one |
|---|---|---|---|---|---|---|---|---|
| chicken | the start | 10 | 1 | 1 | 0.158 | 2 s | 1 |  |
| cow | dragonfly | 150 | 0.3 | 39 | 1.32 | 4 s | 11.7 | 2 |
| barn | kite | 4000 | 0.1 | 1360 | 13.2 | 6 s | 136 | 2 |
| village | clouds | 1.2e5 | 0.03 | 5.3e4 | 147 | 9 s | 1587 | 2 |
| town | edge | 4.0e6 | 0.01 | 1.9e6 | 1410 | 14 s | 1.9e4 | 2 |
| mountain | station | 1.5e8 | 0.003 | 7.2e7 | 1.7e4 | 20 s | 2.2e5 | 2 |
| moonrock | moon | 6.0e9 | 0.001 | 2.5e9 | 1.7e5 | 30 s | 2.5e6 | 2 |
| cometfall | comet | 2.5e11 | 0.0003 | 9.8e10 | 1.8e6 | 45 s | 2.9e7 | 2 |

<!-- written by hand below this line; `npm run sim:walk` keeps it -->

## What it means (Claude, 2026-12-27, after slice 2)

**No again, and for a clearer reason.** Slice 2 did what it was asked: nothing bought does nothing (the crater burns all that arrives in every minute of every game), the lines lead for the player like Marz in 72% to 84% of minutes, nobody waits more than 2.1 minutes for something worth buying, and the Marz-like game is the right length on all 8 timings. But 11 of 22 bands hold on every timing, against 9 of 22 for slice 1, and what fails is the heart of it.

1. **One set of numbers cannot fit both players.** With what you send in as the cause, the builder runs 30 to 70,000 times hotter than today at minute 60 and finishes in 68 to 88 minutes. On the same numbers the player like Marz runs 70 to 360 times colder than today at minute 60. In slice 1 the mountain held both to one pace. Without it, Heat goes with how hard a player pushes the lines and the Big One's tree, and those two players push very differently.
2. **A line by itself cannot keep growth lively.** If a line's sending grows more slowly than its price (here: 1.15 times a length for 1.262 times the cost), Heat a second rises like a power of time, not by doubling. It then jumps at each new kind and flattens between them: up to 11 minutes flat for the player like Marz. If a line's sending grows as fast as its price, Heat doubles on a clock until the crater is full, and then the mountain sets the pace again (the lines lead in under 20% of minutes). Tuning found no middle that suits both players. This is the proposal's own sum, met a second time from the other side.
3. **Purchases are felt more, but not enough.** 57% to 62% of the builder's lengthenings raise Heat a second by 2% or more, and 73% for the player like Marz, against 39% to 47% in slice 1. The band is 75%. The misses are lengths of old lines, bought because they are cheap.
4. **Building ahead is still not a choice.** Throwing 10 times as hard lets a smaller mountain break each thing, but the player who builds only at need finishes within a few percent of the builder (0.84 to 1.18 times). Room is seldom what the builder is short of, so more of it buys little. When the numbers make room short, the lines stop leading. The two bands pull against each other.
5. **The forge and waiting** still pass. Neither has a finite answer: given 40 hours, the player who never forges stops at 6 of 10 things and the one who never waits at 8 of 10. So the band's numbers stay "8 hours over the builder's time".

### What was tried in slice 2

About 130 sets on a grid and 410 by search, all on the two tuning timings, scored on all 22 bands. The best is what stands in the numbers; every set tried missed at least 8 bands on one of the two timings.

| Tried | What happened |
|---|---|
| Lines that send twice as much every 10th length, at slice 1's price step | At 1.6 times nobody finishes; at 2 the builder does and the player like Marz never; at 2.5 it is done in 75 minutes and under a fifth of purchases are felt |
| A multiplier at every length, the price step 1.25 to 1.45 | Sending that grows as the price to the power 0.5: nobody finishes in time. 0.6: lively for the builder, the player like Marz slow or stuck. 0.65 to 0.75: done in 70 to 80 minutes, 2 to 4 powers of ten hot. 0.8 to 1: the crater is full nearly always, so the mountain leads |
| Each kind 2, 2.5 or 3 times the Heat for its room | 2.3 kept. 3 runs hotter with no gain |
| Bigger kinds taking 5 or 10 times the room of the kind below | 5 kept: it lets the player like Marz finish. 10 runs 5 to 9 powers of ten hot for the builder |
| A mountain that throws 2, 3, 10 or 30 times as hard | 10 kept. At 30 the first three things break in 90 seconds. None makes building past need worth a tenth of the game |
| Dearer courses (a 38% step) | A longer game for the builder (93 minutes), still short, and the lines lead less |
| Weaker Heat branches on the Magma tree | Cooler builder, but the player like Marz then never finishes or takes over 3 hours |
| The Big One throwing 100 times more of each line | No help: the player like Marz is short of Heat, not of load |

### What a game without a chain should be measured on (a proposal for Marz, not applied)

The four "Heat against the live game" bands compare with a game whose Heat multiplies by itself, most of all while the page is shut. A game with no chain cannot follow that curve and should not be asked to. They are reported above as they are, pass or fail. Claude would put these in their place, each with its reason:

| Measure | Target | Why |
|---|---|---|
| When each thing in the sky breaks, against Marz's own run | Each within a quarter of Marz's time, for the player like Marz | Marz played the pace and liked it. What breaks when is what a player sees; Heat a second is only the means |
| Heat held against the next forge price | The next block costs between 20 seconds and 5 minutes of Heat, at every minute after the forge opens | The real reason for the old bands was "the forge must be neither free nor shut". This asks that directly |
| The builder against the player like Marz | The builder finishes in 0.7 to 1 times the Marz-like player's time | Slice 2's failure. Playing hard should help, but not halve the game |
| Heat a second across a break | An hour away earns between 30 and 60 minutes of Heat at the rate on leaving | The live rule (first minute in full, then half) says what Marz chose; the measure holds the game to it and to nothing more |

On these, slice 2 would still fail the third (about 0.5 to 0.65). The others were not measured.

### Not checked

- No page: nothing has been seen or played.
- The pretend players are guesses, and in slice 2 they also buy any length that costs under a tenth of their spare Heat. That habit lowers "purchases are felt".
- `npm run balance:walk` (the studio loop) was not run to the end; tuning was by `sim/walk/grid.ts` and `sim/walk/tune.ts`, which move settings the bands file's knob list does not hold (how fast a line's sending grows, the room ladder, the tree).
- Kindling, the wreck and the fire's speed were not tuned in either slice.
- Nights away, and more than 8 kinds.
- The new measures in the table above were not built.
