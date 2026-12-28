# Fuel, not a factory: where Heat comes from

_Written 2026-12-27 by Claude for Marz. A design proposal with pictures. Nothing here is built or decided, and it changes no code, rule or number. Marz's words are in quotes, typos and all._

## What Marz asked for

Note 10, 2026-12-27:

> for eruption day: im interested in the design and how we can rework the heat thematically. I hate that it's chickens that make heat. We can be more creative. Maybe it's someting like seeing the chickensna things going into the volcano to create the heat. Like walking up the mountian for example. This kinda breaks down when it's whole villages but we cant just be putting chickens in so maybe we suspend disbeleif a little bit. The idea should be the wacky "we are putting a mountain into the volcano to make it blow up more" which is better than "we are making galxies to make villages to make coops to burn more chickens.

Note 9, 2026-12-27, after finishing the game (124:46, 32 eruptions, 4 Big Ones):

> I like the progression for the most part, i liked our approach with the materials. I like the idea of having to make the volcano bigger as a dump to progress, and i did kind of like the digging. The digging did kind of matter because after the big ones there was a need to build up. so maybe we extend how much a volcano can grow per level of material. I do miss the other verison that had us go all the way to putting galaxies and things into the volcano. I also dont like the "chickens are the main thing we are putting into the volcano for heat". I dont know how else we show things going into the volcano though. Maybe the idea could be we're throwing things into the volcano to make the heat? because right now thematically it's prtty weak. but if it was players putting things into the volcano to grow the heatand we see the stuff going in that's a littler better. So like cards of things going in. An earlier version also has a simple system of "animals need hay to be grown" which is an interaction tat made sense, just didnt fit at the moment. all these are things to think about for game design. I do think this was the best with a mix of things for players to do, a magma tree, ash doing something, new currencies and resources which is cool.

**How I read "cards of things going in":** a picture of each thing as it goes in, so you can see what the volcano is eating. Not cards as a game system, which stays ruled out.

**The heart of it:** the thing you put in gets bigger and sillier, and it is the fuel itself. Today a city makes towns, which make villages, and so on down to chickens, and only chickens make Heat.

## The recommendation

**Decided, 2026-12-27:** Marz picked version A ("do eruption long walk"). 2A, 3A and 4B were decided by the Studio Head as proxy, and Marz can veto them. See the Decision Log.

**Build version A, "The long walk".** Everything walks up the mountain on its own legs and into the crater: chickens, then cows, then barns, villages, towns, and a mountain. What burns makes Heat. What hasn't burned yet is what the eruption throws.

Why A:

- It is Marz's own picture: things seen walking up and going in, ending in "we are putting a mountain into the volcano".
- It is the smallest build of the three, and it keeps materials, digging, courses, the forge, Ash, the Big One and the Magma tree as they are.
- It gives courses a second job (a bigger mountain has a longer road), which answers "the idea of having to make the volcano bigger as a dump to progress".
- With no chain, time away earns exactly its minutes. In Marz's run, 33 minutes away got further than the hour of play before it, and slowing that is already agreed (Decision Log, 2026-12-27). Here it comes with the rules.

Its weak points, plainly:

- **The chain is gone, and the chain was the number going up.** In my rough sum, lines alone go flat between one new kind and the next. The fix (every course lengthens the road) holds in the sum, but only the real simulator can say so.
- Marz liked "something feeding itno something feeding into something". A keeps that as fire, not as making: small things light bigger things. It may feel less like Swarm Simulator.
- Old kinds stop mattering. By the barns, chickens are kindling and little else.

Two pieces come from the studio lead's idea, where it works: what you break falls down and walks in once, and from the Moon up, what you break is the next fuel ([the test of that idea](#the-idea-what-you-break-becomes-your-fuel)).

**The pictures below are mock-ups, not screenshots.** They are drawings in the game's woodcut colours and cut capitals, seen from the side so the road reads at a glance. Every number in them is made up. The game would still draw the mountain as it does now.

