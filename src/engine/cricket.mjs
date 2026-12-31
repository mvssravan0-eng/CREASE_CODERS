import { realPlayers, realTeams } from './kaggleData.mjs'

export const teams = realTeams
export const roles = ['Batter', 'All-rounder', 'Bowler']
export const formats = ['T20', 'ODI']
export const normalizations = ['minmax', 'zscore', 'percentile']
export const normalizationMeta = {
  minmax: {
    key: 'minmax',
    label: 'Min-Max (0–100)',
    short: 'Min-Max',
    description: 'Linearly stretches the worst value to 0 and best value to 100. Easy to interpret, but sensitive to extreme outliers.',
  },
  zscore: {
    key: 'zscore',
    label: 'Z-Score (Standardized)',
    short: 'Z-Score',
    description: 'Measures standard deviations from the pool mean (±3σ mapped to 0–100, average = 50). Resistant to extreme outliers.',
  },
  percentile: {
    key: 'percentile',
    label: 'Percentile Rank',
    short: 'Percentile',
    description: 'Ranks each player by share of peers beaten using average midranks for ties. Fully robust to skew and outliers.',
  },
}
export const presets = {
  Balanced: { runs: 25, strikeRate: 25, wickets: 25, economy: 25 },
  Chase: { runs: 30, strikeRate: 60, wickets: 5, economy: 5 },
  Defend: { runs: 5, strikeRate: 5, wickets: 40, economy: 50 },
}
const keys = Object.keys(presets.Balanced)
const labels = ['Runs', 'Strike rate', 'Wickets', 'Economy']

export function computeWorkload(p) {
  const t = p.format === 'T20'
  const matches = Math.max(1, p.matches || 10)
  const scale = matches / 10
  const safeOversCap = p.overs > 0 ? Math.max(1, Math.round((t ? 34 : 85) * scale)) : null
  const battingCap = Math.max(1, Math.round((t ? 300 : 580) * scale))
  const bowlRatio = safeOversCap ? p.overs / safeOversCap : 0
  const batRatio = p.ballsFaced > 0 ? p.ballsFaced / battingCap : 0
  const rawLoad =
    p.overs > 0 && p.ballsFaced > 0
      ? 0.72 * bowlRatio + 0.28 * batRatio
      : p.overs > 0
        ? 0.85 * bowlRatio
        : 0.85 * batRatio
  const workload = Math.max(0, Math.min(100, Math.round(rawLoad * 85)))
  const oversLoadRisk = Boolean(safeOversCap && p.overs > safeOversCap)
  const readiness = workload >= 78 || oversLoadRisk ? 'High Fatigue' : workload >= 55 ? 'Manage Load' : 'Fresh'
  return { workload, readiness, safeOversCap, oversLoadRisk }
}

export const players = realPlayers.map((base) => ({ ...base, ...computeWorkload(base) }))

const eligible = (p, k) => (['economy', 'wickets'].includes(k) ? p.overs > 0 : p.ballsFaced > 0)

function normalize(pool, p, k, method = 'minmax') {
  if (!eligible(p, k)) return 0
  const values = pool.filter((x) => eligible(x, k)).map((x) => x[k])
  if (values.length <= 1) return 50
  const isEcon = k === 'economy'
  if (method === 'zscore') {
    const mean = values.reduce((a, b) => a + b, 0) / values.length
    const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length
    const sd = Math.sqrt(variance)
    if (sd === 0) return 50
    const z = (isEcon ? mean - p[k] : p[k] - mean) / sd
    return Math.max(0, Math.min(100, 50 + (z / 3) * 50))
  }
  if (method === 'percentile') {
    const below = values.filter((v) => (isEcon ? v > p[k] : v < p[k])).length
    const equal = values.filter((v) => v === p[k]).length
    return (100 * (below + (equal - 1) / 2)) / (values.length - 1)
  }
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  if (hi === lo) return 50
  return (100 * (isEcon ? hi - p[k] : p[k] - lo)) / (hi - lo)
}

export function analyze(
  { format = 'T20', role = 'All', team = 'All', weights = presets.Balanced, baseline = presets.Balanced, normalization = 'minmax' } = {},
  records = players,
) {
  const method = normalizations.includes(normalization) ? normalization : 'minmax'
  const pool = records.filter((p) => p.format === format)
  function rank(w) {
    let raw = keys.map((k) => (Number.isFinite(+w[k]) ? Math.max(0, Math.min(100, +w[k])) : 0))
    const fallback = raw.every((v) => v === 0)
    if (fallback) raw = keys.map(() => 25)
    const total = raw.reduce((a, b) => a + b, 0)
    const shares = Object.fromEntries(keys.map((k, i) => [k, raw[i] / total]))
    const rows = pool
      .filter((p) => (role === 'All' || role === p.role) && (team === 'All' || team === p.team))
      .map((p) => {
        const fitness =
          p.readiness && p.workload !== undefined
            ? {
                workload: p.workload,
                readiness: p.readiness,
                safeOversCap: p.safeOversCap ?? null,
                oversLoadRisk: Boolean(p.oversLoadRisk),
              }
            : computeWorkload(p)
        const metrics = keys.map((key, i) => ({
          key,
          label: labels[i],
          value: p[key],
          eligible: eligible(p, key),
          rating: normalize(pool, p, key, method),
        }))
        const active = metrics.filter((m) => m.eligible).sort((a, b) => b.rating - a.rating)
        const contributions = Object.fromEntries(metrics.map((m) => [m.key, m.rating * shares[m.key]]))
        const score = +Object.values(contributions).reduce((a, b) => a + b, 0).toFixed(2)
        return {
          ...p,
          ...fitness,
          score,
          metrics,
          contributions,
          strength: active[0]?.label ?? 'N/A',
          weakness: active.at(-1)?.label ?? 'N/A',
        }
      })
      .sort((a, b) => b.score - a.score || a.id - b.id)
    rows.forEach((p) => {
      p.rank = rows.findIndex((q) => q.score === p.score) + 1
    })
    return { rows, shares, fallback }
  }
  const current = rank(weights)
  const before = rank(baseline).rows
  const rows = current.rows.map((p) => {
    const old = before.find((q) => q.id === p.id)
    const changes = keys
      .map((key, i) => ({ key, label: labels[i], points: +(p.contributions[key] - old.contributions[key]).toFixed(2) }))
      .sort((a, b) => Math.abs(b.points) - Math.abs(a.points))
    return { ...p, oldScore: old.score, oldRank: old.rank, delta: old.rank - p.rank, changes }
  })
  const bowlers = rows.filter((p) => p.overs > 0 && p.economy !== null).sort((a, b) => a.economy - b.economy || a.id - b.id)
  const batters = rows.filter((p) => p.ballsFaced > 0 && p.strikeRate !== null)
  const strikers = [...batters].sort((a, b) => b.strikeRate - a.strikeRate || a.id - b.id)
  return {
    ...current,
    normalization: method,
    rows,
    kpis: {
      top: rows[0] ?? null,
      avgStrikeRate: batters.length ? +(batters.reduce((n, p) => n + p.strikeRate, 0) / batters.length).toFixed(2) : null,
      bestStrikeRate: strikers[0] ?? null,
      bestEconomy: bowlers[0] ?? null,
    },
  }
}
