import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Download,
} from 'lucide-react'
import {
  METRIC_KEYS,
  METRIC_META,
  ROLE_COLORS,
  TEAM_ABBR,
  formatEconomy,
  formatScore,
  formatSigned,
} from '../utils/format.js'
import PlayerAvatar from './PlayerAvatar.jsx'

function RankDelta({ delta }) {
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-400 tabular-nums">
        <TrendingUp className="h-3 w-3" />+{delta}
      </span>
    )
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-400 tabular-nums">
        <TrendingDown className="h-3 w-3" />{delta}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-slate-800/60 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
      <Minus className="h-3 w-3" />
    </span>
  )
}

export default function Leaderboard({
  rows,
  format,
  playerAId,
  playerBId,
  onSelectPlayerA,
  onSelectPlayerB,
  onExportCsv,
}) {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  const trimmed = query.trim().toLowerCase()
  const visibleRows = trimmed
    ? rows.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.team.toLowerCase().includes(trimmed) ||
          p.role.toLowerCase().includes(trimmed),
      )
    : rows

  const maxScore = Math.max(...rows.map((r) => r.score), 1)

  return (
    <section id="leaderboard" className="panel scroll-mt-20 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 px-4 py-4 sm:px-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold text-white">
              Live Performance Leaderboard
            </h2>
            <span className="rounded border border-slate-400/15 bg-[#080D16] px-2 py-0.5 font-display text-[11px] font-semibold text-slate-300 tabular-nums">
              {visibleRows.length} players
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Animated rankings for {format} • Click a row for breakdown, or pin A / B to compare
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Legend */}
          <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-400">
            {METRIC_KEYS.map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: METRIC_META[k].color }}
                />
                {METRIC_META[k].short}
              </span>
            ))}
          </div>

          {/* Search */}
          <div className="no-print relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search player, team..."
              className="w-48 rounded-lg border border-slate-400/15 bg-[#080D16] py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none transition-colors focus:border-[#C8FF3D]/60 sm:w-56"
            />
          </div>

          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="no-print cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#C8FF3D]/50 hover:text-[#C8FF3D]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Table Header & Animated Rows (scroll cleanly at tablet width with sticky Player column) */}
      <div className="overflow-x-auto">
      <div className="hidden md:grid md:min-w-[840px] grid-cols-[52px_68px_minmax(170px,1.25fr)_110px_110px_minmax(170px,1.35fr)_104px] items-center gap-3 border-b border-slate-400/12 bg-[#0D1522] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        <span>Rank</span>
        <span>Move</span>
        <span className="md:sticky md:left-0 md:z-10 md:bg-[#0D1522] md:pr-2">Player</span>
        <span>Team / Role</span>
        <span className="text-right">Score</span>
        <span>Contribution Breakdown</span>
        <span className="text-right">Compare</span>
      </div>

      {/* Animated Rows */}
      <div className="divide-y divide-slate-400/10 md:min-w-[840px]">
        <AnimatePresence initial={false}>
          {visibleRows.map((p) => {
            const expanded = expandedId === p.id
            const isA = p.id === playerAId
            const isB = p.id === playerBId
            const isTop = p.rank === 1
            const roleColor = ROLE_COLORS[p.role] || '#94A3B8'

            return (
              <motion.div
                key={p.id}
                layout
                transition={{
                  layout: { type: 'spring', stiffness: 420, damping: 36 },
                }}
                className={`transition-colors ${
                  isTop
                    ? 'bg-[#C8FF3D]/[0.04]'
                    : expanded
                      ? 'bg-[#0D1522]/90'
                      : 'hover:bg-slate-800/30'
                }`}
              >
                {/* Main row */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(expanded ? null : p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setExpandedId(expanded ? null : p.id)
                    }
                  }}
                  className="grid cursor-pointer grid-cols-[44px_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5 md:grid-cols-[52px_68px_minmax(170px,1.25fr)_110px_110px_minmax(170px,1.35fr)_104px]"
                >
                  {/* Rank */}
                  <div className="flex items-center gap-1">
                    <span
                      className={`font-display text-sm font-bold tabular-nums ${
                        isTop
                          ? 'text-[#C8FF3D]'
                          : p.rank <= 3
                            ? 'text-white'
                            : 'text-slate-400'
                      }`}
                    >
                      #{p.rank}
                    </span>
                  </div>

                  {/* Delta (Desktop) */}
                  <div className="hidden md:flex">
                    <RankDelta delta={p.delta} />
                  </div>

                  {/* Player */}
                  <div className={`min-w-0 md:sticky md:left-0 md:z-10 md:py-0.5 md:pr-2 ${isTop ? 'md:bg-[#152130]' : 'md:bg-[#101A2B]'}`}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PlayerAvatar player={p} size={30} rounded="rounded-full" />
                      <span className="truncate font-display text-sm font-bold text-white">
                        {p.name}
                      </span>
                      {p.isCustom && (
                        <span className="shrink-0 rounded border border-[#C8FF3D]/35 bg-[#C8FF3D]/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#C8FF3D]">
                          Custom
                        </span>
                      )}
                      {(p.smallSample || (p.matches ?? 10) < 5) && (
                        <span
                          title={`Small sample size: only ${p.matches} match${p.matches === 1 ? '' : 'es'}`}
                          className="shrink-0 rounded border border-amber-400/35 bg-amber-500/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300"
                        >
                          Small Sample
                        </span>
                      )}
                      {p.readiness && (
                        <span
                          title={`Readiness: ${p.readiness} • Fatigue ${p.workload}/100${p.safeOversCap ? ` • Overs ${p.overs}/${p.safeOversCap}${p.oversLoadRisk ? ' (Injury risk)' : ''}` : ''}`}
                          className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                            p.readiness === 'High Fatigue'
                              ? 'border border-rose-500/35 bg-rose-500/12 text-rose-300'
                              : p.readiness === 'Manage Load'
                                ? 'border border-amber-400/30 bg-amber-500/10 text-amber-300'
                                : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              p.readiness === 'High Fatigue'
                                ? 'bg-rose-400'
                                : p.readiness === 'Manage Load'
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-400'
                            }`}
                          />
                          {p.readiness}
                        </span>
                      )}
                      {expanded ? (
                        <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400 md:hidden">
                      <span>{p.team}</span>
                      <span>•</span>
                      <span style={{ color: roleColor }}>{p.role}</span>
                      <RankDelta delta={p.delta} />
                    </div>
                  </div>

                  {/* Team / Role (Desktop) */}
                  <div className="hidden md:flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-slate-200">
                      {TEAM_ABBR[p.team] || p.team}
                    </span>
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: roleColor }}
                    >
                      {p.role}
                    </span>
                  </div>

                  {/* Score */}
                  <div className="text-right tabular-nums">
                    <div
                      className={`font-display text-sm font-bold ${
                        isTop ? 'text-[#C8FF3D]' : 'text-white'
                      }`}
                    >
                      {formatScore(p.score)}
                    </div>
                    {p.score !== p.oldScore && (
                      <div
                        className={`text-[10px] font-medium ${
                          p.score > p.oldScore ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatSigned(p.score - p.oldScore)}
                      </div>
                    )}
                  </div>

                  {/* Contribution Stacked Mini Bar */}
                  <div className="col-span-3 md:col-span-1">
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#162338]">
                      {METRIC_KEYS.map((k) => {
                        const c = p.contributions?.[k] ?? 0
                        const w = (c / maxScore) * 100
                        if (w <= 0) return null
                        return (
                          <div
                            key={k}
                            style={{
                              width: `${w}%`,
                              backgroundColor: METRIC_META[k].color,
                            }}
                            className="h-full transition-all duration-300"
                            title={`${METRIC_META[k].label}: +${c.toFixed(2)} pts`}
                          />
                        )
                      })}
                    </div>
                    <div className="mt-1 hidden xl:flex items-center justify-between text-[10px] text-slate-500 tabular-nums">
                      <span>
                        {p.ballsFaced > 0 ? `${p.runs}r • ${p.strikeRate.toFixed(1)}sr` : 'No bat data'}
                      </span>
                      <span>
                        {p.overs > 0 ? `${p.wickets}w • ${formatEconomy(p.economy)}ec` : 'No bowl'}
                      </span>
                    </div>
                  </div>

                  {/* Compare buttons */}
                  <div
                    className="col-span-3 flex items-center justify-end gap-1.5 md:col-span-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlayerA(p.id)
                        document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
                      }}
                      title={`Load ${p.name} as Player A`}
                      className={`cursor-pointer rounded border px-2 py-1 font-display text-[10px] font-bold transition-colors ${
                        isA
                          ? 'border-[#C8FF3D] bg-[#C8FF3D] text-[#080D16]'
                          : 'border-slate-400/20 bg-[#080D16] text-slate-300 hover:border-[#C8FF3D]/60 hover:text-[#C8FF3D]'
                      }`}
                    >
                      A
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlayerB(p.id)
                        document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
                      }}
                      title={`Load ${p.name} as Player B`}
                      className={`cursor-pointer rounded border px-2 py-1 font-display text-[10px] font-bold transition-colors ${
                        isB
                          ? 'border-[#38BDF8] bg-[#38BDF8] text-[#080D16]'
                          : 'border-slate-400/20 bg-[#080D16] text-slate-300 hover:border-[#38BDF8]/60 hover:text-[#38BDF8]'
                      }`}
                    >
                      B
                    </button>
                  </div>
                </div>

                {/* Expanded Telemetry Drawer */}
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-slate-400/10 bg-[#080D16]/75"
                    >
                      <div className="grid grid-cols-1 gap-4 px-5 py-4 lg:grid-cols-12">
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-8">
                          {p.metrics.map((m) => {
                            const meta = METRIC_META[m.key]
                            const contrib = p.contributions[m.key] ?? 0
                            const chg = p.changes.find((c) => c.key === m.key)?.points ?? 0
                            return (
                              <div
                                key={m.key}
                                className="rounded-lg border border-slate-400/12 bg-[#101A2B] p-2.5"
                              >
                                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  <span>{meta.label}</span>
                                  <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: meta.color }}
                                  />
                                </div>
                                <div className="mt-1 font-display text-lg font-bold text-white tabular-nums">
                                  {m.eligible
                                    ? m.key === 'economy' || m.key === 'strikeRate'
                                      ? m.value.toFixed(2)
                                      : m.value
                                    : 'N/A'}
                                </div>
                                <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums">
                                  <span className="text-slate-400">
                                    Norm: {m.rating.toFixed(0)}/100
                                  </span>
                                  <span style={{ color: meta.color }}>
                                    +{contrib.toFixed(2)}
                                  </span>
                                </div>
                                {chg !== 0 && (
                                  <div
                                    className={`mt-0.5 text-[10px] font-medium tabular-nums ${
                                      chg > 0 ? 'text-emerald-400' : 'text-rose-400'
                                    }`}
                                  >
                                    {formatSigned(chg)} vs base
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>

                        <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-400/12 bg-[#101A2B] p-3 lg:col-span-4">
                          <div className="text-xs text-slate-300 space-y-1.5">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Strength</span>
                              <span className="font-semibold text-[#C8FF3D]">{p.strength}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Weakness</span>
                              <span className="font-semibold text-rose-300">{p.weakness}</span>
                            </div>
                            <div className="flex justify-between tabular-nums">
                              <span className="text-slate-400">Sample</span>
                              <span className="text-slate-200">
                                {p.matches} matches • {p.ballsFaced} balls • {p.overs} ov
                              </span>
                            </div>
                            <div className="flex justify-between tabular-nums">
                              <span className="text-slate-400">Baseline Rank</span>
                              <span className="text-slate-200">
                                #{p.oldRank} ({formatScore(p.oldScore)})
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPlayerA(p.id)
                                document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
                              }}
                              className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-[#C8FF3D]/40 bg-[#C8FF3D]/10 py-1.5 text-[11px] font-semibold text-[#C8FF3D] hover:bg-[#C8FF3D]/20"
                            >
                              <GitCompare className="h-3 w-3" /> Set A
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPlayerB(p.id)
                                document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
                              }}
                              className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-[#38BDF8]/40 bg-[#38BDF8]/10 py-1.5 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20"
                            >
                              <GitCompare className="h-3 w-3" /> Set B
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {visibleRows.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            No players match &ldquo;{query}&rdquo;. Clear the search to view all {rows.length} ranked players.
          </div>
        )}
      </div>
      </div>
    </section>
  )
}
