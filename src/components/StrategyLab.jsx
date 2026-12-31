import { SlidersHorizontal, Pin, RotateCcw, AlertTriangle, Filter, Link2, Check, UserPlus, Printer, Upload, Download, Info, DatabaseZap } from 'lucide-react'
import { normalizations, normalizationMeta } from '../engine/cricket.mjs'
import { METRIC_KEYS, METRIC_META, formatPct } from '../utils/format.js'

const PRESET_ORDER = ['Balanced', 'Chase', 'Defend', 'Custom']

export default function StrategyLab({
  format,
  formats,
  team,
  teams,
  role,
  roles,
  weights,
  shares,
  fallback,
  presets,
  activePresetName,
  baselineName,
  hasDeltaFromBaseline,
  onFormatChange,
  onTeamChange,
  onRoleChange,
  onWeightChange,
  onPresetSelect,
  onPinBaseline,
  onRevertToBaseline,
  onResetFilters,
  onCopyLink,
  shareCopied = false,
  onOpenTestPlayer,
  customCount = 0,
  onPrintBrief,
  normalization = 'minmax',
  onNormalizationChange,
  onLoadDatasetCsv,
  onDownloadSampleCsv,
  customDatasetName = null,
  datasetNotice = null,
  onResetDataset,
  canResetAll = false,
  onResetAll,
}) {
  const isFiltered = team !== 'All' || role !== 'All'
  const normInfo = normalizationMeta[normalization] ?? normalizationMeta.minmax

  return (
    <section
      aria-label="Strategy Lab and Filters"
      className="panel p-4 sm:p-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8FF3D]/30 bg-[#C8FF3D]/10 text-[#C8FF3D]">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
              Strategy Lab
            </h2>
            <p className="text-xs text-slate-400">
              Adjust metric priorities to re-rank players live in {format}
            </p>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Strategy presets">
          {PRESET_ORDER.map((name) => {
            const isActive = activePresetName === name
            const isCustom = name === 'Custom'
            return (
              <button
                key={name}
                type="button"
                disabled={isCustom && !isActive}
                onClick={() => !isCustom && onPresetSelect(name)}
                className={`rounded-lg border px-3 py-1.5 font-display text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'border-[#C8FF3D] bg-[#C8FF3D] text-[#080D16]'
                    : isCustom
                      ? 'cursor-default border-dashed border-slate-600/70 bg-transparent text-slate-500'
                      : 'cursor-pointer border-slate-400/15 bg-[#080D16] text-slate-300 hover:border-slate-400/40 hover:text-white'
                }`}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Filters + Normalization */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Format */}
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <Filter className="h-3 w-3" /> Format
          </span>
          <select
            value={format}
            onChange={(e) => onFormatChange(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs font-medium text-white outline-none transition-colors focus:border-[#C8FF3D]/60"
          >
            {formats.map((f) => (
              <option key={f} value={f} className="bg-[#0D1522]">
                {f}
              </option>
            ))}
          </select>
        </label>

        {/* Team */}
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Team
          </span>
          <select
            value={team}
            onChange={(e) => onTeamChange(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs font-medium text-white outline-none transition-colors focus:border-[#C8FF3D]/60"
          >
            <option value="All" className="bg-[#0D1522]">All Teams</option>
            {teams.map((t) => (
              <option key={t} value={t} className="bg-[#0D1522]">
                {t}
              </option>
            ))}
          </select>
        </label>

        {/* Role */}
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Player Role
          </span>
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs font-medium text-white outline-none transition-colors focus:border-[#C8FF3D]/60"
          >
            <option value="All" className="bg-[#0D1522]">All Roles</option>
            {roles.map((r) => (
              <option key={r} value={r} className="bg-[#0D1522]">
                {r}
              </option>
            ))}
          </select>
        </label>

        {/* Normalization Method */}
        <label className="block" title={normInfo.description}>
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Normalization
            <Info className="h-3 w-3 text-[#38BDF8]" title={normInfo.description} />
          </span>
          <select
            aria-label="Normalization Method"
            value={normalization}
            onChange={(e) => onNormalizationChange?.(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-[#38BDF8]/30 bg-[#080D16] px-3 py-2 text-xs font-medium text-white outline-none transition-colors focus:border-[#C8FF3D]/60"
          >
            {normalizations.map((m) => (
              <option key={m} value={m} className="bg-[#0D1522]">
                {normalizationMeta[m].label}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-[10px] leading-snug text-slate-400">
            {normInfo.description}
          </span>
        </label>
      </div>

      {/* Balanced Action Toolbar */}
      <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/10 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {onOpenTestPlayer && (
            <button
              type="button"
              onClick={onOpenTestPlayer}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C8FF3D]/40 bg-[#C8FF3D]/12 px-3 py-2 text-xs font-semibold text-[#C8FF3D] transition-colors hover:bg-[#C8FF3D]/20"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Test Player{customCount > 0 ? ` (${customCount})` : ''}
            </button>
          )}
          {onLoadDatasetCsv && (
            <label className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8]">
              <Upload className="h-3.5 w-3.5" />
              Load Custom CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onLoadDatasetCsv(file)
                  e.target.value = ''
                }}
              />
            </label>
          )}
          {onDownloadSampleCsv && (
            <button
              type="button"
              onClick={onDownloadSampleCsv}
              className="cursor-pointer inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-2 text-[11px] font-medium text-slate-400 underline decoration-slate-600 underline-offset-2 transition-colors hover:text-[#C8FF3D] hover:decoration-[#C8FF3D]"
            >
              <Download className="h-3 w-3" />
              Download Sample CSV
            </button>
          )}
          {onPrintBrief && (
            <button
              type="button"
              onClick={onPrintBrief}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-300/40 hover:text-white"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Brief
            </button>
          )}
          <button
            type="button"
            onClick={onCopyLink}
            className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-[#C8FF3D]/50 hover:text-[#C8FF3D]"
          >
            {shareCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#C8FF3D]" />
                Copied Link
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                Copy Link
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {customDatasetName && onResetDataset && (
            <button
              type="button"
              onClick={onResetDataset}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
            >
              <DatabaseZap className="h-3.5 w-3.5" />
              Reset to Synthetic Dataset (Seed 2027)
            </button>
          )}
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-300/40 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
          {canResetAll && onResetAll && (
            <button
              type="button"
              onClick={onResetAll}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/25 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#C8FF3D]/50 hover:text-[#C8FF3D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters &amp; Weights
            </button>
          )}
          {hasDeltaFromBaseline && (
            <button
              type="button"
              onClick={onRevertToBaseline}
              className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-300/40 hover:text-white"
            >
              Revert to {baselineName}
            </button>
          )}
          <button
            type="button"
            onClick={onPinBaseline}
            className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-3 py-2 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/20"
          >
            <Pin className="h-3.5 w-3.5" />
            Pin Current Strategy
          </button>
        </div>
      </div>

      {/* Custom Dataset / CSV Validation Notice */}
      {datasetNotice && (
        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
            datasetNotice.type === 'error'
              ? 'border-rose-400/35 bg-rose-500/10 text-rose-200'
              : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          <span>{datasetNotice.text}</span>
        </div>
      )}

      {/* Fallback Alert */}
      {fallback && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            All sliders are set to <strong>0</strong>. Scoring engine automatically fell back to{' '}
            <strong>Balanced</strong> (25% normalized share per metric).
          </span>
        </div>
      )}

      {/* Sliders Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {METRIC_KEYS.map((key) => {
          const meta = METRIC_META[key]
          const val = Number(weights[key])
          const share = shares?.[key] ?? 0
          return (
            <div
              key={key}
              className="rounded-xl border border-slate-400/12 bg-[#080D16]/90 p-3.5 transition-colors hover:border-slate-400/25"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  <label
                    htmlFor={`weight-${key}`}
                    className="text-xs font-semibold text-slate-200"
                  >
                    {meta.label}
                  </label>
                </div>
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-sm font-bold text-white">{val}</span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${meta.color}1E`,
                      color: meta.color,
                    }}
                  >
                    {formatPct(share)}
                  </span>
                </div>
              </div>

              <div className="mt-3">
                <input
                  id={`weight-${key}`}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={val}
                  onChange={(e) => onWeightChange(key, Number(e.target.value))}
                  className="crease-slider"
                  style={{
                    '--slider-color': meta.color,
                    background: `linear-gradient(to right, ${meta.color} 0%, ${meta.color} ${val}%, #E2E8F0 ${val}%, #E2E8F0 100%)`,
                  }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                <span>0</span>
                <span className="truncate px-2 text-center text-slate-400">
                  {key === 'economy' ? 'Lower is better' : meta.short}
                </span>
                <span>100</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Normalized Weight Share Bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-semibold uppercase tracking-[0.12em]">
            Normalized Strategy Mix
          </span>
          <span className="tabular-nums text-slate-300">
            Total = 100% ({fallback ? 'Balanced fallback' : activePresetName})
          </span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#1B2A42]">
          {METRIC_KEYS.map((key) => {
            const pct = (shares?.[key] ?? 0) * 100
            if (pct <= 0) return null
            return (
              <div
                key={key}
                style={{
                  width: `${pct}%`,
                  backgroundColor: METRIC_META[key].color,
                }}
                className="h-full transition-all duration-200 first:rounded-l-full last:rounded-r-full"
                title={`${METRIC_META[key].label}: ${pct.toFixed(1)}%`}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
