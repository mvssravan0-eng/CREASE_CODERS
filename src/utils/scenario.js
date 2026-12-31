import { formats, teams, roles, presets, players, normalizations } from '../engine/cricket.mjs'

const KEYS = ['runs', 'strikeRate', 'wickets', 'economy']
const VALID_TEAMS = ['All', ...teams]
const VALID_ROLES = ['All', ...roles]
const VALID_IDS = new Set(players.map((p) => p.id))

export function parseScenarioParams(search = '') {
  const params = new URLSearchParams(search)
  const rawFormat = params.get('format')
  const rawTeam = params.get('team')
  const rawRole = params.get('role')
  const rawWeights = params.get('w')
  const rawA = params.get('a')
  const rawB = params.get('b')
  const rawNorm = params.get('norm')

  let weights = { ...presets.Balanced }
  if (rawWeights) {
    const parts = rawWeights.split(',')
    if (parts.length === 4 && parts.every((v) => /^\d{1,3}$/.test(v))) {
      const nums = parts.map((v) => Math.max(0, Math.min(100, Number(v))))
      weights = Object.fromEntries(KEYS.map((k, i) => [k, nums[i]]))
    }
  }

  const parseId = (raw) => {
    if (!raw || !/^\d+$/.test(raw)) return null
    const id = Number(raw)
    return VALID_IDS.has(id) ? id : null
  }

  return {
    format: formats.includes(rawFormat) ? rawFormat : 'T20',
    team: VALID_TEAMS.includes(rawTeam) ? rawTeam : 'All',
    role: VALID_ROLES.includes(rawRole) ? rawRole : 'All',
    weights,
    playerAId: parseId(rawA),
    playerBId: parseId(rawB),
    normalization: normalizations.includes(rawNorm) ? rawNorm : 'minmax',
  }
}

export function buildScenarioUrl(baseUrl, { format, team, role, weights, playerAId, playerBId, normalization = 'minmax' }) {
  const url = new URL(baseUrl)
  const params = new URLSearchParams()
  params.set('format', format)
  if (team && team !== 'All') params.set('team', team)
  if (role && role !== 'All') params.set('role', role)
  params.set('w', KEYS.map((k) => Math.round(Number(weights?.[k] ?? 0))).join(','))
  if (normalization && normalization !== 'minmax' && normalizations.includes(normalization)) {
    params.set('norm', normalization)
  }
  if (playerAId) params.set('a', String(playerAId))
  if (playerBId && playerBId !== playerAId) params.set('b', String(playerBId))
  url.search = params.toString()
  url.hash = ''
  return url.toString()
}

function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`
  }
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function buildLeaderboardCsv(rows, { format, team, role, shares }) {
  const headers = [
    'Rank',
    'OldRank',
    'RankDelta',
    'Player',
    'Format',
    'Team',
    'Role',
    'Score',
    'OldScore',
    'Runs',
    'BallsFaced',
    'StrikeRate',
    'Wickets',
    'Overs',
    'RunsConceded',
    'Economy',
    'RunsContribution',
    'StrikeRateContribution',
    'WicketsContribution',
    'EconomyContribution',
    'Strength',
    'Weakness',
    'FilterScope',
    'WeightSharesPct',
  ]
  const scope = `${format} | ${team} | ${role}`
  const shareSummary = KEYS.map((k) => `${k}:${((shares?.[k] ?? 0) * 100).toFixed(1)}%`).join(' ')
  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((p) =>
      [
        p.rank,
        p.oldRank,
        p.delta,
        p.name,
        p.format,
        p.team,
        p.role,
        p.score.toFixed(2),
        p.oldScore.toFixed(2),
        p.runs,
        p.ballsFaced,
        p.strikeRate === null || p.strikeRate === undefined ? 'N/A' : p.strikeRate.toFixed(2),
        p.wickets,
        p.overs,
        p.conceded,
        p.economy === null ? 'N/A' : p.economy.toFixed(2),
        (p.contributions?.runs ?? 0).toFixed(2),
        (p.contributions?.strikeRate ?? 0).toFixed(2),
        (p.contributions?.wickets ?? 0).toFixed(2),
        (p.contributions?.economy ?? 0).toFixed(2),
        p.strength,
        p.weakness,
        scope,
        shareSummary,
      ]
        .map(csvCell)
        .join(','),
    ),
  ]
  return lines.join('\r\n')
}
