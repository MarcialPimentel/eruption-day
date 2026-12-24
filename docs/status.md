# Eruption Day: status

Short on purpose (studio standard 5). Decisions live in the GDD Decision Log; pending calls live in the open PRs.

## Milestone

**[Sandbox](https://github.com/MarcialPimentel/eruption-day/milestone/2), then a redesign for Steam.** The sandbox game runs from an empty island to Neptune in plain shapes; [how to test it](test-bed.md). Marz finished it on 2026-12-23 in 48:07, and again in 93:30, and said it "needs a lot of work".

The aim is now a Steam game worth $10, ending with an eruption that crosses the universe and blows up the volcano (Decision Log, 2026-12-23). [The GDD](GDD.md) holds a redesign on paper to get there. It is a proposal: Marz hasn't accepted it, and no code or numbers have changed.

Next: Marz reads the redesign and settles its conflicts with earlier decisions. Then the rules and simulator are extended (step 0), then about an hour of the new core is built in the sandbox for Marz to play (step 1). Art direction comes after that.

## Steam checklist

Steam became the aim on 2026-12-23. Nothing is scored yet: the first `/steam-checker` run belongs after step 1 of the GDD's build order. No dates have been given.

| Item | State | Blocked by |
|---|---|---|
| Core loop and mechanics | Redesign on paper | Marz's read of the GDD |
| Content and longevity | 30 to 90 minutes today; the proposal is 8 to 10 hours | The redesign being accepted and built |
| Game feel and feedback | Sandbox only | Art direction |
| Balance and difficulty | Simulator covers today's game only | Step 0 |
| Art and visual cohesion | Plain shapes | Art direction, a later stage |
| Audio | Not started | Art direction |
| UI, onboarding, tutorial | Not started | Build 1 |
| Tech and code quality | Not scored | First `/steam-checker` run |
| Stability and performance | Not scored; no saves built for a long game | Step 3 |
| Steam and platform: desktop build, settings, Steam Deck, achievements, cloud saves | Not started. The game is a browser game today | Marz's call on keeping the web stack (GDD, conflict 2) |
| Store text, capsules, trailer | Not started | Art direction |
| Steamworks app and fee | Not started | Marz, by letter |
| Name check | Light search only | Before any store page |
| Price and release date | Not set | Marz, by letter |

## Waivers

None.

## Needs a special playtest

None.

## Open PRs

https://github.com/MarcialPimentel/eruption-day/pulls
