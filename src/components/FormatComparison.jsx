import { useMemo, useState } from 'react'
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
import { Globe2, Award, Zap, Compass } from 'lucide-react'
import { analyze } from '../engine/cricket.mjs'
import { ROLE_COLORS, formatScore, formatSigned } from '../utils/format.js'

function FormatTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="min-w-[205px] rounded-lg border border-slate-400/25 bg-[#080D16]/96 p-3 text-xs shadow-xl">
      <div className="border-b border-slate-400/15 pb-1.5">
        <div className="font-display font-bold text-white">{p.name}</div>
        <div className="text-[10px]" style={{ color: ROLE_COLORS[p.role] }}>
          {p.team} • {p.role} • {p.tag}
        </div>
      </div>
      <div className="mt-2 space-y-1 tabular-nums text-slate-300">
        <div className="flex justify-between gap-4">
          <span className="text-[#C8FF3D]">T20 Score</span>
          <span className="font-semibold text-white">
            {formatScore(p.t20Score)} (#{p.t20Rank})
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#38BDF8]">ODI Score</span>
          <span className="font-semibold text-white">
            {formatScore(p.odiScore)} (#{p.odiRank})
          </span>
        </div>
        <div className="flex justify-between gap-4 border-t border-slate-400/12 pt-1">
          <span>Cross-Format Avg</span>
          <span className="font-bold text-white">{formatScore(p.avgScore)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Gap (T20 − ODI)</span>
          <span className={p.gap > 0 ? 'text-[#C8FF3D]' : p.gap < 0 ? 'text-[#38BDF8]' : 'text-slate-300'}>
            {formatSigned(p.gap)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function FormatComparison({ team, role, weights, normalization = 'minmax', records, onSelectPlayerA }) {
  const [limit, setLimit] = useState(8)

  const combined = useMemo(() => {
    const t20 = analyze({ format: 'T20', team, role, weights, normalization }, records).rows
    const odi = analyze({ format: 'ODI', team, role, weights, normalization }, records).rows
    const odiById = new Map(odi.map((p) => [p.id, p]))
    return t20
      .map((p) => {
        const o = odiById.get(p.id)
        if (!o) return null
        const avgScore = +((p.score + o.score) / 2).toFixed(2)
        const gap = +(p.score - o.score).toFixed(2)
        const tag = gap > 8 ? 'T20 Specialist' : gap < -8 ? 'ODI Specialist' : 'All-Format'
        return {
          id: p.id,
          name: p.name,
          team: p.team,
          role: p.role,
          t20Score: p.score,
          t20Rank: p.rank,
          odiScore: o.score,
          odiRank: o.rank,
          avgScore,
          gap,
          tag,
        }
      })
      .filter(Boolean)
      .sort((a, b) => b.avgScore - a.avgScore || a.id - b.id)
  }, [team, role, weights, normalization, records])

  const allFormatLeader = combined[0] ?? null
  const t20Specialist = useMemo(
    () => [...combined].sort((a, b) => b.gap - a.gap || b.t20Score - a.t20Score)[0] ?? null,
    [combined],
  )
  const odiSpecialist = useMemo(
    () => [...combined].sort((a, b) => a.gap - b.gap || b.odiScore - a.odiScore)[0] ?? null,
    [combined],
  )

  const chartRows = limit === 'all' ? combined : combined.slice(0, limit)
  const chartHeight = Math.max(300, chartRows.length * 36 + 44)

  const handleInspect = (id) => {
    onSelectPlayerA?.(id)
    document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
  }

  return (
    <section id="formats" aria-label="Cross-Format T20 vs ODI Comparison" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]">
            <Globe2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Cross-Format Consistency: T20 vs ODI
            </h2>
            <p className="text-xs text-slate-400">
              Compare every player across both formats under the active weights ({team} • {role})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-400/15 bg-[#080D16] p-0.5 text-[11px]">
          {[
            { val: 8, label: 'Top 8' },
            { val: 'all', label: `All (${combined.length})` },
          ].map((opt) => (
            <button
              key={String(opt.val)}
              type="button"
              onClick={() => setLimit(opt.val)}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                limit === opt.val ? 'bg-[#1E2E47] text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Specialist Highlights */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          {
            label: 'All-Format Leader',
            icon: Award,
            accent: '#C8FF3D',
            player: allFormatLeader,
            metric: allFormatLeader ? `${formatScore(allFormatLeader.avgScore)} avg` : 'N/A',
            sub: allFormatLeader
              ? `T20 #${allFormatLeader.t20Rank} (${formatScore(allFormatLeader.t20Score)}) • ODI #${allFormatLeader.odiRank} (${formatScore(allFormatLeader.odiScore)})`
              : '',
          },
          {
            label: 'Biggest T20 Edge',
            icon: Zap,
            accent: '#F59E0B',
            player: t20Specialist,
            metric: t20Specialist ? `${formatSigned(t20Specialist.gap)} pts` : 'N/A',
            sub: t20Specialist
              ? `T20 ${formatScore(t20Specialist.t20Score)} vs ODI ${formatScore(t20Specialist.odiScore)}`
              : '',
          },
          {
            label: 'Biggest ODI Edge',
            icon: Compass,
            accent: '#38BDF8',
            player: odiSpecialist,
            metric: odiSpecialist ? `${formatSigned(-odiSpecialist.gap)} pts` : 'N/A',
            sub: odiSpecialist
              ? `ODI ${formatScore(odiSpecialist.odiScore)} vs T20 ${formatScore(odiSpecialist.t20Score)}`
              : '',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <button
              key={card.label}
              type="button"
              disabled={!card.player}
              onClick={() => card.player && handleInspect(card.player.id)}
              className="cursor-pointer rounded-xl border border-slate-400/12 bg-[#080D16]/75 p-3.5 text-left transition-colors hover:border-slate-400/35 disabled:cursor-default"
            >
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                <span>{card.label}</span>
                <Icon className="h-3.5 w-3.5" style={{ color: card.accent }} />
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="font-display text-lg font-bold text-white truncate">
                  {card.player?.name ?? 'N/A'}
                </span>
                <span className="font-display text-sm font-bold tabular-nums" style={{ color: card.accent }}>
                  {card.metric}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400 tabular-nums">{card.sub}</div>
            </button>
          )
        })}
      </div>

      {/* Grouped Bar Chart */}
      <div className="mt-4 rounded-xl border border-slate-400/12 bg-[#080D16]/65 p-4">
        {combined.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No players appear in both T20 and ODI under the current dataset/filter. Upload both formats for the same player to compare consistency.
          </div>
        ) : (
        <div className="w-full" style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <BarChart
              data={chartRows}
              layout="vertical"
              margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
              barGap={3}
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
                width={66}
                tick={{ fill: '#E2E8F0', fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<FormatTooltip />} cursor={{ fill: 'rgba(148,163,184,0.06)' }} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
              <Bar
                dataKey="t20Score"
                name="T20 Score"
                fill="#C8FF3D"
                radius={[0, 4, 4, 0]}
                onClick={(entry) => {
                  const id = entry?.id ?? entry?.payload?.id
                  if (id) handleInspect(id)
                }}
                className="cursor-pointer"
              />
              <Bar
                dataKey="odiScore"
                name="ODI Score"
                fill="#38BDF8"
                radius={[0, 4, 4, 0]}
                onClick={(entry) => {
                  const id = entry?.id ?? entry?.payload?.id
                  if (id) handleInspect(id)
                }}
                className="cursor-pointer"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        )}
        <p className="mt-2 text-[11px] text-slate-500">
          Ranked by mean score across T20 and ODI. Click any player card or bar to inspect in Head-to-Head.
        </p>
      </div>
    </section>
  )
}
