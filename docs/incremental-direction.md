# The pure incremental: where it should live

_Written 2026-12-25 for Marz. Advice only: nothing here is a decision until Marz picks below._

## The recommendation

**Make the pure incremental as a small new game, and leave Eruption Day as the game about the show.** Eruption Day's pillars (the eruption is the show, do it by hand, an ending) pull away from a list of numbers that grows by itself, so turning it pure would mean dropping what is special about it.

- **Reason:** five loops in three days (first game, village, ash, people, Big One) each added a system to fix the feel. That is what looking for a different game looks like.
- **Cost:** one build for a first playable, because it is a list on one page with no 3D, and its simulator is most of its rules. A second build for the studio's first-build standards (test panel, Feedback, its own look).
- **Kept:** all of Eruption Day, every save, the woodcut look, the live site.
- **Lost:** speed on Eruption Day's road to Steam, and some focus.
- **The strongest case against:** Eruption Day already has a theme, a look, a live site, Feedback and simulators, and the studio has many open games. The Big One might scratch the itch by itself, and Marz hasn't played it. So play it first: that costs nothing.

## What I read

- **Read today:** Swarm Simulator's public source on GitHub (its data tables), and both games' store pages. The tables show five tabs, one main chain 20 steps deep, a second chain 11 deep, and 88 upgrades.
- **From memory:** how Swarm Simulator plays, and nearly all of NGU Idle (its wikis refused to load). No names, text, numbers or art from either are used below.

**Why one feels pure:** every row does the same thing, which is make the row under it. You learn one rule in a minute and it carries for weeks. Prices never rise, so the only question is "which row do I pour into?".

**Why the other feels crowded:** about twenty menus, each with its own rule, and three pools of points to split across them. Every new menu is one more thing to check on each visit.

## What stops Eruption Day being pure

1. **Nothing makes the makers.** Coops make chickens, but nothing makes coops. The chain is one link long. This is "Not sure I see the progression past farm animals": in a pure incremental the depth of the chain is the progression.
2. **It grows in bursts you set off.** Ash arrives when you erupt. It is a harvest-and-sell loop, not a number that climbs while you watch.
3. **Three kinds of money, three different rules.** Ash from height, Stone from people's time, Magma from doubling a record, plus jobs, machines, the sky and the Big One. That is seven systems in a 25-minute game.
4. **Its own rules say so.** The design asks for a show to watch, a job for the hands, an ending, and no progress while closed.

## The game (working theme: dandelions)

**Fantasy:** one dandelion in a crack in the pavement takes over the planet.

**The chain:** Seeds ← Dandelion ← Patch ← Lawn ← Park ← Town ← Country ← Continent ← Planet. Each row grows the row under it every second. A row costs Seeds plus some of the row under it, at a price that never rises.

**Everything in it, as a hard cap:**

| | Cap | What it is |
|---|---|---|
| Numbers | 3 | **Seeds** to spend, **Ground** (give up dandelions for more Seeds, this run), **Roots** (kept for good) |
| Rows | 8 | The chain above |
| Upgrades | 2 kinds | **Bigger** (one row grows twice as fast) and **Ground** |
| Resets | 1 | **Winter** |
| Root gifts | 8 at most | Everything faster, rows 6 to 8, and a helper that buys a row for you |

**Left out on purpose:** a second chain, timed powers, tapping for Seeds, a limit on how often you can buy, random events, achievements that pay, a second reset, paid money, people to assign, and 3D.

**What you decide:**
- **Minute 1:** nothing. Buy dandelions, then the first Patch.
- **Minute 10:** Bigger now, or save for the Lawn? Give up dandelions for Ground?
- **Hour 1:** Winter now for 3 Roots, or push on for more?
- **Day 2:** which row gets what grew overnight, and Roots on speed or on the next row.

