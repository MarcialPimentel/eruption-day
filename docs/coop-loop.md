# Playing the coop test

About 10 to 15 minutes. It stops when you break the lost space glove. It isn't online: it's one file on this PC, with its own save, and the live game is unchanged.

## Open it

Double-click `play/eruption-day-coop.html`. If it isn't there, run `npm run new:coop` first.

## What to do

1. You start with 10 Ash. Buy a **coop**.
2. Chickens pile up by themselves. The pile never fills.
3. Press **Erupt!** whenever you like. The button says how much Ash comes back and how high it goes.
4. Spend the Ash on more coops, or save up for a machine:
   - **Corn feeder:** all your animals come twice as fast.
   - **Bellows:** eruptions go twice as high.
   - **Ash sieve:** everything gives twice the Ash.
5. Breaking things in the sky pays extra Ash and opens new things to buy: machines, goats, cows.

Hold a button to keep buying. It saves by itself.

## What to notice

- Did you want to keep going?
- Did buying feel worth it, and did you ever stop to choose?
- Did you ever hold off erupting to reach something?
- Was there enough to do while the pile grew?

At the end, press **Copy the run log** and paste it to Claude. Before the end, press **Test**, then **Copy the run log**.

**Test** also has speed (×2, ×4, ×8), moments to jump to, and every number live.

## How the simulator played it

`npm run sim:coop` plays it with pretend players. These are not people, so the times are a guide.

| Player | Time to finish |
|---|---|
| Thinks about what to buy and when to erupt | 11.6 min |
| Buys one coop, then nothing | About 22 days. The kite takes 4 minutes and the clouds 26 |
| Only coops, pens and barns, no machines | Not within 90 minutes |
| Never buys a feeder | 53.8 min |
| Never buys bellows, or never a sieve | About 21 min |
| Never buys goats, or never cows | 13.8 min |
| Erupts every 5 seconds | 19.1 min |
| Erupts every 20 or 60 seconds | 15.1 and 17.1 min |
| Erupts every 3 minutes | 21.1 min |

The feeder matters far more than anything else, so it may feel like the obvious buy. That's something to watch for.

A hidden-browser run of the real page, at 12 times speed, took 15.7 minutes of game time.
