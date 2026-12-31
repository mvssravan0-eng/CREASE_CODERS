export const TEAM_THEME = {
  INDIA: { accent: '#1D4ED8', bg: 'linear-gradient(135deg, #dbeafe 0%, #f8fafc 100%)', border: '#93c5fd', badge: '#1e40af', tint: 'rgba(29,78,216,0.12)' },
  AUS:   { accent: '#CA8A04', bg: 'linear-gradient(135deg, #fef9c3 0%, #f8fafc 100%)', border: '#fde047', badge: '#a16207', tint: 'rgba(202,138,4,0.12)' },
  PAK:   { accent: '#047857', bg: 'linear-gradient(135deg, #d1fae5 0%, #f8fafc 100%)', border: '#6ee7b7', badge: '#065f46', tint: 'rgba(4,120,87,0.12)' },
  SA:    { accent: '#15803D', bg: 'linear-gradient(135deg, #dcfce7 0%, #f8fafc 100%)', border: '#86efac', badge: '#166534', tint: 'rgba(21,128,61,0.12)' },
  NZ:    { accent: '#0F172A', bg: 'linear-gradient(135deg, #e2e8f0 0%, #f8fafc 100%)', border: '#94a3b8', badge: '#0f172a', tint: 'rgba(15,23,42,0.12)' },
  ENG:   { accent: '#0369A1', bg: 'linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%)', border: '#7dd3fc', badge: '#075985', tint: 'rgba(3,105,161,0.12)' },
  SL:    { accent: '#1E3A8A', bg: 'linear-gradient(135deg, #e0e7ff 0%, #f8fafc 100%)', border: '#a5b4fc', badge: '#1e3a8a', tint: 'rgba(30,58,138,0.12)' },
  BAN:   { accent: '#0F766E', bg: 'linear-gradient(135deg, #ccfbf1 0%, #f8fafc 100%)', border: '#5eead4', badge: '#115e59', tint: 'rgba(15,118,110,0.12)' },
  WI:    { accent: '#881337', bg: 'linear-gradient(135deg, #ffe4e6 0%, #f8fafc 100%)', border: '#fda4af', badge: '#9f1239', tint: 'rgba(136,19,55,0.12)' },
  AFG:   { accent: '#2563EB', bg: 'linear-gradient(135deg, #dbeafe 0%, #f8fafc 100%)', border: '#93c5fd', badge: '#1d4ed8', tint: 'rgba(37,99,235,0.12)' },
  IRE:   { accent: '#65A30D', bg: 'linear-gradient(135deg, #ecfccb 0%, #f8fafc 100%)', border: '#bef264', badge: '#3f7d00', tint: 'rgba(101,163,13,0.12)' },
  ZIM:   { accent: '#B91C1C', bg: 'linear-gradient(135deg, #fee2e2 0%, #f8fafc 100%)', border: '#fca5a5', badge: '#991b1b', tint: 'rgba(185,28,28,0.12)' },
  SCOT:  { accent: '#334155', bg: 'linear-gradient(135deg, #e2e8f0 0%, #f8fafc 100%)', border: '#cbd5e1', badge: '#334155', tint: 'rgba(51,65,85,0.12)' },
}

export const DEFAULT_TEAM_THEME = {
  accent: '#475569',
  bg: 'linear-gradient(135deg, #e2e8f0 0%, #f8fafc 100%)',
  border: '#cbd5e1',
  badge: '#334155',
  tint: 'rgba(71,85,105,0.12)',
}

function getInitials(name = '?') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function PlayerAvatar({
  player,
  size = 44,
  rounded = 'rounded-full',
  className = '',
}) {
  if (!player) return null
  const theme = TEAM_THEME[player.team] ?? DEFAULT_TEAM_THEME
  const showTeamTag = size >= 72

  return (
    <div
      role="img"
      aria-label={`${player.name} (${player.team}) crest`}
      className={`shrink-0 flex flex-col items-center justify-center font-display font-bold text-white select-none ${rounded} ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${theme.accent} 0%, #0f172a 100%)`,
        border: `1.5px solid ${theme.border}`,
      }}
    >
      <span style={{ fontSize: Math.max(11, Math.round(size * (showTeamTag ? 0.34 : 0.38))), lineHeight: 1 }}>
        {getInitials(player.name)}
      </span>
      {showTeamTag && (
        <span
          className="mt-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em]"
          style={{ background: 'rgba(255,255,255,0.18)', color: '#f8fafc' }}
        >
          {player.team}
        </span>
      )}
    </div>
  )
}
