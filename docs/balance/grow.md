# Grow the volcano in the simulator

Written by `npm run sim:grow`. The players are pretend, and how they press and choose is a guess (`sim/grow/player.ts`). Compare the ways of playing with each other, not with a stopwatch. Every number is a proposal.

## What had to hold

- **A player who spams eruptions finishes later than one who builds.** Builds: 1.8 h. Spams: not in 24.0 h (2 of 10), with 3069 of its 3086 eruptions less than 30 seconds after the one before.
- **No single plan always wins.** Never leaves: builds is quickest (1.8 h). Sits about an hour a day: grows is quickest (1.7 h). Drops in three times a day: forges is quickest (67 min).
- **Never a stretch with nothing to buy.** The longest time with nothing bought, built or forged, for someone who never leaves: builds 2.8 min, grows 3.6 min, forges 3.9 min, holds 5.1 min. The hands always have the volcano and the seams.
- **Each new thing takes longer than the last.** For the builder the waits were 0.4 min, 0.5 min, 4.5 min, 8.4 min, 3.5 min, 5.1 min, 12 min, 18 min, 15 min, 44 min. **Some waits are shorter than the one before: not met yet.**
- **The Big One is worth pressing.** Never pressing it: not in 24.0 h (9 of 10). After each of the builder's Big Ones, getting back to the old height took 10 min, 13 min, 6.0 min, 8.1 min, 14 min.
- **Hands help but aren't required.** Two presses a second: 1.8 h. One press every ten seconds: 2.1 h.
- **Do prices rise the more you buy?** They have to. With prices that never rise the builder holds 1e+7 Heat after 40 minutes, and nothing else in the game can keep up. Here a price rises by 12% for each one bought and still owned.

## Where Heat goes, and coming back from a break

Marz played the whole game on 2026-12-26 (124:46, 32 eruptions, 4 Big Ones). In 29 of 32 eruptions the walls were full with Heat to spare, often thousands of times over, and 33 minutes away broke two things within 5 minutes of coming back. These measures count that. The bands are proposals until Marz agrees (`docs/balance/grow-targets.json`), so a miss is reported here and fails no test.

**7 of 13 bands met.** Missed: walls full: eruptions where the heat held was at or over what the walls took (the builder) (96.4%, wanted 30% to 70%); spare heat: the middle value of heat held over what the walls took (the builder) (30.2, wanted 0.5 to 5); forge share: of all heat spent once the plane is broken, what the forge took (the builder) (3.5%, wanted 15% to 40%); how far the holds plan finishes behind the quickest plan (15.9%, wanted at most 15%); coming back from 30 minutes away: things broken in the first 5 minutes (2, wanted at most 1); waits that are shorter than the one before, for the builder (2, wanted at most 1).

