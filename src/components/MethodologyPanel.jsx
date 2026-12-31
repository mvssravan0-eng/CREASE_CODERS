import { BookOpen, Database, Sigma, Scale, ShieldCheck } from 'lucide-react'
import { normalizationMeta } from '../engine/cricket.mjs'

const EDGE_CASES = [
  {
    case: 'Non-bowlers (0 overs)',
    minmax: '0 bowling rating; Econ = N/A; excluded from bowling pool',
    zscore: '0 bowling rating; Econ = N/A; excluded from bowling mean/σ',
    percentile: '0 bowling rating; Econ = N/A; excluded from peer count',
  },
  {
    case: 'Ties / Equal stats',
    minmax: 'Identical rating; equal rounded scores share rank (1, 1, 3)',
    zscore: 'Identical Z-score; equal rounded scores share rank (1, 1, 3)',
    percentile: 'Average midrank: (below + (equal − 1)/2) / (N − 1)',
  },
  {
    case: 'Extreme outliers',
    minmax: 'Compresses peers toward 0 or 100 (sensitive)',
    zscore: 'Clamped at ±3σ → [0, 100]; peers remain well-spaced',
    percentile: 'Rank-based only; completely immune to outlier magnitude',
  },
  {
    case: 'Constant metric (all equal)',
    minmax: 'Range = 0 → everyone scores 50',
    zscore: 'Std dev σ = 0 → everyone scores 50',
    percentile: 'All N peers tied → midrank = 50',
  },
  {
    case: 'Low match count (< 5)',
    minmax: 'Flagged "Small Sample" badge in leaderboard',
    zscore: 'Flagged "Small Sample" badge in leaderboard',
    percentile: 'Flagged "Small Sample" badge in leaderboard',
  },
]

export default function MethodologyPanel({
  normalization = 'minmax',
  rows = [],
  totalRecords = 156,
  format = 'T20',
  datasetLabel = 'Kaggle Career Stats (ODI & T20I)',
}) {
  const nonBowlers = rows.filter((p) => !p.overs).length
  const smallSamples = rows.filter((p) => p.smallSample || (p.matches ?? 10) < 5).length
  const tiedPlayers = rows.filter((p, _, arr) => arr.some((q) => q.id !== p.id && q.score === p.score)).length
  const activeMeta = normalizationMeta[normalization] ?? normalizationMeta.minmax

  return (
    <section id="methodology" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-[#080D16] text-slate-300">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Methodology &amp; Source Acknowledgement
            </h2>
            <p className="text-xs text-slate-400">
              Powered directly by <code className="rounded bg-[#080D16] px-1.5 py-0.5 text-[11px] text-[#C8FF3D]">src/engine/cricket.mjs</code>
              {' '}• Active normalization: <strong className="text-[#38BDF8]">{activeMeta.label}</strong>
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-400/15 bg-[#080D16] px-2.5 py-1 text-[11px] text-slate-300 tabular-nums">
          {datasetLabel} • {totalRecords} records
        </span>
      </div>

      {/* Core Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="rounded-xl border border-slate-400/12 bg-[#080D16]/75 p-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#65A30D]" />
            <h3 className="font-display text-sm font-bold text-white">Dataset Source</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Powered by real international cricket career statistics from Kaggle (<code>notkrishna/cricket-statistics-for-all-formats</code>, originally ESPNcricinfo through 2021): 78 dual-format players across 13 nations in both ODI and T20I (156 total records). Bowlers not listed in batting tables display N/A for strike rate; batters without bowling records display N/A for economy. Coaches can also load any custom CSV entirely client-side.
          </p>
        </div>

        <div className="rounded-xl border border-slate-400/12 bg-[#080D16]/75 p-4">
          <div className="flex items-center gap-2">
            <Sigma className="h-4 w-4 text-[#0284C7]" />
            <h3 className="font-display text-sm font-bold text-white">Three Normalization Formulas</h3>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-400">
            <li className={normalization === 'minmax' ? 'text-slate-100' : ''}>
              <strong className="text-[#C8FF3D]">Min-Max (0–100):</strong>{' '}
              <code>100 × (x − min) / (max − min)</code> (inverted for economy).
            </li>
            <li className={normalization === 'zscore' ? 'text-slate-100' : ''}>
              <strong className="text-[#38BDF8]">Z-Score (±3σ):</strong>{' '}
              <code>clamp(50 + ((x − μ) / σ) × (50 / 3), 0, 100)</code> (inverted for economy).
            </li>
            <li className={normalization === 'percentile' ? 'text-slate-100' : ''}>
              <strong className="text-[#F59E0B]">Percentile Rank:</strong>{' '}
              <code>100 × (below + (equal − 1)/2) / (N − 1)</code> (lower economy counts as worse).
            </li>
          </ul>
          <p className="mt-2 text-[11px] text-slate-500">
            Derived stats: Strike Rate = 100 × runs / balls faced; Economy = runs conceded / overs.
          </p>
        </div>

        <div className="rounded-xl border border-slate-400/12 bg-[#080D16]/75 p-4">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#D97706]" />
            <h3 className="font-display text-sm font-bold text-white">Weighting &amp; Ranking Rules</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Metrics normalize across the full selected format pool before team/role filtering. Slider inputs (0–100) normalize to shares summing to 100%. All-zero input falls back to Balanced (25% each). Composite score = weighted sum of normalized ratings, rounded to 2 decimals. Equal rounded scores share rank (lower ID breaks display order).
          </p>
        </div>
      </div>

      {/* Data-Consistency & Edge-Case Matrix */}
      <div className="mt-4 rounded-xl border border-slate-400/12 bg-[#080D16]/65 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-sm font-bold text-white">
              Data-Consistency &amp; Edge-Case Handling
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums text-slate-400">
            <span className="rounded bg-[#101A2B] px-2 py-0.5">{format} visible: <strong className="text-white">{rows.length}</strong></span>
            <span className="rounded bg-[#101A2B] px-2 py-0.5">Non-bowlers: <strong className="text-white">{nonBowlers}</strong></span>
            <span className="rounded bg-[#101A2B] px-2 py-0.5">Tied scores: <strong className="text-white">{tiedPlayers}</strong></span>
            <span className="rounded bg-[#101A2B] px-2 py-0.5">Small samples (&lt;5m): <strong className={smallSamples ? 'text-amber-300' : 'text-white'}>{smallSamples}</strong></span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                <th className="py-2 pr-3">Edge Case</th>
                <th className={`py-2 px-3 ${normalization === 'minmax' ? 'text-[#C8FF3D]' : ''}`}>Min-Max (0–100)</th>
                <th className={`py-2 px-3 ${normalization === 'zscore' ? 'text-[#38BDF8]' : ''}`}>Z-Score (±3σ)</th>
                <th className={`py-2 pl-3 ${normalization === 'percentile' ? 'text-[#F59E0B]' : ''}`}>Percentile Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10 text-slate-300">
              {EDGE_CASES.map((row) => (
                <tr key={row.case}>
                  <td className="py-2 pr-3 font-medium text-slate-200">{row.case}</td>
                  <td className={`py-2 px-3 ${normalization === 'minmax' ? 'bg-[#C8FF3D]/[0.05] text-white' : 'text-slate-400'}`}>{row.minmax}</td>
                  <td className={`py-2 px-3 ${normalization === 'zscore' ? 'bg-[#38BDF8]/[0.05] text-white' : 'text-slate-400'}`}>{row.zscore}</td>
                  <td className={`py-2 pl-3 ${normalization === 'percentile' ? 'bg-[#F59E0B]/[0.05] text-white' : 'text-slate-400'}`}>{row.percentile}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
