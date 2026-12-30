# First risks: hoarding, and crowds on a phone

_Tested 2026-12-23, before any game code. The tests are in [`research/first-risks`](../../research/first-risks/README.md). Many numbers behind the hoarding answer are guesses, because the GDD doesn't set them yet._

## The answers

### Does hoarding beat feeding the volcano?

**Yes, once the village has been built up.** Hoarding from year 1 loses badly: with no eruptions there is no Ash, so the village never grows. The winning way is to feed for the first years, build, then stop feeding and save everything for the last year.

- **Over 20 years it wins by a lot.** Build up, then hoard reaches about 267,000 m. The best steady balance reaches 88,000 m, and feeding everything 16,000 m. The best line the search found reaches 356,000 m, and feeds next to nothing in 8 of the 19 years before the finale. Those would be 8 dull Eruption Days.
- **Over 5 years it wins by a little:** 744 m against 630 m. The best line still feeds in three of the first four years.
- **Changing the uncertain numbers didn't flip it.** Hoarding stayed ahead in all 17 variations, at both lengths.

### Which fix works?

**None of the GDD's fixes works at both 5 and 20 years.** Thirteen single fixes and mixes were tried first, then 60 blends of scoring, housing and upkeep at different strengths. None passed all three marks (listed below) at either length.

- **The closest for 20 years** is three changes together: score all years added up, kept animals eat corn, and half of kept corn rots. The best line then erupts every year and feeds about 92% on average. It still has one interesting stretch, where it saves for two or three years to reach the next animal.
- **That same mix hurts short runs.** At 5, 8 and 10 years, feeding everything becomes the best or practically the best play, so there is nothing to decide.
- **Minimum height did almost nothing.** Losing new land costs too little to matter. Rising building costs made hoarding relatively stronger at 5 years, and didn't stop it at 20.

**A shorter run helps more simply.** Hoarding gets stronger the longer the run is. With the rules as written, the best 8-year line erupts every year, and the best 10-year line has one quiet year. Both keep a real choice about what to feed. Hoarding styles still lead the simple feeding styles there, by 12% and 51%, so this softens the problem and doesn't remove it. It would also shorten the 40–60 minute run that the GDD already worries about.

### Can a phone draw the crowd?

**Not known yet: it needs your phone.** The early signs are good. On this PC, 20,000 people stampeded at a steady 60 frames a second, even with the processor slowed to a sixth of its speed. But this PC has a strong graphics card (an RTX 3060), and slowing the processor doesn't slow the graphics card. A phone's graphics chip is the part that is still untested.

One useful thing is already clear. Letting the graphics chip move the people costs the processor about 1 ms however big the crowd is. Letting the processor move them costs about 13 ms for 20,000 at one-sixth speed, most of the 16.7 ms a frame allows. The game should use the first way for big crowds.

![The stampede with 5,000 people](../../research/first-risks/results/crowd-stampede.png)

## Try it on your phone

1. Put the phone on the same Wi-Fi as this PC. Turn off its battery saver, and set its screen to stay on for at least 2 minutes.
2. On the PC, open PowerShell, paste the command from the pull request, and press Enter. If Windows asks about network access, click **Allow**.
3. It prints a line starting with **Network:** and an address such as `http://192.168.1.20:5173/`. Type that address into the phone's browser.
4. Tap **Stampede**, drag the **People** slider, and see how it feels.
5. Tap **Run the full test**. Leave the phone alone for about 45 seconds.
6. Take a screenshot of the results. Then run it once more, because phones slow down when warm, and take a second one.
7. On the PC, press **Ctrl+C** in PowerShell to stop.

"Smooth" means 17.5 ms or less on average and 25 ms or less for the slowest 1 in 20 frames, which is about 60 frames a second.

## The numbers: hoarding

**How the ways of playing work.** Every one sends everything in the last year, and every one gets the same computer search to pick its purchases. That way they differ only in how they feed.

