# Playing the one-chain version

One long chain, from a chicken to a black hole. It takes days of short visits, and it keeps growing while it's closed. [Why it's built this way](incremental-direction.md).

## Open it

- **Online:** https://eruption.marz.gg. https://eruption.marz.gg/chain opens the same game with the same save.
- **Without the internet:** double-click `play/eruption-day-chain.html`, after `npm run new`. This copy has the **Test** button.
- It has its own save. Your games in the other versions aren't touched.

## What to do

1. Buy chickens. They warm the mountain, and Heat is what you spend. **Buy** always gets as many as you can pay for.
2. When the bar at the top is full, press **Erupt!**. Everything goes up, the seagull is hit, and a **Coop** opens. A click or tap on the volcano hurries an eruption, unless it is breaking something.
3. Coops make chickens. Farms make coops. Every row makes the row under it, by itself. A row costs Heat and some of the row under it, and its price never goes up.
4. **×2** makes one row twice as fast until you erupt.
5. After an eruption you start again with 9 of the lowest row in the list, plus whatever you've kept.
6. Ash is never lost. It buys two gifts, and both last. **Breed** makes a row faster from now on. **Keep** means some of that row is still there after every eruption.
7. After four rows, each new one packs the lowest into the pile in the middle, as a step with its own things on it. The count over the pile is the row on top. It still runs. You just don't have to buy it any more.
8. Close it whenever you like. When you come back it says what grew.

## What to notice

- Did you want to open it again later the same day?
- When did you choose to erupt early for Ash, and when did you wait to break something?
- Breed or Keep: did one feel like the obvious pick every time?
- After the first hour, there should be an eruption worth having about every 10 to 20 minutes. Was there? Did you want to press it, or did it feel like losing your things?

At any point, press **Feedback**. **Copy my game log** in there copies every choice you've made (the last 800), with the time played: paste it to Claude.

## The Test button

Online it's in the [test scene](test-bed.md), with a save of its own. Every number is live. **Jump to** opens any moment, **Away 8 hours** lets a night pass, **×100** hurries the clock, and **Every shape** lines up all 14 rows. While `npm run dev` runs, open `/?test` and **Save to game** writes your numbers into `src/next/chain/numbers.json`. Online and in the packed copy, use **Copy changes** and paste them to Claude.

## What's a stand-in

The shapes from Town to Black hole, and the five furthest things in the sky, are plain ones in the game's own colours. They wait for proper art until the version has been played.
