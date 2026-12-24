# Playing the coop test

About 20 to 30 minutes, ending when you break the spy satellite. It isn't online: it's one file on this PC with its own save, and the live game is unchanged. Why it works this way: [direction.md](direction.md).

## Open it

Double-click `play/eruption-day-direction.html`. If it isn't there, run `npm run new:coop` first. The older, shorter `eruption-day-coop.html` was the first try at this loop.

## What to do

1. You start with 10 Ash. Buy a **coop**. Chickens pile up by themselves, and the pile never fills.
2. Press **Erupt!** whenever you like. Ash comes back. Buy more coops.
3. Break the seagull and two people join you. Use **−** and **+** to choose who herds and who digs. Stone from digging buys **Machines**.
4. After the kite, each time you double your best height you get a **Magma**. Spend it in **Mountain**.
5. After the clouds, people can **stoke**, which makes the next eruption go higher.

An orange diamond on a tab means you can buy something there. Hold a button to keep pressing it. It saves by itself.

## What to notice

- Did you move people around because you wanted to, or set them once and forget?
- Did you ever hold off erupting, and what for?
- Did your Magma pick change how you played?

At the end, press **Copy the run log** and paste it to Claude. Before the end, press **Test**, then **Copy the run log**. **Test** also has speed, moments to jump to, and every number live.

`npm run sim:coop` plays it with pretend players; `npx tsx sim/coop/tune.ts` looks for better numbers and only prints them.
