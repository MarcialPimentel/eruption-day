# The pure incremental: which one, and where

_Written 2026-12-25 for Marz, last revised 2026-12-26 with the design Marz asked to have built._

_Some things were left out here because of rulings Marz has since removed or softened: pressure, timing, and how few systems to have ([Decision Log](GDD.md#decision-log), 2026-12-26). Don't treat those cuts as Marz's wishes in a new version._

## What to build (final, 2026-12-26)

Marz asked for this to be built. The rest of this page is how we got here; where it disagrees with this section, this section wins.

**One unbroken chain, as Eruption Day's next version at its own address.** Chicken ← Coop ← Farm ← Village ← Town ← Island ← Mountain range ← Continent ← Moon ← Planet ← Star ← Solar system ← Galaxy ← Black hole. Each row raises the row under it, so buying a Planet floods everything below it, down to chickens.

- **A window of four rows.** You only see and buy the top four. When a new row opens, the lowest drops off the list, keeps running by itself, and shows as a packed layer in the pile.
- **The eruption** is set off by hand and launches everything. You restart at the bottom of your window, never back at one chicken.
- **Two numbers:** Heat to spend, and Ash, kept, from how high the launch went.
- **Kept gifts,** bought with Ash: for each row, **Breed** (it grows twice as fast) or **Keep** (part of it survives the eruption).
- **The sky:** breaking a thing opens the next row.
- **It grows while closed,** and each row takes longer to reach than the last (Marz's two rules).
- **Left out:** a second chain, Pressure as a number, timed powers, tapping for Heat, achievements that pay, skins, jobs, Stone, machines, and a per-run "tall or wide" pick unless the mid-game plays flat.

**Order of work:** the chain's simulator and numbers first, in the repo, then the page.

**What the simulator must show before the page is built:** 8 to 12 eruptions in the first hour for a player who erupts often; each row taking longer than the last, by about 1.4 times; a night away worth about one row late in the game; and neither "erupt often or rarely" nor "Breed or Keep" having one answer for every kind of player.

**Changed since the sections below:** the sliding window and "restart at your window" replace the plain reset; the five scale picks (Density or Expansion) are dropped as one system too many; and there is no hour-by-hour timetable.

## What Marz has said so far (2026-12-25)

- "i dont mind multiuple chains": more than one chain is allowed. The design to build uses one.
- "whieklgame is closed it should increment": the one-chain version grows while closed. This is in the Decision Log.
- "hour by hour probably doesnt need to be the rule, it should scale logrithmaically": no timetable. Each row takes longer to reach than the one before. Also in the Decision Log.

## Why Eruption Day isn't pure today

1. **Nothing makes the makers.** Coops make chickens, but nothing makes coops. This is "Not sure I see the progression past farm animals".
2. **It grows in bursts you set off,** not while you watch or while you're away.
3. **Seven systems in 25 minutes:** Ash, Stone, Magma, jobs, machines, the sky, the Big One.

**What I read:** Swarm Simulator's public source tables (one main chain 20 rows deep) and both store pages. NGU Idle is from memory: about twenty menus, each with its own rule. Nothing is copied from either.

## The design

**Fantasy:** a village breeds a mountain of animals, launches all of it, and starts again higher.

| | Cap | What it is |
|---|---|---|
| Numbers | 2 | **Heat** to spend (chickens warm the mountain). **Ash**, kept, from how high the launch went |
| Rows | 14, in five scales | Each costs Heat plus some of the row under it, at a price that never rises |
| Upgrades | 1 kind | A row grows twice as fast, until the next eruption |
| Reset | 1 | The eruption, by hand only. It launches every row |
| Kept gifts | A pick of two, per row | **Breed** (the row grows twice as fast, for good) or **Keep** (part of the row survives the eruption) |
| The sky | Things to break | Breaking one opens the next row. In hour one they are sky marks (clouds, an airliner, the edge of space) while the chain stays on the ground |
| Scale picks | 5, one per scale | **Density** (this scale's rows count more when launched) or **Expansion** (the next scale is cheaper) |

- **Away from the game** it grows, so the best moment is coming back to a huge pile. It grows for as long as you are away.
- **On a phone:** the volcano on top, the rows in a drawer under it.
- **Left out on purpose:** a second list of payload animals, Pressure as a number, timed powers, tapping for Heat, achievements that pay, skins, an endless mode, jobs, and a tree of 20 nodes.

**What you decide**
- **Minute 1:** nothing. Buy chickens, then a coop. First eruption at 1.9 minutes.
- **Minute 10:** erupt now for Ash, or grow one more row first?
- **Hour 1, the mid-game:** Heat no longer buys everything. Which rows get Breed and which get Keep, and how far past your last height to push before erupting.

## The scale

The order below stands; the hours beside it do not. Marz's rule is that each row takes longer than the last. As a rough sum, if each of 14 rows takes 1.4 times as long as the one before and the first takes a minute, the last takes about two hours and the whole chain about six and a half. A night away then moves a late game on by about one row, not by a whole scale, which is the problem the simulator kept hitting.

| Roughly | Rows | What it feels like |
|---|---|---|
| Hour 1 | Chicken, Coop, Farm, Village, Town | An eruption every few minutes; whole towns pile up on the rim |
| Hours 2 to 3 | Island, Mountain range, Continent, Moon | The launch leaves the Earth |
| Hours 4 to 5 | Planet, Star, Solar system, Galaxy, Black hole | The numbers run away, then the ending Marz chose |

## The other designs, briefly

- **Two chains (the other AI's first version):** its one choice, engine or payload, has a single best order in 12 of 12 simulated cases. Kept from it: the ending at about five hours and the launch (the pause on impact, the camera following the animals up, the flag at the top).
- **The volcano factory:** one valve flip beats any fixed setting by 64%, so with sliders it is a routine, and with real pipes it is a factory game.

## What the tuning pass found

A throwaway simulator, under a second per run, with simple pretend players: one sits for an hour a day, one visits three times a day. These numbers came after several tries.

**Eruption pace.** A player who erupts as soon as they pass their last height gets **11 or 12 eruptions in the first hour** (the aim was 10 to 15, up from 4). No Pressure number was needed: Ash simply starts earlier.

**The mid-game choices, as time to the end**

| Plan | Sits an hour a day | Visits three times a day |
|---|---|---|
| Erupt often, all Breed | 5.0 h | **3.0 h** |
| Erupt rarely, all Breed | **2.5 h** | 4.0 h |
| Erupt rarely, all Keep | 3.5 h | **2.5 h** |
| Erupt rarely, Breed and Keep in turn | **2.5 h** | **2.0 h** |

- **Often or rarely is a real choice:** rarely wins for the sitter, often for the visitor.
- **Breed or Keep is a real choice:** Breed wins for the sitter, Keep for the visitor, and a mix is as good or better. How much of each is the judgement.
- **"Heavier animals" is not:** a gift that makes a row count 30 times more when launched never finished the game in 40 days. Breed always beat it.
- **Not taken: burning part of a row for a 30-second boost.** It is a timed power, which this design leaves out, and timing mechanics were listed as ruled out then (Marz removed that on 2026-12-26). It wasn't simulated.

- **Density or Expansion is a real choice, with low stakes:** on an 11-row chain the two finished within half an hour of each other, and each won for one kind of player.

**What the simulator could not lock**

- **Hour one holds:** 8 to 12 eruptions, ending at Village, with Town early in hour two.
- **Hours two to five do not.** Each eruption empties the chain, so a deep row is only reachable through Keep or a long time away. Once it is, the rows above it arrive within minutes of each other. Changing Heat prices alone could not fix it: an automatic search ran out of room.
- **Nights do too much.** With full growth while closed, one night skips a whole scale. Stopping growth after the first hour away helped (one game went from 1.7 to 2.2 hours) but the game still ends in 2 to 4 hours, not 5.
- **The real levers** are how many of the row below a row costs, how much Keep keeps, and growth while closed. That is work for a proper simulator in the repo, with this table as its targets, not for more throwaway runs.

## Still open

Nothing blocks the build. There are no notes from Marz on the Big One (PR 38) yet; what they say about it may change this version too.