| Way of playing | What it does |
|---|---|
| Feed everything | Everything, every year |
| Balanced | The same share every year; the best of 25, 40, 50, 60 and 75% |
| Hoard from year 1 | Nothing until the last year |
| Build up, then hoard | Everything for some years, then nothing until the last. Added because hoarding from year 1 was too weak to be a fair test |
| Burst | Saves, then sends everything every few years; the best gap is picked |
| Best line found | A search that may feed any share (in quarters) of each thing each year |

**The three marks a fix had to pass**, set before any fix was run:

1. The best hoarding style scores at most 90% of the best feeding style ("hoarding vs feeding" is 0.90 or less).
2. Feeding everything scores at most 95% of the best line. Otherwise there's no choice to make.
3. The best line has few quiet years, meaning years that feed under 10% of what the village has: at most 1 in a 5-year run and 4 in a 20-year run.

Mark 1 is harsh on long runs with added-up scoring. There, the leading "hoarder" feeds for 18 years and saves for just one. The closest fix misses that mark (1.01) but passes the other two.

### Every fix, 5 years

| Rules | Feed everything | Balanced | Hoard from year 1 | Build up, then hoard | Burst | Best line found | Hoarding vs feeding | Quiet years in best line |
|---|---|---|---|---|---|---|---|---|
| Rules as written | 630 | 521 | 500 | 744 | 684 | 771 | 1.18 | 1 |
| Score = all years added up | 1,450 | 1,101 | 500 | 1,180 | 985 | 1,450 | 0.81 | 0 |
| Score = average of best 3 years | 403 | 306 | 167 | 360 | 328 | 403 | 0.89 | 0 |
| Housing limits (animals only) | 630 | 521 | 500 | 720 | 605 | 742 | 1.14 | 1 |
| Housing limits (animals and corn store) | 630 | 521 | 460 | 720 | 605 | 742 | 1.14 | 1 |
| Upkeep (kept animals eat corn) | 630 | 521 | 500 | 720 | 636 | 720 | 1.14 | 1 |
| Upkeep, and half of kept corn rots | 630 | 456 | 193 | 570 | 414 | 630 | 0.90 | 0 |
| Minimum height (miss it, no new land) | 630 | 528 | 500 | 744 | 684 | 771 | 1.18 | 1 |
| Rising building costs | 300 | 353 | 400 | 480 | 564 | 624 | 1.60 | 2 |
| Added-up score + housing limits (both) | 1,450 | 1,101 | 560 | 1,180 | 985 | 1,450 | 0.81 | 0 |
| Added-up score + upkeep | 1,450 | 1,094 | 500 | 1,180 | 980 | 1,450 | 0.81 | 0 |
| Added-up score + upkeep and rot | 1,450 | 998 | 193 | 1,030 | 724 | 1,450 | 0.71 | 0 |
| Housing limits (both) + upkeep and rot | 630 | 456 | 193 | 570 | 414 | 630 | 0.90 | 0 |
| Added-up score + rising costs | 850 | 720 | 400 | 786 | 740 | 856 | 0.92 | 0 |

### Every fix, 20 years

Scores under different scoring rules can't be compared with each other. Compare across a row, not down a column.

