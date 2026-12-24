# The new game in the simulator

_Written by `npm run sim:next`: 12 games per player, on seeds no tuning used. The new rules are in `src/next/` and the live game doesn't use them. Times include the eruption shows._

**15 of 15 targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
| First eruption | 20 s to 45 s | 21.8 s | Met |
| First villager | 2 min to 3 min | 2.3 min | Met |
| First Big One | 12 min to 18 min | 14 min | Met |
| The Village, start to finish | 38 min to 52 min | 39.6 min | Met |
| The Island, start to finish | 50 min to 70 min | 51 min | Met |
| Minutes between eruptions | 1 min to 3 min | 1.8 min | Met |
| Minutes between Big Ones | 15 min to 30 min | 17.4 min | Met |
| Big Ones in the Village | 2 to 4 | 2 | Met |
| Big Ones on the Island | 2 to 4 | 3 | Met |
| Longest stretch with nothing new | at most 8 min | 7.5 min | Met |
| Time with something to do | at least 85% | 100% | Met |
| Longest wait with nothing useful to do | at most 20 s | 3.3 s | Met |
| Time back to the old record after a Big One, as a share of the first climb | at most 40% | 32% | Met |
| Stages where a one-family island is best (of 4) | at most 0 | 0 | Met |
| Second-best island, against the best (worst stage) | at least 80% | 86% | Met |

## Three pretend players

| | Fast: never pauses | Marz's pace, from the 48:07 run | Marz's slower pace, from the 93:30 run |
|---|---|---|---|
| First eruption | 20.3 s | 21.8 s | 22.5 s |
| First villager | 1.2 min | 2.3 min | 4.3 min |
| First Big One | 6.8 min | 14 min | 23 min |
| The Village | 19 min | 39.6 min | 58.9 min |
| The Island | 30.8 min | 51 min | 75.4 min |
| Both together | 50 min | 90.9 min | 133.7 min |
| Between eruptions | 0.9 min | 1.8 min | 2.7 min |
| Between Big Ones | 9.1 min | 17.4 min | 24 min |
| Longest stretch with nothing new | 7.1 min | 7.5 min | 14.6 min |
| Longest wait with nothing useful to do | 8.5 s | 3.3 s | 0 s |
| Time with something to do | 97% | 100% | 100% |
| Eruptions | 58 | 52 | 49 |
| Big Ones in the Village | 2 | 2 | 2 |
| Big Ones on the Island | 3 | 3 | 3 |

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (`npm run sim:match`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | Fast | Marz's pace | Marz's slower pace |
|---|---|---|---|
| Treetops | 0:20 | 0:21 | 0:22 |
| A kite | 1:12 | 2:15 | 4:17 |
| The clouds | 4:29 | 8:46 | 15:21 |
| A mountain top | 10:10 | 20:13 | 34:40 |
| A passenger jet | 11:58 | 22:39 | 36:15 |
| A weather balloon | 15:59 | 29:31 | 48:00 |
| The edge of space | 18:59 | 39:34 | 58:53 |
| The space station | 21:07 | 43:24 | 66:14 |
| A lost space glove | 26:02 | 47:57 | 71:23 |
| A spy satellite | 31:52 | 56:25 | 87:26 |
| The map satellites | 34:51 | 62:19 | 91:56 |
| A TV satellite | 40:32 | 67:18 | 97:09 |
| A probe to the Moon | 43:05 | 78:37 | 112:59 |
| The Moon | 49:57 | 90:56 | 133:43 |

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows, pianos and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
| Middle of the Village | light + heavy (100%) | many + light + heavy (89%) | many + heavy (73%) | 44% | 41% | 69% | 70% |
| End of the Village | light + heavy (100%) | light (86%) | heavy (84%) | 49% | 28% | 86% | 84% |
| Middle of the Island | quick + heavy (100%) | quick + light + heavy (99%) | quick (97%) | 97% | 41% | 79% | 79% |
| End of the Island | quick + light (100%) | all four (97%) | quick + heavy (95%) | 90% | 25% | 71% | 74% |

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- Special land and later side systems. The beach is in, and the pretend players always pick everything up.
- Whether any of it is fun.
