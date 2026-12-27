# Grow the volcano in the simulator

Written by `npm run sim:grow`. The players are pretend, and how they press and choose is a guess (`sim/grow/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.

## What had to hold

- **A player who spams eruptions finishes later than one who builds.** Builds: 1.7 h. Spams: not in 24.0 h (2 of 10), with 3069 of its 3086 eruptions less than 30 seconds after the one before.
- **No single plan always wins.** Never leaves: grows is quickest (1.6 h). Sits about an hour a day: grows is quickest (1.6 h). Drops in three times a day: forges is quickest (67 min).
- **Never a stretch with nothing to buy.** The longest time with nothing bought, built or forged, for someone who never leaves: builds 2.5 min, grows 2.2 min, forges 2.7 min, holds 3.1 min. The hands always have the volcano and the seams.
- **Each new thing takes longer than the last.** For the builder the waits were 0.4 min, 0.5 min, 4.1 min, 7.6 min, 3.3 min, 5.0 min, 13 min, 18 min, 16 min, 35 min. **Some waits are shorter than the one before: not met yet.**
- **The Big One is worth pressing.** Never pressing it: not in 24.0 h (9 of 10). After each of the builder's Big Ones, getting back to the old height took 9.9 min, 5.1 min, 5.1 min, 5.6 min, 3.3 min, 3.2 min, 2.5 min.
- **Hands help but aren't required.** Two presses a second: 1.7 h. One press every ten seconds: 2.1 h.
- **Do prices rise the more you buy?** They have to. With prices that never rise the builder holds 9e+8 Heat after 40 minutes, and nothing else in the game can keep up. Here a price rises by 12% for each one bought and still owned.

## Where Heat goes, and coming back from a break

Marz played the whole game on 2026-12-26 (124:46, 32 eruptions, 4 Big Ones). In 29 of 32 eruptions the walls were full with Heat to spare, often thousands of times over, and 33 minutes away broke two things within 5 minutes of coming back. These measures count that. The bands are proposals until Marz agrees (`docs/balance/grow-targets.json`), so a miss is reported here and fails no test.

**10 of 13 bands met.** Missed: forge share: of all heat spent once the plane is broken, what the forge took (the builder) (0.1%, wanted 15% to 40%); coming back from 30 minutes away: things broken in the first 5 minutes (2, wanted at most 1); waits that are shorter than the one before, for the builder (2, wanted at most 1).

| | Band | Now | Other timings: second | Other timings: checked | Why |
|---|---|---|---|---|---|
| Walls full: eruptions where the Heat held was at or over what the walls took (the builder) | 30% to 70% | 54.7% | 58.5% | 47.1% | Marz: the three uses of Heat should compete. Their run: 29 of 32. Claude's pick: Heat is the short thing about half the time |
| Spare Heat: the middle value of Heat held over what the walls took (the builder) | 0.5 to 5 | 1.96 | 2.07 | 0.673 | Marz's run held thousands of times what the walls took. Claude's pick |
| **Missed:** Forge share: of all Heat spent once the plane is broken, what the forge took (the builder) | 15% to 40% | 0.1% | **missed** 0% | **missed** 0.2% | Marz's run: forging cost almost nothing beside the rest. Claude's pick |
| How far the Holds plan finishes behind the quickest plan | at most 15% | 9.9% | 9.9% | 9.9% | Holding pressure has to be a real way to play. Claude's pick |
| **Missed:** Coming back from 30 minutes away: things broken in the first 5 minutes | at most 1 | 2 | **missed** 3 | 1 | Marz's run: two things and the first Big One within 5 minutes of coming back. Claude's pick |
| What 30 minutes away is worth: things broken 5 minutes after coming back, over things broken by staying and playing | 25% to 60% | 40% | 55% | 30% | Marz: slow growth while away, lightly. Claude's pick |
| The whole game for a builder who never leaves | 1.6 h to 2.2 h | 1.72 h | 1.72 h | 1.72 h | Marz, 2026-12-25: about two hours to Jupiter |
| **Missed:** Waits that are shorter than the one before, for the builder | at most 1 | 2 | **missed** 2 | **missed** 2 | Each new thing should take longer than the last. One is short today (sky's edge to space station); no more than that |
| How many times longer a spammer takes than a builder | at least 1.3 | 6.96 | 6.96 | 6.96 | A test already holds this |
| The builder's longest stretch with nothing to buy, build or forge | at most 8 min | 2.47 min | 2.47 min | 2.47 min | A test already holds this |
| The longest stretch with nothing to buy, build or forge, for every plan that plays on purpose | at most 8 min | 4.4 min | 3.93 min | 4 min | Studio Head, 2026-12-27: Heat must never leave someone stuck with nothing to do. This outranks the bands above |
| The whole game for the player like Marz, at the page | 106 min to 144 min | 127 min | 118 min | 128 min | Studio Head, 2026-12-27: stay near Marz's own run, 124:46; more than about 15% either way is a miss. This outranks the bands above |
| Finishes without ever setting off a Big One (0 = no) | at most 0 | 0 | 0 | 0 | A test already holds this |

Counted after minute 10. "Walls full": the Heat held was at or over what the walls took. "Spare Heat": the middle value of Heat held over what the walls took. "Forge share": of all Heat spent once the plane is broken (living things, the forge, pressure behind eruptions), what the forge took; "by stage" works it out between each two things broken and averages, so the end of the game doesn't decide it alone. "Coming back": the same player from minute 20, once staying and once away for 30 minutes, tried from five moments two minutes apart. "Away against staying": things broken five minutes after coming back, over things broken by staying all 35 minutes. "Play time the break saved later": how much sooner, in minutes of play, the one who left reaches the first thing the one who stayed breaks after that, as a share of the 30 minutes. It is small because a Big One soon after wipes most of what the break grew.

| Player | Walls full | Spare Heat | Forge share | Forge share, by stage | Broken in the first 5 minutes back (most of five tries) | Broken in 35 minutes of staying | Away against staying, in things broken | Play time the break saved later | Finished |
|---|---|---|---|---|---|---|---|---|---|
| The builder | 29 of 53 (54.7%) | 1.96 | 0.1% | 29.7% | 2 | 3 | 40% | 22.2% | 1.7 h |
| Like Marz | 20 of 30 (66.7%) | 9.26 | 0.8% | 16.8% | 3 | 3 | 81.7% | 8.4% | 2.1 h |
| Marz, for real (2026-12-26, before any of this) | 29 of 32 | thousands of times over | not counted | not counted | 2, after 33 minutes away | | | | 124:46 at the page |

The player like Marz takes Marz's own breaks, and broke 2 things within 5 minutes of coming back from the long one (Marz: 2). It finished in 2.1 h, 38 eruptions, 5 Big Ones, breaking things at 0.4 min, 1.0 min, 7.1 min, 14 min, 18 min, 39 min, 40 min, 75 min, 1.6 h, 2.1 h (Marz: 0:30, 1:10, 8:43, 12:26, 20:04, 43:22, 45:26, 76:36, 113:59 and 124:46, by the page's clock, which stops while it is shut).

## Every way of playing

| Player | Way | Finished, at the game | Eruptions | Big Ones | Longest with nothing bought |
|---|---|---|---|---|---|
| Never leaves | Builds: erupts on the beat, builds evenly | 1.7 h | 67 | 8 | 2.5 min |
| Never leaves | Spams: erupts the moment it can | not in 24.0 h (2 of 10) | 3086 | 0 | 0.3 min |
| Never leaves | Grows: Heat into living things | 1.6 h | 77 | 8 | 2.2 min |
| Never leaves | Forges: saves Heat for the forge | 1.8 h | 70 | 8 | 2.7 min |
| Never leaves | Holds: keeps the pressure up, erupts when full | 1.8 h | 50 | 8 | 3.1 min |
| Never leaves | Waits: only erupts to break something | not in 24.0 h (9 of 10) | 15 | 9 | 8.9 h |
| Never leaves | Hands off: never presses the volcano or a seam | 2.1 h | 77 | 8 | 3.1 min |
| Never leaves | Never sets off a Big One | not in 24.0 h (9 of 10) | 550 | 0 | 7.3 h |
| Never leaves | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 2.1 h | 38 | 5 | 4.4 min |
| Never leaves | Careless: erupts at random | 1.6 h | 31 | 8 | 2.8 min |
| Sits about an hour a day | Builds: erupts on the beat, builds evenly | 1.6 h | 66 | 7 | 2.7 min |
| Sits about an hour a day | Spams: erupts the moment it can | 3.3 h | 748 | 8 | 1.9 min |
| Sits about an hour a day | Grows: Heat into living things | 1.6 h | 70 | 6 | 2.7 min |
| Sits about an hour a day | Forges: saves Heat for the forge | 1.8 h | 69 | 7 | 2.6 min |
| Sits about an hour a day | Holds: keeps the pressure up, erupts when full | 1.8 h | 53 | 8 | 3.0 min |
| Sits about an hour a day | Waits: only erupts to break something | not in 22.8 h (9 of 10) | 13 | 7 | 8.4 min |
| Sits about an hour a day | Hands off: never presses the volcano or a seam | 1.8 h | 71 | 7 | 3.0 min |
| Sits about an hour a day | Never sets off a Big One | not in 22.8 h (9 of 10) | 548 | 0 | 42 min |
| Sits about an hour a day | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 1.8 h | 34 | 4 | 4.7 min |
| Sits about an hour a day | Careless: erupts at random | 1.6 h | 31 | 7 | 2.6 min |
| Drops in three times a day | Builds: erupts on the beat, builds evenly | 78 min | 65 | 6 | 2.7 min |
| Drops in three times a day | Spams: erupts the moment it can | 1.8 h | 457 | 5 | 3.9 min |
| Drops in three times a day | Grows: Heat into living things | 76 min | 66 | 6 | 2.6 min |
| Drops in three times a day | Forges: saves Heat for the forge | 67 min | 56 | 6 | 2.3 min |
| Drops in three times a day | Holds: keeps the pressure up, erupts when full | 75 min | 46 | 6 | 3.0 min |
| Drops in three times a day | Waits: only erupts to break something | not in 17.6 h (9 of 10) | 13 | 7 | 4.1 min |
| Drops in three times a day | Hands off: never presses the volcano or a seam | 1.7 h | 66 | 6 | 3.3 min |
| Drops in three times a day | Never sets off a Big One | not in 17.6 h (9 of 10) | 449 | 0 | 11 min |
| Drops in three times a day | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 84 min | 33 | 3 | 5.0 min |
| Drops in three times a day | Careless: erupts at random | 76 min | 29 | 5 | 4.0 min |

## When each thing breaks, for someone who never leaves

| Thing | Builds | Grows | Forges | Holds |
|---|---|---|---|---|
| dragonfly | 0.4 min | 0.3 min | 0.3 min | 0.4 min |
| seagull | 0.9 min | 0.8 min | 0.8 min | 0.9 min |
| kite | 5.0 min | 4.9 min | 4.9 min | 4.9 min |
| clouds | 13 min | 12 min | 12 min | 13 min |
| plane | 16 min | 16 min | 16 min | 16 min |
| edge | 21 min | 21 min | 20 min | 21 min |
| station | 34 min | 38 min | 38 min | 40 min |
| moon | 52 min | 47 min | 54 min | 55 min |
| comet | 68 min | 58 min | 1.5 h | 1.5 h |
| jupiter | 1.7 h | 1.6 h | 1.8 h | 1.8 h |

<!-- written by hand below this line; `npm run sim:grow` keeps it -->

## Heat and time away, tuned once (2026-12-27)

One pass of `npm run balance:grow`, then stopped: a rework of how Heat is made may replace it. What was tried, what was kept and the scores on three sets of player timings are in [grow-loop.md](grow-loop.md). In short: the walls now outgrow the crater, so Heat is short about half the time; time away is at half speed; the forge still takes almost none of the Heat; and two things still break on coming back from a break.

## Why the page's walker took 6 hours (2026-12-26)

> **2026-12-27: wide or tall is gone.** Marz played the whole game (124:46, 4 Big Ones) and picked one Build button: every course now fits more and holds more. The trap below, building only wide or only tall, can no longer happen, and `sim/grow/shape.ts` is removed. Marz's own run did not fall into it: their third mountain was 20 tall, then almost all wide, and it finished. What follows is kept as the record of why. The walker's two faults (slow eyes, an early Big One) still stand.

The Studio Head ran `npm run walk:grow -- pc whole`: 6.3 hours of game time against the builder's 1.8, sitting at 6 broken through Big Ones 2 to 6 with 0 wide and 20 tall each time. The question: is that the walker, or a trap a real player could fall into? No number was changed to answer it.

**Answer: mostly the walker, but there is a real, smaller trap under it.**

### What the walker did wrong (not the game)

1. **It couldn't see the buttons change.** The walker presses in bursts of 40 moves, and the page only redraws between bursts. A button greyed out at the start of a burst stayed greyed out for up to 27 minutes of game time. With that fixed (`GROW_EYES=live`, which presses anyway and lets the rules refuse), the same walk on the real page finished in **4.1 hours, not 6.3**. A person's screen redraws every frame, so this part can't happen to them.
2. **It set off the Big One the moment it ran out of things to build.** After a Big One the mountain is sand and rock again: 20 courses. The next material needs the space station broken first. So the walker built 20 courses, had nothing left to build, and set off the next Big One about 20 minutes later for little Magma. That is the "0 wide, 20 tall" loop: seven Big Ones in a row at 6 broken, in the fixed run too.
3. **It never kept more chickens than 1.5 times what the crater fits, and held its Heat.** With few chickens and a lot of Heat, the bar's line said "walls" every time, so every course went tall.

Played by the rules alone (`npx tsx sim/grow/walker.ts`), the walker's habits with eyes that see at once finish in about 2.5 hours whichever one habit is changed:

| The walker, with | Finished | Eruptions | Big Ones | Shape at each of the first Big Ones | The bar said, at each course | Sky's edge to space station |
|---|---|---|---|---|---|---|
| eyes that see every change at once, as a person does | 2.6 h | 124 | 9 | 11w 12t at 29 min; 4w 20t at 41 min; 8w 20t at 54 min; 12w 20t at 71 min; 20w 20t at 81 min | 211 tall, 172 wide, 4 neither | 31 min |
| eyes that see at once, wide and tall by turns | 2.5 h | 126 | 9 | 12w 11t at 29 min; 12w 12t at 44 min; 14w 14t at 59 min; 16w 16t at 73 min; 20w 20t at 83 min | 262 tall, 121 wide, 4 neither | 37 min |
| eyes that see at once, no limit on chickens | 2.5 h | 120 | 9 | 12w 12t at 31 min; 4w 20t at 42 min; 10w 20t at 52 min; 14w 20t at 62 min; 19w 21t at 72 min | 214 tall, 177 wide, 1 neither | 19 min |
| eyes that see at once, a Big One only when it pays 3 times the last | 2.5 h | 114 | 5 | 11w 12t at 29 min; 11w 20t at 53 min; 21w 24t at 88 min; 30w 30t at 120 min; 31w 29t at 143 min | 143 tall, 128 wide, 4 neither | 15 min |
| eyes that see at once, and all three changed | 2.4 h | 113 | 5 | 12w 11t at 30 min; 16w 15t at 56 min; 23w 22t at 85 min; 30w 30t at 117 min; 30w 30t at 140 min | 197 tall, 74 wide, 4 neither | 19 min |
| eyes that see at once, and looking every 8 seconds | 2.4 h | 123 | 9 | 12w 11t at 27 min; 4w 20t at 39 min; 8w 20t at 50 min; 12w 20t at 67 min; 20w 20t at 77 min | 211 tall, 172 wide, 4 neither | 29 min |

That replay does not reproduce the page's 4.1 hours or its all-tall shape (it builds 4 to 12 wide), so about an hour and a half of the page's time is **not explained yet**. The likely place is how long the walker sits in the loop in point 2; it should be pinned down before any number moves.

### What a real player could fall into

The simulator's builder with only the shape changed (`npx tsx sim/grow/shape.ts`):

| How each course is built | Finished | Eruptions | Big Ones | Shape at the first Big Ones (wide, tall) | From the sky's edge to the space station |
|---|---|---|---|---|---|
| All tall | 2.5 h | 76 | 9 | 1w 29t, 1w 29t, 1w 36t, 1w 39t, 1w 39t | 11 min |
| One wide in ten | 2.2 h | 68 | 9 | 3w 27t, 3w 27t, 4w 32t, 4w 36t, 4w 36t | 9 min |
| One wide in four | 1.7 h | 67 | 8 | 6w 17t, 8w 22t, 8w 23t, 10w 30t, 10w 30t | 15 min |
| Half and half | 1.6 h | 66 | 8 | 12w 11t, 13w 12t, 16w 16t, 19w 18t, 20w 20t | 12 min |
| Three wide in four | 2.1 h | 55 | 10 | 19w 7t, 22w 8t, 22w 8t, 30w 10t, 30w 10t | 25 min |
| Nine wide in ten | 3.3 h | 71 | 11 | 27w 3t, 27w 3t, 27w 3t, 27w 3t, 27w 3t | 42 min |
| All wide | 5.8 h | 105 | 12 | 30w 0t, 30w 0t, 30w 0t, 30w 0t, 30w 0t | 54 min |
| Whatever the bar's line says | 1.6 h | 66 | 8 | 10w 13t, 10w 15t, 14w 18t, 18w 20t, 17w 23t | 11 min |

- **Building only wide is the real trap: 5.8 hours, more than three times the best.** Wide looks like the generous choice ("fits more chickens"), and nothing stops a player doing it. The bar does say "walls" to that player, at every one of their courses.
- **Building only tall costs about an hour** (2.5 hours against 1.6). Not a trap, but a slow game.
- **Doing what the bar's line says is as good as the best fixed mix** (1.6 hours), and stays so for every kind of player tried:

| A player who does what the bar says, and | Finished | Eruptions | Big Ones | Shape at the first Big Ones (wide, tall) | From the sky's edge to the space station |
|---|---|---|---|---|---|
| spends Heat on living things (the builder) | 1.6 h | 66 | 8 | 10w 13t, 10w 15t, 14w 18t, 18w 20t, 17w 23t | 11 min |
| keeps half the walls full of Heat | 1.6 h | 66 | 8 | 10w 13t, 10w 15t, 14w 18t, 18w 20t, 17w 23t | 11 min |
| keeps the walls full of Heat, erupts when full | 1.6 h | 54 | 8 | 10w 13t, 10w 15t, 14w 18t, 16w 21t, 17w 23t | 11 min |
| saves Heat for the forge | 1.8 h | 67 | 9 | 12w 11t, 12w 13t, 16w 17t, 18w 22t, 20w 20t | 12 min |
| saves for the forge and keeps the walls full | 1.8 h | 66 | 9 | 12w 11t, 12w 13t, 16w 17t, 18w 22t, 20w 20t | 12 min |
| erupts at random | 2.0 h | 38 | 7 | 12w 13t, 14w 17t, 14w 20t, 18w 22t, 24w 32t | 0 min |
| presses once every ten seconds | 2.2 h | 76 | 8 | 11w 12t, 11w 14t, 12w 20t, 16w 20t, 18w 22t | 21 min |

- **Early Big Ones alone don't trap anyone.** Setting it off for barely more Magma than last time still finishes in 1.6 to 2 hours:

| Sets off the Big One | Finished | Eruptions | Big Ones | Shape at the first Big Ones (wide, tall) | From the sky's edge to the space station |
|---|---|---|---|---|---|
| when it pays 3 times the last (the builder) | 1.8 h | 72 | 6 | 11w 12t, 11w 14t, 15w 18t, 20w 22t, 29w 31t | 11 min |
| when it pays 1.5 times the last | 87 min | 66 | 9 | 11w 12t, 11w 14t, 13w 15t, 15w 17t, 17w 20t | 11 min |
| when it pays a little more than the last | 1.6 h | 70 | 12 | 11w 12t, 11w 13t, 11w 14t, 12w 14t, 12w 15t | 20 min |
| a little more than the last, all tall | 2.0 h | 62 | 11 | 1w 29t, 1w 29t, 1w 30t, 1w 31t, 1w 33t | 11 min |
| 1.5 times the last, all tall | 1.8 h | 60 | 9 | 1w 29t, 1w 29t, 1w 33t, 1w 38t, 1w 39t | 11 min |
| 3 times the last, all tall | 2.5 h | 76 | 9 | 1w 29t, 1w 29t, 1w 36t, 1w 39t, 1w 39t | 11 min |

### The one thing in the game that feeds it

When the mountain is too small for the next thing, the bar's line tells the player to build "what there is most to put in": walls if Heat is the fuller of the two, the crater if chickens are. That is right for a player who spends Heat on chickens. For one who sits on Heat (as the walker did), it says "walls" every time, and each tall course makes it say "walls" again. A real player who hoards Heat and obeys the line could drift tall and lose up to an hour.

### For the tuning PR, once Marz has played

Proposals only. None is built.

- Watch for it in Marz's game log: the shape at each Big One, and the minutes between breaking the sky's edge and the space station.
- If wide-only shows up in play, make it visible: say what holds the eruption back in plainer words, or show the crater and the walls side by side so a lopsided mountain looks lopsided.
- Consider having the line weigh the shape itself, not only what is in stock, so it can't keep saying "walls" to a mountain that is already 20 tall and 0 wide.
- Make `GROW_EYES=live` the walker's normal way, and give it the builder's Big One rule, so the walk measures the game and not its own blind spots.
