import { Pin, RotateCcw, TrendingUp, TrendingDown, Sparkles, ArrowRight } from 'lucide-react'
import {
  METRIC_META,
  formatScore,
  formatSigned,
  summarizeWeightChanges,
} from '../utils/format.js'

function MoverCard({ player, type }) {
  const isGain = type === 'gain'
  const scoreDiff = +(player.score - player.oldScore).toFixed(2)
  const topDriver = player.changes[0]
  const secondDriver = player.changes[1]

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        isGain
          ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
          : 'border-rose-500/25 bg-rose-500/[0.04]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-white truncate">
              {player.name}
            </span>
            <span className="text-[10px] text-slate-400">
              {player.team} • {player.role}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs tabular-nums text-slate-300">
            <span className="text-slate-400">#{player.oldRank}</span>
            <ArrowRight className="h-3 w-3 text-slate-500" />
            <span className="font-display font-bold text-white">#{player.rank}</span>
            <span className="mx-1 text-slate-600">|</span>
            <span className="text-slate-400">{formatScore(player.oldScore)}</span>
            <ArrowRight className="h-3 w-3 text-slate-500" />
            <span className="font-semibold text-white">{formatScore(player.score)}</span>
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0 tabular-nums">
          <span
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-display text-xs font-bold ${
              isGain
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-rose-500/15 text-rose-400'
            }`}
          >
            {isGain ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isGain ? `+${player.delta}` : player.delta}
          </span>
          <span
            className={`mt-1 text-[11px] font-medium ${
              scoreDiff >= 0 ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {formatSigned(scoreDiff)} pts
          </span>
        </div>
      </div>

      {/* Contribution change explanation */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-400/12 pt-2 text-[11px] tabular-nums">
        <span className="text-slate-400">Driver:</span>
        {topDriver && topDriver.points !== 0 && (
          <span
            className="rounded px-1.5 py-0.5 font-medium"
            style={{
              backgroundColor: `${METRIC_META[topDriver.key].color}1C`,
              color: METRIC_META[topDriver.key].color,
            }}
          >
            {topDriver.label} {formatSigned(topDriver.points)}
          </span>
        )}
        {secondDriver && secondDriver.points !== 0 && (
          <span
            className="rounded px-1.5 py-0.5 font-medium"
            style={{
              backgroundColor: `${METRIC_META[secondDriver.key].color}1C`,
              color: METRIC_META[secondDriver.key].color,
            }}
          >
            {secondDriver.label} {formatSigned(secondDriver.points)}
          </span>
        )}
      </div>
    </div>
  )
}

export default function WhatIfEngine({
  rows,
  currentShares,
  baselineShares,
  baselineName,
  activePresetName,
  hasDeltaFromBaseline,
  onPinBaseline,
  onRevertToBaseline,
  onApplyScenario,
}) {
  const weightDiffs = summarizeWeightChanges(currentShares, baselineShares)
  const risers = [...rows]
    .filter((p) => p.delta > 0)
    .sort((a, b) => b.delta - a.delta || (b.score - b.oldScore) - (a.score - a.oldScore))
    .slice(0, 4)

  const fallers = [...rows]
    .filter((p) => p.delta < 0)
    .sort((a, b) => a.delta - b.delta || (a.score - a.oldScore) - (b.score - b.oldScore))
    .slice(0, 4)

  return (
    <section id="whatif" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              What-If Scenario Engine
            </h2>
            <p className="text-xs text-slate-400">
              Comparing <strong className="text-[#C8FF3D]">{activePresetName}</strong> against pinned baseline{' '}
              <strong className="text-[#38BDF8]">{baselineName}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPinBaseline}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/20"
          >
            <Pin className="h-3.5 w-3.5" />
            Pin Current
          </button>
          {hasDeltaFromBaseline && (
            <button
              type="button"
              onClick={onRevertToBaseline}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Revert to {baselineName}
            </button>
          )}
        </div>
      </div>

      {/* Share Diff Strip */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {weightDiffs.map((w) => (
          <div
            key={w.key}
            className="rounded-lg border border-slate-400/12 bg-[#080D16]/75 px-3 py-2 tabular-nums"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: w.color }}
                />
                {w.label}
              </span>
              <span
                className={`font-semibold ${
                  w.diff > 0
                    ? 'text-emerald-400'
                    : w.diff < 0
                      ? 'text-rose-400'
                      : 'text-slate-500'
                }`}
              >
                {w.diff === 0 ? '0%' : `${w.diff > 0 ? '+' : ''}${w.diff.toFixed(1)}%`}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
              <span className="text-slate-400">{w.baseline.toFixed(0)}%</span>
              <ArrowRight className="h-3 w-3 text-slate-600" />
              <span>{w.current.toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Movers or Quick Prompts */}
      {!hasDeltaFromBaseline ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-600/60 bg-[#080D16]/55 p-5 text-center">
          <p className="text-sm font-medium text-slate-200">
            Active weights match your pinned baseline ({baselineName}).
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Move any slider in Strategy Lab or test a one-click scenario below to see who climbs and drops.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {[
              { label: 'Simulate Chase (+Strike Rate)', preset: 'Chase' },
              { label: 'Simulate Defend (+Economy)', preset: 'Defend' },
              {
                label: 'Batting Only (50/50 Runs & SR)',
                weights: { runs: 50, strikeRate: 50, wickets: 0, economy: 0 },
              },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onApplyScenario(s)}
                className="cursor-pointer rounded-lg border border-slate-400/20 bg-[#101A2B] px-3 py-1.5 text-xs font-semibold text-[#C8FF3D] transition-colors hover:border-[#C8FF3D]/50 hover:bg-[#C8FF3D]/10"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Risers */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" /> Biggest Rank Gains
              </h3>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {rows.filter((p) => p.delta > 0).length} moved up
              </span>
            </div>
            {risers.length > 0 ? (
              <div className="space-y-2.5">
                {risers.map((p) => (
                  <MoverCard key={p.id} player={p} type="gain" />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-slate-400/12 bg-[#080D16]/60 p-4 text-xs text-slate-400">
                No rank position gains under this weight shift — scores updated without reordering.
              </div>
            )}
          </div>

          {/* Fallers */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-rose-400">
                <TrendingDown className="h-3.5 w-3.5" /> Biggest Rank Drops
              </h3>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {rows.filter((p) => p.delta < 0).length} moved down
              </span>
            </div>
            {fallers.length > 0 ? (
              <div className="space-y-2.5">
                {fallers.map((p) => (
                  <MoverCard key={p.id} player={p} type="loss" />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-slate-400/12 bg-[#080D16]/60 p-4 text-xs text-slate-400">
                No rank position drops under this weight shift.
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
