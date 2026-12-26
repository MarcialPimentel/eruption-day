# The one chain in the simulator

Written by `npm run sim:chain`. The players are pretend: how often a person looks at the list is a guess (`PACE` in `sim/chain/player.ts`). Compare the ways of playing with each other, not with a stopwatch.

**15 of 17 bands met.** Missed: the worst single wait against the one before, erupting often (0.95, wanted at least 1); often or rarely: how much each wins by, for the player it suits (2.3%, wanted at least 3%).

| | Band | Now | Why |
|---|---|---|---|
| Eruptions in the first hour, erupting often (fewest of three ways to spend Ash) | 8 to 12 | 10 | Design: 8 to 12 |
| Eruptions in the first hour, erupting often (most of three) | 8 to 12 | 12 | Design: 8 to 12 |
| After hour one, minutes at the screen for each worthwhile eruption (fewest) | 10 min to 20 min | 11.58 min | Proposed by the Studio Head: every 10 to 20 minutes. Worthwhile means it breaks something or buys a gift |
| After hour one, minutes at the screen for each worthwhile eruption (most) | 10 min to 20 min | 18.63 min | Proposed by the Studio Head: every 10 to 20 minutes |
| How much slower a careless player is than the slower of the good plans | at least 30% | 147.9% | Studio Head: choosing has to matter. The 30% is Claude's reading |
| Each new row against the wait before it, erupting often | 1.3 to 1.5 | 1.4 | Design: about 1.4 times |
| Each new row against the wait before it, erupting rarely | 1.3 to 1.5 | 1.39 | Design: about 1.4 times |
| **Missed:** The worst single wait against the one before, erupting often | at least 1 | 0.95 | Marz: each new thing takes longer to reach than the last |
| The worst single wait against the one before, erupting rarely | at least 1 | 1.07 | Marz: each new thing takes longer to reach than the last |
| Most new rows in any ten minutes after the first hour, any player | at most 1 | 1 | Design: no rush of several rows at once |
| New rows from a night away, late in the game | 0.7 to 1.3 | 0.76 | Design: about one row |
| **Missed:** Often or rarely: how much each wins by, for the player it suits | at least 3% | 2.3% | Design: no single winner for every kind of player. The 3% is Claude's reading |
| Breed or Keep: how much each wins by, for the player it suits | at least 3% | 3% | Design: no single winner for every kind of player. The 3% is Claude's reading |
| The worst pick against the best | at most 1.5 | 1.04 | Claude's proposal: a wrong pick should cost time, not the game |
| Rows bought by the end, by every player | at least 14 | 14 | Claude's proposal: nobody finishes without a Black hole |
| Things broken with their own row in the launch, by every player | at least 100% | 100% | Claude's proposal: the newest row is what breaks the newest thing |
| The whole chain without a break, erupting often | 5 h to 8 h | 5.92 h | Design: about six and a half hours |

## Every way of playing

In the first hour "often" erupts as soon as a launch is three times the last one; after it, as soon as the Ash would buy another gift, and never sooner than ten minutes in. "rarely" only to break the next thing. The last column is the average time at which a thing in the sky broke, which is a finer measure than the finish: someone who visits always finishes on a visit.