| | Band | Now | Other timings: second | Other timings: checked | Why |
|---|---|---|---|---|---|
| **Missed:** Walls full: eruptions where the Heat held was at or over what the walls took (the builder) | 30% to 70% | 96.4% | **missed** 93.4% | **missed** 92.7% | Marz: the three uses of Heat should compete. Their run: 29 of 32. Claude's pick: Heat is the short thing about half the time |
| **Missed:** Spare Heat: the middle value of Heat held over what the walls took (the builder) | 0.5 to 5 | 30.2 | **missed** 21.1 | **missed** 46.1 | Marz's run held thousands of times what the walls took. Claude's pick |
| **Missed:** Forge share: of all Heat spent once the plane is broken, what the forge took (the builder) | 15% to 40% | 3.5% | **missed** 3.3% | **missed** 5.5% | Marz's run: forging cost almost nothing beside the rest. Claude's pick |
| **Missed:** How far the Holds plan finishes behind the quickest plan | at most 15% | 15.9% | **missed** 15.9% | **missed** 15.9% | Holding pressure has to be a real way to play. Claude's pick |
| **Missed:** Coming back from 30 minutes away: things broken in the first 5 minutes | at most 1 | 2 | **missed** 3 | **missed** 2 | Marz's run: two things and the first Big One within 5 minutes of coming back. Claude's pick |
| What 30 minutes away is worth: things broken 5 minutes after coming back, over things broken by staying and playing | 25% to 60% | 46.7% | 60% | 40% | Marz: slow growth while away, lightly. Claude's pick |
| The whole game for a builder who never leaves | 1.6 h to 2.2 h | 1.83 h | 1.83 h | 1.83 h | Marz, 2026-12-25: about two hours to Jupiter |
| **Missed:** Waits that are shorter than the one before, for the builder | at most 1 | 2 | **missed** 2 | **missed** 2 | Each new thing should take longer than the last. One is short today (sky's edge to space station); no more than that |
| How many times longer a spammer takes than a builder | at least 1.3 | 6.55 | 6.55 | 6.55 | A test already holds this |
| The builder's longest stretch with nothing to buy, build or forge | at most 8 min | 2.8 min | 2.8 min | 2.8 min | A test already holds this |
| The longest stretch with nothing to buy, build or forge, for every plan that plays on purpose | at most 8 min | 5.13 min | 5.13 min | 6.07 min | Studio Head, 2026-12-27: Heat must never leave someone stuck with nothing to do. This outranks the bands above |
| The whole game for the player like Marz, at the page | 106 min to 144 min | 130 min | 130 min | 128 min | Studio Head, 2026-12-27: stay near Marz's own run, 124:46; more than about 15% either way is a miss. This outranks the bands above |
| Finishes without ever setting off a Big One (0 = no) | at most 0 | 0 | 0 | 0 | A test already holds this |

Counted after minute 10. "Walls full": the Heat held was at or over what the walls took. "Spare Heat": the middle value of Heat held over what the walls took. "Forge share": of all Heat spent once the plane is broken (living things, the forge, pressure behind eruptions), what the forge took; "by stage" works it out between each two things broken and averages, so the end of the game doesn't decide it alone. "Coming back": the same player from minute 20, once staying and once away for 30 minutes, tried from five moments two minutes apart. "Away against staying": things broken five minutes after coming back, over things broken by staying all 35 minutes. "Play time the break saved later": how much sooner, in minutes of play, the one who left reaches the first thing the one who stayed breaks after that, as a share of the 30 minutes. It is small because a Big One soon after wipes most of what the break grew.

| Player | Walls full | Spare Heat | Forge share | Forge share, by stage | Broken in the first 5 minutes back (most of five tries) | Broken in 35 minutes of staying | Away against staying, in things broken | Play time the break saved later | Finished |
|---|---|---|---|---|---|---|---|---|---|
| The builder | 53 of 55 (96.4%) | 30.2 | 3.5% | 41.5% | 2 | 3 | 46.7% | 9.4% | 1.8 h |
| Like Marz | 30 of 33 (90.9%) | 159 | 1.6% | 17.1% | 3 | 3 | 83.3% | 1% | 2.2 h |
| Marz, for real (2026-12-26, before any of this) | 29 of 32 | thousands of times over | not counted | not counted | 2, after 33 minutes away | | | | 124:46 at the page |

The player like Marz takes Marz's own breaks, and broke 2 things within 5 minutes of coming back from the long one (Marz: 2). It finished in 2.2 h, 41 eruptions, 5 Big Ones, breaking things at 0.4 min, 1.0 min, 7.6 min, 15 min, 20 min, 41 min, 41 min, 76 min, 1.6 h, 2.2 h (Marz: 0:30, 1:10, 8:43, 12:26, 20:04, 43:22, 45:26, 76:36, 113:59 and 124:46, by the page's clock, which stops while it is shut).

## Slowing time away, before and after

The same pretend players and timings, with time away at full speed and at the away rate. Measured only; nothing here is a band.

### How long a whole game takes

