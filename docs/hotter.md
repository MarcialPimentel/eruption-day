# Next iteration: "Hotter" (a proposal)

_2026-12-27. A proposal for Marz. Nothing here is built, and nothing gets built until Marz says go. "Hotter" is a working name._

Marz asked for two things: Claude's own read of the outside review, and a design for the next iteration based on it. Both are here.

## The idea in one line

**A volcano can never burn hotter than what it is built from.** To get hotter you need a better material, and the best materials are in the sky. So you heat up to erupt, and you erupt to get what lets you heat up further.

## Part 1: Claude's read of the outside review

The review is 17 pages and titled "The Long Walk deserves a prototype". It worked from the docs folder and did not play the game.

**The one thing to know first: it was written without our Long Walk results.** Those are on [PR 57](https://github.com/MarcialPimentel/eruption-day/pull/57), which is still a draft, so they were not in the folder the reviewer got. Its main advice, "test the Long Walk in rules and a simulator for two days", is the test we already ran twice. Both runs said no. The reviewer also did not have Marz's newer thinking: eruptions as the big reset, and heat and eruptions as two systems.

So the headline is out of date. Much of what is under it is still good.

### What it gets right

| The review says | Checked? | What it means for the design |
|---|---|---|
| Buying only the newest line gets 99.86% of the Heat with 401 purchases, not 647. Six lines behave like one | Yes. Claude re-ran the sum and got the same numbers | Six shopping rows are one decision dressed as six. It is the "nothing BUT cows" problem again. Don't build six rows |
| The "aimless" eruption spam had a purpose. It was the cheapest way to buy the next upgrade, because a much lower eruption paid almost the same Ash | Its counts match ours (34 of 43 eruptions within 30 seconds). The Ash figures are the reviewer's | A reward must fall when the eruption is worse. Every balance run needs a player who erupts as fast as it can |
| Every eruption should buy something the player can name. Ask "what did your last eruption buy?" | It matches Marz's "what does erupting do in this current version" | Each eruption needs one clear prize |
| A real choice is one where the same thing makes you choose opposite ways in two states you can read | A design rule, not a fact | The test Claude uses below on every choice in the design |
| The second mountain must start differently, not just faster | Marz took 4 Big Ones, but the simulator's player is stuck without them, so 4 does not prove they were fun | The biggest risk in any reset game. It gets its own pass mark below |
| Stop scoring "every wait must be longer than the last" | Marz's own gaps ran 23, 2, 31, 37, 11 minutes and they still liked the run best | Drop that band. A fast break after a good move is a reward |
| Keep Grow as the base. Hold the gate, more courses and the full sky until the core works | It matches Marz's "this was the best" | Agreed |
| Give the test a rule for when to stop | | Agreed. Part 3 has one |
| Our docs can send someone to build the wrong game | Yes. The GDD's top section still describes the Big One as the current test | Fixed in this PR: four lines at the top of the GDD, and the status page |

### Where Claude disagrees

1. **"Burn the barn or throw it" as the heart of the game.** Our two test runs already had that rule. It never got far enough to matter, because a bigger problem came first: Heat has to multiply, and a line of walkers only adds. The review never says what should multiply. Its own sum shows the problem (change the road's bonus from 1.15 to 1.25 and Heat at one hour goes from 173 billion to 3.8 trillion), but it stops at "don't carry that number over".
2. **It keeps frequent eruptions.** It treats ordinary eruptions and Big Ones as a given. Marz's lean since then is the opposite: rare eruptions that each reset the mountain.
3. **Its playtest plan is too big for now.** Sixteen outside players across three rounds. The questions are good and are kept below. The first round should be Marz alone, then two or three friends.

### What the review and our own tests agree on

The review's fallback is: if waiting always wins, keep the walking things as a picture and drop the timing mechanic. Our own tests ended in the same place. **So things walking into the volcano stay as what you see, and the game's growth has to come from somewhere else.** That somewhere is the mountain, which is also the part Marz liked most.

## Part 2: the design

Marz, 2026-12-27: "nmaybet eh game becomes getting ti hot enough to melt things to the ncreate things to make a better volcano to eventually erupt harder? just spitballing". And: "maybe thats two systems, erupting to hit stuff and then getting hotter."

This design takes both literally.

### System 1: getting hotter (every few minutes)

- **A thermometer runs up the side of the screen.** It has marks for what melts at each temperature and what will catch fire at each temperature.
- **Things walk up the road and burn.** A thing gives Heat for what it is, times how hot the fire is. A barn in a sandcastle fire smoulders. A barn in a steel furnace goes up in a second.
- **The walls set the limit.** Sand walls hold a sand-hot fire and no more. At the limit the walls glow and sag, and extra fuel is wasted where you can see it.
- **To go hotter: dig, melt, build.** The next material only melts when the fire is near its limit. Build courses from it and the limit rises. One Build button, as now.
- **A hotter fire lights bigger things.** Hay catches at any heat. A village needs a basalt-hot fire. A mountain needs steel.
- **One road, not six rows.** You buy the newest thing that will burn, and more of it. Older things keep walking in by themselves as kindling.
- **Burning leaves Ash, and Ash hires diggers.** Ash stays, and it no longer needs small eruptions.

Milestones here come every few minutes: sand melts, rock melts, the first barn catches.

### System 2: erupting (about ten times in a game)

- **There is one kind of eruption, and every one is a big one.** Each is aimed at the next thing in the sky. The bar shows how far it would go, as now. Nothing says a break is near.
- **Lava runs down and buries everything, then hardens.** The mountain, the road, the Heat and the blocks are gone. This is the reset Marz liked: "i do like the idea and animation of the laval coming down".
- **What it leaves:**
  1. **The wreck.** What you broke falls and becomes a material or a fuel you could not get any other way.
  2. **Magma** for the tree, more for a hotter fire.
  3. **Your old mountain, buried.** It is a rich seam under the new ground, so the first digging after a reset is fast and generous. Marz liked the digging.
  4. Diggers, the tree and everything broken, as now.

### How each system needs the other

| | Getting hotter | Erupting |
|---|---|---|
| What you do | Feed, dig, melt, build | Hold your Heat, then let go |
| How often | A milestone every few minutes | About every 10 to 15 minutes |
| What it needs from the other | A material that only falls from the sky | A fire hot enough and a mountain big enough to reach |
| What it gives the other | Height | The next rung of the ladder |

### The ladder (a first guess, to be tested)

| Climb | Walls top out at | New things that burn | The eruption breaks | The wreck gives |
|---|---|---|---|---|
| 1 | Sand | Hay, cows | The seagull | Nothing but Magma. It teaches the reset |
| 2 | Rock, then basalt | Barns, a village | The plane | Scrap: **iron** |
| 3 | Iron | A town | The space station | **Steel** |
| 4 | Steel | A mountain | The Moon | Moon rock, the first fuel from the sky |
| 5 and on | Comet iron and beyond | Moons, planets | The comet, Jupiter, and further | The road back to galaxies, which Marz misses |

The materials and the sky are Grow's own, so the art exists.

### The choices, tested the review's way

| Choice | Two states, opposite answers | Claude's honest guess |
|---|---|---|
| **Feed or build** | Fire under the walls' limit: buy fuel. Fire at the limit: fuel is wasted, so dig and build | Easy to read, but more a rhythm than a hard choice |
| **Spend or hold** | The eruption is thrown by the Heat you are holding. Far from the target: spend it on growth. Close: every purchase pushes the eruption back | A real choice near the end of every climb |
| **Erupt now or climb on** | Magma is paid for how hot you got, and the wreck only falls if you reach. Erupting early gets a little Magma and costs the whole mountain | The big one. It must be proven that erupting as fast as possible loses |
| **The tree** | Picks that change how the next climb opens, not just its speed | Depends on the picks. Use Grow's tree first, add nothing yet |

### What makes the second climb different

1. The wreck gives a material the last climb did not have, so the top of the ladder is new.
2. The old mountain is a seam, so the opening is digging and building, not waiting.
3. A tree pick changes the first minutes.

If the simulator shows climb two as climb one played faster, the design has failed (Part 3).

### Kept, changed and held back

| | |
|---|---|
| **Kept from Grow** | Materials, digging, diggers, the forge, one Build button, the Magma tree, the bar, the woodcut look, time away |
| **Changed** | Chickens, coops and farms making each other are gone. Things walk in as fuel. Ordinary eruptions are gone. Ash comes from burning |
| **Held back** | The gate, burn-or-throw timing, hay as a system of its own, anything past Jupiter, new tree branches, new art |

### What is known and what is a guess

- **Known:** "the mountain multiplies what walks in" makes a game of the right length. Our first Long Walk run had that shape: lively, and 89 to 129 minutes to Jupiter.
- **Known:** "nothing can be bought that does nothing" works as a rule. The wall limit is that rule, shown on the thermometer.
- **A guess:** the pace with ten resets and no small eruptions. Never tested.
- **A guess:** that a thermometer reads at a glance on a phone.
- **A guess:** that the second climb feels new.

One thing to flag: the Studio Head ruled once against "what you send in is not the cause of the Heat". Here both are the cause: the thing, times the fire. Marz can overrule that reading.

## Part 3: the test, and when to stop

**Step 1, about two days: rules and simulator only. No page.** It reuses the Long Walk's rules and simulator on PR 57. It passes only if all of these hold:

| Pass mark | Why |
|---|---|
| A player who erupts as fast as it can finishes far behind one who climbs | The review's finding on spam |
| A player with Marz's habits and a steady builder finish within 1.5 times of each other, both in about two hours | Where the second Long Walk run failed |
| At the screen, never more than 3 minutes with nothing worth doing | "there's just notihng for me to do right now" |
| The fire sits at the walls' limit in 30% to 70% of minutes | So that Heat is sometimes short. In Marz's run it never was |
| The first three minutes of climb two differ from climb one in what is bought and built | The second-mountain risk |

**The stop rule:** one tuning pass. If the spam mark, the two-players mark or the second-climb mark still fails, stop. Go back to Grow, draw its rows as things walking in, and spend the time there.

**Step 2, about three days, only if step 1 passes:** the first three climbs to play, up to the plane and iron. Three walkers, the thermometer, the lava reset, in the real camera. Own address and save. Grow and every save stay untouched.

**Then Marz plays it**, and answers the review's questions: What did that eruption get you? What did you do differently after it? Where would you have closed the game?

## What Marz decides

1. **Go ahead with step 1?** Claude recommends yes.
2. **Does hay replace the chicken as the first thing in?** Claude recommends yes: hay, cow, barn, village, town, mountain. Marz disliked chickens making Heat and liked hay.
3. **Are small eruptions gone for this test?** Claude recommends yes. If climbs feel too long, a small "vent" can come back later.