**From the library:**
- _Factory_, for many moving items on screen cheaply: one instanced mesh for each kind of thing, which is how the game already draws its heaps.
- _Architecture Effects_, for moving every piece from one time value on the graphics card. It is the fallback if walkers ever cost too much.
- _Gameplay loops_, for naming the loops. In A the small loop is Management (keep the road moving: the slowest of supply, the crater and the fire is always in view), the big loop is Simulator (erupt, Ash, build, the Big One, Magma), and Heat is the currency between them.
- Nothing else there fits.

---

## Version A: The long walk (recommended)

| PC | Phone |
|---|---|
| ![Version A on a PC: chickens, cows, barns, a village and a mountain walk up a switchback road into the crater](fuel-rework/a-pc.jpg) | ![Version A on a phone](fuel-rework/a-phone.jpg) |

**In five lines**

1. Each kind of thing is a **line** that walks up the road and into the crater by itself. Heat makes a line longer.
2. In the crater, things **burn into Heat**. Small things burn in a moment. Big things burn slowly and are worth far more.
3. **Small lights big.** After an eruption the fire is out. Chickens relight it, then the cows catch, then the barns. A thing that can't catch yet waits in the crater.
4. **Erupt throws whatever hasn't burned yet**, with the Heat the walls hold behind it. It is today's sum: what went in, times the pressure.
5. Every **course** you build makes the road longer, so every line sends more.

### 1. What goes in, and how it gets there

One joke carries all of it: **everything grows legs and walks itself in.** Nobody carries anything.

| Step | How it gets up | Why it's funny |
|---|---|---|
| Chicken | Waddles, nose to tail | The queue |
| Cow | Plods | It keeps stopping to look at the view |
| Barn | Stalks up on two long chicken legs | A barn has no business walking |
| Village | Shuffles on a hundred small feet, palm trees swaying | The huts are still lived in |
| Town | The same, and it takes the whole road | Everything behind it has to wait |
| Mountain | On six thick legs. Too big for the road, so it climbs the outside and goes in point first | The crater stretches round it like a snake eating an egg |
| _Later:_ Moon, planet, star, galaxy | The Moon on stilts, a planet rolling itself uphill, a star on tiptoe (the only thing that arrives already red), a galaxy poured in like water down a drain | See "Going on to galaxies" |

The first build would use the first six, one for each row the game has today. The camera already pulls back as the volcano grows from sandcastle to giant, so a mountain meets a volcano of its own size.

### 2. What makes more of each thing

Nothing makes the thing below it any more. Three things make more:

- **Heat lengthens a line.** Same prices as today's rows, rising 12% each time.
- **Every course lengthens the road,** so every line sends about a fifth more. Digging and building become what makes the number climb between one new kind and the next.
- **The Magma tree,** as today, under new names (Hot hens becomes Dry tinder, and so on).

**A rough sum of the first 15 minutes.** Today's prices; a cow worth 15 chickens of Heat, a barn 400; the buyer takes the best bargain it can afford; each kind opens when today's simulator says its break comes.

| Minute | New | Lines (chicken, cow, barn) | Heat a second | The same sum, no help from courses | Today's chain, same sum |
|---|---|---|---|---|---|
| 1 | Cows (from 0:24) | 3, 1 | 19 | 19 | 17 |
| 2 | | 17, 17 | 303 | 257 | 30 |
| 5 | | 41, 40 | 979 | 593 | 421 |
| 7 | Barns (from 5:24) | 42, 41, 34 | 26.9K | 11.0K | 1.2K |
| 10 | | 48, 49, 48 | 51.8K | 16.7K | 5.1K |
| 12 | | 55, 55, 54 | 71.9K | 18.3K | 14.2K |
| 15 | | 61, 61, 60 | 109.8K | 20.4K | 47.4K |

**And a later stage, towns to the mountain:**

| Minute | New | Heat a second | No help from courses |
|---|---|---|---|
| 30 | | 20.8M | 646K |
| 40 | Towns (at 34) | 2.1B | 18.3M |
| 50 | | 7.3B | 22.7M |
| 60 | Mountains (at 52) | 845B | 728M |

What the sum says:

- **Without the road getting longer, it fails.** From minute 10 to 15 Heat a second rises by a fifth, and near the end there are three minutes with nothing worth buying. That is a long stretch with nothing to do.
- **With it, it holds.** There are 182 purchases in the first 15 minutes, and the longest wait for one, in the whole 90 minutes, is about a minute.
- **It is a different shape from today.** A leaps when a new kind arrives and climbs steadily between. Today's chain is slow early and runs away late.
- By minute 60 A is far hotter than today, so "a fifth for each course" is too much late on.

