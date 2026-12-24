# The new game in the simulator

_Written by `npm run sim:next`: 12 games per player, on seeds no tuning used. The new rules are in `src/next/` and the live game doesn't use them. Times include the eruption shows._

**14 of 15 targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
| First eruption | 20 s to 45 s | 21.8 s | Met |
| First villager | 2 min to 3 min | 2.3 min | Met |
| First Big One | 12 min to 18 min | 15.3 min | Met |
| The Village, start to finish | 38 min to 52 min | 42.1 min | Met |
| The Island, start to finish | 50 min to 70 min | 58.1 min | Met |
| Minutes between eruptions | 1 min to 3 min | 1.9 min | Met |
| Minutes between Big Ones | 15 min to 30 min | 19.5 min | Met |
| Big Ones in the Village | 2 to 4 | 2 | Met |
| Big Ones on the Island | 2 to 4 | 3 | Met |
| Longest stretch with nothing new | at most 8 min | 9 min | **Missed** |
| Time with something to do | at least 85% | 100% | Met |
| Longest wait with nothing useful to do | at most 20 s | 1.8 s | Met |
| Time back to the old record after a Big One, as a share of the first climb | at most 40% | 28% | Met |
| Stages where a one-family island is best (of 4) | at most 0 | 0 | Met |
| Second-best island, against the best (worst stage) | at least 80% | 83% | Met |

## Three pretend players

| | Fast: never pauses | Marz's pace, from the 48:07 run | Marz's slower pace, from the 93:30 run |
|---|---|---|---|
| First eruption | 20.3 s | 21.8 s | 22.5 s |
| First villager | 1.3 min | 2.3 min | 4.3 min |
| First Big One | 7.4 min | 15.3 min | 25.1 min |
| The Village | 20.9 min | 42.1 min | 57.3 min |
| The Island | 31.7 min | 58.1 min | 80.8 min |
| Both together | 52.3 min | 101.4 min | 137 min |
| Between eruptions | 0.9 min | 1.9 min | 2.8 min |
| Between Big Ones | 9.1 min | 19.5 min | 24.6 min |
| Longest stretch with nothing new | 8.8 min | 9 min | 14.8 min |
| Longest wait with nothing useful to do | 9.4 s | 1.8 s | 0 s |
| Time with something to do | 97% | 100% | 100% |
| Eruptions | 57.5 | 53.5 | 51 |
| Big Ones in the Village | 2 | 2 | 2 |
| Big Ones on the Island | 3 | 3 | 3 |

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (`npm run sim:match`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | Fast | Marz's pace | Marz's slower pace |
|---|---|---|---|
| A seagull | 0:20 | 0:21 | 0:22 |
| A kite | 1:17 | 2:15 | 4:17 |
| The clouds | 5:03 | 10:03 | 17:25 |
| A mountain top | 11:11 | 23:40 | 37:12 |
| A passenger jet | 13:18 | 25:26 | 39:07 |
| A weather balloon | 17:56 | 33:51 | 53:11 |
| The edge of space | 20:56 | 42:06 | 57:19 |
| The space station | 22:40 | 45:41 | 65:37 |
| A lost space glove | 28:24 | 50:24 | 70:19 |
| A spy satellite | 29:59 | 61:51 | 86:43 |
| The map satellites | 35:47 | 65:50 | 91:18 |
| A TV satellite | 36:39 | 71:10 | 96:51 |
| A probe to the Moon | 41:59 | 87:30 | 116:47 |
| The Moon | 52:19 | 101:22 | 137:00 |

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows, pianos and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
| Middle of the Village | light + heavy (100%) | many + light + heavy (91%) | light (80%) | 52% | 40% | 80% | 76% |
| End of the Village | light + heavy (100%) | all four (83%) | light (80%) | 55% | 42% | 80% | 75% |
| Middle of the Island | quick + heavy (100%) | all four (97%) | quick + light + heavy (96%) | 94% | 45% | 94% | 94% |
| End of the Island | quick + heavy (100%) | quick + light (98%) | quick + light + heavy (96%) | 93% | 23% | 68% | 74% |

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- Special land and later side systems. The beach is in, and the pretend players always pick everything up.
- Whether any of it is fun.