| | The builder, who never leaves | The player like Marz, at the page | The player like Marz, by the clock |
|---|---|---|---|
| Before: time away at full speed | 109.9 min, 69 eruptions, 6 Big Ones | 129.5 min, 40 eruptions, 5 Big Ones | 178.8 min |
| After: at 50% speed past the first minute | 109.9 min, 69 eruptions, 6 Big Ones | 130.0 min, 41 eruptions, 5 Big Ones | 179.3 min |

The builder never leaves, so nothing changes for it. The player like Marz takes Marz's own breaks (about 49 minutes with the page shut or hidden, and 21 with it open and untouched, which is not slowed). "At the page" stops while the page is shut, as the game's own clock does.

### Coming back from 30 minutes away, around minute 20

| | The builder: broken in the first 5 minutes back (most of five tries) | The builder: away against staying, in things broken | Like Marz: broken within 5 minutes of their own long break |
|---|---|---|---|
| Before: time away at full speed | 2 | 56.7% | 2 |
| After: at 50% speed past the first minute | 2 | 46.7% | 2 |

### Eight hours away, from a kept save

From `tests/saves/grow-v1-mid.json`: 7 things broken, 26 courses, two Big Ones behind it, 5.00e+9 Heat. It is a save made by hand for the tests, not one from a real game. The page is shut for 8 hours, then the builder plays for 5 minutes. "Staying" is the builder playing those 8 hours instead.

| | Heat gained | Chickens gained | Heat a second on coming back | Broken in the first 5 minutes back | Big Ones in those 5 minutes | Staying and playing instead |
|---|---|---|---|---|---|---|
| Before: time away at full speed | 8.75e+19 | 3.79e+15 | 1.52e+16 | 0 of the 3 left | 1 | finishes the game in 45 min |
| After: at 50% speed past the first minute | 2.79e+18 | 2.41e+14 | 9.63e+14 | 0 of the 3 left | 1 | finishes the game in 45 min |

Time away is one exact sum however long it is, so the simulator caps and cuts nothing short. Only the first 5 minutes back are played, so what breaks later is not counted here. In those 5 minutes the pretend builder sets off a Big One both times, because one is due by its own rule, and that throws the Heat in: so this table shows what the time away earned, not what a careful player would do with it.

## Every way of playing

| Player | Way | Finished, at the game | Eruptions | Big Ones | Longest with nothing bought |
|---|---|---|---|---|---|
| Never leaves | Builds: erupts on the beat, builds evenly | 1.8 h | 69 | 6 | 2.8 min |
| Never leaves | Spams: erupts the moment it can | not in 24.0 h (2 of 10) | 3086 | 0 | 0.2 min |
| Never leaves | Grows: Heat into living things | 2.0 h | 73 | 8 | 3.6 min |
| Never leaves | Forges: saves Heat for the forge | 1.9 h | 66 | 8 | 3.9 min |
| Never leaves | Holds: keeps the pressure up, erupts when full | 2.1 h | 63 | 8 | 5.1 min |
| Never leaves | Waits: only erupts to break something | not in 24.0 h (9 of 10) | 15 | 9 | 15.2 h |
| Never leaves | Hands off: never presses the volcano or a seam | 2.1 h | 84 | 8 | 3.9 min |
| Never leaves | Never sets off a Big One | not in 24.0 h (9 of 10) | 552 | 0 | 7.9 h |
| Never leaves | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 2.2 h | 41 | 5 | 4.9 min |
| Never leaves | Careless: erupts at random | 2.0 h | 38 | 7 | 3.2 min |
| Sits about an hour a day | Builds: erupts on the beat, builds evenly | 1.7 h | 67 | 6 | 2.7 min |
| Sits about an hour a day | Spams: erupts the moment it can | 4.0 h | 973 | 8 | 4.1 min |
| Sits about an hour a day | Grows: Heat into living things | 1.7 h | 67 | 8 | 3.0 min |
| Sits about an hour a day | Forges: saves Heat for the forge | 1.8 h | 62 | 6 | 2.5 min |
| Sits about an hour a day | Holds: keeps the pressure up, erupts when full | 1.7 h | 51 | 8 | 5.1 min |
| Sits about an hour a day | Waits: only erupts to break something | not in 22.8 h (9 of 10) | 13 | 7 | 11 min |
| Sits about an hour a day | Hands off: never presses the volcano or a seam | 1.8 h | 74 | 8 | 2.4 min |
| Sits about an hour a day | Never sets off a Big One | not in 22.8 h (9 of 10) | 550 | 0 | 39 min |
| Sits about an hour a day | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 1.8 h | 35 | 4 | 4.9 min |
| Sits about an hour a day | Careless: erupts at random | 1.8 h | 36 | 8 | 3.2 min |
| Drops in three times a day | Builds: erupts on the beat, builds evenly | 78 min | 61 | 6 | 2.7 min |
| Drops in three times a day | Spams: erupts the moment it can | 1.8 h | 457 | 5 | 2.9 min |
| Drops in three times a day | Grows: Heat into living things | 78 min | 58 | 6 | 2.6 min |
| Drops in three times a day | Forges: saves Heat for the forge | 67 min | 51 | 5 | 2.2 min |
| Drops in three times a day | Holds: keeps the pressure up, erupts when full | 75 min | 48 | 6 | 2.5 min |
| Drops in three times a day | Waits: only erupts to break something | not in 17.6 h (9 of 10) | 13 | 7 | 5.9 min |
| Drops in three times a day | Hands off: never presses the volcano or a seam | 87 min | 69 | 8 | 2.4 min |
| Drops in three times a day | Never sets off a Big One | not in 17.6 h (9 of 10) | 450 | 0 | 11 min |
| Drops in three times a day | Like Marz: buys and forges all it can, erupts to break things, one 33-minute break | 89 min | 35 | 4 | 5.0 min |
| Drops in three times a day | Careless: erupts at random | 66 min | 28 | 6 | 3.2 min |

