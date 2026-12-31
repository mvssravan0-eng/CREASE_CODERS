import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Layers, Info } from 'lucide-react'
import { analyze, teams, roles } from '../engine/cricket.mjs'
import { METRIC_KEYS, METRIC_META, ROLE_COLORS, formatEconomy, formatScore } from '../utils/format.js'

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const g = payload[0].payload
  return (
    <div className="min-w-[205px] rounded-lg border border-slate-400/25 bg-[#080D16]/96 p-3 text-xs shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-slate-400/15 pb-1.5">
        <div>
          <div className="font-display font-bold text-white">{g.name}</div>
          <div className="text-[10px] text-slate-400">
            {g.count} players • Top: {g.topName} ({formatScore(g.topScore)})
          </div>
        </div>
        <span className="font-display text-sm font-bold text-[#C8FF3D] tabular-nums">
          {formatScore(g.avgScore)}
        </span>
      </div>
      <div className="mt-2 space-y-1 tabular-nums">
        {METRIC_KEYS.map((k) => (
          <div key={k} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: METRIC_META[k].color }}
              />
              Avg {METRIC_META[k].label}
            </span>
            <span className="font-medium text-white">+{g[k].toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between border-t border-slate-400/12 pt-1.5 text-[10px] text-slate-400 tabular-nums">
        <span>Mean SR: {g.avgStrikeRate !== null ? g.avgStrikeRate.toFixed(1) : 'N/A'}</span>
        <span>Mean Econ: {formatEconomy(g.avgEconomy)}</span>
      </div>
    </div>
  )
}

export default function GroupBreakdown({
  format,
  team,
  role,
  weights,
  normalization = 'minmax',
  teamOptions = teams,
  records,
  onTeamChange,
  onRoleChange,
}) {
  const [groupBy, setGroupBy] = useState('role')

  const fullPool = useMemo(
    () => analyze({ format, team: 'All', role: 'All', weights, normalization }, records).rows,
    [format, weights, normalization, records],
  )

  const groups = useMemo(() => {
    const names = groupBy === 'role' ? roles : teamOptions
    return names.map((name) => {
      const members = fullPool.filter((p) => (groupBy === 'role' ? p.role === name : p.team === name))
      const count = members.length || 1
      const avgScore = +(members.reduce((s, p) => s + p.score, 0) / count).toFixed(2)
      const batters = members.filter((p) => p.ballsFaced > 0 && p.strikeRate !== null)
      const avgStrikeRate = batters.length
        ? +(batters.reduce((s, p) => s + p.strikeRate, 0) / batters.length).toFixed(2)
        : null
      const bowlers = members.filter((p) => p.overs > 0)
      const avgEconomy = bowlers.length
        ? +(bowlers.reduce((s, p) => s + p.economy, 0) / bowlers.length).toFixed(2)
        : null
      const contrib = Object.fromEntries(
        METRIC_KEYS.map((k) => [
          k,
          +(members.reduce((s, p) => s + (p.contributions?.[k] ?? 0), 0) / count).toFixed(2),
        ]),
      )
      const top = members[0] ?? null
      return {
        name,
        count: members.length,
        avgScore,
        avgStrikeRate,
        avgEconomy,
        topName: top?.name ?? 'N/A',
        topScore: top?.score ?? 0,
        ...contrib,
      }
    }).sort((a, b) => b.avgScore - a.avgScore)
  }, [fullPool, groupBy, teamOptions])

  const roleGapNote = useMemo(() => {
    if (groupBy !== 'role') return null
    const ar = groups.find((g) => g.name === 'All-rounder')
    const bat = groups.find((g) => g.name === 'Batter')
    const bowl = groups.find((g) => g.name === 'Bowler')
    if (!ar || !bat || !bowl) return null
    const gap = +(ar.avgScore - Math.max(bat.avgScore, bowl.avgScore)).toFixed(1)
    if (gap >= 10) {
      return `Under the current weights, all-rounders average ${gap.toFixed(1)} pts higher than the next role because they earn points in both batting and bowling.`
    }
    return null
  }, [groupBy, groups])

  const activeFilter = groupBy === 'role' ? role : team

  const handleCardClick = (name) => {
    if (groupBy === 'role') {
      onRoleChange(role === name ? 'All' : name)
    } else {
      onTeamChange(team === name ? 'All' : name)
    }
  }

  return (
    <section id="breakdown" aria-label="Role and Team Breakdown" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {groupBy === 'role' ? 'Role Breakdown' : 'Team Breakdown'}
            </h2>
            <p className="text-xs text-slate-400">
              Mean weighted contribution across the full {format} pool ({fullPool.length} players) • Click a card to filter
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-400/15 bg-[#080D16] p-0.5 text-xs">
          {[
            { id: 'role', label: 'By Role' },
            { id: 'team', label: 'By Team' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={groupBy === opt.id}
              onClick={() => setGroupBy(opt.id)}
              className={`cursor-pointer rounded-md px-3 py-1.5 font-display font-semibold transition-colors ${
                groupBy === opt.id
                  ? 'bg-[#C8FF3D] text-[#080D16]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {roleGapNote && (
        <div className="mt-3.5 flex items-center gap-2 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs text-slate-200">
          <Info className="h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>{roleGapNote}</span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Stacked Avg Contribution Chart */}
        <div className="flex flex-col rounded-xl border border-slate-400/12 bg-[#080D16]/65 p-4 xl:col-span-7">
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

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%" minHeight={260}>
              <BarChart data={groups} margin={{ top: 8, right: 12, left: -12, bottom: 4 }} barCategoryGap="28%">
                <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#CBD5E1', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<BreakdownTooltip />} cursor={{ fill: 'rgba(148,163,184,0.06)' }} />
                {METRIC_KEYS.map((k, idx) => (
                  <Bar
                    key={k}
                    dataKey={k}
                    stackId="avg"
                    fill={METRIC_META[k].color}
                    maxBarSize={68}
                    radius={idx === METRIC_KEYS.length - 1 ? [5, 5, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Summary Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
          {groups.map((g) => {
            const isSelected = activeFilter === g.name
            const accent = groupBy === 'role' ? ROLE_COLORS[g.name] || '#C8FF3D' : '#38BDF8'
            return (
              <button
                key={g.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCardClick(g.name)}
                className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#C8FF3D] bg-[#C8FF3D]/10'
                    : 'border-slate-400/12 bg-[#080D16]/75 hover:border-slate-400/35'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                    <span className="font-display text-sm font-bold text-white">{g.name}</span>
                    <span className="text-[11px] text-slate-500 tabular-nums">{g.count} players</span>
                  </div>
                  <span className="font-display text-lg font-bold text-[#C8FF3D] tabular-nums">
                    {formatScore(g.avgScore)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-400 tabular-nums">
                  <span>
                    Top: <strong className="text-slate-200">{g.topName}</strong> ({formatScore(g.topScore)})
                  </span>
                  <span>
                    SR {g.avgStrikeRate !== null ? g.avgStrikeRate.toFixed(1) : 'N/A'} • Econ {formatEconomy(g.avgEconomy)}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
