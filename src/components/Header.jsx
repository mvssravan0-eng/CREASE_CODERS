import { Pin } from 'lucide-react'

const NAV_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'visuals', label: 'Visuals' },
  { id: 'leaderboard', label: 'Rankings' },
  { id: 'compare', label: 'Compare' },
  { id: 'whatif', label: 'What-If' },
  { id: 'methodology', label: 'Method' },
]

export function CreaseLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#101A2B" stroke="rgba(200,255,61,0.35)" />
      {/* Three stumps */}
      <rect x="9.5" y="7.5" width="2.2" height="15" rx="1.1" fill="#E2E8F0" />
      <rect x="14.9" y="7.5" width="2.2" height="15" rx="1.1" fill="#C8FF3D" />
      <rect x="20.3" y="7.5" width="2.2" height="15" rx="1.1" fill="#E2E8F0" />
      {/* Bails */}
      <rect x="9.2" y="6.2" width="13.6" height="1.8" rx="0.9" fill="#38BDF8" />
      {/* Popping crease line */}
      <line x1="6" y1="25" x2="26" y2="25" stroke="#C8FF3D" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Header({
  format,
  formats,
  onFormatChange,
  baselineName,
  activePresetName,
  hasDeltaFromBaseline,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/15 bg-[#080D16]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <a href="#overview" className="flex items-center gap-3 group">
          <CreaseLogo />
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-[0.12em] text-white group-hover:text-[#C8FF3D] transition-colors">
                CREASE
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded border border-[#C8FF3D]/30 bg-[#C8FF3D]/10 px-1.5 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8FF3D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF3D]" />
                Live
              </span>
            </div>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Cricket Performance Analyzer
            </p>
          </div>
        </a>

        {/* Section Nav (Desktop) */}
        <nav className="hidden xl:flex items-center gap-1 rounded-lg border border-slate-400/15 bg-[#0D1522] p-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Baseline chip */}
          <a
            href="#whatif"
            className={`hidden md:flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              hasDeltaFromBaseline
                ? 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]'
                : 'border-slate-400/15 bg-[#0D1522] text-slate-300 hover:border-slate-400/30'
            }`}
            title="Pinned What-If baseline strategy"
          >
            <Pin className="h-3.5 w-3.5" />
            <span>Base: {baselineName}</span>
            {activePresetName !== baselineName && (
              <span className="ml-1 rounded bg-[#C8FF3D]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C8FF3D]">
                vs {activePresetName}
              </span>
            )}
          </a>

          {/* Format segmented toggle */}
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
                  onClick={() => onFormatChange(f)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 font-display text-xs font-semibold tracking-wider transition-all ${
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
        </div>
      </div>
    </header>
  )
}