**How far to trust it:** it is a throwaway sum ([sum.mjs](fuel-rework/sum.mjs), [sum-chain.mjs](fuel-rework/sum-chain.mjs)), not the game's simulator. It has no eruptions, forge, Ash or tree, and it borrows today's break times. It shows the shape. The real numbers are the first slice's job.

### 3. The choice

- **Now, or let the fire climb?** Straight after an eruption only chickens are burning. Erupt again at once and there is little Heat behind it. Wait, and the fire climbs kind by kind. It is today's hidden rule ("the mountain gathers itself", 45 seconds on sand), but now you watch it happen.
- **Burn it or throw it.** A thing gives Heat by burning and height by being thrown, never both. A mountain that has just gone in is a huge throw or a long burn.
- **The gate** (opens later, with the forge). Shut it and the road backs up down the mountain. Open it and the whole queue goes in at once, unburned: a much bigger throw. While it's shut, the fire gets nothing and starts to die down. One switch, and the cost of holding too long is on screen.
- **Heat:** longer lines, the forge, or held as pressure. As today, with the tuning already agreed.

### 4. What happens to today's things

| Today | In A |
|---|---|
| Chickens that fit the crater ride the eruption | Whatever hasn't burned rides it. In the first minute that is still chickens. Later it is villages in the air |
| Stoking by hand | Blowing on the fire: a little Heat, as now, and it counts towards the next kind catching |
| Forging | Unchanged |
| Materials, digging, diggers, courses | Unchanged, and courses also lengthen the road |
| The crater and the walls | Same meaning. When the crater is full, the road backs up by itself: the mountain is too small a dump, and you can see it |
| Ash, hot rocks, the Big One, the Magma tree | Unchanged. The Big One throws every line, as it throws every row now |
| A click hurries an eruption, but never one that breaks something | Unchanged |
| Nothing says a break is near | Unchanged. The bar, and the fire, are all there is |

### 5. Rules, saves and size

- **Rules that change:** rows stop making the row under them and become lines. New: how long each thing burns, how many of one kind light the next, what is in the crater, and the gate. An eruption takes what is in the crater, not chickens from a pile. Time away becomes a plain sum.
- **Saved games:** built as a new version at its own address with its own save, like every version so far. `/grow` and its saves stay exactly as they are. The new one starts from a fresh sandcastle. I'd not carry a `/grow` save over: the numbers no longer mean the same.
- **Size: medium.** About 12 files and 5 to 6 days. Most of it is `rules.ts` (about half rewritten), `numbers.json`, the simulator's players, `scene.ts` (the road and walkers), the shop sheet, the Erupt card, the first steps, two new shapes (cow, legs) and tests.
- **First slice, about 2 days:** rules and simulator only, six kinds, no gate, no page. It answers the one question that could sink A (does it still climb?) before anything is drawn.

