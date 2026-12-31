import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { ArrowLeftRight, GitCompare, Award, AlertCircle } from 'lucide-react'
import { METRIC_META, ROLE_COLORS, formatEconomy, formatScore, formatSigned } from '../utils/format.js'
import PlayerAvatar from './PlayerAvatar.jsx'

function H2HTooltip({ active, payload, label, nameA, nameB }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="min-w-[210px] rounded-lg border border-slate-400/25 bg-[#080D16]/96 p-3 text-xs shadow-xl">
      <div className="border-b border-slate-400/15 pb-1.5 font-display font-bold text-white">
        {label} (Normalized 0–100)
      </div>
      <div className="mt-2 space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#C8FF3D]" />
            {nameA}
          </span>
          <span className="font-semibold text-[#C8FF3D]">
            {row.ratingA.toFixed(1)} <span className="text-slate-400">({row.rawA})</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
            {nameB}
          </span>
          <span className="font-semibold text-[#38BDF8]">
            {row.ratingB.toFixed(1)} <span className="text-slate-400">({row.rawB})</span>
          </span>
        </div>
      </div>
    </div>
  )
}

function PlayerBadge({ player, accent, tag }) {
  return (
    <div
      className="rounded-xl border bg-[#080D16]/85 p-3.5"
      style={{ borderColor: `${accent}44` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="rounded px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-[#080D16]"
          style={{ backgroundColor: accent }}
        >
          {tag}
        </span>
        <span className="font-display text-xs font-bold text-slate-300 tabular-nums">
          Rank #{player.rank}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <PlayerAvatar player={player} size={56} rounded="rounded-xl" className="shadow-sm" />
          <h3 className="font-display text-xl font-bold text-white truncate">{player.name}</h3>
        </div>
        <span className="font-display text-xl font-bold tabular-nums" style={{ color: accent }}>
          {formatScore(player.score)}
        </span>
      </div>
      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1.5 text-xs text-slate-400">
        <span>
          {player.team} • <span style={{ color: ROLE_COLORS[player.role] }}>{player.role}</span>
        </span>
        {player.readiness && (
          <span
            title={`Fatigue ${player.workload}/100${player.safeOversCap ? ` • Bowling ${player.overs}/${player.safeOversCap} ov` : ''}`}
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
              player.readiness === 'High Fatigue'
                ? 'border border-rose-500/35 bg-rose-500/12 text-rose-300'
                : player.readiness === 'Manage Load'
                  ? 'border border-amber-400/30 bg-amber-500/10 text-amber-300'
                  : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                player.readiness === 'High Fatigue'
                  ? 'bg-rose-400'
                  : player.readiness === 'Manage Load'
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
              }`}
            />
            {player.readiness} ({player.workload})
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
          <Award className="h-3 w-3" /> {player.strength}
        </span>
        <span className="inline-flex items-center gap-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-rose-300">
          <AlertCircle className="h-3 w-3" /> {player.weakness}
        </span>
      </div>
    </div>
  )
}

export default function PlayerComparison({
  rows,
  playerA,
  playerB,
  onSelectPlayerA,
  onSelectPlayerB,
  onSwap,
}) {
  if (!playerA || !playerB) {
    return (
      <section id="compare" className="panel scroll-mt-20 p-5 text-sm text-slate-400">
        Need at least two players in the current filter to run Head-to-Head comparison.
      </section>
    )
  }

  const metricRows = playerA.metrics.map((mA) => {
    const mB = playerB.metrics.find((m) => m.key === mA.key)
    const fmtRaw = (m) => {
      if (!m?.eligible) return 'N/A'
      if (m.key === 'economy' || m.key === 'strikeRate') return m.value.toFixed(2)
      return String(m.value)
    }
    const ratingDiff = +(mA.rating - mB.rating).toFixed(1)
    return {
      key: mA.key,
      label: METRIC_META[mA.key].label,
      ratingA: +mA.rating.toFixed(1),
      ratingB: +mB.rating.toFixed(1),
      rawA: fmtRaw(mA),
      rawB: fmtRaw(mB),
      ratingDiff,
      eligibleA: mA.eligible,
      eligibleB: mB.eligible,
    }
  })

  const scoreDiff = +(playerA.score - playerB.score).toFixed(2)

  return (
    <section id="compare" className="panel scroll-mt-20 p-4 sm:p-5">
      {/* Header + Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]">
            <GitCompare className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Head-to-Head Player Comparison
            </h2>
            <p className="text-xs text-slate-400">
              Compare normalized 0–100 ratings, raw stats, strengths, and score edge
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <select
            aria-label="Select Player A"
            value={playerA.id}
            onChange={(e) => onSelectPlayerA(Number(e.target.value))}
            className="min-w-0 flex-1 sm:flex-none cursor-pointer rounded-lg border border-[#C8FF3D]/40 bg-[#080D16] px-3 py-1.5 text-xs font-semibold text-[#C8FF3D] outline-none"
          >
            {rows.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#0D1522] text-white">
                A: {p.name} ({p.team} • {p.role})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onSwap}
            title="Swap players"
            className="cursor-pointer shrink-0 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-[#080D16] text-slate-300 transition-colors hover:border-slate-300/40 hover:text-white"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>

          <select
            aria-label="Select Player B"
            value={playerB.id}
            onChange={(e) => onSelectPlayerB(Number(e.target.value))}
            className="min-w-0 flex-1 sm:flex-none cursor-pointer rounded-lg border border-[#38BDF8]/40 bg-[#080D16] px-3 py-1.5 text-xs font-semibold text-[#38BDF8] outline-none"
          >
            {rows.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#0D1522] text-white">
                B: {p.name} ({p.team} • {p.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Player Cards + Normalized Metric Comparison Bars */}
        <div className="flex flex-col gap-3.5 xl:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <PlayerBadge player={playerA} accent="#65A30D" tag="Player A" />
            <PlayerBadge player={playerB} accent="#0284C7" tag="Player B" />
          </div>

          {/* Score Edge Summary */}
          <div className="flex items-center justify-between rounded-lg border border-slate-400/12 bg-[#080D16]/75 px-3.5 py-2 text-xs tabular-nums">
            <span className="text-slate-400">Composite Score Edge</span>
            <span
              className="font-display font-bold"
              style={{
                color: scoreDiff > 0 ? '#3F7D00' : scoreDiff < 0 ? '#0284C7' : '#334155',
              }}
            >
              {scoreDiff > 0
                ? `${playerA.name} leads by +${scoreDiff.toFixed(2)}`
                : scoreDiff < 0
                  ? `${playerB.name} leads by +${Math.abs(scoreDiff).toFixed(2)}`
                  : 'Tied score'}
            </span>
          </div>

          {/* Metric Breakdown Table */}
          <div className="rounded-xl border border-slate-400/12 bg-[#080D16]/65 p-3.5 space-y-3">
            {metricRows.map((m) => (
              <div key={m.key}>
                <div className="mb-1 flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#C8FF3D]">
                    {m.rawA}
                    <span className="ml-1 text-[10px] text-slate-400">({m.ratingA})</span>
                  </span>
                  <span className="font-display text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    {m.label}
                  </span>
                  <span className="font-semibold text-[#38BDF8]">
                    <span className="mr-1 text-[10px] text-slate-400">({m.ratingB})</span>
                    {m.rawB}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex justify-end h-2 rounded-l-full bg-[#162338] overflow-hidden">
                    <div
                      className="h-full bg-[#C8FF3D] transition-all duration-300"
                      style={{ width: `${Math.max(0, Math.min(100, m.ratingA))}%` }}
                    />
                  </div>
                  <div className="flex justify-start h-2 rounded-r-full bg-[#162338] overflow-hidden">
                    <div
                      className="h-full bg-[#38BDF8] transition-all duration-300"
                      style={{ width: `${Math.max(0, Math.min(100, m.ratingB))}%` }}
                    />
                  </div>
                </div>
                <div className="mt-1 text-center text-[10px] text-slate-500 tabular-nums">
                  {m.ratingDiff === 0
                    ? 'Even normalized rating'
                    : `${m.ratingDiff > 0 ? playerA.name : playerB.name} ${formatSigned(
                        Math.abs(m.ratingDiff),
                        1,
                      )} pts higher`}
                </div>
              </div>
            ))}
          </div>

          {/* Compact Raw Stat Footnote */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 tabular-nums">
            <div className="rounded-lg border border-slate-400/10 bg-[#080D16]/60 px-3 py-2">
              <span className="text-[#C8FF3D] font-semibold">{playerA.name}:</span>{' '}
              {playerA.ballsFaced}b • {playerA.overs}ov • {playerA.conceded}rc • Econ {formatEconomy(playerA.economy)}
            </div>
            <div className="rounded-lg border border-slate-400/10 bg-[#080D16]/60 px-3 py-2">
              <span className="text-[#38BDF8] font-semibold">{playerB.name}:</span>{' '}
              {playerB.ballsFaced}b • {playerB.overs}ov • {playerB.conceded}rc • Econ {formatEconomy(playerB.economy)}
            </div>
          </div>
        </div>

        {/* Right: Chart 3 — Head-to-Head Grouped Comparison Bar Chart */}
        <div className="flex flex-col rounded-xl border border-slate-400/12 bg-[#080D16]/65 p-4 xl:col-span-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Normalized Metric Comparison
              </h3>
              <p className="text-xs text-slate-400">
                Normalized 0–100 scale across the full format pool
              </p>
            </div>
          </div>

          <div className="min-h-[300px] flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%" minHeight={300}>
              <BarChart
                data={metricRows}
                margin={{ top: 14, right: 12, left: -12, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: 'rgba(15,23,42,0.16)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<H2HTooltip nameA={playerA.name} nameB={playerB.name} />}
                  cursor={{ fill: 'rgba(15,23,42,0.05)' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />
                <Bar
                  dataKey="ratingA"
                  name={playerA.name}
                  fill="#65A30D"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
                <Bar
                  dataKey="ratingB"
                  name={playerB.name}
                  fill="#0284C7"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  )
}
