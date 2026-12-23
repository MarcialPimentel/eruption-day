# The systems page

An interactive reference for how Eruption Day's systems work, for Marz. There are two copies:

- **Live:** open `/systems` on the game's address while `npm run dev` or `npm run phone` is running, for example http://localhost:5173/systems. It's built from the current rules (`src/core/rules.ts`), numbers (`src/data/tuning.json`) and simulator report each time it's opened. Nobody has to update it.
- **Saved link:** https://claude.ai/artifact/VYg8SaG68cF8keJ9zK6WXZ (private to Marz). A snapshot that opens anywhere, even when the game isn't running.

## What needs asking for

The words (`page.html`), and the open calls and change list (`notes.json`), are written by hand. The same goes for the saved link. **Do these only when Marz asks.** If the game gains a group of numbers the page doesn't explain, the page says so at the top.

## When Marz asks for an update

1. Look at what changed since the version in the saved page's footer: `git log <version>.. -- src/core src/data`. Read only that.
2. Update the words and `notes.json`. A new group of numbers goes in a section's `data-groups`.
3. Run `npm run systems` and republish `systems-page/index.html` to the same link.

If only numbers or rules changed, step 3 alone is enough.
