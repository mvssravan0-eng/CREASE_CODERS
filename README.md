# CREASE — Cricket Performance Analyzer

**Team VC010 Coders** (`R S V R Prasad` & `V S SRAVAN M`) • **ANITS SPIRIT 2027 Vibe Coding** • **PS002**  
*Domain: Sports & Fitness • Objective: Performance Improvement • Deliverable: Dynamic Dashboard*

- **Live Dashboard:** https://crease-three-nu.vercel.app
- **GitHub Repository:** https://github.com/mvssravan0-eng/CREASE_CODERS
- **API Endpoints:** [`/api/coach`](https://crease-three-nu.vercel.app/api/coach?format=T20&strategy=Defend&baseline=Balanced&first=3&second=24) • [`/api/improve`](https://crease-three-nu.vercel.app/api/improve?first=21&second=3&runs=77)

> *Every stat weighted. Every selection explained.*

---

## Overview

Coaches and analysts often rely on a single raw statistic—runs, strike rate, wickets, or economy—which hides context across roles and match situations. **CREASE** is a transparent, real-time analytics dashboard that normalizes batting and bowling metrics onto a unified `0–100` scale, lets users tune priorities live, models player workload and readiness, and explains every ranking shift, Best XI swap, and head-to-head catch-up target—with **zero black boxes and zero login friction**.

---

## Architecture

CREASE shares a **single pure JavaScript analytics engine** (`src/engine/*.mjs`) between the React browser client (for 0 ms synchronous recalculation on slider changes) and stateless Vercel Serverless Functions (for shareable REST APIs). No external database is required; custom CSV uploads and player tests run strictly client-side in memory.

```mermaid
flowchart TD
    User["Coach / Judge / User (Desktop, Tablet, Mobile)"]
    Vercel["Vercel Edge CDN + Serverless Runtime"]
    UI["React 19 + Vite SPA (src/App.jsx & src/components/*)"]
    State["Client State (Filters, Weights, Normalization, Custom CSV / Players)"]
    Engine["Shared Analytics Engine (src/engine/)"]
    Cricket["cricket.mjs — Seed-2027 Data, Workload, 3 Normalizers, analyze()"]
    Coach["coach.mjs — 101-Step Sweep, Duel Explain, 4-3-4 XI & Fatigue Swaps"]
    Improve["improvement.mjs — Binary-Search Strict Catch-Up Simulator"]
    API["Vercel Serverless APIs (api/coach.js, api/improve.js)"]

    User -->|"HTTPS"| Vercel
    Vercel -->|"Serves dist/ bundle + T20/ODI art"| UI
    UI <--> State
    UI -->|"Synchronous calls (0 ms lag)"| Engine
    Engine --- Cricket
    Engine --- Coach
    Engine --- Improve
    Vercel -->|"GET /api/coach, /api/improve"| API
    API -->|"Reuses exact same modules"| Engine
```

### Architectural Highlights
- **Single source of truth:** `analyze()` produces ranked rows, KPIs (`top`, `avgStrikeRate`, `bestStrikeRate`, `bestEconomy`), normalized shares, baseline deltas, and workload readiness so the spotlight, KPI cards, charts, leaderboard, and comparison views can never drift out of sync.
- **Database-free & resilient:** All 48 default records are generated deterministically in memory (`seed 2027`) with zero network latency or outage risk during live evaluation. Every engine function accepts an optional `records` parameter, so plugging in PostgreSQL / Supabase later requires zero scoring-math changes.
- **Shared client + serverless logic:** The exact same ES modules power both local UI updates and `/api/coach` + `/api/improve` with strict parameter validation (`200` / `400` / `405`) and `Cache-Control: public, s-maxage=60`.
- **No PRNG side effects:** Fitness & workload metrics are derived purely from match counts, balls faced, and overs bowled—preserving exact reproducibility of all base player statistics.

---

## Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React & React DOM | `^19.2.0` | Component architecture, reactive state, memoized recalculation |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^7.2.0` | Fast HMR dev server, ES module bundling, tree-shaking to `dist/` |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.1.0` | Obsidian pitch-grid dark theme, responsive layout, `@media print` brief |
| **Charts** | Recharts (`react-is`) | `^3.5.0` | Stacked contribution bars, Runs vs SR scatter, Role/Team breakdown, H2H grouped bars, T20 vs ODI bars |
| **Animation** | Motion (`motion/react`) | `^12.0.0` | Spring-animated leaderboard reordering & drawer transitions (respects `reducedMotion`) |
| **Icons** | Lucide React | `^0.560.0` | Consistent vector UI iconography |
| **Typography** | Space Grotesk & Inter | Google Fonts | Geometric display headings + tabular numerals for aligned metrics |
| **Analytics Engine** | Vanilla Node.js ESM (`*.mjs`) | ES2022+ | Deterministic PRNG dataset, 3 normalizers, workload scoring, turning-point sweep, binary-search simulator |
| **Backend / APIs** | Vercel Serverless Functions | Node.js ESM | Stateless `GET /api/coach` and `GET /api/improve` endpoints |
| **Testing** | Node.js built-in `node:assert/strict` | Zero-dep | Exhaustive automated regression, boundary, KPI, API, CSV & workload tests (`npm test`) |
| **Hosting & CI/CD** | Vercel + GitHub | Auto-deploy | Automatic builds & deploys from `main` |

*(Note: `@fontsource/anton` and `@fontsource-variable/outfit` remain in `package.json` from an earlier design iteration and are tree-shaken out of the production bundle.)*

---

## Key Features

- **4 Real-Time KPIs:** Top Ranked Player (score, delta vs baseline), Average Strike Rate (with true max SR holder in the active pool), Best Bowling Economy (excluding 0-over batters), and Total Players (with `BAT / AR / BOWL` breakdown).
- **Strategy Lab & 3 Normalization Methods:**
  - `Balanced` (`25/25/25/25`), `Chase` (`30/60/5/5`), `Defend` (`5/5/40/50`), 4 sliders (`0–100`), all-zero fallback, pinned baseline, and one-click **Reset Filters & Weights**.
  - Switch live between **Min-Max (0–100)**, **Z-Score (±3σ standardized)**, and **Percentile Rank (midrank)**.
- **5+ Interactive Visualizations:** Weighted Contribution Breakdown (stacked horizontal bar), Runs vs Strike Rate Matrix (scatter with clickable dots & dashed means), Role & Team Breakdown (`By Role` / `By Team` with click-to-filter & all-rounder skew note), Head-to-Head Grouped Bars, and Cross-Format Consistency (`T20` vs `ODI`).
- **Animated Leaderboard:** Spring-reordered rankings with search, expandable telemetry drawer, **Small Sample (`< 5` matches)** flags, **Fitness & Workload readiness badges**, sticky Player column on tablet horizontal scroll, and **Export CSV**.
- **Coach's Notebook & Best XI:**
  - 101-step (`0–100%`) bowling-vs-batting **strategy turning-point sweep** (e.g., T20 Balanced: `0–4% Birch`, `5–85% Cedar`, `86–100% Zephyr`).
  - Automatic `4 BAT / 3 AR / 4 BOWL` **Recommended XI** with balance-constraint chips, demo **Wicketkeeper `(WK)`** tag, **death-over bowling coverage** check, **`Closest Miss (#12)`** exact score gap callout, and **`Exclude High-Fatigue Players`** toggle with plain-English swap explanations.
- **Player Improvement Simulator:** Binary-search engine computing the exact minimum single-axis improvement (`extra runs`, `extra wickets`, or `runs prevented`) for the challenger to earn a strictly higher 2-decimal score after full-pool rescaling.
- **Fitness & Workload Layer:** Deterministic `0–100` Fatigue Index, safe bowling caps (`34` ov / 10 T20s; `85` ov / 10 ODIs), injury-risk flags, and `Fresh` / `Manage Load` / `High Fatigue` readiness badges.
- **Custom Data & Sharing:**
  - **Test Player** modal (add a single player or import a CSV batch; Star Example included).
  - **Load Custom CSV** (replace entire dataset client-side with any team names + **Download Sample CSV** + **Reset to Synthetic Dataset (Seed 2027)**).
  - **Copy Link** (encodes format, filters, weights, normalization & H2H pair in query params), **Export CSV**, and **Print Brief** (`@media print` white-paper report), with floating toast confirmations.
- **Format-Aware Original Visuals:** Dedicated T20 and ODI matchday photography (preloaded for instant switching) clearly tagged *Illustrative match preview • Synthetic dataset*.

---

## Methodology & Scoring Formulas

### 1. Derived Raw Statistics
- **Strike Rate:** `100 × runs / ballsFaced` (rounded to 2 decimals)
- **Economy:** `runsConceded / overs` (rounded to 2 decimals; `null` / `N/A` when `overs === 0`)

### 2. Normalization Methods (Full Format Pool Before Filtering)
For every eligible metric (`economy` inverted so lower is better):
- **Min-Max (0–100):** `100 × (x − min) / (max − min)`
- **Z-Score (±3σ):** `clamp(50 + ((x − μ) / σ) × (50 / 3), 0, 100)`
- **Percentile Rank:** `100 × (below + (equal − 1) / 2) / (N − 1)`

| Edge Case | Handling |
| :--- | :--- |
| **Non-bowlers (`0` overs)** | `0` bowling rating/contribution, `Economy = N/A`, excluded from bowling pool & `bestEconomy` |
| **Ties / Equal scores** | Equal rounded scores share rank (`1, 1, 3`); lower player ID breaks display order; midrank used in Percentile |
| **Constant metric / single player** | Assigns `50` across all three methods (zero `NaN` / `Infinity`) |
| **All-zero sliders** | Falls back to `Balanced` (`25%` each) with visible warning banner |
| **Extreme outliers** | Min-Max compresses peers; Z-Score clamps at `±3σ`; Percentile is immune to outlier magnitude |
| **Low match counts (`< 5`)** | Flagged with an amber `Small Sample` badge on the leaderboard |

### 3. Source Acknowledgement (Synthetic Default Dataset)
Synthetic cricket records created by team **VC010 Coders** with AI assistance for **PS002**. All 24 player aliases and four teams (`Kites`, `Tigers`, `Waves`, `Falcons`) are fictional. Each player has a simulated ten-match sample in `T20` and `ODI` (`48` records generated deterministically with `seed 2027`). No real player records or external data sources were used. `players.json` is a static reference export matching `src/engine/cricket.mjs`.

---

## Serverless API Reference

Both routes accept `GET` only (`405` otherwise), validate inputs (`400` on invalid values), and return JSON with `Cache-Control: public, s-maxage=60`.

- **`GET /api/coach`**  
  Params: `format`, `team`, `role`, `strategy` (`Balanced`/`Chase`/`Defend`), `baseline`, `first`, `second`  
  Returns: `duel`, `xi` (with `entrants`, `constraints`, `keepers`, `deathBowlers`, `closestMiss`), `segments`, `leaders`, `noSignal`, `biggestRise`, `fitnessSwaps`, `fatiguedCount`.
- **`GET /api/improve`**  
  Params: `first` (challenger ID, req.), `second` (rival ID, req.), optional `format`, `team`, `role`, `strategy`, `weight_runs`, `weight_strikeRate`, `weight_wickets`, `weight_economy`, `runs`, `wickets`, `saved`  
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
│   │   ├── cricket.mjs             # Seed-2027 data, workload, 3 normalizers, analyze()
│   │   ├── coach.mjs               # Turning points, duel, 4-3-4 XI, constraints & fatigue swaps
│   │   └── improvement.mjs         # Binary-search catch-up targets & simulate()
│   ├── components/
│   │   ├── Header.jsx, Cover.css   # Sticky command bar, spotlight, search modal, T20/ODI art
│   │   ├── KpiStrip.jsx            # 4 KPI cards synced to engine
│   │   ├── StrategyLab.jsx         # Presets, filters, normalization, CSV loader, Print/Copy/Reset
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
│       ├── format.js               # Metric meta, colors, number formatting
│       ├── scenario.js             # Shareable URL serialization & safe CSV export
│       └── customPlayers.js        # Custom player/dataset CSV validation & parsers
├── players.json                    # Reference export matching cricket.mjs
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
npm test        # run full automated engine, API, CSV, normalization & workload tests
npm run build   # build production bundle into dist/
npm run preview # preview dist/ locally
```

**Vercel deployment:** Framework preset **Vite**, Root directory **`./`**, Output directory **`dist`**, no environment variables required.

### What `npm test` Verifies
- `120+` KPI/filter/preset checks (exact `top`, `bestStrikeRate`, `bestEconomy` or `null` for Batters).
- `4,040` strategy-sweep steps & `120` Recommended XI squad scenarios.
- `828` binary-search improvement boundaries (strict lead at `n`, non-lead at `n − 1`).
- HTTP `200` / `400` / `405` + `Cache-Control` validation on `/api/coach` and `/api/improve`.
- Shareable URL round-trips, formula-injection-safe CSV export, custom player/dataset CSV validation.
- All 3 normalization methods (including outlier robustness), Fitness & Workload bounds, fatigue-safe XI swaps, role constraints, WK/death-bowl checks & Closest Miss `#12`.

---

## 90-Second Judge Demo Flow

1. **Dynamic re-ranking (`T20`):** Start on `Balanced` (`Cedar` #1 at `81.39`, `Top SR: Pine 170.1`, `Vale` #2 at `59.28`, `Zephyr` #3 at `59.26`) → click **`Defend`** (`Zephyr` rises `#3 → #1` at `81.71`, `Jade` jumps `+12`).
2. **Normalization rigor:** Switch **Normalization** between `Min-Max`, `Z-Score`, and `Percentile` and check **Methodology** edge-case handling.
3. **Coach's Notebook (Sports & Fitness):** Inspect `BAT 4/4`, `AR 3/3`, `BOWL 4/4`, `WK`, `Death Bowl`, and **Closest Miss (`#12`: `Ash`, `0.23` pts behind `Hawk`)** → toggle **Exclude High-Fatigue Players** to swap out `Quartz`, `Yew`, and `Kite` automatically.
4. **Improvement Simulator:** On `Balanced` (`Vale` vs `Cedar`), click **Try 77 extra runs alone** (`Vale` overtakes `Cedar` by `+0.12` even after full-pool rescaling).
5. **Cross-Format & Custom Data:** Toggle `T20 ↔ ODI` (dedicated photography swaps live), inspect **Format Consistency** (`Vale` all-format #1, `Pine` T20 specialist, `Wren` ODI specialist), and click **Download Sample CSV → Load Custom CSV** or **Test Player → Load Star Example**.