## When each thing breaks, for someone who never leaves

| Thing | Builds | Grows | Forges | Holds |
|---|---|---|---|---|
| dragonfly | 0.4 min | 0.3 min | 0.3 min | 0.4 min |
| seagull | 0.9 min | 0.8 min | 0.8 min | 0.9 min |
| kite | 5.4 min | 5.3 min | 5.3 min | 5.3 min |
| clouds | 14 min | 14 min | 14 min | 14 min |
| plane | 17 min | 17 min | 17 min | 17 min |
| edge | 22 min | 22 min | 21 min | 22 min |
| station | 34 min | 37 min | 37 min | 38 min |
| moon | 52 min | 55 min | 55 min | 53 min |
| comet | 66 min | 77 min | 1.6 h | 82 min |
| jupiter | 1.8 h | 2.0 h | 1.9 h | 2.1 h |

<!-- written by hand below this line; `npm run sim:grow` keeps it -->

## Heat and time away (2026-12-27)

- **Time away is slowed, and that is all that changed in the game.** With the page shut or hidden, the first minute counts in full and the rest at half speed. The tables above ("Slowing time away, before and after") show what it does: very little to what breaks on coming back.
- **One full-speed minute for each absence, not for each wake-up.** In Marz's run Firefox woke the hidden page about every 64 seconds. Each wake-up was caught up on its own, so each got its own full-speed minute, and 33 minutes away would have been slowed about 3%, not half. Now the pieces of one absence add up, the running total is kept in the save (shutting a hidden page halfway starts no new minute), and the absence ends only when the page has been open and in view for 2 seconds. Tests: 33 minutes in 64-second pieces earns the same as one 33-minute gap; a page open and in view is never slowed.
- **Not checked:** a real hidden tab in Firefox or Chrome has not been run. The tests feed the page the wake-ups Marz's log shows. The simulator models every absence as one gap, which is what the page now does with the pieces.
- **The Heat numbers are not in the game.** One pass of `npm run balance:grow` found a set that makes Heat short about half the time. They are held for Marz on the branch `claude/grow-heat-numbers`. What was tried and how it scored: [grow-loop.md](grow-loop.md). So the Heat bands above are missed, as before.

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
