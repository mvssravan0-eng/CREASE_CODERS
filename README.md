# CREASE | Cricket Performance Analyzer

Run npm ci, then npm run dev. Use npm test and npm run build before a pull request. Deploy with the Vite preset at the repository root, output dist.

The frontend branch owns src/App.jsx, src/index.css, and new UI components. The starter dashboard is isolated in src/starter. Keep it available while developing. The backend branch owns src/engine, data, tests, and package configuration. Merge reviewed changes into main.
## Source acknowledgement for the dashboard

Synthetic cricket records created by team VC010 with AI assistance for PS002. All 24 player aliases and four teams are fictional. Each player has a simulated ten-match sample in T20 and ODI. No real player records or external data sources were used.

The module generates 48 records deterministically with seed 2027. Role and format set ranges for balls faced, scoring rate, whole overs, wickets and runs per over. Strike rate = 100 x runs / balls faced. Economy = runs conceded / overs. players.json is a reference export. Import the module as the single data source.

## Scoring

Each metric uses min-max scaling from 0 to 100 across the selected format before role/team filtering. Lower economy is better. A constant metric earns 50. Batters did not bowl and receive zero bowling contributions. This measures overall contribution under the selected priorities and can favor all-rounders. Use batting weights alone to compare batting. No bowling economy is displayed as N/A. Weights are relative, normalized to sum to 100%. All-zero input falls back to Balanced. Equal rounded scores share rank. Average strike rate is the simple player mean. Best economy excludes non-bowlers.


