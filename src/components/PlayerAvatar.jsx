const TEAM_SHEET = {
  Kites: '/players-kites.jpg',
  Tigers: '/players-tigers.jpg',
  Waves: '/players-waves.jpg',
  Falcons: '/players-falcons.jpg',
}

export const TEAM_THEME = {
  Kites: { accent: '#65A30D', bg: 'linear-gradient(135deg, #ecfccb 0%, #f8fafc 100%)', border: '#bef264', badge: '#3f7d00', tint: 'rgba(101,163,13,0.12)' },
  Tigers: { accent: '#0284C7', bg: 'linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%)', border: '#7dd3fc', badge: '#0369a1', tint: 'rgba(2,132,199,0.12)' },
  Waves: { accent: '#0D9488', bg: 'linear-gradient(135deg, #ccfbf1 0%, #f8fafc 100%)', border: '#5eead4', badge: '#0f766e', tint: 'rgba(13,148,136,0.12)' },
  Falcons: { accent: '#D97706', bg: 'linear-gradient(135deg, #fef3c7 0%, #f8fafc 100%)', border: '#fcd34d', badge: '#b45309', tint: 'rgba(217,119,6,0.12)' },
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
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export default function PlayerAvatar({
  player,
  size = 44,
  rounded = 'rounded-full',
  className = '',
}) {
  if (!player) return null
  const isSeeded =
    !player.isCustom &&
    Number.isInteger(player.id) &&
    player.id >= 1 &&
    player.id <= 24 &&
    TEAM_SHEET[player.team]
  const theme = TEAM_THEME[player.team] ?? DEFAULT_TEAM_THEME

  if (isSeeded) {
    const slot = (player.id - 1) % 6
    const col = slot % 3
    const row = Math.floor(slot / 3)
    return (
      <div
        role="img"
        aria-label={`${player.name} portrait`}
        className={`shrink-0 overflow-hidden bg-slate-100 ${rounded} ${className}`}
        style={{
          width: size,
          height: size,
          backgroundImage: `url('${TEAM_SHEET[player.team]}')`,
          backgroundSize: '300% 200%',
          backgroundPosition: `${col * 50}% ${row * 100}%`,
          backgroundRepeat: 'no-repeat',
          border: `1.5px solid ${theme.border}`,
        }}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`${player.name} avatar`}
      className={`shrink-0 flex items-center justify-center font-display font-bold text-white ${rounded} ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.34)),
        background: `linear-gradient(135deg, ${theme.accent}, #0f172a)`,
        border: `1.5px solid ${theme.border}`,
      }}
    >
      {getInitials(player.name)}
    </div>
  )
}
