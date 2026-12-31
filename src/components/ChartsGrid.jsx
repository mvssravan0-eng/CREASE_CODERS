import { useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
  Cell,
} from 'recharts'
import { BarChart3, Crosshair } from 'lucide-react'
import { METRIC_KEYS, METRIC_META, ROLE_COLORS, formatEconomy, formatScore } from '../utils/format.js'

function StackedTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="min-w-[200px] rounded-lg border border-slate-400/25 bg-[#080D16]/96 p-3 text-xs shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-slate-400/15 pb-1.5">
        <div>
          <span className="font-display font-bold text-white">#{d.rank} {d.name}</span>
          <div className="text-[10px] text-slate-400">{d.team} • {d.role}</div>
        </div>
        <span className="font-display text-sm font-bold text-[#C8FF3D] tabular-nums">
          {formatScore(d.score)}
        </span>
      </div>
      <div className="mt-2 space-y-1">
        {METRIC_KEYS.map((k) => (
          <div key={k} className="flex items-center justify-between gap-4 tabular-nums">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: METRIC_META[k].color }}
              />
              {METRIC_META[k].label}
            </span>
            <span className="font-medium text-white">+{d[k].toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScatterTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="min-w-[190px] rounded-lg border border-slate-400/25 bg-[#080D16]/96 p-3 text-xs shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-slate-400/15 pb-1.5">
        <div>
          <div className="font-display font-bold text-white">{p.name}</div>
          <div className="text-[10px]" style={{ color: ROLE_COLORS[p.role] }}>
            {p.team} • {p.role}
          </div>
        </div>
        <span className="font-display text-xs font-bold text-[#C8FF3D] tabular-nums">
          #{p.rank}
        </span>
      </div>
      <div className="mt-2 space-y-1 tabular-nums text-slate-300">
        <div className="flex justify-between">
          <span>Runs</span>
          <span className="font-semibold text-white">{p.runs}</span>
        </div>
        <div className="flex justify-between">
          <span>Strike Rate</span>
          <span className="font-semibold text-[#0284C7]">
            {p.strikeRate !== null && p.strikeRate !== undefined ? p.strikeRate.toFixed(2) : 'N/A'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Composite Score</span>
          <span className="font-semibold text-[#C8FF3D]">{formatScore(p.score)}</span>
        </div>
        <div className="flex justify-between">
          <span>Wickets / Econ</span>
          <span className="text-slate-200">
            {p.overs > 0 ? `${p.wickets}w / ${formatEconomy(p.economy)}` : 'N/A'}
          </span>
        </div>
      </div>
      <div className="mt-2 border-t border-slate-400/12 pt-1.5 text-[10px] text-slate-400">
        Click dot to compare as Player A
      </div>
    </div>
  )
}

export default function ChartsGrid({ rows, format, avgStrikeRate, onSelectPlayerA }) {
  const [limit, setLimit] = useState(10)

  const displayRows = limit === 'all' ? rows : rows.slice(0, limit)
  const stackedData = displayRows.map((p) => ({
    id: p.id,
    name: p.name,
    team: p.team,
    role: p.role,
    rank: p.rank,
    score: p.score,
    runs: +(p.contributions.runs ?? 0).toFixed(2),
    strikeRate: +(p.contributions.strikeRate ?? 0).toFixed(2),
    wickets: +(p.contributions.wickets ?? 0).toFixed(2),
    economy: +(p.contributions.economy ?? 0).toFixed(2),
  }))

  const battingRows = rows.filter((p) => p.ballsFaced > 0 && p.strikeRate !== null)
  const avgRuns = battingRows.length
    ? Math.round(battingRows.reduce((sum, p) => sum + p.runs, 0) / battingRows.length)
    : 0

  const barHeight = Math.max(300, stackedData.length * 30 + 36)

  return (
    <section
      id="visuals"
      aria-label="Interactive Visualizations"
      className="grid scroll-mt-20 grid-cols-1 gap-4 xl:grid-cols-12"
    >
      {/* Chart 1: Weighted Horizontal Stacked Bar Chart */}
      <div className="panel flex flex-col p-4 sm:p-5 xl:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8FF3D]/25 bg-[#C8FF3D]/10 text-[#C8FF3D]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                Weighted Contribution Breakdown
              </h2>
              <p className="text-xs text-slate-400">
                Composite score stacked by active {format} strategy weights
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-400/15 bg-[#080D16] p-0.5 text-[11px]">
            {[
              { val: 8, label: 'Top 8' },
              { val: 10, label: 'Top 10' },
              { val: 'all', label: `All (${rows.length})` },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => setLimit(opt.val)}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                  limit === opt.val
                    ? 'bg-[#1E2E47] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inline Legend */}
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
          {METRIC_KEYS.map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: METRIC_META[k].color }}
              />
              {METRIC_META[k].label}
            </span>
          ))}
        </div>

        <div className="w-full" style={{ height: barHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stackedData}
              layout="vertical"
              margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
              barCategoryGap="24%"
            >
              <CartesianGrid stroke="rgba(148,163,184,0.1)" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.18)' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={118}
                tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<StackedTooltip />} cursor={{ fill: 'rgba(101,163,13,0.08)' }} />
              {METRIC_KEYS.map((k, idx) => (
                <Bar
                  key={k}
                  dataKey={k}
                  stackId="score"
                  fill={METRIC_META[k].color}
                  radius={idx === METRIC_KEYS.length - 1 ? [0, 4, 4, 0] : [0, 0, 0, 0]}
                  isAnimationActive
                  animationDuration={350}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Runs vs Strike Rate Scatter Plot */}
      <div className="panel flex flex-col p-4 sm:p-5 xl:col-span-5">
        <div className="flex items-start justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/10 text-[#38BDF8]">
              <Crosshair className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                Runs vs Strike Rate Matrix
              </h2>
              <p className="text-xs text-slate-400">
                Bubble size = composite score • Click any player to inspect
              </p>
            </div>
          </div>
        </div>

        {/* Role Legend */}
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
          {Object.entries(ROLE_COLORS).map(([roleName, color]) => (
            <span key={roleName} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {roleName}
            </span>
          ))}
        </div>

        <div className="min-h-[300px] flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <ScatterChart margin={{ top: 12, right: 16, left: 10, bottom: 18 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.1)" />
              <XAxis
                type="number"
                dataKey="runs"
                name="Runs"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.18)' }}
                tickLine={false}
                label={{
                  value: 'Runs',
                  position: 'insideBottom',
                  offset: -10,
                  fill: '#64748B',
                  fontSize: 11,
                }}
              />
              <YAxis
                type="number"
                dataKey="strikeRate"
                name="Strike Rate"
                domain={['auto', 'auto']}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.18)' }}
                tickLine={false}
                label={{
                  value: 'Strike Rate',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 0,
                  fill: '#64748B',
                  fontSize: 11,
                  style: { textAnchor: 'middle' },
                }}
              />
              <ZAxis type="number" dataKey="score" range={[55, 290]} name="Score" />
              <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#475569' }} />
              {avgRuns > 0 && (
                <ReferenceLine
                  x={avgRuns}
                  stroke="rgba(148,163,184,0.3)"
                  strokeDasharray="4 4"
                />
              )}
              {avgStrikeRate !== null && avgStrikeRate !== undefined && (
                <ReferenceLine
                  y={avgStrikeRate}
                  stroke="rgba(2,132,199,0.45)"
                  strokeDasharray="4 4"
                />
              )}
              <Scatter
                name="Players"
                data={battingRows}
                onClick={(entry) => {
                  const id = entry?.id ?? entry?.payload?.id
                  if (id && onSelectPlayerA) {
                    onSelectPlayerA(id)
                  }
                }}
                className="cursor-pointer"
              >
                {battingRows.map((p) => (
                  <Cell
                    key={p.id}
                    fill={ROLE_COLORS[p.role] || '#0284C7'}
                    fillOpacity={0.88}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
          <span>Dashed X: avg {avgRuns} runs</span>
          <span>Dashed Y: avg {avgStrikeRate !== null && avgStrikeRate !== undefined ? avgStrikeRate.toFixed(1) : 'N/A'} SR</span>
        </div>
      </div>
    </section>
  )
}