| Rules | Feed everything | Balanced | Hoard from year 1 | Build up, then hoard | Burst | Best line found | Hoarding vs feeding | Quiet years in best line |
|---|---|---|---|---|---|---|---|---|
| Rules as written | 16,313 | 87,660 | 2,000 | 267,281 | 147,600 | 356,438 | 3.05 | 8 |
| Score = all years added up | 108,716 | 194,822 | 2,000 | 306,438 | 178,885 | 381,026 | 1.57 | 8 |
| Score = average of best 3 years | 11,400 | 42,526 | 667 | 93,569 | 58,369 | 124,826 | 2.20 | 9 |
| Housing limits (animals only) | 16,313 | 47,561 | 2,000 | 116,779 | 100,560 | 116,779 | 2.46 | 10 |
| Housing limits (animals and corn store) | 16,313 | 71,498 | 76,800 | 85,425 | 88,594 | 89,438 | 1.24 | 2 |
| Upkeep (kept animals eat corn) | 16,313 | 63,814 | 2,000 | 130,950 | 86,231 | 244,853 | 2.05 | 9 |
| Upkeep, and half of kept corn rots | 16,313 | 24,956 | 199 | 50,059 | 32,738 | 68,513 | 2.01 | 6 |
| Minimum height (miss it, no new land) | 16,313 | 87,660 | 2,000 | 267,281 | 103,256 | 348,675 | 3.05 | 9 |
| Rising building costs | 14,063 | 77,464 | 1,600 | 184,669 | 98,426 | 271,631 | 2.38 | 5 |
| Added-up score + housing limits (both) | 108,716 | 175,975 | 155,000 | 201,902 | 182,405 | 220,073 | 1.15 | 1 |
| Added-up score + upkeep | 108,716 | 128,009 | 2,000 | 172,680 | 151,721 | 237,639 | 1.35 | 1 |
| Added-up score + upkeep and rot | 108,716 | 94,061 | 199 | 105,446 | 110,128 | 213,406 | 1.01 | 0 |
| Housing limits (both) + upkeep and rot | 16,313 | 23,243 | 199 | 33,563 | 33,188 | 36,668 | 1.44 | 4 |
| Added-up score + rising costs | 94,244 | 151,964 | 1,600 | 234,171 | 147,168 | 315,766 | 1.54 | 4 |

### In-between run lengths (full rules)

| Rules | Feed everything | Balanced | Hoard from year 1 | Build up, then hoard | Burst | Best line found | Hoarding vs feeding | Quiet years in best line |
|---|---|---|---|---|---|---|---|---|
| 8 years, rules as written | 3,870 | 3,065 | 800 | 4,350 | 2,156 | 5,824 | 1.12 | 0 |
| 8 years, added-up score + upkeep and rot | 8,676 | 4,699 | 199 | 5,894 | 2,274 | 8,676 | 0.68 | 0 |
| 10 years, rules as written | 8,438 | 7,623 | 1,000 | 12,713 | 5,903 | 17,928 | 1.51 | 1 |
| 10 years, added-up score + upkeep and rot | 23,196 | 13,529 | 199 | 18,309 | 5,210 | 23,271 | 0.79 | 0 |
| 12 years, rules as written | 9,000 | 24,150 | 1,200 | 39,420 | 12,928 | 53,329 | 1.63 | 1 |
| 12 years, added-up score + upkeep and rot | 40,259 | 29,341 | 199 | 38,391 | 12,551 | 46,223 | 0.95 | 0 |
| 15 years, rules as written | 9,750 | 49,388 | 1,500 | 105,638 | 45,450 | 135,120 | 2.14 | 4 |
| 15 years, added-up score + upkeep and rot | 65,601 | 52,483 | 199 | 63,004 | 39,272 | 108,227 | 0.96 | 0 |

### Uncertain numbers, rules as written

Above 1.00, hoarding wins. The two lava rows change nothing at 5 years, because the first playable has no lava land.

| What changed | 5 years: hoarding vs feeding | 20 years: hoarding vs feeding | 20 years: quiet years | 20 years: feed-everything vs best line |
|---|---|---|---|---|
| Animals breed half as fast | 1.14 | 3.15 | 8 | 0.05 |
| Animals breed twice as fast | 1.52 | 2.75 | 11 | 0.04 |
| Cows and elephants breed too | 1.18 | 2.53 | 8 | 0.04 |
| Newborns need half the corn | 1.26 | 3.24 | 9 | 0.02 |
| Newborns need twice the corn | 1.14 | 2.60 | 8 | 0.08 |
| Animal buildings deliver half | 1.14 | 2.81 | 8 | 0.04 |
| Animal buildings deliver double | 1.22 | 2.01 | 9 | 0.13 |
| Each meter pays half an Ash | 1.39 | 1.70 | 6 | 0.09 |
| Each meter pays 2 Ash | 1.33 | 3.82 | 12 | 0.03 |
| Smaller island (8 plots) | 1.46 | 2.62 | 8 | 0.03 |
| Bigger island (24 plots) | 1.18 | 3.12 | 10 | 0.05 |
| Lava adds no land | 1.18 | 3.15 | 8 | 0.03 |
| Lava adds 3 plots a year | 1.18 | 2.58 | 9 | 0.07 |
| Untended buildings make nothing | 1.47 | 2.94 | 7 | 0.05 |
| Tending makes no difference | 1.23 | 3.54 | 12 | 0.04 |
| Upgrades half as strong | 1.58 | 2.24 | 9 | 0.05 |
| Upgrades at double price | 1.58 | 2.14 | 8 | 0.05 |

