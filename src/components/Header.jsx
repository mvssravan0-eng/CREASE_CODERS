import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Menu,
  X,
  Search,
  Pin,
  ArrowUpRight,
  GitCompare,
  BarChart3,
  User,
} from 'lucide-react'
import { analyze, presets, players } from '../engine/cricket.mjs'
import './Cover.css'

const NAV_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'visuals', label: 'Charts' },
  { id: 'breakdown', label: 'Roles' },
  { id: 'leaderboard', label: 'Rankings' },
  { id: 'compare', label: 'Compare' },
  { id: 'coach', label: 'Best XI' },
  { id: 'formats', label: 'Formats' },
  { id: 'methodology', label: 'Method' },
]

function CreaseLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#101A2B" stroke="rgba(200,255,61,0.4)" />
      <rect x="9.5" y="7.5" width="2.2" height="15" rx="1.1" fill="#E2E8F0" />
      <rect x="14.9" y="7.5" width="2.2" height="15" rx="1.1" fill="#C8FF3D" />
      <rect x="20.3" y="7.5" width="2.2" height="15" rx="1.1" fill="#E2E8F0" />
      <rect x="9.2" y="6.2" width="13.6" height="1.8" rx="0.9" fill="#38BDF8" />
      <line x1="6" y1="25" x2="26" y2="25" stroke="#C8FF3D" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Header({
  format,
  formats,
  onFormatChange,
  onPlayer,
  onStory,
  baselineName = 'Balanced',
  activePresetName = 'Balanced',
  hasDeltaFromBaseline = false,
  records = players,
  formatPoolCount,
  normalization = 'minmax',
  activeCoach = null,
  onOpenAuth,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const dialogRef = useRef(null)
  const headerRef = useRef(null)

  useEffect(() => {
    const urls = [
      '/cover-odi.jpg',
      '/odi-story-0.jpg',
      '/odi-story-1.jpg',
      '/odi-story-2.jpg',
      '/odi-story-3.jpg',
      '/odi-story-4.jpg',
      '/odi-story-5.jpg',
    ]
    urls.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const onClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [menuOpen])

  const { ranks, defend, chase, best } = useMemo(() => {
    const balanced = analyze({ format, normalization }, records)
    return {
      ranks: balanced.rows,
      defend: analyze({ format, weights: presets.Defend, normalization }, records).rows,
      chase: analyze({ format, weights: presets.Chase, normalization }, records).rows,
      best: balanced.kpis.bestStrikeRate,
    }
  }, [format, normalization, records])

  const poolCount = formatPoolCount ?? ranks.length
  const leader = ranks[0] ?? { name: 'N/A', score: 0 }
  const second = ranks[1] ?? leader
  const defendTop = defend[0] ?? leader
  const chaseTop = chase[0] ?? { name: 'N/A', score: 0, strikeRate: 0 }
  const bestTop = best ?? { name: 'N/A', strikeRate: 0 }
  const isOdi = format === 'ODI'
  const heroImage = isOdi ? '/cover-odi.jpg' : '/cover.jpg'

  const angles = [
    {
      topic: 'Defend',
      title: `${defendTop.name} leads when defending`,
      section: 'leaderboard',
      preset: 'Defend',
      t20Pos: '0% 0%',
      odiIdx: 0,
    },
    {
      topic: 'Chase',
      title: `${chaseTop.name} tops chase (${chaseTop.strikeRate.toFixed(1)} SR)`,
      section: 'leaderboard',
      preset: 'Chase',
      t20Pos: '100% 0%',
      odiIdx: 1,
    },
    {
      topic: 'Best XI',
      title: 'Role-balanced 11 across 4 teams',
      section: 'coach',
      preset: 'Balanced',
      t20Pos: '0% 50%',
      odiIdx: 2,
    },
    {
      topic: 'Duel',
      title: `${leader.name} vs ${second.name} edge`,
      section: 'compare',
      preset: 'Balanced',
      t20Pos: '100% 50%',
      odiIdx: 3,
    },
    {
      topic: 'Simulate',
      title: `Can ${second.name} catch ${leader.name}?`,
      section: 'simulator',
      preset: 'Balanced',
      t20Pos: '100% 100%',
      odiIdx: 4,
    },
    {
      topic: 'Batting',
      title: `${bestTop.name} sets strike-rate pace`,
      section: 'visuals',
      preset: 'Balanced',
      t20Pos: '0% 100%',
      odiIdx: 5,
    },
  ]

  const jump = (id) =>
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'auto' }))

  const openAngle = (section, preset = 'Balanced') => {
    onStory(preset)
    jump(section)
  }

  return (
    <>
      {/* Original Sticky Broadcast Command Bar */}
      <header ref={headerRef} className="crease-topbar no-print" id="home">
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <a href="#overview" className="group flex items-center gap-2.5 shrink-0">
            <CreaseLogo />
            <div className="leading-none">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-[0.12em] text-white transition-colors group-hover:text-[#C8FF3D]">
                  CREASE
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded border border-[#C8FF3D]/30 bg-[#C8FF3D]/10 px-1.5 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#C8FF3D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF3D]" />
                  Lab
                </span>
              </div>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                Cricket Performance Analyzer
              </p>
            </div>
          </a>

          {/* Primary Nav */}
          <nav
            aria-label="Dashboard sections"
            className="hidden xl:flex items-center gap-0.5 rounded-xl border border-slate-400/15 bg-[#0D1522] p-1"
          >
            {NAV_LINKS.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="crease-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <a
              href="#whatif"
              className={`hidden 2xl:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                hasDeltaFromBaseline
                  ? 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]'
                  : 'border-slate-400/15 bg-[#0D1522] text-slate-300 hover:border-slate-400/30'
              }`}
              title="Pinned What-If baseline"
            >
              <Pin className="h-3 w-3" />
              <span>{baselineName}</span>
              {activePresetName !== baselineName && (
                <span className="rounded bg-[#C8FF3D]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C8FF3D]">
                  vs {activePresetName}
                </span>
              )}
            </a>

            {onOpenAuth && (
              <button
                type="button"
                aria-label={activeCoach ? `Coach workspace: ${activeCoach.name}` : 'Sign in'}
                onClick={() => {
                  setMenuOpen(false)
                  onOpenAuth()
                }}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  activeCoach
                    ? 'border-[#C8FF3D]/40 bg-[#C8FF3D]/12 text-[#C8FF3D]'
                    : 'border-slate-400/15 bg-[#0D1522] text-slate-300 hover:border-[#38BDF8]/40 hover:text-[#38BDF8]'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {activeCoach ? activeCoach.name : 'Sign In'}
                </span>
              </button>
            )}

            <button
              type="button"
              aria-label="Search players"
              onClick={() => {
                setMenuOpen(false)
                setQuery('')
                dialogRef.current?.showModal()
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#0D1522] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#C8FF3D]/40 hover:text-[#C8FF3D]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <div
              className="flex items-center rounded-lg border border-slate-400/15 bg-[#0D1522] p-0.5"
              role="group"
              aria-label="Cricket format"
            >
              {formats.map((f) => {
                const active = f === format
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onFormatChange(f)}
                    className={`cursor-pointer rounded-md px-3 py-1 font-display text-xs font-bold tracking-wider transition-all ${
                      active
                        ? 'bg-[#C8FF3D] text-[#080D16] shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              aria-label="Section menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="cursor-pointer xl:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/15 bg-[#0D1522] text-slate-300 hover:border-slate-400/35 hover:text-white"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {menuOpen && (
            <div className="absolute right-4 top-full mt-2 grid w-52 gap-1 rounded-xl border border-slate-400/20 bg-[#0D1522] p-2 shadow-2xl sm:right-6 xl:hidden">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-[#152236] hover:text-[#C8FF3D]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Player Search Modal */}
      <dialog
        ref={dialogRef}
        className="crease-search-dialog no-print"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close()
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">Find a Player</h2>
            <p className="text-[11px] text-slate-400">Jump straight into {format} Head-to-Head</p>
          </div>
          <button
            type="button"
            aria-label="Close search"
            onClick={() => dialogRef.current?.close()}
            className="cursor-pointer rounded-lg border border-slate-400/15 bg-[#080D16] p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <input
          aria-label="Search by player or team"
          autoFocus
          placeholder="Search player or team..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-3.5 w-full rounded-lg border border-slate-400/20 bg-[#080D16] px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#C8FF3D]/60"
        />
        <div className="crease-search-list mt-3 max-h-[48dvh] overflow-y-auto divide-y divide-slate-400/10">
          {records
            .filter(
              (p) =>
                p.format === format &&
                `${p.name} ${p.team}`.toLowerCase().includes(query.trim().toLowerCase()),
            )
            .map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onPlayer(p.id)
                  dialogRef.current?.close()
                  jump('compare')
                }}
                className="cursor-pointer flex w-full items-center justify-between px-1 py-2.5 text-left text-sm text-white transition-colors hover:text-[#C8FF3D]"
              >
                <span className="font-display font-semibold">{p.name}</span>
                <span className="text-xs text-slate-400">
                  {p.team} • {p.role}
                </span>
              </button>
            ))}
        </div>
      </dialog>

      {/* Original Asymmetric Split Broadcast Spotlight */}
      <section className="no-print relative z-10 mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="panel grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-12">
          {/* Left: Tactical Headline + Live Strategy Snapshot */}
          <div className="relative flex flex-col justify-between gap-4 lg:col-span-7">
            <div className="border-l-2 border-[#C8FF3D] pl-3.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8FF3D]">
                <span>{format} Scouting Edition</span>
                <span className="text-slate-600">•</span>
                <span className="text-[#38BDF8]">Season 2027</span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl xl:text-[34px]">
                {leader.name} leads {format} rankings —{' '}
                <span className="text-[#C8FF3D]">{defendTop.name}</span> takes over on Defend
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                Re-weight runs, strike rate, wickets, and economy live across {poolCount} {format}{' '}
                players (and ODI), simulate exact head-to-head catch-up targets, or test your own player.
              </p>
            </div>

            {/* Live Strategy Mini-Metrics */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { label: 'Balanced #1', name: leader.name, val: leader.score.toFixed(2), color: '#C8FF3D', preset: 'Balanced' },
                { label: 'Chase #1', name: chaseTop.name, val: `${chaseTop.score.toFixed(2)} • ${chaseTop.strikeRate.toFixed(1)} SR`, color: '#38BDF8', preset: 'Chase' },
                { label: 'Defend #1', name: defendTop.name, val: defendTop.score.toFixed(2), color: '#F59E0B', preset: 'Defend' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => openAngle('leaderboard', s.preset)}
                  className="cursor-pointer rounded-xl border border-slate-400/12 bg-[#080D16]/85 px-3 py-2.5 text-left transition-colors hover:border-slate-400/35"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {s.label}
                  </div>
                  <div className="mt-0.5 truncate font-display text-sm font-bold text-white sm:text-base">
                    {s.name}
                  </div>
                  <div className="font-display text-[11px] font-semibold tabular-nums" style={{ color: s.color }}>
                    {s.val}
                  </div>
                </button>
              ))}
            </div>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => jump('overview')}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-[#C8FF3D] px-3.5 py-2 font-display text-xs font-bold text-[#080D16] transition-transform hover:-translate-y-0.5"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Open Live Controls
              </button>
              <button
                type="button"
                onClick={() => openAngle('compare', 'Balanced')}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 bg-[#080D16] px-3.5 py-2 font-display text-xs font-semibold text-slate-200 transition-colors hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
              >
                <GitCompare className="h-3.5 w-3.5" />
                Compare {leader.name} vs {second.name}
              </button>
            </div>
          </div>

          {/* Right: Format-Aware Framed Matchday Card */}
          <button
            type="button"
            onClick={() => openAngle('leaderboard', 'Balanced')}
            className="crease-spotlight-photo group cursor-pointer text-left lg:col-span-5"
          >
            <img src={heroImage} alt={`${format} cricket analytics spotlight`} />
            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md border border-[#C8FF3D]/35 bg-[#080D16]/80 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8FF3D] backdrop-blur-sm">
                  {format} Edition
                </span>
                <span className="rounded-md border border-white/15 bg-[#080D16]/75 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-sm">
                  Illustrative match preview • Synthetic dataset
                </span>
              </div>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#080D16]/75 text-white transition-colors group-hover:border-[#C8FF3D]/50 group-hover:text-[#C8FF3D]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3.5">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                  Top Pair • Balanced Weights
                </div>
                <div className="mt-0.5 font-display text-lg font-bold text-white">
                  #1 {leader.name}{' '}
                  <span className="text-sm font-medium text-slate-300">vs</span>{' '}
                  #2 {second.name}
                </div>
              </div>
              <div className="text-right font-display tabular-nums">
                <div className="text-lg font-bold leading-none text-[#C8FF3D]">
                  {leader.score.toFixed(2)}
                </div>
                <div className="mt-1 text-[10px] text-slate-300">
                  +{(leader.score - second.score).toFixed(2)} gap
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Original Compact Quick-Angle Grid (Thumbnail Left — Zero ICC Overlap) */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {angles.map((a) => (
            <button
              key={a.topic}
              type="button"
              onClick={() => openAngle(a.section, a.preset)}
              className="group cursor-pointer flex items-center gap-2.5 rounded-xl border border-slate-400/12 bg-[#0D1522]/90 p-2 text-left transition-colors hover:border-[#C8FF3D]/40 hover:bg-[#101A2B]"
            >
              <div
                className="crease-angle-thumb"
                style={
                  isOdi
                    ? {
                        backgroundImage: `url('/odi-story-${a.odiIdx}.jpg')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {
                        backgroundImage: `url('/stories.jpg')`,
                        backgroundSize: '200% 300%',
                        backgroundPosition: a.t20Pos,
                      }
                }
              />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                  {a.topic}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-snug text-slate-100 group-hover:text-[#C8FF3D]">
                  {a.title}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
