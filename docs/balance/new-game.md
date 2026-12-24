# The new game in the simulator

_Written by `npm run sim:next`: 12 games per player, on seeds no tuning used. The new rules are in `src/next/` and the live game doesn't use them. Times include the eruption shows._

**14 of 15 targets met.** They come from the GDD and are kept in [targets.json](targets.json). They are scored at Marz's pace.

| Target | Aim | Now | |
|---|---|---|---|
| First eruption | 20 s to 45 s | 21.8 s | Met |
| First villager | 2 min to 3 min | 2.3 min | Met |
| First Big One | 12 min to 18 min | 16.1 min | Met |
| The Village, start to finish | 38 min to 52 min | 44.5 min | Met |
| The Island, start to finish | 50 min to 70 min | 52.3 min | Met |
| Minutes between eruptions | 1 min to 3 min | 2.1 min | Met |
| Minutes between Big Ones | 15 min to 30 min | 18.5 min | Met |
| Big Ones in the Village | 2 to 4 | 2 | Met |
| Big Ones on the Island | 2 to 4 | 3 | Met |
| Longest stretch with nothing new | at most 8 min | 9.5 min | **Missed** |
| Time with something to do | at least 85% | 100% | Met |
| Longest wait with nothing useful to do | at most 20 s | 6.4 s | Met |
| Time back to the old record after a Big One, as a share of the first climb | at most 40% | 28% | Met |
| Stages where a one-family island is best (of 4) | at most 0 | 0 | Met |
| Second-best island, against the best (worst stage) | at least 80% | 88% | Met |

## Three pretend players

| | Fast: never pauses | Marz's pace, from the 48:07 run | Marz's slower pace, from the 93:30 run |
|---|---|---|---|
| First eruption | 20.3 s | 21.8 s | 22.5 s |
| First villager | 5.6 min | 2.3 min | 6.1 min |
| First Big One | 7.9 min | 16.1 min | 24.9 min |
| The Village | 18.9 min | 44.5 min | 66.1 min |
| The Island | 29.9 min | 52.3 min | 82.4 min |
| Both together | 48.8 min | 96.2 min | 148.9 min |
| Between eruptions | 0.9 min | 2.1 min | 3.2 min |
| Between Big Ones | 9 min | 18.5 min | 28.1 min |
| Longest stretch with nothing new | 4.9 min | 9.5 min | 14.6 min |
| Longest wait with nothing useful to do | 5 s | 6.4 s | 1 s |
| Time with something to do | 98% | 100% | 100% |
| Eruptions | 54 | 48 | 47 |
| Big Ones in the Village | 2 | 2 | 2 |
| Big Ones on the Island | 3 | 3 | 3 |

The two Marz players have the hands and pauses that make the live game's pretend player take about as long as Marz did (`npm run sim:match`). Nobody knows whether they fit a game Marz hasn't played.

## When each thing breaks

| Thing in the sky | Fast | Marz's pace | Marz's slower pace |
|---|---|---|---|
| A seagull | 0:20 | 0:21 | 0:22 |
| A kite | 0:55 | 2:15 | 6:06 |
| The clouds | 5:37 | 10:33 | 16:24 |
| A mountain top | 11:57 | 25:14 | 38:35 |
| A passenger jet | 12:36 | 26:17 | 40:16 |
| A weather balloon | 16:35 | 34:34 | 53:48 |
| The edge of space | 18:53 | 44:27 | 66:03 |
| The space station | 20:24 | 47:35 | 73:50 |
| A lost space glove | 24:15 | 50:21 | 78:58 |
| A spy satellite | 30:13 | 64:46 | 98:50 |
| The map satellites | 33:14 | 67:39 | 101:54 |
| A TV satellite | 36:49 | 71:11 | 109:41 |
| A probe to the Moon | 41:37 | 83:24 | 128:37 |
| The Moon | 48:46 | 96:11 | 148:52 |

## Is one island always best?

From the same moment, each island plays on for 15 minutes. The number is how high it gets against the best one. Quick is corn and haystacks, many is chickens and chairs, light is goats and balloons, heavy is cows, pianos and barns.

| Moment | Best | Second | Third | Only quick | Only many | Only light | Only heavy |
|---|---|---|---|---|---|---|---|
| Middle of the Village | light + heavy (100%) | many + heavy (88%) | heavy (83%) | 41% | 41% | 74% | 83% |
| End of the Village | light + heavy (100%) | quick + light + heavy (99%) | many + light + heavy (97%) | 47% | 44% | 79% | 86% |
| Middle of the Island | light + heavy (100%) | quick + heavy (91%) | quick + many + heavy (90%) | 83% | 56% | 88% | 89% |
| End of the Island | light + heavy (100%) | quick + heavy (96%) | quick + light + heavy (96%) | 86% | 37% | 91% | 82% |

## What this doesn't cover

- The World, the Solar System, the Galaxy and the Universe. Only the Village and the Island have rules so far, so there are no times for the rest.
- Special land and later side systems. The beach is in, and the pretend players always pick everything up.
- Whether any of it is fun.