### Uncertain numbers, with the closest 20-year fix

At 5 years, feeding everything was the best line in all 17 rows.

| What changed | 5 years: hoarding vs feeding | 20 years: hoarding vs feeding | 20 years: quiet years | 20 years: feed-everything vs best line |
|---|---|---|---|---|
| Animals breed half as fast | 0.69 | 0.97 | 0 | 0.52 |
| Animals breed twice as fast | 0.72 | 1.11 | 1 | 0.51 |
| Cows and elephants breed too | 0.71 | 1.02 | 1 | 0.49 |
| Newborns need half the corn | 0.73 | 1.10 | 1 | 0.50 |
| Newborns need twice the corn | 0.69 | 0.97 | 0 | 0.50 |
| Animal buildings deliver half | 0.69 | 0.96 | 1 | 0.73 |
| Animal buildings deliver double | 0.72 | 0.90 | 0 | 1.00 |
| Each meter pays half an Ash | 0.90 | 0.97 | 0 | 0.86 |
| Each meter pays 2 Ash | 0.85 | 1.17 | 1 | 0.43 |
| Smaller island (8 plots) | 0.81 | 0.96 | 1 | 0.51 |
| Bigger island (24 plots) | 0.71 | 0.96 | 0 | 0.80 |
| Lava adds no land | 0.71 | 0.96 | 1 | 0.60 |
| Lava adds 3 plots a year | 0.71 | 0.91 | 0 | 1.00 |
| Untended buildings make nothing | 0.76 | 0.96 | 0 | 0.55 |
| Tending makes no difference | 0.75 | 0.95 | 1 | 0.83 |
| Upgrades half as strong | 0.88 | 0.94 | 2 | 0.78 |
| Upgrades at double price | 0.87 | 0.98 | 0 | 0.60 |

**More rewarding keeping.** With added-up scoring, 36 blends of faster breeding, cheaper newborns and lighter upkeep were also tried. One passed at 5 years and a different one passed at 20. None passed at both, so tuning on that knife-edge isn't a plan.

**Luck.** Replaying the plans 500 times with harvests up to 25% better or worse, a hoarding style still won 95% of 5-year games and 99% of 20-year games under the rules as written.

## The numbers: crowd

Measured in headless Chrome at a phone-sized 780×1688 pixels, during the stampede, for about 1 second a row. Each person is 44 triangles. "Slow" is the slowest 1 in 20 frames.

**Renderer: NVIDIA GeForce RTX 3060 (a real graphics card, through Direct3D 11).** The screen rate caps the time between frames at 16.7 ms, so the last column shows the real cost.

| Processor slowed | Who moves the crowd | People | Time between frames, average / slow (ms) | Page's own work (ms) | Whole frame finished, average / slow (ms) |
|---|---|---|---|---|---|
| 1x | graphics chip | 20,000 | 16.7 / 16.8 | 0.3 | 4.7 / 7.2 |
| 1x | processor | 20,000 | 16.7 / 16.8 | 2.3 | 5.7 / 8.7 |
| 4x | graphics chip | 2,000 | 16.7 / 16.8 | 0.9 | 3.6 / 5.3 |
| 4x | graphics chip | 5,000 | 16.7 / 16.8 | 0.9 | 4.2 / 6.7 |
| 4x | graphics chip | 10,000 | 16.7 / 16.7 | 0.6 | 4.9 / 6.7 |
| 4x | graphics chip | 20,000 | 16.7 / 16.8 | 0.6 | 6.7 / 11.4 |
| 4x | processor | 2,000 | 16.7 / 16.8 | 1.8 | 2.9 / 3.5 |
| 4x | processor | 5,000 | 16.7 / 16.8 | 2.7 | 7.1 / 10.3 |
| 4x | processor | 10,000 | 16.7 / 16.8 | 4.6 | 7.3 / 8.6 |
| 4x | processor | 20,000 | 16.7 / 16.8 | 8.1 | 11.7 / 13.5 |
| 6x | graphics chip | 2,000 | 16.7 / 16.8 | 1.0 | 4.2 / 7.7 |
| 6x | graphics chip | 5,000 | 16.7 / 16.8 | 1.0 | 4.4 / 7.6 |
| 6x | graphics chip | 10,000 | 16.7 / 16.8 | 1.0 | 4.7 / 6.8 |
| 6x | graphics chip | 20,000 | 16.7 / 16.8 | 1.0 | 3.4 / 6.2 |
| 6x | processor | 2,000 | 16.7 / 16.8 | 2.8 | 6.2 / 9.1 |
| 6x | processor | 5,000 | 16.7 / 16.9 | 4.3 | 7.1 / 9.4 |
| 6x | processor | 10,000 | 16.7 / 16.8 | 7.6 | 8.2 / 9.7 |
| 6x | processor | 20,000 | 16.7 / 16.8 | 12.8 | 16.1 / 19.5 |

