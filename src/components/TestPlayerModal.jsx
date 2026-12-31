import { useEffect, useState } from 'react'
import { X, UserPlus, Upload, Sparkles, Trash2, Download, AlertCircle, CheckCircle2 } from 'lucide-react'
import { teams, roles } from '../engine/cricket.mjs'
import {
  SAMPLE_CSV,
  STAR_EXAMPLE,
  validateCustomPlayer,
  parsePlayersCsv,
} from '../utils/customPlayers.js'

const EMPTY_FORM = {
  name: '',
  team: 'INDIA',
  role: 'All-rounder',
  matches: '10',
  ballsFaced: '',
  runs: '',
  overs: '',
  conceded: '',
  wickets: '',
}

export default function TestPlayerModal({
  open,
  format,
  customPlayers,
  nextId,
  onClose,
  onAddPlayers,
  onRemovePlayer,
  onClearCustom,
}) {
  const [tab, setTab] = useState('single')
  const [form, setForm] = useState(EMPTY_FORM)
  const [csvText, setCsvText] = useState('')
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const isBatter = form.role === 'Batter'

  const handleField = (key, value) => {
    setFeedback(null)
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'role' && value === 'Batter') {
        next.overs = '0'
        next.conceded = '0'
        next.wickets = '0'
      }
      return next
    })
  }

  const handleSingleSubmit = (e) => {
    e.preventDefault()
    const res = validateCustomPlayer(
      {
        ...form,
        format,
        overs: isBatter ? '0' : form.overs,
        conceded: isBatter ? '0' : form.conceded,
        wickets: isBatter ? '0' : form.wickets,
      },
      nextId,
    )
    if (res.error) {
      setFeedback({ type: 'error', text: res.error })
      return
    }
    onAddPlayers([res.player])
    setForm(EMPTY_FORM)
    setFeedback({ type: 'ok', text: `Added ${res.player.name} to ${res.player.format} rankings.` })
  }

  const handleCsvImport = () => {
    const res = parsePlayersCsv(csvText, format, nextId)
    if (!res.players.length) {
      setFeedback({ type: 'error', text: res.errors.join(' ') })
      return
    }
    onAddPlayers(res.players)
    const msg = `Imported ${res.players.length} custom player${res.players.length === 1 ? '' : 's'}.`
    setFeedback({
      type: res.errors.length ? 'error' : 'ok',
      text: res.errors.length ? `${msg} Skipped: ${res.errors.join(' ')}` : msg,
    })
    if (!res.errors.length) setCsvText('')
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setCsvText(String(reader.result ?? ''))
      setFeedback(null)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' })
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = 'crease-custom-players-template.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Test custom player"
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-400/25 bg-[#0D1522] p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-400/15 pb-3.5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Test a Custom Player</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Scores and ranks live against all real {format} players in the Kaggle dataset. Nothing is sent to a server.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#080D16] p-1 text-xs">
          <button
            type="button"
            aria-pressed={tab === 'single'}
            onClick={() => {
              setTab('single')
              setFeedback(null)
            }}
            className={`cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-display font-semibold transition-colors ${
              tab === 'single' ? 'bg-[#C8FF3D] text-[#080D16]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Add Single Player
          </button>
          <button
            type="button"
            aria-pressed={tab === 'csv'}
            onClick={() => {
              setTab('csv')
              setFeedback(null)
            }}
            className={`cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-display font-semibold transition-colors ${
              tab === 'csv' ? 'bg-[#C8FF3D] text-[#080D16]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="h-3.5 w-3.5" /> Import CSV
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
              feedback.type === 'ok'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {tab === 'single' ? (
          <form onSubmit={handleSingleSubmit} className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                10-Match Sample • Format: {format}
              </span>
              <button
                type="button"
                onClick={() => {
                  setForm(STAR_EXAMPLE)
                  setFeedback(null)
                }}
                className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2.5 py-1 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20"
              >
                <Sparkles className="h-3 w-3" /> Load Star Example
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Name
                </span>
                <input
                  required
                  maxLength={24}
                  value={form.name}
                  onChange={(e) => handleField('name', e.target.value)}
                  placeholder="e.g. Apex"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white outline-none focus:border-[#C8FF3D]/60"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Team
                </span>
                <select
                  value={form.team}
                  onChange={(e) => handleField('team', e.target.value)}
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white outline-none focus:border-[#C8FF3D]/60"
                >
                  {teams.map((t) => (
                    <option key={t} value={t} className="bg-[#0D1522]">
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Role
                </span>
                <select
                  value={form.role}
                  onChange={(e) => handleField('role', e.target.value)}
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white outline-none focus:border-[#C8FF3D]/60"
                >
                  {roles.map((r) => (
                    <option key={r} value={r} className="bg-[#0D1522]">
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Runs
                </span>
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.runs}
                  onChange={(e) => handleField('runs', e.target.value)}
                  placeholder="390"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Balls Faced
                </span>
                <input
                  required
                  type="number"
                  min={1}
                  step={1}
                  value={form.ballsFaced}
                  onChange={(e) => handleField('ballsFaced', e.target.value)}
                  placeholder="220"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Matches
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={form.matches}
                  onChange={(e) => handleField('matches', e.target.value)}
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Overs Bowled
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  disabled={isBatter}
                  value={isBatter ? '0' : form.overs}
                  onChange={(e) => handleField('overs', e.target.value)}
                  placeholder="26"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60 disabled:opacity-45"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Runs Conceded
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  disabled={isBatter}
                  value={isBatter ? '0' : form.conceded}
                  onChange={(e) => handleField('conceded', e.target.value)}
                  placeholder="152"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60 disabled:opacity-45"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Wickets
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  disabled={isBatter}
                  value={isBatter ? '0' : form.wickets}
                  onChange={(e) => handleField('wickets', e.target.value)}
                  placeholder="19"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] px-3 py-2 text-xs text-white tabular-nums outline-none focus:border-[#C8FF3D]/60 disabled:opacity-45"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-400/20 bg-[#080D16] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Close
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#C8FF3D] px-4 py-2 font-display text-xs font-bold text-[#080D16] hover:brightness-105"
              >
                Score &amp; Rank Player
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#C8FF3D]/50 hover:text-[#C8FF3D]">
                <Upload className="h-3.5 w-3.5" /> Choose .csv File
                <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  setCsvText(SAMPLE_CSV)
                  setFeedback(null)
                }}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20"
              >
                <Sparkles className="h-3.5 w-3.5" /> Load Sample CSV
              </button>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" /> Template
              </button>
            </div>

            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value)
                setFeedback(null)
              }}
              placeholder={SAMPLE_CSV}
              className="w-full rounded-lg border border-slate-400/15 bg-[#080D16] p-3 font-mono text-[11px] text-slate-200 outline-none focus:border-[#C8FF3D]/60"
            />
            <p className="text-[11px] text-slate-400">
              Required: <code>name,team,role,ballsFaced,runs</code>. Optional: <code>format,matches,overs,conceded,wickets</code>.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-400/20 bg-[#080D16] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleCsvImport}
                className="cursor-pointer rounded-lg bg-[#C8FF3D] px-4 py-2 font-display text-xs font-bold text-[#080D16] hover:brightness-105"
              >
                Import &amp; Rank
              </button>
            </div>
          </div>
        )}

        {/* Active Custom Players */}
        {customPlayers.length > 0 && (
          <div className="mt-5 border-t border-slate-400/15 pt-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Active Custom Players ({customPlayers.length})
              </span>
              <button
                type="button"
                onClick={onClearCustom}
                className="cursor-pointer text-[11px] font-medium text-rose-300 hover:text-rose-200"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-1.5">
              {customPlayers.map((p) => (
                <div
                  key={`${p.id}-${p.format}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-400/12 bg-[#080D16]/80 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 truncate tabular-nums">
                    <strong className="text-white">{p.name}</strong>{' '}
                    <span className="text-slate-400">
                      • {p.format} • {p.team} • {p.role} • {p.runs}r ({p.strikeRate} SR)
                      {p.overs > 0 ? ` • ${p.wickets}w (${p.economy} ec)` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => onRemovePlayer(p.id)}
                    className="cursor-pointer rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
