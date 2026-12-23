# Eruption Day — notes for AI working sessions

Eruption Day (working title) is a mini city builder with incremental-style growth for desktop and phone browsers: a village spends each year growing things to feed its volcano, and the height of the eruption is the score.

## Before building anything

- **`docs/GDD.md` is the source of truth.** Read it before any design or code decision, and check every change against its design pillars. Record each decision in its Decision Log, with who decided and why, in the same PR.
- Only the Decision Log holds decisions. Everything else in the GDD, including every number, is a proposal to test.
- Where the game stands: `docs/status.md`.

## How Marz works

- Marz (the owner) designs and playtests; he doesn't write code. Claude writes all code, tests and docs.
- Act as a veteran game developer and designer: give honest critique, push back when an idea weakens a pillar, recommend an option, and let Marz make the final call.

## Workflow

- Outline → branch → build → test → PR with plain-language playtest steps → merge on Marz's "merge #N", or a Studio Head proxy merge that passes every check in `_runs/README.md` in the GameDev folder → merge only that PR.
- Never push to `main` directly.
- Any manual step for Marz gets click-by-click instructions in `docs/`.
- The repo is private. Making it public is Marz's call.

## Commands

Stack: TypeScript + Vite + three.js. Install, dev, test and build commands: to be set up in the first build.

## Studio standards checklist (from GameDev/CLAUDE.md)

1. Test scene from the first playable: live tuning panel, animation viewer, situation setup, save back, all numbers in data files, balance sim (`/test-scene`).
2. Its own look before the first playable (`/game-art-direction`); one theme file; no default dark theme.
3. In-game feedback button on every screen, from the first playtest build.
4. Players' names editable in place, never a gate, remembered. Applies once names show on screen (friends' flags).
5. Session memory: `/handoff` before archiving; decisions go in the GDD Decision Log; status goes in `docs/status.md`.
6. An introduction for new players by playing (`/game-tutorial`), from the first build with outside players.
7. Background runs: check open PRs and `_runs\kit\list-runs.ps1 -Game eruption-day` before overlapping work.
8. If it heads for Steam, keep a Steam checklist in `docs/status.md`.
