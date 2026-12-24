# Balance report

_Written by `npm run sim`. The players are pretend: their hand speeds are guesses, so trust comparisons more than exact times._

## A whole game

| Player | First eruption | Treetops | Clouds | Space | Moon | Mars | Neptune | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|---|---|
| New player, buys a mix | 0:26 | 0:34 | 1:46 | 3:42 | 6:56 | 9:00 | 9:53 | 15 | 96% |
| Quick player, buys a mix | 0:25 | 0:33 | 1:33 | 2:55 | 5:18 | 7:21 | 8:14 | 13 | 89% |

Targets: first eruption at about 0:30, the Moon a bit past halfway, Neptune at about 10:00. Times include the eruption shows.

New player's eruptions: 30 m → 234 m → 2018 m → 17 km → 166 km → 1,899 km → 15,522 km → 222,396 km → 384,400 km → 8,598,657 km → 47,869,976 km → 119,253,978 km → 278,680,328 km → 2,470,441,145 km → 4,500,000,000 km.

## Does one way of spending always win?

Each way uses the best of four habits for when to erupt.

| Player | First eruption | Treetops | Clouds | Space | Moon | Mars | Neptune | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|---|---|
| mix | 0:19 | 0:50 | 1:47 | 3:06 | 5:29 | 7:23 | 8:15 | 16 | 93% |
| plots | 0:19 | 0:50 | 3:19 | 6:49 | 10:39 | 13:20 | 14:09 | 20 | 96% |
| helpers | 0:19 | 0:50 | 1:48 | 3:04 | 5:10 | 6:52 | 8:10 | 16 | 93% |
| upgrades | 0:19 | 0:50 | 2:11 | 3:27 | 5:36 | 7:22 | 8:13 | 16 | 91% |
| magma only | 0:19 | 0:50 | 3:37 | 11:51 | never | never | never | 63 | 34% |

Fastest: **helpers** (8:10), then upgrades (8:13). "Magma only" buys nothing but height upgrades; if it won, plots and helpers wouldn't matter.

## Is one animal always the answer?

The best island at three points in the game, then how much an island of (almost) only one kind grows next to it. 100% means it's as good as the best.

| Rules | When | Best island | Only corn | Only coops | Only cows | Only goats |
|---|---|---|---|---|---|---|
| Now | Before space | 1 corn, 2 coop, 6 cow | 17% | 70% | 92% | – |
| Now | Near the Moon | 2 corn, 5 coop, 2 cow | 24% | 62% | 59% | – |
| Now | Past the Moon | 2 corn, 2 coop, 2 cow, 3 goat | 24% | 84% | 50% | 79% |
| Three fixes off | Before space | 9 cow | 8% | 55% | 100% | – |
| Three fixes off | Near the Moon | 9 cow | 10% | 66% | 100% | – |
| Three fixes off | Past the Moon | 9 cow | 12% | 62% | 100% | 41% |

## Does gathering by hand matter?

| Player | First eruption | Treetops | Clouds | Space | Moon | Mars | Neptune | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|---|---|
| Ungathered crops go in, gathers by hand | 0:19 | 0:50 | 1:47 | 3:06 | 5:29 | 7:23 | 8:15 | 16 | 93% |
| Ungathered crops go in, never gathers | 0:00 | never | never | never | never | never | never | 0 | 0% |
| Ungathered crops are lost, gathers by hand | 0:19 | 0:51 | 1:55 | 3:07 | 5:21 | 7:01 | 7:55 | 16 | 93% |
| Ungathered crops are lost, never gathers | 0:00 | never | never | never | never | never | never | 0 | 0% |

Each player here also gets to erupt as early as suits them. Helpers still work for the one who never gathers. If the two rows for a rule match, hands don't matter: the quickest game is to erupt as soon as things ripen.

## Volcano needs feeding first

| Rule | Player | First eruption | Neptune | Eruptions |
|---|---|---|---|---|
| Never hungry | new player | 0:26 | 9:26 | 14 |
| Never hungry | new player, fastest | 0:08 | 5:01 | 19 |
| Never hungry | quick player, fastest | 0:08 | 4:37 | 21 |
| Never hungry | never gathers | 0:08 | 5:43 | 23 |
| Needs 50% full (now) | new player | 0:26 | 9:53 | 15 |
| Needs 50% full (now) | new player, fastest | 0:19 | 8:15 | 16 |
| Needs 50% full (now) | quick player, fastest | 0:18 | 7:12 | 15 |
| Needs 50% full (now) | never gathers | never | never | 0 |

The first "new player" waits until the island is 80% full.

## Rule versions

| Player | First eruption | Treetops | Clouds | Space | Moon | Mars | Neptune | Eruptions | Time with something to do |
|---|---|---|---|---|---|---|---|---|---|
| As set | 0:26 | 0:34 | 1:46 | 3:42 | 6:56 | 9:00 | 9:53 | 15 | 96% |
| Hard wipe: buildings go too | 0:26 | 0:34 | 3:26 | 4:46 | 7:59 | 11:01 | 11:52 | 17 | 91% |
| Helper prices multiply | 0:26 | 0:34 | 1:46 | 3:42 | 6:51 | 9:05 | 10:36 | 14 | 96% |
| No free helper | 0:26 | 0:34 | 2:43 | 4:49 | 7:52 | 9:58 | 11:28 | 14 | 97% |
| Ungathered crops are lost | 0:27 | 0:35 | 1:57 | 3:15 | 5:54 | 7:34 | 8:27 | 15 | 95% |
| Animals need no corn | 0:26 | 0:34 | 1:24 | 2:32 | 4:15 | 5:32 | 6:00 | 12 | 90% |
| A helper for every plot | 0:26 | 0:34 | 1:46 | 3:42 | 6:42 | 8:19 | 9:13 | 15 | 96% |
| Volcano never hungry | 0:26 | 0:34 | 1:46 | 2:59 | 5:57 | 8:05 | 9:26 | 14 | 96% |
| All three fixes off | 0:26 | 0:34 | 1:24 | 2:21 | 4:24 | 5:24 | 5:51 | 12 | 90% |

"Time with something to do" is the share of growing time when the player is working, moving or buying, not waiting.
