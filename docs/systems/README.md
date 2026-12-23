# The systems page

An interactive reference for how Eruption Day's systems work: https://claude.ai/artifact/VYg8SaG68cF8keJ9zK6WXZ (private to Marz).

It runs the game's own rules (`src/core/rules.ts`), numbers (`src/data/tuning.json`), simulator report and pretend player's hand speeds, so those can't drift from the game.

## In every PR that changes a system

1. Update the words in `page.html`, and `notes.json` for open calls, open questions and what changed (with the PR number).
2. A new group of numbers needs a place: add its name to a section's `data-groups`. `npm run systems:check` fails until you do, and CI runs it.
3. `npm run systems` writes `systems-page/index.html`. Open it and check the section you changed.

## Republishing

The Studio Head session republishes `systems-page/index.html` to the same link when a PR is ready to play, and again when it merges. Other sessions only update the files here.
