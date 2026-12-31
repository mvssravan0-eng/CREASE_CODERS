import CoachPanel from './starter/CoachPanel.jsx'
import ImprovementSimulator from './starter/ImprovementSimulator.jsx'
import './starter/integration.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { analyze, players, teams, roles, formats, presets } from './engine/cricket.mjs'
import Header from './components/Header.jsx'
import KpiStrip from './components/KpiStrip.jsx'
import StrategyLab from './components/StrategyLab.jsx'
import ChartsGrid from './components/ChartsGrid.jsx'
import PlayerCards from './components/PlayerCards.jsx'
import GroupBreakdown from './components/GroupBreakdown.jsx'
import Leaderboard from './components/Leaderboard.jsx'
import PlayerComparison from './components/PlayerComparison.jsx'
import FormatComparison from './components/FormatComparison.jsx'
import WhatIfEngine from './components/WhatIfEngine.jsx'
import MethodologyPanel from './components/MethodologyPanel.jsx'
import TestPlayerModal from './components/TestPlayerModal.jsx'
import CoachAuthModal from './components/CoachAuthModal.jsx'
import { CricketBallCursor, BallCursorToggle, AmbientBackdrop } from './components/CricketMotion.jsx'
import { METRIC_KEYS, detectPresetName } from './utils/format.js'
import { parseScenarioParams, buildScenarioUrl, buildLeaderboardCsv } from './utils/scenario.js'
import { DATASET_SAMPLE_CSV, parseDatasetCsv } from './utils/customPlayers.js'
import {
  loadCoachStore,
  saveCoachStore,
  signInCoach,
  signOutCoach,
  savePresetToProfile,
  removePresetFromProfile,
  updateProfileCustomPlayers,
  deleteCoachProfile,
} from './utils/coachProfile.js'

