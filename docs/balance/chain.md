# The one chain in the simulator

Written by `npm run sim:chain`. The players are pretend: how often a person looks at the list is a guess (`PACE` in `sim/chain/player.ts`). Compare the ways of playing with each other, not with a stopwatch.

**12 of 14 bands met.** Missed: the worst single wait against the one before, erupting often (0.89, wanted at least 1); new rows from a night away, late in the game (0.64, wanted 0.7 to 1.3).

| | Band | Now | Why |
|---|---|---|---|
| Eruptions in the first hour, erupting often (fewest of three ways to spend Ash) | 8 to 12 | 10 | Design: 8 to 12 |
| Eruptions in the first hour, erupting often (most of three) | 8 to 12 | 11 | Design: 8 to 12 |
| Each new row against the wait before it, erupting often | 1.3 to 1.5 | 1.39 | Design: about 1.4 times |
| Each new row against the wait before it, erupting rarely | 1.3 to 1.5 | 1.39 | Design: about 1.4 times |
| **Missed:** The worst single wait against the one before, erupting often | at least 1 | 0.89 | Marz: each new thing takes longer to reach than the last |
| The worst single wait against the one before, erupting rarely | at least 1 | 1.02 | Marz: each new thing takes longer to reach than the last |
| Most new rows in any ten minutes after the first hour, any player | at most 1 | 1 | Design: no rush of several rows at once |
| **Missed:** New rows from a night away, late in the game | 0.7 to 1.3 | 0.64 | Design: about one row |
| Often or rarely: how much each wins by, for the player it suits | at least 3% | 3.4% | Design: no single winner for every kind of player. The 3% is Claude's reading |
| Breed or Keep: how much each wins by, for the player it suits | at least 3% | 9.4% | Design: no single winner for every kind of player. The 3% is Claude's reading |
| The worst pick against the best | at most 1.5 | 1.19 | Claude's proposal: a wrong pick should cost time, not the game |
| Rows bought by the end, by every player | at least 14 | 14 | Claude's proposal: nobody finishes without a Black hole |
| Things broken with their own row in the launch, by every player | at least 100% | 100% | Claude's proposal: the newest row is what breaks the newest thing |
| The whole chain without a break, erupting often | 5 h to 8 h | 6.22 h | Design: about six and a half hours |

## Every way of playing

"Often" erupts as soon as a launch is three times the last one; "rarely" only to break the next thing. The last column is the average time at which a thing in the sky broke, which is a finer measure than the finish: someone who visits always finishes on a visit.

| Player | Erupts | Ash goes to | Eruptions | In hour one | Finished, at the game | Average break |
|---|---|---|---|---|---|---|
| Never leaves | often | all Breed | 17 | 10 | 6.2 h, day 1 | 1.6 h |
| Never leaves | often | all Keep | 18 | 11 | 4.4 h, day 1 | 68 min |
| Never leaves | often | half and half | 17 | 10 | 6.2 h, day 1 | 1.6 h |
| Never leaves | rarely | all Breed | 14 | 8 | 5.5 h, day 1 | 84 min |
| Never leaves | rarely | all Keep | 14 | 9 | 5.2 h, day 1 | 79 min |
| Never leaves | rarely | half and half | 14 | 8 | 5.5 h, day 1 | 84 min |
| Sits an hour a day | often | all Breed | 17 | 10 | 4.5 h, day 5 | 76 min |
| Sits an hour a day | often | all Keep | 18 | 11 | 4.5 h, day 5 | 68 min |
| Sits an hour a day | often | half and half | 17 | 10 | 4.5 h, day 5 | 76 min |
| Sits an hour a day | rarely | all Breed | 14 | 8 | 3.5 h, day 4 | 62 min |
| Sits an hour a day | rarely | all Keep | 14 | 9 | 4.5 h, day 5 | 70 min |
| Sits an hour a day | rarely | half and half | 14 | 8 | 3.5 h, day 4 | 62 min |
| Drops in three times a day | often | all Breed | 16 | 10 | 2.5 h, day 3 | 55 min |
| Drops in three times a day | often | all Keep | 16 | 11 | 2.3 h, day 2 | 45 min |
| Drops in three times a day | often | half and half | 16 | 10 | 2.5 h, day 3 | 55 min |
| Drops in three times a day | rarely | all Breed | 14 | 8 | 2.5 h, day 3 | 54 min |
| Drops in three times a day | rarely | all Keep | 14 | 9 | 2.3 h, day 2 | 47 min |
| Drops in three times a day | rarely | half and half | 14 | 8 | 2.5 h, day 3 | 54 min |

## Is one way always best?

- **Sits an hour a day:** rarely is 9.4% quicker than often, and Breed is 9.4% quicker than Keep.
- **Drops in three times a day:** often is 3.4% quicker than rarely, and Keep is 16.2% quicker than Breed.

## When each row is first bought

| Row | Never leaves, often | Wait since the last | Sits | Drops in |
|---|---|---|---|---|
| Chicken | 0.0 min |  | 0.0 min, day 1 | 0.0 min, day 1 |
| Coop | 1.5 min |  | 1.5 min, day 1 | 1.5 min, day 1 |
| Farm | 3.9 min | 2.4 min | 3.9 min, day 1 | 3.9 min, day 1 |
| Village | 8.2 min | 4.3 min | 8.2 min, day 1 | 8.2 min, day 1 |
| Town | 13 min | 4.6 min | 13 min, day 1 | 13 min, day 1 |
| Island | 19 min | 5.7 min | 19 min, day 1 | 19 min, day 1 |
| Mountain range | 31 min | 12 min | 31 min, day 1 | 31 min, day 1 |
| Continent | 42 min | 11 min | 42 min, day 1 | 42 min, day 1 |
| Moon | 56 min | 15 min | 56 min, day 1 | 56 min, day 1 |
| Planet | 79 min | 23 min | 79 min, day 1 | 73 min, day 1 |
| Star | 1.9 h | 33 min | 1.8 h, day 2 | 1.5 h, day 2 |
| Solar system | 2.8 h | 54 min | 2.5 h, day 3 | 1.9 h, day 2 |
| Galaxy | 3.7 h | 54 min | 3.0 h, day 3 | 2.3 h, day 2 |
| Black hole | 5.6 h | 1.9 h | 4.0 h, day 4 | 2.5 h, day 3 |
