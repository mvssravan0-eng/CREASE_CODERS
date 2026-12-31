import { motion } from 'motion/react'
import { Trophy, Zap, ShieldCheck, Users, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { formatEconomy, formatScore, formatSigned } from '../utils/format.js'
import PlayerAvatar from './PlayerAvatar.jsx'

function DeltaBadge({ delta }) {
  if (!delta) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-slate-800/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
        <Minus className="h-3 w-3" /> 0
      </span>
    )
  }
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-400 tabular-nums">
        <TrendingUp className="h-3 w-3" /> +{delta}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-400 tabular-nums">
      <TrendingDown className="h-3 w-3" /> {delta}
    </span>
  )
}

export default function KpiStrip({ kpis, rows, format, team, role, formatPoolCount = 78 }) {
  const top = kpis?.top
  const bestEcon = kpis?.bestEconomy
  const bestSR = kpis?.bestStrikeRate
  const avgSR = kpis?.avgStrikeRate

  const roleCounts = rows.reduce(
    (acc, p) => {
      acc[p.role] = (acc[p.role] || 0) + 1
      return acc
    },
    { Batter: 0, 'All-rounder': 0, Bowler: 0 },
  )

  const cards = [
    {
      id: 'top',
      label: 'Top Ranked Player',
      icon: Trophy,
      accent: '#65A30D',
      content: top ? (
        <>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <PlayerAvatar player={top} size={38} rounded="rounded-xl" />
              <span className="font-display text-2xl font-bold tracking-tight text-white truncate">
                {top.name}
              </span>
            </div>
            <span className="font-display text-2xl font-bold text-[#C8FF3D] tabular-nums shrink-0">
              {formatScore(top.score)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span className="truncate">
              {top.team} • {top.role}
            </span>
            <DeltaBadge delta={top.delta} />
          </div>
        </>
      ) : (
        <div className="mt-3 text-lg font-semibold text-slate-500">N/A</div>
      ),
    },
    {
      id: 'sr',
      label: 'Average Strike Rate',
      icon: Zap,
      accent: '#0284C7',
      content: (
        <>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
              {avgSR !== null && avgSR !== undefined ? avgSR.toFixed(2) : 'N/A'}
            </span>
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              runs / 100b
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span className="shrink-0">{format} simple player mean</span>
            <span className="truncate tabular-nums text-slate-300" title={bestSR ? `${bestSR.name}: ${bestSR.strikeRate.toFixed(2)} SR` : undefined}>
              {bestSR ? `Top: ${bestSR.name} (${bestSR.strikeRate.toFixed(1)})` : '—'}
            </span>
          </div>
        </>
      ),
    },
    {
      id: 'econ',
      label: 'Best Bowling Economy',
      icon: ShieldCheck,
      accent: '#7C3AED',
      content: bestEcon ? (
        <>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
              {formatEconomy(bestEcon.economy)}
            </span>
            <span className="rounded bg-[#A78BFA]/15 px-2 py-0.5 font-display text-xs font-semibold text-[#C4B5FD]">
              {bestEcon.name}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>
              {bestEcon.team} • {bestEcon.role}
            </span>
            <span className="tabular-nums text-slate-300">
              {bestEcon.wickets}w / {bestEcon.overs}ov
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-400">
            N/A
          </div>
          <p className="mt-2 text-xs text-slate-500">
            No eligible bowlers in current filter
          </p>
        </>
      ),
    },
    {
      id: 'count',
      label: 'Total Players',
      icon: Users,
      accent: '#D97706',
      content: (
        <>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
              {rows.length}
            </span>
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              of {formatPoolCount} in {format}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium tabular-nums">
            <span className="rounded bg-[#C8FF3D]/12 px-1.5 py-0.5 text-[#C8FF3D]">
              BAT {roleCounts.Batter}
            </span>
            <span className="rounded bg-[#38BDF8]/12 px-1.5 py-0.5 text-[#38BDF8]">
              AR {roleCounts['All-rounder']}
            </span>
            <span className="rounded bg-[#F59E0B]/12 px-1.5 py-0.5 text-[#FBBF24]">
              BOWL {roleCounts.Bowler}
            </span>
            {(team !== 'All' || role !== 'All') && (
              <span className="ml-auto text-[10px] uppercase tracking-wider text-slate-400">
                Filtered
              </span>
            )}
          </div>
        </>
      ),
    },
  ]

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, i) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: i * 0.04 }}
            className="panel relative overflow-hidden p-4 transition-colors hover:border-slate-400/25"
          >
            {/* Top hairline accent */}
            <div
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{ backgroundColor: card.accent, opacity: 0.85 }}
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {card.label}
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-400/15 bg-[#080D16]"
                style={{ color: card.accent }}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            {card.content}
            {card.id === 'top' && top && top.score !== top.oldScore && (
              <div className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
                Score {formatSigned(top.score - top.oldScore)} vs baseline
              </div>
            )}
          </motion.div>
        )
      })}
    </section>
  )
}
