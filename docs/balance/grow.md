# Grow the volcano in the simulator

Written by `npm run sim:grow`. The players are pretend, and how they press and choose is a guess (`sim/grow/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.

## What had to hold

- **A player who spams eruptions finishes later than one who builds.** Builds: 1.8 h. Spams: not in 24.0 h (2 of 10), with 3069 of its 3086 eruptions less than 30 seconds after the one before.
- **No single plan always wins.** Never leaves: builds is quickest (1.8 h). Sits about an hour a day: builds is quickest (1.7 h). Drops in three times a day: forges is quickest (67 min).
- **Never a stretch with nothing to buy.** The longest time with nothing bought, built or forged, for someone who never leaves: builds 3.1 min, grows 4.0 min, forges 2.4 min, holds 4.9 min. The hands always have the volcano and the seams.
- **Each new thing takes longer than the last.** For the builder the waits were 0.4 min, 0.5 min, 4.1 min, 8.4 min, 3.5 min, 4.0 min, 11 min, 17 min, 14 min, 42 min. **Some waits are shorter than the one before: not met yet.**
- **The Big One is worth pressing.** Never pressing it: not in 24.0 h (9 of 10). After each of the builder's Big Ones, getting back to the old height took 10.0 min, 11 min, 5.6 min, 7.8 min, 13 min.
- **Hands help but aren't required.** Two presses a second: 1.8 h. One press every ten seconds: 2.1 h.
- **Do prices rise the more you buy?** They have to. With prices that never rise the builder holds 1e+11 Heat after 40 minutes, and nothing else in the game can keep up. Here a price rises by 12% for each one bought and still owned.

## Every way of playing

| Player | Way | Finished, at the game | Eruptions | Big Ones | Longest with nothing bought |
|---|---|---|---|---|---|
| Never leaves | Builds: erupts on the beat, builds evenly | 1.8 h | 72 | 6 | 3.1 min |
| Never leaves | Spams: erupts the moment it can | not in 24.0 h (2 of 10) | 3086 | 0 | 0.2 min |
| Never leaves | Grows: Heat into living things, a wide crater | 2.2 h | 57 | 10 | 4.0 min |
| Never leaves | Forges: saves Heat for the forge, tall walls | 1.9 h | 75 | 8 | 2.4 min |
| Never leaves | Holds: keeps the pressure up, erupts when full | 2.3 h | 55 | 7 | 4.9 min |
| Never leaves | Waits: only erupts to break something | not in 24.0 h (9 of 10) | 15 | 9 | 15.2 h |
| Never leaves | Hands off: never presses the volcano or a seam | 2.1 h | 85 | 8 | 3.7 min |
| Never leaves | Never sets off a Big One | not in 24.0 h (9 of 10) | 553 | 0 | 7.5 h |
| Never leaves | Careless: erupts at random | 2.0 h | 38 | 7 | 3.2 min |
| Sits about an hour a day | Builds: erupts on the beat, builds evenly | 1.7 h | 71 | 6 | 3.1 min |
| Sits about an hour a day | Spams: erupts the moment it can | 3.3 h | 748 | 8 | 4.1 min |
| Sits about an hour a day | Grows: Heat into living things, a wide crater | 1.8 h | 54 | 9 | 2.3 min |
| Sits about an hour a day | Forges: saves Heat for the forge, tall walls | 1.8 h | 69 | 7 | 2.4 min |
| Sits about an hour a day | Holds: keeps the pressure up, erupts when full | 1.8 h | 49 | 9 | 3.0 min |
| Sits about an hour a day | Waits: only erupts to break something | not in 22.8 h (9 of 10) | 13 | 7 | 8.7 min |
| Sits about an hour a day | Hands off: never presses the volcano or a seam | 1.8 h | 76 | 8 | 2.4 min |
| Sits about an hour a day | Never sets off a Big One | not in 22.8 h (9 of 10) | 550 | 0 | 39 min |
| Sits about an hour a day | Careless: erupts at random | 1.8 h | 36 | 8 | 3.2 min |
| Drops in three times a day | Builds: erupts on the beat, builds evenly | 78 min | 65 | 6 | 2.7 min |
| Drops in three times a day | Spams: erupts the moment it can | 1.8 h | 457 | 5 | 3.9 min |
| Drops in three times a day | Grows: Heat into living things, a wide crater | 86 min | 52 | 6 | 2.7 min |
| Drops in three times a day | Forges: saves Heat for the forge, tall walls | 67 min | 55 | 5 | 2.3 min |
| Drops in three times a day | Holds: keeps the pressure up, erupts when full | 75 min | 47 | 6 | 3.0 min |
| Drops in three times a day | Waits: only erupts to break something | not in 17.6 h (9 of 10) | 13 | 7 | 5.9 min |
| Drops in three times a day | Hands off: never presses the volcano or a seam | 88 min | 74 | 8 | 2.2 min |
| Drops in three times a day | Never sets off a Big One | not in 17.6 h (9 of 10) | 449 | 0 | 11 min |
| Drops in three times a day | Careless: erupts at random | 66 min | 28 | 6 | 3.2 min |

## When each thing breaks, for someone who never leaves

| Thing | Builds | Grows | Forges | Holds |
|---|---|---|---|---|
| dragonfly | 0.4 min | 0.3 min | 0.3 min | 0.4 min |
| seagull | 0.9 min | 0.8 min | 0.8 min | 0.9 min |
| kite | 5.0 min | 5.4 min | 5.4 min | 5.4 min |
| clouds | 13 min | 14 min | 14 min | 14 min |
| plane | 17 min | 17 min | 17 min | 17 min |
| edge | 21 min | 31 min | 21 min | 21 min |
| station | 32 min | 59 min | 38 min | 42 min |
| moon | 50 min | 74 min | 71 min | 66 min |
| comet | 64 min | 1.8 h | 1.6 h | 82 min |
| jupiter | 1.8 h | 2.2 h | 1.9 h | 2.3 h |
