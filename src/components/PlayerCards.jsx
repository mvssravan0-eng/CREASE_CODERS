import { useState } from 'react'
import { motion } from 'motion/react'
import { Sparkles, GitCompare, ChevronDown, ChevronUp, Crown } from 'lucide-react'
import PlayerAvatar, { TEAM_THEME, DEFAULT_TEAM_THEME } from './PlayerAvatar.jsx'
import { formatEconomy, formatScore } from '../utils/format.js'

function TradingCard({
  player,
  index,
  isA,
  isB,
  onSelectA,
  onSelectB,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  const theme = TEAM_THEME[player.team] ?? DEFAULT_TEAM_THEME
  const isLeader = player.rank === 1
  const readyColor =
    player.readiness === 'High Fatigue'
      ? '#e11d48'
      : player.readiness === 'Manage Load'
        ? '#d97706'
        : '#059669'

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 11,
      gx: px * 100,
      gy: py * 100,
      active: true,
    })
  }

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.34, delay: Math.min(index * 0.04, 0.28) }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`player-trading-card group relative overflow-hidden rounded-2xl p-3.5 ${
        isLeader ? 'is-leader-card' : ''
      }`}
      style={{
        background: theme.bg,
        border: `1.5px solid ${isLeader ? '#65a30d' : theme.border}`,
        transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(${tilt.active ? '-4px' : '0px'})`,
        transition: tilt.active
          ? 'transform 0.06s linear, box-shadow 0.2s ease'
          : 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease',
      }}
    >
      {/* Dynamic holographic cursor sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background: `radial-gradient(220px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.68), transparent 65%)`,
        }}
      />

      {/* Top Row: Rank + Rating */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <span
            className="inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-white shadow-sm"
            style={{ backgroundColor: isLeader ? '#0f172a' : theme.accent }}
          >
            {isLeader && <Crown className="h-3 w-3 text-[#c8ff3d]" />}
            #{player.rank}
          </span>
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: readyColor }} />
            {player.readiness ?? 'Fresh'}
          </span>
        </div>

        <div className="text-right font-display tabular-nums">
          <div className="text-2xl font-bold leading-none text-slate-900">
            {formatScore(player.score)}
          </div>
          <div className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em]" style={{ color: theme.badge }}>
            OVR Score
          </div>
        </div>
      </div>

      {/* Portrait */}
      <div className="relative z-10 my-3 flex justify-center">
        <div className="relative">
          <PlayerAvatar
            player={player}
            size={112}
            rounded="rounded-2xl"
            className="shadow-md transition-transform duration-300 group-hover:scale-105"
          />
          {player.isCustom && (
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border border-lime-500 bg-[#0f172a] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#c8ff3d]">
              Custom
            </span>
          )}
        </div>
      </div>

      {/* Name + Team / Role */}
      <div className="relative z-10 text-center">
        <h3 className="truncate font-display text-lg font-bold leading-tight text-slate-900">
          {player.name}
        </h3>
        <p className="mt-0.5 text-[11px] font-semibold" style={{ color: theme.badge }}>
          {player.team} • {player.role}
        </p>
      </div>

      {/* 4 Mini Stat Tiles */}
      <div className="relative z-10 mt-3 grid grid-cols-4 gap-1 rounded-xl border border-slate-200/90 bg-white/90 p-1.5 text-center tabular-nums">
        <div>
          <div className="text-[9px] font-bold uppercase text-slate-500">RUN</div>
          <div className="font-display text-xs font-bold text-slate-900">
            {player.ballsFaced > 0 ? player.runs : '—'}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold uppercase text-slate-500">SR</div>
          <div className="font-display text-xs font-bold text-sky-700">
            {player.ballsFaced > 0 && player.strikeRate !== null ? player.strikeRate.toFixed(0) : 'N/A'}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold uppercase text-slate-500">WKT</div>
          <div className="font-display text-xs font-bold text-amber-700">
            {player.overs > 0 ? player.wickets : '—'}
          </div>
        </div>
        <div>
          <div className="text-[9px] font-bold uppercase text-slate-500">ECO</div>
          <div className="font-display text-xs font-bold text-violet-700">
            {player.overs > 0 ? formatEconomy(player.economy) : 'N/A'}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="relative z-10 mt-2.5 flex items-center gap-1.5">
        <span className="truncate rounded-md bg-white/80 px-2 py-1 text-[10px] font-semibold text-slate-700 border border-slate-200/80 flex-1">
          Top: {player.strength}
        </span>
        <button
          type="button"
          onClick={() => {
            onSelectA(player.id)
            document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
          }}
          className={`cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold transition-colors ${
            isA
              ? 'border-[#65a30d] bg-[#b8f22c] text-[#0f172a]'
              : 'border-slate-300 bg-white text-slate-700 hover:border-[#65a30d]'
          }`}
        >
          A
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectB(player.id)
            document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
          }}
          className={`cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold transition-colors ${
            isB
              ? 'border-[#0284c7] bg-[#0284c7] text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:border-[#0284c7]'
          }`}
        >
          B
        </button>
      </div>
    </motion.article>
  )
}

export default function PlayerCards({
  rows,
  format,
  playerAId,
  playerBId,
  onSelectPlayerA,
  onSelectPlayerB,
}) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? rows : rows.slice(0, 8)

  if (!rows.length) return null

  return (
    <section id="cards" aria-label="Player Trading Cards" className="panel scroll-mt-20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime-500/35 bg-lime-100 text-[#3f7d00]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Squad Player Cards
            </h2>
            <p className="text-xs text-slate-500">
              Interactive 3D cards ranked live for {format} • Hover to tilt, click A / B to compare
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              document.getElementById('compare')?.scrollIntoView({ behavior: 'auto' })
            }}
            className="cursor-pointer hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700"
          >
            <GitCompare className="h-3.5 w-3.5" /> Head-to-Head
          </button>
          {rows.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-lime-500/45 bg-[#b8f22c] px-3 py-1.5 font-display text-xs font-bold text-[#0f172a] hover:brightness-95"
            >
              {showAll ? (
                <>
                  Show Top 8 <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show All ({rows.length}) <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((p, idx) => (
          <TradingCard
            key={p.id}
            player={p}
            index={idx}
            isA={p.id === playerAId}
            isB={p.id === playerBId}
            onSelectA={onSelectPlayerA}
            onSelectB={onSelectPlayerB}
          />
        ))}
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        Country-colored jersey crests for all {rows.length} real international players (Kaggle ESPNcricinfo career dataset).
      </p>
    </section>
  )
}