| Player | Erupts | Ash goes to | Eruptions | In hour one | Then one worth it every | Finished, at the game | Average break |
|---|---|---|---|---|---|---|---|
| Never leaves | often | all Breed | 32 | 11 | 19 min | 7.5 h, day 1 | 1.9 h |
| Never leaves | often | all Keep | 32 | 12 | 14 min | 5.5 h, day 1 | 83 min |
| Never leaves | often | half and half | 30 | 10 | 15 min | 5.9 h, day 1 | 1.5 h |
| Never leaves | rarely | all Breed | 14 | 9 | 51 min | 5.2 h, day 1 | 79 min |
| Never leaves | rarely | all Keep | 14 | 9 | 40 min | 4.3 h, day 1 | 68 min |
| Never leaves | rarely | half and half | 14 | 9 | 50 min | 5.2 h, day 1 | 81 min |
| Sits an hour a day | often | all Breed | 26 | 11 | 14 min | 4.5 h, day 5 | 75 min |
| Sits an hour a day | often | all Keep | 25 | 12 | 12 min | 3.5 h, day 4 | 62 min |
| Sits an hour a day | often | half and half | 25 | 10 | 14 min | 4.5 h, day 5 | 75 min |
| Sits an hour a day | rarely | all Breed | 14 | 9 | 30 min | 3.5 h, day 4 | 60 min |
| Sits an hour a day | rarely | all Keep | 14 | 9 | 42 min | 4.5 h, day 5 | 69 min |
| Sits an hour a day | rarely | half and half | 14 | 9 | 30 min | 3.5 h, day 4 | 61 min |
| Drops in three times a day | often | all Breed | 20 | 11 | 8.4 min | 2.3 h, day 2 | 48 min |
| Drops in three times a day | often | all Keep | 21 | 12 | 8.4 min | 2.3 h, day 2 | 45 min |
| Drops in three times a day | often | half and half | 21 | 10 | 6.9 min | 2.3 h, day 2 | 48 min |
| Drops in three times a day | rarely | all Breed | 14 | 9 | 15 min | 2.3 h, day 2 | 46 min |
| Drops in three times a day | rarely | all Keep | 14 | 9 | 15 min | 2.3 h, day 2 | 46 min |
| Drops in three times a day | rarely | half and half | 14 | 9 | 15 min | 2.3 h, day 2 | 47 min |

## Is one way always best?

- **Sits an hour a day:** rarely is 3.8% quicker than often, and Breed is 3.8% quicker than Keep.
- **Drops in three times a day:** often is 2.3% quicker than rarely, and Keep is 2.9% quicker than Breed.

## Does choosing matter?

Six careless people erupt at random, 2 minutes to an hour into a run, and buy any gift at random. The number is the average time at which a thing broke. The middle column is for people who erupt at good times (the slower of often and rarely) but still pick gifts at random: close to the good plans, it means which gift you pick hardly matters.

| Player | Best of the good plans | Slowest way of choosing on purpose | Good timing, random gifts | Careless | Careless people who finish |
|---|---|---|---|---|---|
| Sits an hour a day | 60 min | 75 min | 68 min | 2.6 h | 6 of 6 |
| Drops in three times a day | 45 min | 48 min | 46 min | 2.1 h | 6 of 6 |

## When each row is first bought

| Row | Never leaves, often | Wait since the last | Sits | Drops in |
|---|---|---|---|---|
| Chicken | 0.0 min |  | 0.0 min, day 1 | 0.0 min, day 1 |
| Coop | 1.5 min |  | 1.5 min, day 1 | 1.5 min, day 1 |
| Farm | 3.8 min | 2.2 min | 3.8 min, day 1 | 3.8 min, day 1 |
| Village | 7.5 min | 3.8 min | 7.5 min, day 1 | 7.5 min, day 1 |
| Town | 12 min | 4.3 min | 12 min, day 1 | 12 min, day 1 |
| Island | 17 min | 5.1 min | 17 min, day 1 | 17 min, day 1 |
| Mountain range | 27 min | 10 min | 27 min, day 1 | 27 min, day 1 |
| Continent | 37 min | 9.6 min | 37 min, day 1 | 37 min, day 1 |
| Moon | 52 min | 15 min | 52 min, day 1 | 52 min, day 1 |
| Planet | 80 min | 29 min | 80 min, day 1 | 60 min, day 1 |
| Star | 2.0 h | 40 min | 1.8 h, day 2 | 75 min, day 1 |
| Solar system | 2.9 h | 54 min | 2.5 h, day 3 | 1.5 h, day 2 |
| Galaxy | 3.8 h | 55 min | 3.1 h, day 3 | 2.0 h, day 2 |
| Black hole | 5.3 h | 89 min | 3.9 h, day 4 | 2.3 h, day 2 |
