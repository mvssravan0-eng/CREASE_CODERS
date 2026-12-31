import { BookOpen, Database, Sigma, Scale } from 'lucide-react'

const ITEMS = [
  {
    icon: Database,
    title: 'Dataset Source',
    accent: '#C8FF3D',
    body: 'Synthetic cricket records created by team VC010 with AI assistance for PS002. All 24 player aliases and 4 teams (Kites, Tigers, Waves, Falcons) are fictional. Each player has a simulated 10-match sample in both T20 and ODI (48 records generated deterministically with seed 2027). No real player records or external data sources are used.',
  },
  {
    icon: Sigma,
    title: 'Normalization & Formulas',
    accent: '#38BDF8',
    body: 'Strike Rate = 100 × runs / balls faced. Economy = runs conceded / overs. Each metric is min-max scaled from 0 to 100 across the full selected format pool before team/role filtering. Lower economy scores higher. A constant metric earns 50. Non-bowling batters receive 0 bowling contribution and display N/A for economy.',
  },
  {
    icon: Scale,
    title: 'Weighting & Ranking Rules',
    accent: '#F59E0B',
    body: 'Slider inputs (0–100) are normalized into relative shares summing to 100%. All-zero input automatically falls back to Balanced (25% each). Composite scores equal the weighted sum of normalized metrics, rounded to two decimals. Equal rounded scores share the same rank. Average strike rate is the simple player mean; best economy excludes non-bowlers.',
  },
]

export default function MethodologyPanel() {
  return (
    <section id="methodology" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex items-center gap-2.5 border-b border-slate-400/12 pb-3.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-[#080D16] text-slate-300">
          <BookOpen className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display text-base font-bold text-white">
            Methodology &amp; Source Acknowledgement
          </h2>
          <p className="text-xs text-slate-400">
            Powered directly by <code className="rounded bg-[#080D16] px-1.5 py-0.5 text-[11px] text-[#C8FF3D]">src/engine/cricket.mjs</code>
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-400/12 bg-[#080D16]/75 p-4"
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" style={{ color: item.accent }} />
                <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.body}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