**How numbers grow:** each new row adds one power of time (with three rows, Seeds grow with time cubed). Rows cost 100 times the last one at first and ten million times by the end. Bigger doubles a row for 25 times the price.

**Winter:** everything dies back and Roots stay. Roots come from how many Seeds the run made. You want it because the next run passes the old one quickly and opens a row you couldn't buy before.

**Away from the game:** it grows at full speed with no cap. The maths is exact, so a night away and a night at the screen give the same number. Helpers don't buy while you're away.

**On a phone:** one column, one line per row: name, how many, how fast, one Buy button that buys all you can afford. Newest row on top, three numbers in the top bar, Winter on its own tab.

## What the simulator says

A throwaway simulator with a perfect pretend player, three sittings a day (90 minutes on day one, 60 after). It runs in 0.1 seconds. The first numbers finished the whole game in 25.5 minutes; these are the fourth try.

| Moment | At the screen | On the clock |
|---|---|---|
| First Patch | 1.4 min | |
| Lawn, then Park | 13.8 and 15.6 min | |
| Town | 46.3 min | |
| First Winter (3 Roots) | 52.6 min | |
| Row 6 opens | 1.3 h | 10.3 h |
| Row 7, then row 8 open | 2.0 and 2.5 h | Day 2, then day 3 |
| The Planet (the end) | 3.8 h | Day 4, after 9 Winters |

**Where it drags**
- **Minutes 1.4 to 13.8:** twelve minutes between the second and third rows, and the first Bigger only at 5.7 minutes.
- **Minutes 15.6 to 46.3:** half an hour between Park and Town, with only an upgrade every minute or two.
- **Longest with nothing to buy:** 7.3 minutes, at 1.2 hours.

**Where it breaks**
- **From day 2, each visit is one Winter straight away.** Time away does the work and the sittings have little in them.
- **Seeds reach 10 with 79 zeros,** which nobody can read.
- **4,168 Roots are earned and almost none have a use.** Roots need more gifts or a slower supply.

So the first hour holds up, and the days after need tuning before a build. The helper wasn't simulated.

## The other volcano idea Marz shared

Another AI proposed a pressure-and-eruption clicker. Weighed against Marz's words, "straight up incremental" and "less like nguidle that has SO many sub systems":

- **It has six or seven numbers:** Heat, Pressure, Ash, Obsidian, Magma, and Glass or Islands. That is twice this page's cap, and each has its own rule.
- **Its tiers are a longer shop, not a chain.** Every building is bought with Ash and pays out by itself. Nothing makes the makers, which is the same gap Eruption Day has.
- **Pressure is mostly a wait.** Away from the game it stops at 99% until you press the button. Marz ruled out "a pressure or timing mechanic" on 2026-12-22, and "erupt now or hold" is what the people version already tests.
- **The animals are gone.** Without launching chickens, goats and cows it could be any volcano game.

**Taken:** the reset is always set off by hand; a big-number library from the first build; a new place as the reward for a reset; and its sub-genre question, answered here as a quiet idle game of short visits, with no tapping for money.

**Left:** tapping for Heat, pressure, prices that rise with each one owned (they turn "which row?" into sums), and the extra currencies. Its glow, shake, zoom-out and rumble are good, and belong to Eruption Day's show.

## Marz decides

1. **Where does the pure incremental live?**
   - **A. A small new game. Eruption Day stays as it is.** (my pick)
   - B. Eruption Day becomes it.
   - C. A pure page inside Eruption Day, with the volcano's names.
2. **What happens to Eruption Day meanwhile?**
   - **A. Play the Big One, and no new systems until those notes are in.** (my pick)
   - B. Stop it now.
   - C. Keep both going at full speed.
3. **Does the new game end?**
   - **A. Yes, in about a week of short visits.** (my pick: the research for the GDD found an ending is what players of short incrementals praise)
   - B. No, it goes on, like the reference.

The theme would be settled by `/new-game`; dandelions are a stand-in.
