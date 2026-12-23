# First-risk tests

Two throwaway tests, not the game. Findings: [docs/research/first-risks.md](../../docs/research/first-risks.md).

Run these from this folder, after `npm install`:

| Command | What it does |
|---|---|
| `npm test` | Hand-checked cases, search checks and type check |
| `npm run sim` | Rules as written, then every fix (about 100 s, low priority, a third of the cores) |
| `npm run sim -- vary` | The uncertain numbers. Add a fix's name in quotes to test them with that fix on |
| `npm run sim -- grid`, `payoff` or `lengths` | More blends, more rewarding keeping, other run lengths |
| `npm run show` | The best lines found, year by year |
| `npm run luck` | Replays plans with good and bad harvests |
| `npm run crowd` | The crowd page on this PC only |
| `npm run phone` | The crowd page for phones on the same Wi-Fi |
| `npm run measure` | Times the crowd page in headless Chrome. `-- --full` presses its own test button instead |

- Every simulator number is in `sim/numbers.json`; the crowd page's are in `crowd/settings.json`.
- `results/` holds the output the findings quote. The same seeds give the same simulator results.