**Renderer: SwiftShader (software, no graphics chip).** This says nothing about a phone. It's here only so nobody mistakes such numbers for real ones later.

| Processor slowed | Who moves the crowd | People | Time between frames, average / slow (ms) | Page's own work (ms) | Whole frame finished, average / slow (ms) |
|---|---|---|---|---|---|
| 1x | graphics chip | 5,000 | 87.5 / 166.7 | 0.2 | 82.7 / 91.9 |
| 1x | processor | 5,000 | 90.9 / 100.2 | 0.9 | 93.8 / 97.6 |

## Assumptions

Where the GDD leaves a rule open, this is the reading used. All the numbers are in [`numbers.json`](../../research/first-risks/sim/numbers.json), each group marked GDD or guess.

- **Year order:** buy, grow, feed, erupt, collect Ash. New buildings produce in the year they're bought.
- **Tending:** each villager tends one building. Untended ones make half. Villagers go to the most valuable buildings first.
- **Animal buildings** also deliver animals each year: 10 chickens, 6 goats, 3 cows or 3 elephants.
- **Breeding:** each kept chicken adds 1 a year and each goat half of one. Cows and elephants don't breed, because the GDD's table doesn't say they do.
- **Corn as feed:** newborns eat corn kept from last year, 0.4 corn per point of size. Kept corn never spoils unless a fix says so.
- **Neighbors:** a coop paired with a farm makes 25% more. Goats are assumed to be placed away from corn. Real placement isn't modeled.
- **Kept cows** add 2% to crops each, up to double.
- **Land:** 12 plots to start. Over 20 years, each eruption adds one. Pastures and elephant yards take 2 plots. Buildings can be knocked down for free, with no refund.
- **Elephants** need a building the GDD doesn't list, so there's a 2,500 Ash yard. Their hauling and clearing isn't modeled.
- **Upgrades:** the first playable's six kinds, one level each over 5 years and 15 levels in all over 20. Each level costs three times the last.
- **Fix strengths:** a coop homes 20, a goat pen 12, and a pasture or yard 6; a farm stores 80 corn. Upkeep is 0.2 corn per point of size. The minimum height is half the record.

## What wasn't checked

- **A real phone.** No phone was used, and the page hasn't been opened over Wi-Fi.
- **Heat and battery.** The rows are 1 second each, so slowing down when warm wouldn't show.
- **The game's real look.** Final models, shadows, animation, several kinds of animal and effects will all cost more than these plain shapes.
- **Villagers as food, professions, gifts and space.** The GDD hasn't settled their rules. The 20-year best line only passes the 50,000 m villager milestone in its last eruption, too late to use it. A plan that aimed for it sooner could change the 20-year picture.
- **A perfect best line.** The search matched or beat every one of the 442,368 plans in a small 4-year game. For 20 years the best score is only the best found; three separate searches landed within 3% of each other under the rules as written, and within 11% in the worst case.
- **Whether it's fun.** The simulator finds what scores best, not what people enjoy or how they'd really play.
