import { useEffect, useState } from 'react'
import { X, LogIn, LogOut, BookmarkPlus, Trash2, Play, ShieldCheck, Sparkles } from 'lucide-react'
import { teams } from '../engine/cricket.mjs'
import { normalizationMeta } from '../engine/cricket.mjs'

export default function CoachAuthModal({
  open,
  activeProfile,
  existingProfiles = [],
  currentSnapshot,
  customPlayerCount = 0,
  onClose,
  onSignIn,
  onSignOut,
  onDeleteProfile,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}) {
  const [name, setName] = useState('')
  const [focusTeam, setFocusTeam] = useState('All')
  const [presetName, setPresetName] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const res = onSignIn({ name, focusTeam })
    if (res?.error) {
      setError(res.error)
      return
    }
    setError(null)
    setName('')
  }

  const handleSave = (e) => {
    e.preventDefault()
    const clean = presetName.trim()
    if (!clean) {
      setError('Enter a name for this strategy preset.')
      return
    }
    setError(null)
    onSavePreset(clean)
    setPresetName('')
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
        aria-label="Coach Workspace Sign In"
        className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-400/25 bg-[#0D1522] p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-400/15 pb-3.5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {activeProfile ? `Coach Workspace — ${activeProfile.name}` : 'Optional Coach Sign In'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Non-blocking local workspace. Saves presets &amp; custom players in this browser only.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close sign in"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Honest Transparency Banner */}
        <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-[11px] leading-relaxed text-slate-200">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
          <span>
            <strong>Demo Mode (Local Storage):</strong> No password is collected or stored, and signing in is never required to explore CREASE. Multi-device cloud accounts via Supabase Auth are planned on the production roadmap.
          </span>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        {!activeProfile ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Coach Name
                </span>
                <input
                  required
                  maxLength={28}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError(null)
                  }}
                  placeholder="e.g. Coach Prasad"
                  className="w-full rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C8FF3D]/60"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Primary Team Focus
                </span>
                <select
                  value={focusTeam}
                  onChange={(e) => setFocusTeam(e.target.value)}
                  className="w-full cursor-pointer rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs text-white outline-none focus:border-[#C8FF3D]/60"
                >
                  <option value="All" className="bg-[#0D1522]">All Teams</option>
                  {teams.map((t) => (
                    <option key={t} value={t} className="bg-[#0D1522]">
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  onSignIn({ name: 'Coach Prasad', focusTeam: 'Kites' })
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-2 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try Demo Coach
              </button>

              <button
                type="submit"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-[#C8FF3D] px-4 py-2 font-display text-xs font-bold text-[#080D16] hover:brightness-105"
              >
                <LogIn className="h-3.5 w-3.5" />
                Continue to Workspace
              </button>
            </div>

            {existingProfiles.length > 0 && (
              <div className="border-t border-slate-400/15 pt-3">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Saved Local Profiles
                </div>
                <div className="flex flex-wrap gap-2">
                  {existingProfiles.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setError(null)
                        onSignIn({ name: p.name, focusTeam: p.focusTeam })
                      }}
                      className="cursor-pointer rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 text-xs text-slate-200 hover:border-[#C8FF3D]/50 hover:text-[#C8FF3D]"
                    >
                      {p.name} ({p.presets.length} presets)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-400/12 bg-[#080D16]/80 px-3.5 py-2.5 text-xs">
              <div className="space-y-0.5">
                <div className="text-slate-200">
                  Focus: <strong className="text-white">{activeProfile.focusTeam}</strong> • Custom players synced:{' '}
                  <strong className="text-[#C8FF3D]">{customPlayerCount}</strong>
                </div>
                <div className="text-[11px] text-slate-400">
                  Saved strategy presets: {activeProfile.presets.length}/8
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-400/20 bg-[#101A2B] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </div>

            {/* Save Current Strategy Preset */}
            <form onSubmit={handleSave} className="space-y-2">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Save Current View as Preset ({currentSnapshot.format} • {currentSnapshot.team} • {currentSnapshot.role} • {normalizationMeta[currentSnapshot.normalization]?.short})
              </label>
              <div className="flex gap-2">
                <input
                  maxLength={32}
                  value={presetName}
                  onChange={(e) => {
                    setPresetName(e.target.value)
                    setError(null)
                  }}
                  placeholder="e.g. Death-Over Finals"
                  className="min-w-0 flex-1 rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C8FF3D]/60"
                />
                <button
                  type="submit"
                  className="cursor-pointer inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#C8FF3D] px-3.5 py-2 font-display text-xs font-bold text-[#080D16] hover:brightness-105"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            </form>

            {/* Saved Presets List */}
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Your Saved Presets
              </div>
              {activeProfile.presets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-600/60 bg-[#080D16]/45 p-4 text-center text-xs text-slate-400">
                  No saved presets yet. Tune the Strategy Lab sliders and save one above.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeProfile.presets.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-400/15 bg-[#080D16]/80 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-display font-bold text-white truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {p.format} • {p.team} • {p.role} • {normalizationMeta[p.normalization]?.short} • W: {p.weights.runs}/{p.weights.strikeRate}/{p.weights.wickets}/{p.weights.economy}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadPreset(p)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-[#C8FF3D]/35 bg-[#C8FF3D]/12 px-2.5 py-1 text-[11px] font-semibold text-[#C8FF3D] hover:bg-[#C8FF3D]/20"
                        >
                          <Play className="h-3 w-3" /> Load
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete preset ${p.name}`}
                          onClick={() => onDeletePreset(p.id)}
                          className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-400/15 pt-3 text-[11px]">
              <button
                type="button"
                onClick={onDeleteProfile}
                className="cursor-pointer text-rose-300 hover:text-rose-200"
              >
                Delete local profile
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-1.5 font-medium text-slate-200 hover:text-white"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