export default function App() {
  const [initialScenario] = useState(() => parseScenarioParams(window.location.search))
  const [format, setFormat] = useState(initialScenario.format)
  const [team, setTeam] = useState(initialScenario.team)
  const [role, setRole] = useState(initialScenario.role)
  const [normalization, setNormalization] = useState(initialScenario.normalization)
  const [weights, setWeights] = useState(() => ({ ...initialScenario.weights }))
  const [baseline, setBaseline] = useState(() => ({ ...presets.Balanced }))
  const [playerAId, setPlayerAId] = useState(initialScenario.playerAId)
  const [playerBId, setPlayerBId] = useState(initialScenario.playerBId)
  const [pinNotice, setPinNotice] = useState(null)
  const [shareCopied, setShareCopied] = useState(false)
  const [coachStore, setCoachStore] = useState(() => loadCoachStore())
  const [customPlayers, setCustomPlayers] = useState(() => {
    const initial = loadCoachStore()
    return initial.activeCoachId ? initial.profiles[initial.activeCoachId]?.customPlayers ?? [] : []
  })
  const [uploadedDataset, setUploadedDataset] = useState(null)
  const [datasetNotice, setDatasetNotice] = useState(null)
  const [testModalOpen, setTestModalOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [ballCursorOn, setBallCursorOn] = useState(true)
  const pinTimerRef = useRef(null)
  const shareTimerRef = useRef(null)

  const activeCoach = coachStore.activeCoachId ? coachStore.profiles[coachStore.activeCoachId] ?? null : null

  useEffect(() => {
    saveCoachStore(coachStore)
  }, [coachStore])

  useEffect(() => {
    if (!coachStore.activeCoachId) return
    setCoachStore((prev) => {
      if (!prev.activeCoachId) return prev
      const existing = prev.profiles[prev.activeCoachId]?.customPlayers ?? []
      if (JSON.stringify(existing) === JSON.stringify(customPlayers)) return prev
      return updateProfileCustomPlayers(prev, prev.activeCoachId, customPlayers)
    })
  }, [customPlayers, coachStore.activeCoachId])

  useEffect(() => () => {
    window.clearTimeout(pinTimerRef.current)
    window.clearTimeout(shareTimerRef.current)
  }, [])

  const baseRecords = uploadedDataset ? uploadedDataset.records : players

  const allRecords = useMemo(
    () => (customPlayers.length ? [...baseRecords, ...customPlayers] : baseRecords),
    [baseRecords, customPlayers],
  )

  const activeTeams = useMemo(
    () => (uploadedDataset ? [...new Set(allRecords.map((p) => p.team))] : teams),
    [uploadedDataset, allRecords],
  )

  const nextCustomId = useMemo(
    () => Math.max(100, ...allRecords.map((p) => p.id)) + 1,
    [allRecords],
  )

  const formatPoolCount = useMemo(
    () => allRecords.filter((p) => p.format === format).length,
    [allRecords, format],
  )

  const result = useMemo(
    () => analyze({ format, team, role, weights, baseline, normalization }, allRecords),
    [format, team, role, weights, baseline, normalization, allRecords],
  )

  const baselineResult = useMemo(
    () => analyze({ format, team, role, weights: baseline, baseline, normalization }, allRecords),
    [format, team, role, baseline, normalization, allRecords],
  )

  const activePresetName = detectPresetName(weights, presets)
  const baselineName = detectPresetName(baseline, presets)

  const hasDeltaFromBaseline = useMemo(
    () =>
      METRIC_KEYS.some(
        (k) => Math.abs((result.shares[k] ?? 0) - (baselineResult.shares[k] ?? 0)) > 0.0001,
      ),
    [result.shares, baselineResult.shares],
  )

  const resolvedPlayerA =
    result.rows.find((p) => p.id === playerAId) ?? result.rows[0] ?? null
  const resolvedPlayerB =
    result.rows.find((p) => p.id === playerBId && p.id !== resolvedPlayerA?.id) ??
    result.rows.find((p) => p.id !== resolvedPlayerA?.id) ??
    resolvedPlayerA

  const handleWeightChange = (key, value) => {
    setWeights((prev) => ({ ...prev, [key]: value }))
  }

  const handlePresetSelect = (name) => {
    if (presets[name]) {
      setWeights({ ...presets[name] })
    }
  }

  const showToast = (msg) => {
    setPinNotice(msg)
    window.clearTimeout(pinTimerRef.current)
    pinTimerRef.current = window.setTimeout(() => setPinNotice(null), 2600)
  }

  const handlePinBaseline = () => {
    const next = { ...weights }
    setBaseline(next)
    const label = detectPresetName(next, presets)
    showToast(`Pinned "${label}" as What-If baseline`)
  }

  const handleResetAll = () => {
    setTeam('All')
    setRole('All')
    setNormalization('minmax')
    setWeights({ ...presets.Balanced })
    setBaseline({ ...presets.Balanced })
    showToast('Reset filters & weights to Balanced')
  }

  const canResetAll =
    team !== 'All' ||
    role !== 'All' ||
    normalization !== 'minmax' ||
    activePresetName !== 'Balanced' ||
    baselineName !== 'Balanced'

  const handleRevertToBaseline = () => {
    setWeights({ ...baseline })
  }

  const handleResetFilters = () => {
    setTeam('All')
    setRole('All')
  }

  const handleApplyScenario = (scenario) => {
    if (scenario.preset && presets[scenario.preset]) {
      setWeights({ ...presets[scenario.preset] })
    } else if (scenario.weights) {
      setWeights({ ...scenario.weights })
    }
    document.getElementById('whatif')?.scrollIntoView({ behavior: 'auto' })
  }

  const handleSwapPlayers = () => {
    if (!resolvedPlayerA || !resolvedPlayerB) return
    setPlayerAId(resolvedPlayerB.id)
    setPlayerBId(resolvedPlayerA.id)
  }

  const handleCopyLink = async () => {
    const url = buildScenarioUrl(window.location.href, {
      format,
      team,
      role,
      weights,
      normalization,
      playerAId: resolvedPlayerA?.id ?? null,
      playerBId: resolvedPlayerB?.id ?? null,
    })
    let copied = false
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url)
        copied = true
      } catch {
        copied = false
      }
    }
    if (!copied) {
      const textarea = document.createElement('textarea')
      textarea.value = url
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      copied = document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    if (copied) {
      setShareCopied(true)
      showToast('Link copied!')
      window.clearTimeout(shareTimerRef.current)
      shareTimerRef.current = window.setTimeout(() => setShareCopied(false), 2200)
    }
  }

  const handleExportCsv = () => {
    const csv = buildLeaderboardCsv(result.rows, {
      format,
      team,
      role,
      shares: result.shares,
    })
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const filename = `crease-${slug(format)}-${slug(team)}-${slug(role)}.csv`
    link.href = href
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
    showToast(`CSV exported! (${filename})`)
  }

  const handleAddCustomPlayers = (added) => {
    setCustomPlayers((prev) => [...prev, ...added])
    if (added.length === 1 && added[0].format === format) {
      setPlayerAId(added[0].id)
    }
    showToast(added.length === 1 ? `Added ${added[0].name} to rankings` : `Imported ${added.length} custom players`)
  }

  const handleRemoveCustomPlayer = (id) => {
    setCustomPlayers((prev) => prev.filter((p) => p.id !== id))
    if (playerAId === id) setPlayerAId(null)
    if (playerBId === id) setPlayerBId(null)
  }

  const handleClearCustomPlayers = () => {
    const customIds = new Set(customPlayers.map((p) => p.id))
    setCustomPlayers([])
    if (customIds.has(playerAId)) setPlayerAId(null)
    if (customIds.has(playerBId)) setPlayerBId(null)
  }

  const handlePrintBrief = () => {
    showToast('Opening printable scouting brief...')
    window.print()
  }

  const handleLoadDatasetCsv = (file) => {
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseDatasetCsv(String(reader.result ?? ''))
      if (!parsed.records.length) {
        setDatasetNotice({ type: 'error', text: parsed.errors.join(' ') })
        return
      }
      setUploadedDataset({ name: file.name, records: parsed.records })
      setCustomPlayers([])
      setTeam('All')
      setRole('All')
      setPlayerAId(null)
      setPlayerBId(null)
      if (!parsed.records.some((r) => r.format === format)) {
        setFormat(parsed.records[0].format)
      }
      const smallCount = parsed.records.filter((r) => r.smallSample).length
      const summary = `Loaded ${file.name}: ${parsed.records.length} records (${smallCount} small-sample <5 matches).`
      setDatasetNotice({
        type: parsed.errors.length ? 'error' : 'ok',
        text: parsed.errors.length ? `${summary} Skipped: ${parsed.errors.join(' ')}` : summary,
      })
    }
    reader.readAsText(file)
  }

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([DATASET_SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' })
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = 'crease-sample-match-data.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  const handleResetDataset = () => {
    setUploadedDataset(null)
    setCustomPlayers([])
    setTeam('All')
    setRole('All')
    setPlayerAId(null)
    setPlayerBId(null)
    setDatasetNotice({ type: 'ok', text: 'Restored Kaggle Cricket Dataset (78 players • 156 T20I/ODI records).' })
  }

  const handleCoachSignIn = ({ name, focusTeam }) => {
    const res = signInCoach(coachStore, { name, focusTeam })
    if (res.error) return res
    setCoachStore(res.store)
    setCustomPlayers(res.profile.customPlayers ?? [])
    showToast(`Signed in as ${res.profile.name} (local workspace)`)
    return { ok: true }
  }

  const handleCoachSignOut = () => {
    setCoachStore((prev) => signOutCoach(prev))
    setCustomPlayers([])
    setAuthModalOpen(false)
    showToast('Signed out — returned to clean guest pool')
  }

  const handleDeleteCoachProfile = () => {
    if (!activeCoach) return
    const removedName = activeCoach.name
    setCoachStore((prev) => deleteCoachProfile(prev, activeCoach.id))
    setCustomPlayers([])
    setAuthModalOpen(false)
    showToast(`Deleted local profile "${removedName}"`)
  }

  const handleSaveCoachPreset = (presetName) => {
    if (!activeCoach) return
    setCoachStore((prev) =>
      savePresetToProfile(prev, activeCoach.id, {
        name: presetName,
        format,
        team,
        role,
        normalization,
        weights,
      }),
    )
    showToast(`Saved preset "${presetName}"`)
  }

  const handleLoadCoachPreset = (preset) => {
    setFormat(preset.format)
    setTeam(activeTeams.includes(preset.team) ? preset.team : 'All')
    setRole(preset.role)
    setNormalization(preset.normalization)
    setWeights({ ...preset.weights })
    setAuthModalOpen(false)
    showToast(`Loaded preset "${preset.name}"`)
  }

  const handleDeleteCoachPreset = (presetId) => {
    if (!activeCoach) return
    setCoachStore((prev) => removePresetFromProfile(prev, activeCoach.id, presetId))
    showToast('Deleted saved preset')
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="pitch-backdrop min-h-screen bg-[#f4f6fa] text-slate-900">
        <AmbientBackdrop />
        <CricketBallCursor enabled={ballCursorOn} format={format} />
        <BallCursorToggle enabled={ballCursorOn} onToggle={() => setBallCursorOn((v) => !v)} />
        <Header
          onPlayer={id=>{handleResetFilters();setPlayerAId(id);setPlayerBId(null)}}
          onStory={name=>{handleResetFilters();setPlayerAId(null);setPlayerBId(null);handlePresetSelect(name)}}
          format={format}
          formats={formats}
          onFormatChange={setFormat}
          baselineName={baselineName}
          activePresetName={activePresetName}
          hasDeltaFromBaseline={hasDeltaFromBaseline}
          records={allRecords}
          formatPoolCount={formatPoolCount}
          normalization={normalization}
          activeCoach={activeCoach}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
          {/* Print-only executive header */}
          <div className="print-only">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <strong style={{ fontSize: '20px', letterSpacing: '0.06em' }}>CREASE — Matchday Scouting Brief</strong>
              <span style={{ fontSize: '12px' }}>Team VC010 Coders • PS002 • SPIRIT 2027</span>
            </div>
            <div style={{ marginTop: '4px', fontSize: '12px' }}>
              Format: {format} • Team: {team} • Role: {role} • Strategy: {activePresetName} • Pool: {formatPoolCount} players ({customPlayers.length} custom)
            </div>
          </div>

          {/* Compact Broadcast Status Header */}
          <section id="overview" className="scroll-mt-20 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C8FF3D]">
                <span className="inline-block h-px w-6 bg-[#C8FF3D]" />
                Match Telemetry &bull; {format} Edition
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Performance Command Center
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              {pinNotice ? (
                <span className="rounded-lg border border-[#C8FF3D]/40 bg-[#C8FF3D]/12 px-3 py-1.5 font-medium text-[#C8FF3D]">
                  {pinNotice}
                </span>
              ) : (
                <span className="rounded-lg border border-slate-400/15 bg-[#0D1522] px-3 py-1.5 tabular-nums">
                  Active: <strong className="text-white">{activePresetName}</strong>
                  {' '}&bull; Team: <strong className="text-white">{team}</strong>
                  {' '}&bull; Role: <strong className="text-white">{role}</strong>
                </span>
              )}
            </div>
          </section>

          {/* Subtle Pitch Crease Divider */}
          <div className="relative h-px w-full bg-slate-400/12" aria-hidden="true">
            <div className="absolute left-0 top-0 h-px w-24 bg-[#C8FF3D]/70" />
            <div className="absolute right-0 top-0 h-px w-16 bg-[#38BDF8]/60" />
          </div>

          {/* 4 Dynamic KPI Cards */}
          <KpiStrip
            kpis={result.kpis}
            rows={result.rows}
            format={format}
            team={team}
            role={role}
            formatPoolCount={formatPoolCount}
          />

          {/* Interactive 3D Squad Player Trading Cards */}
          <PlayerCards
            rows={result.rows}
            format={format}
            playerAId={resolvedPlayerA?.id}
            playerBId={resolvedPlayerB?.id}
            onSelectPlayerA={setPlayerAId}
            onSelectPlayerB={setPlayerBId}
          />

          {/* Strategy Lab & Filters */}
          <StrategyLab
            format={format}
            formats={formats}
            team={team}
            teams={activeTeams}
            role={role}
            roles={roles}
            weights={weights}
            shares={result.shares}
            fallback={result.fallback}
            presets={presets}
            activePresetName={activePresetName}
            baselineName={baselineName}
            hasDeltaFromBaseline={hasDeltaFromBaseline}
            onFormatChange={setFormat}
            onTeamChange={setTeam}
            onRoleChange={setRole}
            onWeightChange={handleWeightChange}
            onPresetSelect={handlePresetSelect}
            onPinBaseline={handlePinBaseline}
            onRevertToBaseline={handleRevertToBaseline}
            onResetFilters={handleResetFilters}
            onCopyLink={handleCopyLink}
            shareCopied={shareCopied}
            onOpenTestPlayer={() => setTestModalOpen(true)}
            customCount={customPlayers.length}
            onPrintBrief={handlePrintBrief}
            normalization={normalization}
            onNormalizationChange={setNormalization}
            onLoadDatasetCsv={handleLoadDatasetCsv}
            onDownloadSampleCsv={handleDownloadSampleCsv}
            customDatasetName={uploadedDataset?.name ?? null}
            datasetNotice={datasetNotice}
            onResetDataset={handleResetDataset}
            canResetAll={canResetAll}
            onResetAll={handleResetAll}
          />

          {/* Weighted Stacked Bar + Scatter Plot */}
          <ChartsGrid
            rows={result.rows}
            format={format}
            avgStrikeRate={result.kpis.avgStrikeRate}
            onSelectPlayerA={(id) => {
              setPlayerAId(id)
              document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
            }}
          />

          {/* Role & Team Breakdown */}
          <GroupBreakdown
            format={format}
            team={team}
            role={role}
            weights={weights}
            normalization={normalization}
            teamOptions={activeTeams}
            records={allRecords}
            onTeamChange={setTeam}
            onRoleChange={setRole}
          />

          {/* Animated Leaderboard */}
          <Leaderboard
            rows={result.rows}
            format={format}
            playerAId={resolvedPlayerA?.id}
            playerBId={resolvedPlayerB?.id}
            onSelectPlayerA={setPlayerAId}
            onSelectPlayerB={setPlayerBId}
            onExportCsv={handleExportCsv}
          />

          {/* Player Comparison + Grouped Bar Chart */}
          <PlayerComparison
            rows={result.rows}
            playerA={resolvedPlayerA}
            playerB={resolvedPlayerB}
            onSelectPlayerA={setPlayerAId}
            onSelectPlayerB={setPlayerBId}
            onSwap={handleSwapPlayers}
          />

          <div id="simulator" className="analytics-extension">
            <ImprovementSimulator {...{format,team,role,weights,normalization}}
              playerA={resolvedPlayerA} playerB={resolvedPlayerB}
              records={allRecords} />
          </div>
          <div id="coach" className="analytics-extension"><CoachPanel {...{format,team,role,weights,baseline,normalization}}
              first={resolvedPlayerA?.id} second={resolvedPlayerB?.id}
              onWeights={setWeights}
              records={allRecords}
              poolCount={formatPoolCount} />
          </div>

          {/* Cross-Format T20 vs ODI Consistency */}
          <FormatComparison
            team={team}
            role={role}
            weights={weights}
            normalization={normalization}
            records={allRecords}
            onSelectPlayerA={setPlayerAId}
          />

          {/* What-If Scenario Engine */}
          <WhatIfEngine
            rows={result.rows}
            currentShares={result.shares}
            baselineShares={baselineResult.shares}
            baselineName={baselineName}
            activePresetName={activePresetName}
            hasDeltaFromBaseline={hasDeltaFromBaseline}
            onPinBaseline={handlePinBaseline}
            onRevertToBaseline={handleRevertToBaseline}
            onApplyScenario={handleApplyScenario}
          />

          {/* Methodology & Source Acknowledgement */}
          <MethodologyPanel
            normalization={normalization}
            rows={result.rows}
            totalRecords={allRecords.length}
            format={format}
            datasetLabel={uploadedDataset ? `Custom CSV: ${uploadedDataset.name}` : 'Kaggle Career Stats (ODI & T20I)'}
          />
        </main>

        <footer className="relative z-10 mt-6 border-t border-white/15 bg-[var(--bg-surface)] py-5">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-300/80 sm:px-6">
            <span>
              <strong className="font-display tracking-wider text-white">CREASE</strong>{' '}
              — Every stat weighted. Every selection explained.
            </span>
            <span>Team VC010 Coders &bull; PS002 &bull; SPIRIT 2027 &bull; Kaggle Cricket Dataset</span>
          </div>
        </footer>

        <TestPlayerModal
          open={testModalOpen}
          format={format}
          customPlayers={customPlayers}
          nextId={nextCustomId}
          onClose={() => setTestModalOpen(false)}
          onAddPlayers={handleAddCustomPlayers}
          onRemovePlayer={handleRemoveCustomPlayer}
          onClearCustom={handleClearCustomPlayers}
        />

        <CoachAuthModal
          open={authModalOpen}
          activeProfile={activeCoach}
          existingProfiles={Object.values(coachStore.profiles)}
          currentSnapshot={{ format, team, role, normalization, weights }}
          customPlayerCount={customPlayers.length}
          onClose={() => setAuthModalOpen(false)}
          onSignIn={handleCoachSignIn}
          onSignOut={handleCoachSignOut}
          onDeleteProfile={handleDeleteCoachProfile}
          onSavePreset={handleSaveCoachPreset}
          onLoadPreset={handleLoadCoachPreset}
          onDeletePreset={handleDeleteCoachPreset}
        />

        {pinNotice && (
          <div
            role="status"
            aria-live="polite"
            className="no-print keep-dark fixed bottom-4 right-4 z-50 rounded-xl border border-[#65A30D] bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#C8FF3D] shadow-2xl"
          >
            {pinNotice}
          </div>
        )}
      </div>
    </MotionConfig>
  )
}
