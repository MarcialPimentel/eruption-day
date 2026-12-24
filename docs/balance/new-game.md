# The new game in the simulator

_Written by `npm run sim:next`: 12 games per player, on seeds no tuning used. The new rules are in `src/next/` and the live game doesn't use them. Times include the eruption shows._

**12 of 15 targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
| First eruption | 20 s to 45 s | 21.8 s | Met |
| First villager | 2 min to 3 min | 2.5 min | Met |
| First Big One | 12 min to 18 min | 18.8 min | **Missed** |
| The Village, start to finish | 38 min to 52 min | 44.4 min | Met |
| The Island, start to finish | 50 min to 70 min | 56.8 min | Met |
| Minutes between eruptions | 1 min to 3 min | 1.9 min | Met |
| Minutes between Big Ones | 15 min to 30 min | 19 min | Met |
| Big Ones in the Village | 2 to 4 | 2 | Met |
| Big Ones on the Island | 2 to 4 | 3 | Met |
| Longest stretch with nothing new | at most 8 min | 9.9 min | **Missed** |
| Time with something to do | at least 85% | 100% | Met |
| Longest wait with nothing useful to do | at most 20 s | 2 s | Met |
| Time back to the old record after a Big One, as a share of the first climb | at most 40% | 30% | Met |
| Stages where a one-family island is best (of 4) | at most 0 | 2 | **Missed** |
| Second-best island, against the best (worst stage) | at least 80% | 89% | Met |

## Three pretend players

| | Fast: never pauses | Marz's pace, from the 48:07 run | Marz's slower pace, from the 93:30 run |
|---|---|---|---|
| First eruption | 20.3 s | 21.8 s | 22.5 s |
| First villager | 1 min | 2.5 min | 6.3 min |
| First Big One | 7.8 min | 18.8 min | 24.2 min |
| The Village | 19.3 min | 44.4 min | 69 min |
| The Island | 26.3 min | 56.8 min | 73.2 min |
| Both together | 45.7 min | 102.3 min | 137.8 min |
| Between eruptions | 0.9 min | 1.9 min | 2.7 min |
| Between Big Ones | 7.9 min | 19 min | 25.6 min |
| Longest stretch with nothing new | 4.5 min | 9.9 min | 13.8 min |
| Longest wait with nothing useful to do | 5 s | 2 s | 0 s |
| Time with something to do | 98% | 100% | 100% |
| Eruptions | 49 | 53 | 52 |
| Big Ones in the Village | 2 | 2 | 2 |
| Big Ones on the Island | 3 | 3 | 3 |

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (`npm run sim:match`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | Fast | Marz's pace | Marz's slower pace |
|---|---|---|---|
| Treetops | 0:20 | 0:21 | 0:22 |
| A kite | 0:58 | 2:27 | 6:17 |
| The clouds | 5:29 | 11:08 | 16:50 |
| A mountain top | 11:47 | 23:33 | 37:00 |
| A passenger jet | 12:37 | 24:43 | 39:08 |
| A weather balloon | 16:45 | 31:47 | 52:59 |
| The edge of space | 19:16 | 44:25 | 68:58 |
| The space station | 20:18 | 45:31 | 71:30 |
| A lost space glove | 24:38 | 49:45 | 78:12 |
| A spy satellite | 30:19 | 59:00 | 92:05 |
| The map satellites | 36:04 | 63:23 | 96:48 |
| A TV satellite | 36:59 | 70:00 | 107:13 |
| A probe to the Moon | 42:31 | 85:21 | 119:04 |
| The Moon | 45:40 | 102:16 | 137:50 |

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
| Middle of the Village | many + light + heavy (100%) | light (89%) | light + heavy (88%) | 41% | 42% | 89% | 87% |
| End of the Village | light + heavy (100%) | light (91%) | heavy (91%) | 62% | 38% | 91% | 91% |
| Middle of the Island | light (100%) | all four (99%) | quick + light (99%) | 99% | 58% | 100% | 15% |
| End of the Island | quick (100%) | quick + heavy (94%) | heavy (91%) | 100% | 34% | 87% | 91% |

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- The beach, special land, finds and other side systems.
- Whether any of it is fun.
