# The new game in the simulator

_Written by `npm run sim:next`: 12 games per player, on seeds no tuning used. The new rules are in `src/next/` and the live game doesn't use them. Times include the eruption shows._

**13 of 15 targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
| First eruption | 20 s to 45 s | 21.8 s | Met |
| First villager | 2 min to 3 min | 2.2 min | Met |
| First Big One | 12 min to 18 min | 14.2 min | Met |
| The Village, start to finish | 38 min to 52 min | 41.2 min | Met |
| The Island, start to finish | 50 min to 70 min | 51.3 min | Met |
| Minutes between eruptions | 1 min to 3 min | 1.9 min | Met |
| Minutes between Big Ones | 15 min to 30 min | 17.8 min | Met |
| Big Ones in the Village | 2 to 4 | 2 | Met |
| Big Ones on the Island | 2 to 4 | 3 | Met |
| Longest stretch with nothing new | at most 8 min | 8.8 min | **Missed** |
| Time with something to do | at least 85% | 100% | Met |
| Longest wait with nothing useful to do | at most 20 s | 2.4 s | Met |
| Time back to the old record after a Big One, as a share of the first climb | at most 40% | 31% | Met |
| Stages where a one-family island is best (of 4) | at most 0 | 2 | **Missed** |
| Second-best island, against the best (worst stage) | at least 80% | 94% | Met |

## Three pretend players

| | Fast: never pauses | Marz's pace, from the 48:07 run | Marz's slower pace, from the 93:30 run |
|---|---|---|---|
| First eruption | 20.3 s | 21.8 s | 22.5 s |
| First villager | 0.9 min | 2.2 min | 4.2 min |
| First Big One | 6.5 min | 14.2 min | 22.8 min |
| The Village | 19.7 min | 41.2 min | 59.6 min |
| The Island | 29.8 min | 51.3 min | 81.4 min |
| Both together | 49.5 min | 91.9 min | 140.6 min |
| Between eruptions | 0.9 min | 1.9 min | 2.9 min |
| Between Big Ones | 9.1 min | 17.8 min | 26.2 min |
| Longest stretch with nothing new | 6.6 min | 8.8 min | 14 min |
| Longest wait with nothing useful to do | 9.5 s | 2.4 s | 0 s |
| Time with something to do | 97% | 100% | 100% |
| Eruptions | 54 | 50 | 48.5 |
| Big Ones in the Village | 2 | 2 | 2 |
| Big Ones on the Island | 3 | 3 | 3 |

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (`npm run sim:match`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | Fast | Marz's pace | Marz's slower pace |
|---|---|---|---|
| Treetops | 0:20 | 0:21 | 0:22 |
| A kite | 0:55 | 2:12 | 4:14 |
| The clouds | 4:11 | 9:23 | 15:04 |
| A mountain top | 11:24 | 21:31 | 35:17 |
| A passenger jet | 12:14 | 22:38 | 37:22 |
| A weather balloon | 17:07 | 30:37 | 53:29 |
| The edge of space | 19:40 | 41:12 | 59:38 |
| The space station | 20:26 | 42:20 | 62:35 |
| A lost space glove | 23:40 | 45:35 | 67:17 |
| A spy satellite | 29:35 | 55:27 | 78:37 |
| The map satellites | 35:05 | 58:17 | 94:10 |
| A TV satellite | 35:49 | 62:41 | 99:06 |
| A probe to the Moon | 41:53 | 78:30 | 120:02 |
| The Moon | 49:32 | 91:52 | 140:34 |

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows, pianos and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
| Middle of the Village | light + heavy (100%) | light (94%) | heavy (94%) | 45% | 42% | 94% | 94% |
| End of the Village | heavy (100%) | light + heavy (96%) | light (92%) | 60% | 36% | 92% | 100% |
| Middle of the Island | quick + heavy (100%) | heavy (99%) | quick + light + heavy (97%) | 94% | 64% | 94% | 99% |
| End of the Island | quick (100%) | quick + heavy (99%) | quick + light (89%) | 100% | 30% | 63% | 82% |

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- Special land and later side systems. The beach is in, and the pretend players always pick everything up.
- Whether any of it is fun.
