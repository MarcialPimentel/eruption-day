# Balance report

_Written by `npm run sim`. The players are pretend: their hand speeds are guesses, so trust comparisons more than exact times._

## A whole game

| Player | First eruption | Treetops | Clouds | Space | Moon | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|
| New player, buys a mix | 0:26 | 0:34 | 1:51 | 2:59 | 4:26 | 8 | 93% |
| Quick player, buys a mix | 0:25 | 0:33 | 1:39 | 2:26 | 3:26 | 8 | 74% |

Targets: first eruption at about 0:30, the Moon at about 5:00. Times include the eruption shows.

New player's eruptions: 30 m → 112 m → 700 m → 2039 m → 24 km → 122 km → 83,582 km → 353,257,929 km.

## Does one way of spending always win?

Each way uses the best of four habits for when to erupt.

| Player | First eruption | Treetops | Clouds | Space | Moon | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|
| mix | 0:19 | 0:40 | 1:46 | 2:45 | 4:02 | 9 | 92% |
| plots | 0:19 | 0:40 | 2:09 | 2:47 | 3:57 | 10 | 91% |
| helpers | 0:19 | 0:40 | 1:46 | 2:49 | 4:06 | 9 | 92% |
| upgrades | 0:19 | 0:40 | 1:42 | 2:41 | 4:03 | 9 | 92% |
| magma only | 0:19 | 0:40 | 3:16 | 5:53 | 7:34 | 20 | 40% |

Fastest: **plots** (3:57), then mix (4:02). "Magma only" buys nothing but height upgrades; if it won, plots and helpers wouldn't matter.

## Does gathering by hand matter?

| Player | First eruption | Treetops | Clouds | Space | Moon | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|
| Ungathered crops go in, gathers by hand | 0:08 | 0:42 | 1:26 | 1:54 | 3:04 | 11 | 83% |
| Ungathered crops go in, never gathers | 0:08 | 0:42 | 1:26 | 1:54 | 3:04 | 11 | 83% |
| Ungathered crops are lost, gathers by hand | 0:11 | 1:05 | 2:18 | 2:56 | 4:03 | 12 | 86% |
| Ungathered crops are lost, never gathers | 0:00 | never | never | never | never | 0 | 0% |

Each player here also gets to erupt as early as suits them. Helpers still work for the one who never gathers. If the two rows for a rule match, hands don't matter: the quickest game is to erupt as soon as things ripen.

## Volcano needs feeding first

| Rule | Player | First eruption | Moon | Eruptions |
|---|---|---|---|---|
| Today | new player | 0:26 | 4:26 | 8 |
| Today | new player, fastest | 0:08 | 3:04 | 11 |
| Today | quick player, fastest | 0:08 | 2:26 | 11 |
| Today | never gathers | 0:08 | 3:04 | 11 |
| Needs 50% full | new player | 0:26 | 4:40 | 8 |
| Needs 50% full | new player, fastest | 0:26 | 4:08 | 7 |
| Needs 50% full | quick player, fastest | 0:18 | 3:14 | 8 |
| Needs 50% full | never gathers | never | never | 0 |
| Ungathered crops are lost | new player | 0:27 | 4:55 | 8 |
| Ungathered crops are lost | new player, fastest | 0:11 | 4:03 | 12 |
| Ungathered crops are lost | quick player, fastest | 0:17 | 3:09 | 10 |
| Ungathered crops are lost | never gathers | never | never | 0 |

The first "new player" waits until the island is 80% full.

## Rule versions

| Player | First eruption | Treetops | Clouds | Space | Moon | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|
| As set | 0:26 | 0:34 | 1:51 | 2:59 | 4:26 | 8 | 93% |
| Hard wipe: buildings go too | 0:26 | 0:34 | 6:11 | 7:26 | 9:10 | 16 | 65% |
| Helper prices multiply | 0:26 | 0:34 | 1:51 | 2:59 | 4:26 | 8 | 93% |
| No free helper | 0:26 | 0:34 | 1:57 | 3:06 | 4:48 | 8 | 94% |
| Ungathered crops are lost | 0:27 | 0:35 | 2:04 | 3:15 | 4:55 | 8 | 94% |

"Time with something to do" is the share of growing time when the player is working, moving or buying, not waiting.