_(6, how it is drawn, is the same for all three: [below](#6-drawing-it-without-adding-lag).)_

### 7. Risks, and what a playtest must answer

- Does it still feel like an incremental with no chain? _Watch for: a minute where nothing is worth buying._
- Does the fire climbing read as something to time, or as a wait?
- Is a barn on legs funny the fiftieth time?
- Do old kinds feel pointless once new ones arrive?
- Did Marz ever shut the gate on purpose, and did it pay?

---

## Version B: Herds

| PC | Phone |
|---|---|
| ![Version B on a PC: pens of chickens, cows, barns and villages at the foot of the volcano, and a stampede of cows going up](fuel-rework/b-pc.jpg) | ![Version B on a phone](fuel-rework/b-phone.jpg) |

**In four lines**

1. Each kind is a **herd in a pen** at the foot. A herd doubles by itself until its pen is full. Heat buys a bigger pen.
2. When a pen is full, **the extra walks up by itself.** That is the steady Heat, and what you earn while away.
3. Press **Send** and the herd stampedes up at once. The pen starts again from a pair.
4. Things burn in the crater, and an eruption throws what hasn't burned, as in A. There is no kindling and no gate.

**1. What goes in:** the same ladder and the same legs as A. Villages have little villages. Mountains start as molehills.

**2. What makes more:** each kind makes more of itself. Kept full, a pen earns what a line earns in A, so the table above is B's table too, and B needs the same help from courses. The new sum is what a wave costs:

| 300 cows, doubling every 7 seconds | You get now | You lose while the pen refills |
|---|---|---|
| Leave it full | Nothing extra | Nothing: about 30 cows a second keep walking in |
| Send half | 150 cows at once | About 210 cows, over 7 seconds |
| Send all but a pair | 298 cows at once | About 1,500 cows, over about 50 seconds |

A wave always loses Heat. It pays only as something big for the eruption to throw.

**3. The choice:** when to send, and how much. It is a hands-on rhythm: fatten, stampede, erupt.

**4. Today's things:** as in A. Sending becomes the main job for the hands, beside stoking and digging.

**5. Rules, saves, size:** A's changes, plus a herd that grows and a Send button, minus kindling and the gate. Own address and save. **Medium to large:** about 14 files and 7 to 9 days. The pens are close to how the game draws its heaps now.

**7. Risks:**
- The choice may have one right answer once learned: send half, just before you erupt. Then it is a chore, not a decision.
- Sending everything by mistake sets you back a minute. That may feel like a trap.
- "Animals need hay" fits here best, and it is one more thing to manage.

_A playtest must answer: after ten minutes, is Send still a choice?_

---

## Version C: What falls is fuel

| PC | Phone |
|---|---|
| ![Version C on a PC: a plane has just been broken and planes rain into the crater while seagulls, kites and clouds walk up the road](fuel-rework/c-pc.jpg) | ![Version C on a phone](fuel-rework/c-phone.jpg) |

This is the studio lead's idea taken all the way: the sky is the only larder.

**In four lines**

1. You start with the island's own chickens, shooed in by hand.
2. **What you break falls, and keeps coming.** Break the seagull and seagulls walk in from then on. Then kites, clouds, planes, the Moon.
3. **Eruptions make more.** Every eruption knocks down more of everything it reaches.
4. Things burn, and an eruption throws what hasn't burned, as in A. There are no rows to buy.

**1. What goes in:** the sky list. Clouds on little legs and planes nose-first are funny. The start is not: see the test below.

**2. What makes more:** eruptions, and nothing else. A rough picture of minutes 5 to 15, erupting once a minute, each one adding about 8% to every line (the 1.0K is a made-up start, and so is the 8%):

| Minute | Heat a second | What there is to do |
|---|---|---|
| 5 | 1.0K | Erupt. Dig. Wait for the next eruption |
| 10 | 1.5K | The same |
| 14 | 2.0K, then about 40K when the clouds break | The same |

It climbs, but only in steps you set off, with nothing to buy between them. This is the "there's just notihng for me to do right now" problem coming back. Heat would also lose the main thing it is spent on, when Heat is already never short.

**3. The choice:** when to erupt, and how hard. Little else.

**4. Today's things:** the living rows go altogether. Stoking becomes shooing chickens in. Forge, digging, courses, Ash and the tree stay.

**5. Rules, saves, size:** the living chain is removed, and the sky list is rewritten so each thing is a fuel. Own address and save. **Large:** about 18 files and 10 to 14 days, most of it new art for things falling and landing.

**7. Risks:**
- Erupting as often as possible is the whole plan. Marz played the one-chain version that way and called it aimless.
- It loses the village and the mountain, which are the things Marz named.

_A playtest must answer: is there anything to do between eruptions?_

---

## The idea: what you break becomes your fuel

Not a decision. Tested against today's sky list:

| You break | As the next fuel | Verdict |
|---|---|---|
| Dragonfly, seagull, kite | Smaller than a chicken, and no sillier | **Breaks.** The ladder starts by going down |
| Clouds | Clouds walking in on little legs | Works, and it's funny |
| Plane | "You broke the plane, now planes go in" | Works. But why are there more planes? It needs one more joke (they come to look for the first one) |
| The sky's edge | It isn't a thing | **Breaks.** It would need replacing |
| Space station | Fine | Works |
| The Moon, a comet | Moon rock, comets | **Works best.** One break gives a huge heap of pieces, and it is plainly bigger and sillier |
| Jupiter | It ends the game | Never used |

**Verdict: it works from the Moon up, and as a one-off at every break. It breaks as the only source of fuel.**

- **Where it works:** it ties the sky list to the fuel, it makes each break change what you see within seconds, and above the Moon the two lists are the same list anyway.
- **Where it breaks:** below the Moon the sky is small things, so it would replace "a village, then a mountain" with "a kite, then a cloud". One broken thing does not explain an endless supply. And with no rows to buy, there is nothing to do between eruptions.

**So A borrows two pieces of it:**

1. **The wreck.** Whatever you break falls onto the slope, gets up and walks in, once. It is a lump of Heat and a big throw, and you see it. Every break means something at once.
2. **From the Moon up, what you break is the next line.** That is also the road to galaxies.

## How each version treats Marz's other notes

| Note | A | B | C |
|---|---|---|---|
| "animals need hay to be grown" | Left out at first. Later it could be what a line needs to keep walking | Fits best: herds only double while there is hay, cut by hand at the foot | No place for it |
| More courses for each material | Helps most here: each course is also more road. It is a number change (10 a material today) and can go in the tuning PR either way | Same as A | Only the crater and walls, as today |
| Going on to galaxies | The ladder carries on from the sky: Moon, planet, star, galaxy. It needs more sky, more materials and more hours, which is the way to the 6 to 8 hour aim | Same as A | The sky list is the ladder, so it must grow first |

## 6. Drawing it without adding lag

The same for every version. Many things on the road must cost almost nothing.

- **One instanced mesh for each kind.** The game already makes one for each row, for its heaps. Walkers reuse them, so the kinds add no draw calls.
- **One shared pair of legs** for everything, at every size: one more mesh. **One road:** one more, rebuilt only when a course goes on.
- **A fixed cap.** At most 48 walkers of a kind on a laptop and 20 on a phone, and only the three or four newest kinds walk. Older kinds become a thin moving band with a count. That is about 200 things at most, against limits of 1,500 on a laptop and 600 on a phone.
- **The real number is a label** beside the road, as the heaps have now. The walkers show the rate until the cap; the label shows the rest.
- **One time value moves everything.** Walker number _i_ stands at a place worked out from the clock and _i_, along a table of about 40 points made when the mountain changes. No walker remembers anything, and nothing new is made each frame.
- **Stepped movement.** The woodcut rule is that figures change pose a few times a second and only the camera is smooth. So walkers move 8 times a second, not 60. It is the look, and it is cheap.
- **Big things are single things.** A town or a mountain is one walker, three at once at most.
- **If it still costs too much:** move the walk into the shader, each walker carrying one number and the clock doing the rest.
- **Before any of it:** find the lag Marz already saw after a long time open ([issue 52](https://github.com/MarcialPimentel/eruption-day/issues/52)), so walkers aren't blamed for it. The drawing budget check would get a row for the busiest road.

## What stays true in every version

Show, don't tell. No message that a milestone is near. The woodcut look. On a phone the volcano has most of the screen. Not ten systems at the start: one line and one button, as now. No flinging as the main play, and no cards as a game system. A click never sets off an eruption that breaks something.

## Marz decides

Answer like "1A, 2A, 3A, 4B".

1. **Which version?**
   - **A. The long walk** (recommended): lines that walk in, small lights big.
   - B. Herds: pens that breed, and waves you send.
   - C. What falls is fuel: the sky is the only larder.
   - D. None. Keep the rules and only change the picture.
2. **The ladder.**
   - **A. Chicken, cow, barn, village, town, mountain, then the sky** (recommended).
   - B. Everything from the sky list.
   - C. Today's names (chicken, coop, farm, village, town, city), walking in.
3. **What you break.**
   - **A. It falls and walks in once, and from the Moon up it is the next fuel** (recommended).
   - B. Nothing falls, as today.
   - C. It is the only fuel (this is version C).
4. **The gate** (only if 1A).
   - A. In from the start.
   - **B. Opens with the forge, at the plane** (recommended): one thing at a time.
   - C. Leave it out.

If Marz picks 1A, the next step is the two-day slice: rules and simulator, no page.
