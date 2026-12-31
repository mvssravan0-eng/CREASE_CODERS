# CREASE — Cricket Performance Analyzer

**Team VC010 Coders** (`R S V R Prasad` & `V S SRAVAN M`) • **ANITS SPIRIT 2027 Vibe Coding** • **PS002**  
*Domain: Sports & Fitness • Objective: Performance Improvement • Deliverable: Dynamic Dashboard*

- **Live Dashboard:** https://crease-three-nu.vercel.app
- **GitHub Repository:** https://github.com/mvssravan0-eng/CREASE_CODERS
- **API Endpoints:** [`/api/coach`](https://crease-three-nu.vercel.app/api/coach?format=T20&strategy=Defend&baseline=Balanced&first=64&second=65) • [`/api/improve`](https://crease-three-nu.vercel.app/api/improve?first=65&second=64&runs=165)

> *Every stat weighted. Every selection explained.*

---

## Overview

Coaches and analysts often rely on a single raw statistic—runs, strike rate, wickets, or economy—which hides context across roles and match situations. **CREASE** is a transparent, real-time analytics dashboard powered by **real international cricket career statistics (ODI & T20I)** from the Kaggle dataset [`notkrishna/cricket-statistics-for-all-formats`](https://www.kaggle.com/datasets/notkrishna/cricket-statistics-for-all-formats) (ESPNcricinfo records through 2021). It normalizes batting and bowling metrics onto a unified `0–100` scale, lets users tune priorities live, models player workload and readiness, and explains every ranking shift, Best XI swap, and head-to-head catch-up target—with **zero black boxes and zero login walls**.

---

## Architecture

CREASE shares a **single pure JavaScript analytics engine** (`src/engine/*.mjs`) between the React browser client (for 0 ms synchronous recalculation on slider changes) and stateless Vercel Serverless Functions (for shareable REST APIs). No external database is required; optional local coach presets and custom CSV uploads run strictly client-side in the browser.

```mermaid
flowchart TD
    User["Coach / Judge / User (Desktop, Tablet, Mobile)"]
    Vercel["Vercel Edge CDN + Serverless Runtime"]
    UI["React 19 + Vite SPA (src/App.jsx & src/components/*)"]
    State["Client State (Filters, Weights, Normalization, Custom CSV, Local Coach Profile)"]
    Engine["Shared Analytics Engine (src/engine/)"]
    Data["kaggleData.mjs — 78 Dual-Format Players × 2 Formats (156 Records)"]
    Cricket["cricket.mjs — Workload, 3 Normalizers, analyze()"]
    Coach["coach.mjs — 101-Step Sweep, Duel Explain, 4-3-4 XI & Fatigue Swaps"]
    Improve["improvement.mjs — Binary-Search Strict Catch-Up Simulator"]
    API["Vercel Serverless APIs (api/coach.js, api/improve.js)"]

    User -->|"HTTPS"| Vercel
    Vercel -->|"Serves dist/ bundle + T20/ODI art"| UI
    UI <--> State
    UI -->|"Synchronous calls (0 ms lag)"| Engine
    Engine --- Data
    Data --> Cricket
    Engine --- Cricket
    Engine --- Coach
    Engine --- Improve
    Vercel -->|"GET /api/coach, /api/improve"| API
    API -->|"Reuses exact same modules"| Engine
```

### Architectural Highlights
- **Single source of truth:** `analyze()` produces ranked rows, KPIs (`top`, `avgStrikeRate`, `bestStrikeRate`, `bestEconomy`), normalized shares, baseline deltas, and workload readiness so the spotlight, KPI cards, charts, player cards, leaderboard, and comparison views stay strictly in sync.
- **Database-free & resilient:** All `156` real career records (`78` dual-format players across `13` nations) are bundled cleanly in `src/engine/kaggleData.mjs` with zero network latency or outage risk during live evaluation. Every engine function accepts an optional `records` parameter, so plugging in PostgreSQL / Supabase later requires zero scoring-math changes.
- **Shared client + serverless logic:** The exact same ES modules power both local UI updates and `/api/coach` + `/api/improve` with strict parameter validation (`200` / `400` / `405`) and `Cache-Control: public, s-maxage=60`.
- **Honest player identity & null safety:** Pure bowlers (`ballsFaced === 0`) display `N/A` strike rate and pure batters (`overs === 0`) display `N/A` economy with zero `NaN` or `Infinity`. Real players render country-colored jersey-initials crests (`PlayerAvatar.jsx`) rather than mismatched AI portraits.

---

## Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React & React DOM | `^19.2.0` | Component architecture, reactive state, memoized recalculation |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^7.2.0` | Fast HMR dev server, ES module bundling, tree-shaking to `dist/` |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.1.0` | Crisp editorial light theme, responsive layout, `@media print` brief |
| **Charts** | Recharts (`react-is`) | `^3.5.0` | Stacked contribution bars, Runs vs SR scatter, Role/Team breakdown, H2H grouped bars, T20 vs ODI bars |
| **Animation** | Motion (`motion/react`) | `^12.0.0` | Spring-animated leaderboard reordering, 3D tilt cards, ambient motion & spinning 3D cricket-ball cursor (respects `reducedMotion`) |
| **Icons** | Lucide React | `^0.560.0` | Consistent vector UI iconography |
| **Typography** | Space Grotesk & Inter | Google Fonts | Geometric display headings + tabular numerals for aligned metrics |
| **Analytics Engine** | Vanilla Node.js ESM (`*.mjs`) | ES2022+ | Kaggle career stats (`156` records), 3 normalizers, workload scoring, turning-point sweep, binary-search simulator |
| **Backend / APIs** | Vercel Serverless Functions | Node.js ESM | Stateless `GET /api/coach` and `GET /api/improve` endpoints |
| **Testing** | Node.js built-in `node:assert/strict` | Zero-dep | Exhaustive automated regression, boundary, KPI, API, CSV, normalization, workload & profile tests (`npm test`) |
| **Hosting & CI/CD** | Vercel + GitHub | Auto-deploy | Automatic builds & deploys from `main` |

*(Note: `@fontsource/anton` and `@fontsource-variable/outfit` remain in `package.json` from an earlier design iteration and are tree-shaken out of the production bundle.)*

---

## Key Features

- **4 Real-Time KPIs:** Top Ranked Player (score, delta vs baseline), Average Strike Rate (with true max SR holder among eligible batters in the active pool), Best Bowling Economy (excluding 0-over batters), and Total Players (with `BAT / AR / BOWL` breakdown).
- **Strategy Lab & 3 Normalization Methods:**
  - `Balanced` (`25/25/25/25`), `Chase` (`30/60/5/5`), `Defend` (`5/5/40/50`), 4 sliders (`0–100`), all-zero fallback, pinned baseline, and one-click **Reset Filters & Weights**.
  - Switch live between **Min-Max (0–100)**, **Z-Score (±3σ standardized)**, and **Percentile Rank (midrank)**.
- **Interactive 3D Player Cards:** Country-colored jersey crests with holographic cursor tilt, readiness status dot, rank badge, OVR score, mini stat pills (`RUN`, `SR`, `WKT`, `ECO`), and one-click `A` / `B` comparison selectors.
- **5+ Interactive Visualizations:** Weighted Contribution Breakdown (stacked horizontal bar), Runs vs Strike Rate Matrix (scatter with clickable dots & dashed means), Role & Team Breakdown (`By Role` / `By Team` with click-to-filter & all-rounder skew note), Head-to-Head Grouped Bars, and Cross-Format Consistency (`T20` vs `ODI`).
- **Animated Leaderboard:** Spring-reordered rankings with search, expandable telemetry drawer, **Small Sample (`< 5` matches)** flags, **Fitness & Workload readiness badges**, sticky Player column on tablet horizontal scroll, and **Export CSV**.
- **Coach's Notebook & Best XI:**
  - 101-step (`0–100%`) bowling-vs-batting **strategy turning-point sweep** (e.g., T20 Balanced: `0–24% RG Sharma`, `25–72% Shahid Afridi`, `73–100% Shakib Al Hasan`).
  - Automatic `4 BAT / 3 AR / 4 BOWL` **Recommended XI** with balance-constraint chips, designated **Wicketkeeper `(WK)`** check (flags `! WK 0/1` honestly in T20 when no top-4 batter is a keeper, `✓ WK 1/1` with `KC Sangakkara` in ODI), **death-over bowling coverage** check, **`Closest Miss (#12)`** exact score gap callout, and **`Exclude High-Fatigue Players`** toggle with plain-English swap explanations.
- **Player Improvement Simulator:** Binary-search engine computing the exact minimum single-axis improvement (`extra runs`, `extra wickets`, or `runs prevented`) for the challenger to earn a strictly higher 2-decimal score after full-pool rescaling.
- **Fitness & Workload Layer:** Deterministic `0–100` Fatigue Index derived from match counts, balls faced, and overs bowled (handling pure bowlers and pure batters accurately), safe bowling caps scaled to matches, injury-risk flags, and `Fresh` / `Manage Load` / `High Fatigue` readiness badges.
- **Optional Local Coach Workspace:** Non-blocking local sign-in (`localStorage`, zero fake passwords) to save named weight presets and keep custom players across reloads.
- **Custom Data & Sharing:**
  - **Test Player** modal (add a single player or import a CSV batch; Star Example included).
  - **Load Custom CSV** (replace entire dataset client-side with any team names + **Download Sample CSV** + **Reset to Kaggle Dataset**).
  - **Copy Link** (encodes format, filters, weights, normalization & H2H pair in query params), **Export CSV**, and **Print Brief** (`@media print` white-paper report), with floating toast confirmations.
- **Editorial Light Theme & 3D Cricket Motion:** Crisp daylight aesthetic, dedicated preloaded **T20 & ODI matchday photography**, subtle parallax/card tilt, and a toggleable spinning 3D cricket-ball cursor (crimson leather ball in T20 ↔ white seam ball in ODI).

---

## Methodology & Scoring Formulas

### 1. Derived Raw Statistics
- **Strike Rate:** `100 × runs / ballsFaced` (rounded to 2 decimals; `null` / `N/A` when `ballsFaced === 0`)
- **Economy:** `runsConceded / overs` (rounded to 2 decimals; `null` / `N/A` when `overs === 0`)
- **Cricket overs conversion:** T20I CSV overs notation (`.1`–`.5` balls = sixths of an over) is converted to exact decimal overs; ODI bowling uses `Balls / 6`.

### 2. Normalization Methods (Full Format Pool Before Filtering)
For every eligible metric (`economy` inverted so lower is better):
- **Min-Max (0–100):** `100 × (x − min) / (max − min)`
- **Z-Score (±3σ):** `clamp(50 + ((x − μ) / σ) × (50 / 3), 0, 100)`
- **Percentile Rank:** `100 × (below + (equal − 1) / 2) / (N − 1)`

| Edge Case | Handling |
| :--- | :--- |
| **Non-bowlers (`0` overs)** | `0` bowling rating/contribution, `Economy = N/A`, excluded from bowling pool & `bestEconomy` |
| **Pure bowlers (`0` balls faced)** | `0` batting rating/contribution, `Strike Rate = N/A`, excluded from batting pool, scatter plot & `bestStrikeRate` |
| **Ties / Equal scores** | Equal rounded scores share rank (`1, 1, 3`); lower player ID breaks display order; midrank used in Percentile |
| **Constant metric / single player** | Assigns `50` across all three methods (zero `NaN` / `Infinity`) |
| **All-zero sliders** | Falls back to `Balanced` (`25%` each) with visible warning banner |
| **Extreme outliers** | Min-Max compresses peers; Z-Score clamps at `±3σ`; Percentile is immune to outlier magnitude |
| **Low match counts (`< 5`)** | Flagged with an amber `Small Sample` badge on the leaderboard |

### 3. Dataset Source Acknowledgement (Kaggle — Real International Cricket Stats)
Default records come from the public Kaggle dataset **[`notkrishna/cricket-statistics-for-all-formats`](https://www.kaggle.com/datasets/notkrishna/cricket-statistics-for-all-formats)** (ESPNcricinfo career ODI and T20I batting & bowling tables through 2021).
- **78 dual-format international players** × **2 formats** (`T20` & `ODI`) = **156 records** across **13 nations**: `AFG`, `AUS`, `BAN`, `ENG`, `INDIA`, `IRE`, `NZ`, `PAK`, `SA`, `SCOT`, `SL`, `WI`, `ZIM`.
- **Role breakdown per format:** `48` Batters, `4` All-rounders (present in both batting & bowling tables in *both* formats: `Shahid Afridi`, `Shakib Al Hasan`, `SR Watson`, `Shoaib Malik`), and `26` Bowlers. Five single-format crossover players retain their real secondary stats in that format (`CH Gayle` ODI bowling; `Mohammad Hafeez` & `Yuvraj Singh` T20 bowling; `DJ Bravo` & `NLTC Perera` T20 batting).
- `players.json` is a static reference export matching `src/engine/kaggleData.mjs`.
- Hero and story card photographs are illustrative matchday imagery clearly labelled *Illustrative match photo • Kaggle career stats*.

---

## Serverless API Reference

Both routes accept `GET` only (`405` otherwise), validate inputs (`400` on invalid values), and return JSON with `Cache-Control: public, s-maxage=60`.

- **`GET /api/coach`**  
  Params: `format`, `team`, `role`, `strategy` (`Balanced`/`Chase`/`Defend`), `baseline`, `first`, `second`  
  Returns: `duel`, `xi` (with `entrants`, `constraints`, `keepers`, `deathBowlers`, `closestMiss`), `segments`, `leaders`, `noSignal`, `biggestRise`, `fitnessSwaps`, `fatiguedCount`.
- **`GET /api/improve`**  
  Params: `first` (challenger ID, req.), `second` (rival ID, req.), optional `format`, `team`, `role`, `strategy`, `weight_runs`, `weight_strikeRate`, `weight_wickets`, `weight_economy`, `runs` (up to 6 digits for career ODI bounds), `wickets`, `saved`  
  Returns: `player`, `rival`, `targets` (minimum strict-win integer edits), `limits`, `changes`, `projected`.

---

## Project Structure

```text
CREASE_CODERS/
├── api/
│   ├── coach.js                    # Vercel GET /api/coach handler
│   └── improve.js                  # Vercel GET /api/improve handler
├── public/
│   ├── cover.jpg, stories.jpg      # T20 editorial matchday art
│   └── cover-odi.jpg, odi-story-*.jpg  # Dedicated ODI matchday art
├── src/
│   ├── engine/
│   │   ├── kaggleData.mjs          # 78 dual-format players (156 ODI/T20I records, 13 nations)
│   │   ├── cricket.mjs             # Workload, 3 normalizers, analyze()
│   │   ├── coach.mjs               # Turning points, duel, 4-3-4 XI, constraints & fatigue swaps
│   │   └── improvement.mjs         # Binary-search catch-up targets & simulate()
│   ├── components/
│   │   ├── Header.jsx, Cover.css   # Sticky command bar, spotlight, search modal, T20/ODI art
│   │   ├── KpiStrip.jsx            # 4 KPI cards synced to engine
│   │   ├── StrategyLab.jsx         # Presets, filters, normalization, CSV loader, Print/Copy/Reset
│   │   ├── PlayerAvatar.jsx        # 13 country-colored jersey-initials crests
│   │   ├── PlayerCards.jsx         # Interactive 3D tilt squad player cards
│   │   ├── CricketMotion.jsx       # Ambient motion & spinning 3D cricket-ball cursor toggle
│   │   ├── CoachAuthModal.jsx      # Optional non-blocking local Coach Workspace modal
│   │   ├── ChartsGrid.jsx          # Stacked contribution bars & Runs vs SR scatter
│   │   ├── GroupBreakdown.jsx      # Role / Team breakdown & all-rounder skew notice
│   │   ├── Leaderboard.jsx         # Animated rankings, readiness & small-sample badges, CSV export
│   │   ├── PlayerComparison.jsx    # Head-to-Head cards, dual bars, grouped bar chart
│   │   ├── FormatComparison.jsx    # Cross-format T20 vs ODI consistency & specialists
│   │   ├── WhatIfEngine.jsx        # Baseline diff strip, top risers & fallers
│   │   ├── TestPlayerModal.jsx     # Single custom player form & CSV batch importer
│   │   └── MethodologyPanel.jsx    # 3 normalization formulas & edge-case consistency matrix
│   ├── starter/                    # Integrated CoachPanel, ImprovementSimulator & starter ref
│   └── utils/
│       ├── format.js               # Metric meta, country codes, colors, number formatting
│       ├── scenario.js             # Shareable URL serialization & safe CSV export
│       ├── customPlayers.js        # Custom player/dataset CSV validation & parsers
│       └── coachProfile.js         # Local coach profiles & saved presets store
├── players.json                    # Reference export matching kaggleData.mjs
├── test.mjs                        # Automated verification suite (npm test)
├── index.html, vite.config.js, package.json
└── README.md
```

---

## Local Development, Testing & Deployment

```bash
git clone https://github.com/mvssravan0-eng/CREASE_CODERS.git
cd CREASE_CODERS

npm ci          # install locked dependencies
npm run dev     # start Vite dev server (local UI + in-memory engine)
npm test        # run full automated engine, API, CSV, normalization, workload & profile tests
npm run build   # build production bundle into dist/
npm run preview # preview dist/ locally
```

**Vercel deployment:** Framework preset **Vite**, Root directory **`./`**, Output directory **`dist`**, no environment variables required.

### What `npm test` Verifies
- `336` KPI/filter/preset checks across `2 formats × 14 teams × 4 roles × 3 presets` (including empty slices, pure-bowler null SR, and pure-batter null economy).
- Strategy-sweep turning points across every non-empty `(format, team, role)` slice & `336` Recommended XI squad scenarios.
- Binary-search improvement boundaries (strict lead at `n`, non-lead at `n − 1`), including `Shakib Al Hasan` vs `Shahid Afridi` (`165` extra runs in T20 Balanced).
- HTTP `200` / `400` / `405` + `Cache-Control` validation on `/api/coach` and `/api/improve` (including 5–6 digit career ODI run improvements and pure-bowler/batter duels).
- Shareable URL round-trips, formula-injection-safe CSV export (`79` lines incl. header), custom player/dataset CSV validation.
- All 3 normalization methods (including outlier robustness), Fitness & Workload bounds, fatigue-safe XI swaps, role constraints, WK/death-bowl checks, Closest Miss `#12`, and optional local Coach Workspace persistence.

---

## 90-Second Judge Demo Flow

1. **Dynamic re-ranking (`T20`):** Start on `Balanced` (`Shahid Afridi` #1 at `68.15`, `Top SR: NLTC Perera 151.6`, `Best Econ: DL Vettori 5.70`) → click **`Chase`** (`AJ Finch` rises `+8` to `#1` at `76.21`) → click **`Defend`** (`Shakib Al Hasan` rises `#2 → #1` at `80.19`).
2. **Normalization rigor:** Switch **Normalization** between `Min-Max`, `Z-Score`, and `Percentile` and check **Methodology** edge-case handling (pure bowlers `N/A` SR, non-bowlers `N/A` economy).
3. **Coach's Notebook (Sports & Fitness):** Inspect the 3 T20 turning-point bands (`0–24% RG Sharma`, `25–72% Shahid Afridi`, `73–100% Shakib Al Hasan`), `BAT 4/4`, `AR 3/3`, `BOWL 4/4`, `Death Bowl 4/2+`, `! WK 0/1` warning (vs `✓ WK 1/1` `KC Sangakkara` in ODI), and **Closest Miss (`#12`: `Umar Gul`, `0.22` pts behind `TG Southee`)** → toggle **Exclude High-Fatigue Players** to swap out `5` fatigued T20 selections automatically.
4. **Improvement Simulator:** On `T20 Balanced` (`Shakib Al Hasan` vs `Shahid Afridi`), test **`165` extra runs** (`Shakib Al Hasan` overtakes `Shahid Afridi` by `+0.02` even after full-pool rescaling; `164` falls short at `-0.02`).
5. **Cross-Format & Custom Data:** Toggle `T20 ↔ ODI` (dedicated photography + 3D cricket-ball cursor swap live), inspect **Format Consistency** (`Shahid Afridi` all-format #1 at `73.94`, `Mohammad Hafeez` biggest T20 edge `+38.75`, `B Lee` biggest ODI edge `+28.24`), and click **Download Sample CSV → Load Custom CSV** or **Test Player → Load Star Example**.
