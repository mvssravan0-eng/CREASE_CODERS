# CREASE | Cricket Performance Analyzer

**Team VC010 Coders • ANITS SPIRIT 2027 Vibe Coding • PS002**

- **Live dashboard:** https://crease-three-nu.vercel.app
- **Repository:** https://github.com/mvssravan0-eng/CREASE_CODERS

## Highlights & Judge Demo (30–90 seconds)

1. **Dynamic weighted rankings (`T20` Balanced → Defend):** Start on `T20`, All teams, All roles, `Balanced` (`Cedar` #1 at `81.39`, `Vale` #2 at `59.28`, `Zephyr` #3 at `59.26`). Switch to `Defend` — `Zephyr` jumps `#3 → #1` (`81.71`), `Jade` climbs `+12` places and enters the Recommended XI.
2. **Role & Team Breakdown:** Switch between `By Role` and `By Team` to see stacked mean contributions, detect all-rounder scoring skew transparently, and click any card to filter.
3. **Coach's Notebook:** Inspect exact 1% strategy-sweep turning points (`0–4% Birch`, `5–85% Cedar`, `86–100% Zephyr`) and the automatic role-balanced Playing XI (`4 BAT / 3 AR / 4 BOWL`).
4. **Player Improvement Simulator:** Compare `Vale` vs `Cedar` under T20 `Balanced`, click `Try 77 extra runs alone`, and see both players re-score across the full 24-player pool (`Vale` leads by `+0.12`).
5. **Cross-Format Consistency (`T20` vs `ODI`):** Compare every player side-by-side across both formats under the active weights to spot All-Format Leaders vs T20/ODI Specialists.
6. **Share & Export:** Click **Copy Link** in Strategy Lab to share the exact format/filter/weight/pair URL, or **Export CSV** on the leaderboard to download the live rankings with contribution breakdowns.

Run npm ci, then npm run dev. Use npm test and npm run build before a pull request. Deploy with the Vite preset at the repository root, output dist.

The frontend branch owns src/App.jsx, src/index.css, and new UI components. The starter dashboard is isolated in src/starter. Keep it available while developing. The backend branch owns src/engine, data, tests, and package configuration. Merge reviewed changes into main.
## Source acknowledgement for the dashboard

Synthetic cricket records created by team VC010 with AI assistance for PS002. All 24 player aliases and four teams are fictional. Each player has a simulated ten-match sample in T20 and ODI. No real player records or external data sources were used.

The module generates 48 records deterministically with seed 2027. Role and format set ranges for balls faced, scoring rate, whole overs, wickets and runs per over. Strike rate = 100 x runs / balls faced. Economy = runs conceded / overs. players.json is a reference export. Import the module as the single data source.

## Scoring

Each metric uses min-max scaling from 0 to 100 across the selected format before role/team filtering. Lower economy is better. A constant metric earns 50. Batters did not bowl and receive zero bowling contributions. This measures overall contribution under the selected priorities and can favor all-rounders. Use batting weights alone to compare batting. No bowling economy is displayed as N/A. Weights are relative, normalized to sum to 100%. All-zero input falls back to Balanced. Equal rounded scores share rank. Average strike rate is the simple player mean. Best economy excludes non-bowlers.



## Coach tools

Frontend developers can import CoachPanel from ./starter/CoachPanel.jsx inside src/App.jsx. Render it with the current filters, pinned baseline, two numeric IDs and a state setter.

```jsx
<CoachPanel format={format} team={team} role={role}
  weights={weights} baseline={baseline}
  first={playerA.id} second={playerB.id} onWeights={setWeights} />
```

For a custom interface, call coach({format,team,role,weights,baseline}, [firstId,secondId]) from src/engine/coach.mjs. This runs locally without network latency.

- segments reports every change in first place across 101 bowling shares. At share n, each bowling metric receives n/2 percent and each batting metric receives (100-n)/2 percent. Apply blend(n) to the sliders. This independent simulation retains the current format and filters.
- duel.margin is the first score minus the second. Drivers are signed differences in weighted points, sorted by absolute size. Independent rounding can cause a few hundredths of difference.
- xi selects the highest scoring four batters, three all-rounders and four bowlers from the full format pool. The quotas are a demo selection policy. This is a cross-team fantasy squad, with no keeper or availability data. Equal scores use lower IDs. A plus marks players absent from the baseline XI.
- biggestRise counts rank movement against baseline within the current filters. noSignal flags a group with no weighted eligible metrics. No win probabilities or future performance are estimated.

Vercel GET /api/coach?format=T20&strategy=Defend&baseline=Balanced&first=3&second=24 returns the same insights for preset strategies. Optional team and role filters must match the engine names. For specific players pass both distinct IDs from the selected group. A plain Vite dev server only serves the local UI. Run npm test to check the handler locally.

Demo with all T20 players. The first-place player changes from Birch to Cedar at 5% bowling and to Zephyr at 86%. Pin the 5% strategy, select 86%, then review who entered the XI.

## Player improvement simulator

Place the simulator directly after PlayerComparison in src/App.jsx on the frontend branch once this backend work is merged.

```jsx
import ImprovementSimulator from './starter/ImprovementSimulator.jsx'

<ImprovementSimulator {...{format,team,role,weights}}
  playerA={resolvedPlayerA} playerB={resolvedPlayerB} />
```

The lower-scoring member of the pair is the challenger. In a tie, the second player challenges the first. Changes reset with new players, filters or weights. Use improvementPlan(options, challengerId, rivalId) for independent minimum changes and simulate(options, challengerId, rivalId, {runs, wickets, saved}) for combinations. Zero means already ahead. Null means a strict lead is unavailable along that axis.

GET /api/improve?first=21&second=3&runs=77 uses T20 Balanced by default. The first ID always identifies the challenger. Optional parameters include format, team, role, strategy, weight_runs, weight_strikeRate, weight_wickets, weight_economy, wickets and saved. Each weight override is 0–100. Use Vercel for the HTTP route. The React component calculates locally.

These are hypothetical edits to the same ten matches. Balls faced and overs stay fixed. The model caps total runs at six per ball, total wickets at the smaller of balls bowled and ten per match, and runs prevented at runs conceded. These are simulation bounds, not claims about what is realistic in a game. Batters who did not bowl cannot add wickets or prevent runs. Both players are re-scored against the updated format pool. Only a strictly higher two-decimal score counts.
