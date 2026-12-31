export const METRIC_KEYS = ['runs', 'strikeRate', 'wickets', 'economy']

export const METRIC_META = {
  runs: {
    key: 'runs',
    label: 'Runs',
    short: 'RUN',
    color: '#65A30D',
    unit: '',
    description: 'Total runs scored across the 10-match sample',
  },
  strikeRate: {
    key: 'strikeRate',
    label: 'Strike Rate',
    short: 'SR',
    color: '#0284C7',
    unit: '',
    description: '100 × runs / balls faced',
  },
  wickets: {
    key: 'wickets',
    label: 'Wickets',
    short: 'WKT',
    color: '#D97706',
    unit: '',
    description: 'Total wickets taken (bowlers & all-rounders)',
  },
  economy: {
    key: 'economy',
    label: 'Economy',
    short: 'ECON',
    color: '#7C3AED',
    unit: '',
    description: 'Runs conceded per over (lower is better)',
  },
}

export const ROLE_COLORS = {
  Batter: '#65A30D',
  'All-rounder': '#0284C7',
  Bowler: '#D97706',
}

export const TEAM_ABBR = {
  INDIA: 'IND',
  AUS: 'AUS',
  PAK: 'PAK',
  SA: 'SA',
  NZ: 'NZ',
  ENG: 'ENG',
  SL: 'SL',
  BAN: 'BAN',
  WI: 'WI',
  AFG: 'AFG',
  IRE: 'IRE',
  ZIM: 'ZIM',
  SCOT: 'SCO',
}

export function detectPresetName(weights, presets) {
  for (const [name, p] of Object.entries(presets)) {
    if (METRIC_KEYS.every((k) => Number(weights[k]) === Number(p[k]))) {
      return name
    }
  }
  return 'Custom'
}

export function formatEconomy(val) {
  return val === null || val === undefined ? 'N/A' : Number(val).toFixed(2)
}

export function formatScore(val) {
  return val === null || val === undefined ? '—' : Number(val).toFixed(2)
}

export function formatPct(share) {
  return `${Math.round((share || 0) * 100)}%`
}

export function formatSigned(val, decimals = 2) {
  const n = Number(val || 0)
  const sign = n > 0 ? '+' : ''
  return `${sign}${n.toFixed(decimals)}`
}

export function summarizeWeightChanges(currentShares, baselineShares) {
  return METRIC_KEYS.map((key) => {
    const cur = (currentShares?.[key] ?? 0) * 100
    const base = (baselineShares?.[key] ?? 0) * 100
    return {
      key,
      label: METRIC_META[key].label,
      color: METRIC_META[key].color,
      current: cur,
      baseline: base,
      diff: +(cur - base).toFixed(1),
    }
  })
}
