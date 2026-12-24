# The ash loop in the simulator

Written by `npm run sim:ash`. The player is pretend: how fast a real hand throws is a guess (`PACE` in `sim/ash/player.ts`), and real players will likely take longer. Compare the ways of buying with each other, not with a stopwatch.

| Buying | Rounds | Finished at |
|---|---|---|
| only Fire | 14 | 11:23 |
| only Ash | 12 | 12:26 |
| only Village | 18 | 10:52 |
| nothing at all | 13 | 13:08 |
| cheapest | 19 | 11:36 |
| thinking | 11 | 9:42 |
| fire > ash > village | 17 | 11:40 |
| fire > ash > village, saving up | 14 | 11:23 |
| fire > village > ash | 17 | 11:21 |
| fire > village > ash, saving up | 14 | 11:23 |
| ash > fire > village | 17 | 11:31 |
| ash > fire > village, saving up | 12 | 12:15 |
| ash > village > fire | 19 | 11:09 |
| ash > village > fire, saving up | 13 | 12:39 |
| village > fire > ash | 20 | 11:54 |
| village > fire > ash, saving up | 19 | 10:44 |
| village > ash > fire | 19 | 11:09 |
| village > ash > fire, saving up | 18 | 11:34 |

## The thinking player

Breaks: the seagull 0:27, the kite 3:01, the clouds 6:09, the mountain top 7:33, the passenger jet 9:33.

Buys: fire1 3:10, ash1 6:18, fire2 6:23, armful 7:07, helper 7:42, baskets 7:47, ash2 7:52, second 8:39.

| Round | Throws | Height |
|---|---|---|
| 1 | 10 | 54 m |
| 2 | 14 | 82 m |
| 3 | 17 | 104 m |
| 4 | 21 | 134 m |
| 5 | 18 | 743 m |
| 6 | 22 | 947 m |
| 7 | 27 | 1.2 km |
| 8 | 11 | 3.1 km |
| 9 | 7 | 4.2 km |
| 10 | 8 | 6.7 km |
| 11 | 13 | 12.9 km |

## Is one order always best?

Best fixed orders: village > fire > ash (10:44); ash > village > fire (11:09); village > ash > fire (11:09); fire > village > ash (11:21); fire > ash > village (11:23). The quickest way found takes 9:22.

Every band in `sim/ash/bands.ts` is met.
