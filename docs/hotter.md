# Hotter (Eruption v4): the design

> **Built on 2026-12-28**, at `/hotter`: [how to play it](hotter-loop.md), [what the simulator says](balance/hotter.md). What follows is the design as it was agreed, with Part 4 winning.

_Written 2026-12-27 as a proposal. Marz gave the go on 2026-12-28, and named it: "Call it hotter (Eruption v4 please)"._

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

## Part 4: the reviewer's second brief, and what changes

Marz sent the reviewer Claude's reply, with the Long Walk results. The reviewer answered with a new brief, "The Two-Climb Prototype", which replaces their first review. **It lands on this design:** one road, a fire limited by the walls, one kind of eruption that buries the mountain, and wrecks that give materials. The gate, burn-or-throw, six rows and small eruptions are all set aside.

It also improves the design in five places. Where this part differs from Parts 2 and 3, this part wins.

| The brief adds | Claude's view | Change to the proposal |
|---|---|---|
| **A fuller mountain burns better.** Heat a second is the fuel's rate, times 1 when the mountain is empty, rising to 4 when it is full. So spending Heat also slows you down for a while | Worth testing. It answers "is feed-or-build a real choice?" by making every purchase cost some speed. See the check below | Step 1 tests two rules side by side: this one, and the plain one in Part 2 |
| **The first eruption must make a job permanently easier.** Their example: the first eruption hits the plane, the wreck gives iron, and its Ash hires the first digger, so the second mountain starts with someone else digging the sand | Better than Part 2's seagull, which gave only Magma. It is also the "do it by hand, then hand it off" pillar | Climb one ends at the plane. No digger can be hired before the first eruption. Ash is paid by the eruption, not by burning |
| **No kindling.** Everything that arrives burns. The road has one active fuel, and smaller walkers stay only as a picture | Simpler. A fuel that costs more than the mountain can hold cannot be bought, so "hot enough for a barn" needs no extra rule | Kindling is out of the test |
| **Getting back to the old height should take 20% to 35% of the first climb's time**, and the number of repeated hand steps is counted too | A clearer pass mark than Part 3's | Added to step 1's pass marks |
| **A smaller test:** two climbs, 20 to 30 minutes, three fuels, sand, rock and iron. First eruption at 3 to 5 minutes, second at 10 to 15 | Agreed. It is smaller than Part 3's three climbs | Step 2 is two climbs, not three |

**A quick check of the fuller-burns-better rule** (a throwaway sum, one purchase, not the simulator):

- With the plain rule, buying as soon as you can afford it is always best. There is no choice.
- With the brief's rule, the best moment depends on the purchase. A weak upgrade is best bought when the mountain is full. A strong one is best bought early.
- But the gap between the best and worst moment was small, 2% to 9%. So the rule makes a choice exist. It does not yet make the choice matter.

**Where Claude still differs from the brief**

1. **The rule may teach "sit full and buy only small things".** That is the "feed until full, then build" habit the brief itself warns about. The simulator's always-hold player will show it.
2. **Building makes the mountain less full at once**, so a stronger mountain could feel slower. The brief flags this too. If it shows, building should carry the stored Heat's share over.
3. **One currency or two.** The brief suggests merging Ash and Magma if players can't say how they differ. With Ash for diggers and Magma for the tree, Claude would keep both for the test.

**The reviewer's answer to these three points (later the same day): they withdrew the fuller-burns-better rule as the starting point.** Their own sums agree with ours, and add two worse findings: buying a "+50%" upgrade at 800 of 1,000 Heat makes Heat a second fall by 16%, and building a bigger mountain cuts it by a third even if building is free. So the plan is now:

- **Start plain.** Fuel sets how fast Heat comes in. The mountain's materials set how much it can hold. Eruptions open what was impossible before. Getting hotter is what the player sees for playing well, not a formula to manage.
- **Step 1 compares three rules, set to the same pace first:** plain; fuller burns better; and each material multiplying the fire (the rule in Part 2). If plain does about as well, plain wins.
- **A new thing to measure:** how long a purchase stays useful before the next eruption takes it. A purchase that cannot pay for itself before the reset is a trap.

Claude agrees with all of it, with one warning each way. The plain rule is where our first Long Walk sum went flat between new kinds, so "longest time with nothing worth buying" has to be watched. The material rule is where the mountain took over in the first run, so "how much of the progress comes from building" has to be watched too.

**One thing the brief raises that is only Marz's call:** a complete 3 to 4 hour game at about $4.99, and 6 to 8 hours at $6.99 only if later scales bring new decisions. It matches our own genre research (most paid idlers sell at $3 to $7 for 3 to 6 hours). Nothing in this proposal depends on it.

## What Marz decides

1. **Go ahead with step 1?** Claude recommends yes. The outside reviewer now recommends the same test.
2. **What is the first thing in: hay or chickens?** The brief keeps chickens, then cows and barns. Claude recommends hay first, because Marz disliked chickens making Heat and liked hay. Either works for the test.
3. **Are small eruptions gone for this test?** Claude and the brief both say yes.
4. **Length and price.** Not needed now. The brief's suggestion is above.

## Marz's playthrough, and where it stopped

Build 40ae0df, on a PC, 2026-12-28: finished in 113:25 of play, 14 eruptions, 8 of 8 broken. The simulated player closest to Marz took 116 minutes. Marz then put the game on indefinite hold (Decision Log, 2026-12-28).

**What Marz said while playing**
- "also feels kinda bad that it get's "full" the point of incremental/idle game sis to grow while im away."
- "not clear to me if skipping sending someting and going to the next thing "making a mountain vs making 6 towns" means i dont make the other towns and end up with less heat?"
- "for somereason the graphics of the game quality went down like to 480p seemingly"

**What the game log showed**
- About 154 of about 200 minutes away earned no Heat, because the walls were full.
- The balloon to the spy satellite took 52 minutes. The last five targets took 47 together.
- 6 of 14 eruptions broke nothing.
- The last tree branch was bought at 87:40. The game ended with 1,184 Magma and nothing to spend it on.

**Suggested by Claude, not approved and not built**
1. The village melts and builds by itself, also while the game is closed.
2. The Erupt button says what it will break, or how far short it is, and what it earns.
3. A smaller step to the spy satellite, and a simulator mark for the longest single mountain.
4. A Magma upgrade that can be bought again and again.
5. A sharper floor for the picture on PC (why it slows down late was never measured), fuel buttons that show the gain from switching, and a hint when digging is what's slow.

**Worth carrying to another incremental game** (Claude's reading, from one player)
- A storage limit that needs a click to raise turns time away into nothing. Let the limit grow by itself, or don't have one.
- Check the longest single stretch in the simulator, not only the total time. The total was right and the middle still dragged.
- Every currency needs something to buy until the end.
