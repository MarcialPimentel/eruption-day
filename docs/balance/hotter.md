# Hotter (Eruption v4) in the simulator

Written by `npm run sim:hotter`. The players are pretend, and how they press and choose is a guess (`sim/hotter/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.

## The game as it is now

**12 of 12 marks met.**

| | Wanted | Now | Other timings: second | Other timings: checked | Why |
|---|---|---|---|---|---|
| How many times longer the fastest-erupting player takes than the steady builder | at least 1.5 | 6.84 | 6.61 | 6.99 | Marz disliked spamming eruptions. The brief: far behind a climber |
| The player like Marz and the steady builder, the longer game over the shorter | at most 1.5 | 1.32 | 1.28 | 1.35 | The brief |
| Longest stretch at the screen with nothing bought, hired, melted or built, for everyone who plays on purpose | at most 3 min | 2.23 min | 2.75 min | 2.3 min | The brief: never more than 3 minutes with nothing worth doing |
| Share of time the mountain is as hot as its walls allow (the steady builder) | 30% to 70% | 44% | 41% | 46% | The brief. Heat should be short some of the time, and the walls the rest |
| Share of time the mountain is as hot as its walls allow (the player like Marz) | 30% to 70% | 53% | 53% | 53% | The brief |
| Getting back to the old height after the first eruption, as a share of the first climb | 20% to 35% | 24% | 25% | 21% | The outside reviewer's second brief |
| The same for the later mountains, the middle value | 20% to 35% | 31% | 30% | 32% | The same mark, held for the whole game. Claude's addition |
| How much of the second mountain's opening is the same as the first's | at most 50% | 13% | 13% | 13% | The brief: the second climb's opening differs. Half is Claude's pick |
| The first eruption | 3 min to 5 min | 3.93 min | 4.05 min | 3.8 min | The brief |
| The second eruption | 10 min to 15 min | 12.5 min | 12.7 min | 12.2 min | The brief |
| The whole game for the steady builder | 85 min to 125 min | 87.7 min | 90.7 min | 85.8 min | The brief: about 90 to 120 minutes |
| Fuel that brings back the Heat it cost before the eruption | at least 90% | 99% | 99% | 99% | The outside reviewer: a purchase that can't pay for itself before the reset is a trap. 90% is Claude's pick |

### Every way of playing

| Player | Finished, at the screen | Mountains | At capacity | Longest with nothing done | Minutes on each mountain (first ten) |
|---|---|---|---|---|---|
| Steady builder: builds and buys what brings the next goal nearer | 88 min | 8 | 44% | 2.2 min | 3.9, 8.5, 10.2, 10.6, 12.3, 12.6, 14.4, 15.1 |
| Buys fuel whenever it can | 86 min | 8 | 57% | 0.8 min | 4.7, 6.7, 10.1, 10.6, 11.8, 12.7, 14.3, 14.9 |
| Builds whenever it can, one press on the volcano in five | 81 min | 8 | 33% | 1.5 min | 4.6, 5.9, 9.8, 8.9, 13.9, 7.2, 15.1, 15.4 |
| Waits until full before building or buying | 145 min | 8 | 4% | 12.1 min | 6.0, 9.3, 33.2, 10.9, 26.4, 13.0, 19.2, 26.6 |
| Cheapest first: never skips a kind of fuel | 86 min | 8 | 57% | 0.8 min | 4.7, 6.7, 10.1, 10.6, 11.8, 12.7, 14.3, 14.9 |
| Saves for eruptions: stops buying at a third of the way | 82 min | 8 | 60% | 1.5 min | 3.9, 5.0, 8.5, 10.6, 12.0, 12.7, 14.4, 15.0 |
| Erupts once the mountain is full and there is nothing to buy | 86 min | 8 | 57% | 0.8 min | 4.7, 6.7, 10.1, 10.6, 11.8, 12.7, 14.3, 14.9 |
| Erupts as fast as it can | not in 600 min (0 of 8 broken) | 4198 | 0% | 0.5 min | 3.8, 2.8, 2.5, 2.5, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1 |
| Careless: erupts at random | 114 min | 17 | 32% | 3.3 min | 4.7, 5.3, 12.0, 14.7, 1.8, 4.3, 3.2, 2.2, 8.0, 1.3 |
| Hands off: one press every ten seconds | 137 min | 8 | 61% | 5.4 min | 31.3, 6.3, 20.3, 18.1, 13.9, 14.4, 15.8, 16.3 |
| Leaves and comes back: 15 minutes, then 4 hours away | 56 min | 8 | 13% | 5.3 min | 3.9, 8.5, 8.1, 6.9, 5.7, 10.0, 4.6, 8.3 |
| Like Marz: buys and melts all it can, long breaks | 116 min | 8 | 53% | 0.9 min | 5.3, 6.5, 34.7, 13.5, 12.7, 12.1, 15.1, 15.8 |

### Each mountain, for the steady builder

| Mountain | Broke | At minute | Minutes | Courses | Back to the old height | Things done by hand to get back | First things done |
|---|---|---|---|---|---|---|---|
| 1 | plane | 3.9 | 3.9 | 9 | - | - | build sand, hay, build sand, hay, build sand, hay |
| 2 | balloon | 12.5 | 8.5 | 12 | 0.9 min (24%) | 15 | tree start, hire digger, build sand, build rock, cow, build rock |
| 3 | spy | 22.7 | 10.2 | 16 | 2.9 min (34%) | 27 | tree picks, tree bellows, hire lift, hire digger, build sand, build rock |
| 4 | station | 33.3 | 10.6 | 19 | 2.9 min (29%) | 45 | tree draft, tree ashfall, hire drill, hire lift, hire digger, build sand |
| 5 | moon | 45.6 | 12.3 | 25 | 3.3 min (31%) | 47 | tree seams, hire drill, hire lift, hire digger, build sand, build rock |
| 6 | comet | 58.3 | 12.6 | 28 | 3.5 min (28%) | 115 | tree core, hire drill, hire lift, hire digger, build sand, build rock |
| 7 | mars | 72.7 | 14.4 | 34 | 1.7 min (13%) | 72 | tree sapper, tree mason, tree grave, hire drill, hire lift, build sand |
| 8 | jupiter | 87.7 | 15.1 | 36 | 5.6 min (39%) | 159 | tree bedrock, tree walls, hire drill, hire lift, hire digger, build basalt |

## The three Heat rules

Each was tuned by the same search (`sim/hotter/tune.ts`), with the same goals and the same number of tries, before being compared. The numbers for each are in `sim/hotter/rules.json`.

- **A, plain:** Heat a second is what the fuel gives.
- **B, fuller burns better:** the same, times 1 when the mountain is empty and 4 when it is full.
- **C, walls feed the fire:** the same, times 1.5 for each material the mountain has reached.

| | Wanted | A, plain | B, fuller burns better | C, walls feed the fire |
|---|---|---|---|---|
| **Marks met** | 12 | 12 | 11 | 9 |
| How many times longer the fastest-erupting player takes than the steady builder | at least 1.5 | 6.84 | 6.96 | 6.92 |
| The player like Marz and the steady builder, the longer game over the shorter | at most 1.5 | 1.32 | 1.33 | 1.27 |
| Longest stretch at the screen with nothing bought, hired, melted or built, for everyone who plays on purpose | at most 3 min | 2.23 min | 2.37 min | 2.27 min |
| Share of time the mountain is as hot as its walls allow (the steady builder) | 30% to 70% | 44% | 44% | 65% |
| Share of time the mountain is as hot as its walls allow (the player like Marz) | 30% to 70% | 53% | 61% | **missed** 72% |
| Getting back to the old height after the first eruption, as a share of the first climb | 20% to 35% | 24% | 21% | **missed** 16% |
| The same for the later mountains, the middle value | 20% to 35% | 31% | **missed** 36% | **missed** 36% |
| How much of the second mountain's opening is the same as the first's | at most 50% | 13% | 13% | 25% |
| The first eruption | 3 min to 5 min | 3.93 min | 3.4 min | 3.9 min |
| The second eruption | 10 min to 15 min | 12.5 min | 11.4 min | 14.5 min |
| The whole game for the steady builder | 85 min to 125 min | 87.7 min | 86.3 min | 86.7 min |
| Fuel that brings back the Heat it cost before the eruption | at least 90% | 99% | 99% | 100% |
| Minute of each eruption, steady builder | | 4, 12, 23, 33, 46, 58, 73, 88 | 3, 11, 21, 32, 44, 57, 71, 86 | 4, 14, 25, 34, 48, 58, 71, 87 |
| Fuel purchases that made Heat a second fall | | 0% | 17% | 0% |
| The worst such fall | | 0% | 71% | 0% |
| Seconds for fuel to bring back its cost: middle, longest | | 10, 391 | 11, 182 | 3, 187 |
| How much of the game is the mountain and not the fuel | | 75% | 82% | 95% |
| Careless (erupts at random) against the builder | | 1.3 times as long | 1.13 times as long | 1.12 times as long |
| Waits until full before spending, against the builder | | 1.65 times as long | 1.29 times as long | 1.14 times as long |
| Things done by hand to get back to the old height, each mountain | | 15, 27, 45, 47, 115, 72, 159 | 14, 39, 110, 44, 60, 64, 84 | 15, 39, 131, 47, 185, 108, 146 |

"How much of the game is the mountain": everything made to burn 30% hotter shortens the plain builder's game by 5%, and everything dug 30% faster by 16%. The figure is the second as a share of both. "Nothing done": nothing bought, hired, melted, built or grown. The hands always have the volcano and the seams.
