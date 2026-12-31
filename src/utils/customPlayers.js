import { formats, teams, roles } from '../engine/cricket.mjs'

export const SAMPLE_CSV = [
  'name,format,team,role,matches,ballsFaced,runs,overs,conceded,wickets',
  'NovaX,T20,Falcons,All-rounder,10,210,365,24,148,17',
  'Blaze,T20,Kites,Batter,10,260,442,0,0,0',
  'Drift,T20,Tigers,Bowler,10,55,72,38,220,23',
].join('\r\n')

export const STAR_EXAMPLE = {
  name: 'Apex',
  team: 'Falcons',
  role: 'All-rounder',
  matches: '10',
  ballsFaced: '220',
  runs: '390',
  overs: '26',
  conceded: '152',
  wickets: '19',
}

function toInt(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null
  const text = String(value ?? '').trim()
  if (!/^\d+$/.test(text)) return null
  return Number(text)
}

export function validateCustomPlayer(input, id) {
  const name = String(input?.name ?? '').trim()
  if (!name) return { error: 'Enter a player name.' }
  if (name.length > 24) return { error: 'Player name must be 24 characters or fewer.' }

  const format = formats.includes(input?.format) ? input.format : null
  if (!format) return { error: `Format must be one of: ${formats.join(', ')}.` }

  const team = teams.includes(input?.team) ? input.team : null
  if (!team) return { error: `Team must be one of: ${teams.join(', ')}.` }

  const role = roles.includes(input?.role) ? input.role : null
  if (!role) return { error: `Role must be one of: ${roles.join(', ')}.` }

  const matches = input?.matches === '' || input?.matches === undefined ? 10 : toInt(input.matches)
  if (matches === null || matches < 1 || matches > 100) {
    return { error: 'Matches must be a whole number from 1 to 100.' }
  }

  const ballsFaced = toInt(input?.ballsFaced)
  if (ballsFaced === null || ballsFaced < 1 || ballsFaced > 5000) {
    return { error: 'Balls faced must be a whole number from 1 to 5000.' }
  }

  const runs = toInt(input?.runs)
  if (runs === null || runs < 0 || runs > 6 * ballsFaced) {
    return { error: `Runs must be a whole number from 0 to ${6 * ballsFaced} (max 6 per ball).` }
  }

  const overs =
    role === 'Batter' && (input?.overs === '' || input?.overs === undefined)
      ? 0
      : toInt(input?.overs ?? 0)
  if (overs === null || overs < 0 || overs > 1000) {
    return { error: 'Overs must be a whole number from 0 to 1000.' }
  }
  if (role === 'Batter' && overs > 0) {
    return { error: 'Batters must have 0 overs. Choose All-rounder or Bowler if they bowl.' }
  }

  const conceded = overs === 0 ? 0 : toInt(input?.conceded ?? 0)
  if (conceded === null || conceded < 0 || conceded > 36 * overs) {
    return { error: `Runs conceded must be a whole number from 0 to ${36 * overs}.` }
  }

  const maxWickets = overs === 0 ? 0 : Math.min(10 * matches, 6 * overs)
  const wickets = overs === 0 ? 0 : toInt(input?.wickets ?? 0)
  if (wickets === null || wickets < 0 || wickets > maxWickets) {
    return { error: `Wickets must be a whole number from 0 to ${maxWickets}.` }
  }

  return {
    player: {
      id,
      name,
      format,
      team,
      role,
      matches,
      ballsFaced,
      runs,
      strikeRate: +((100 * runs) / ballsFaced).toFixed(2),
      overs,
      conceded,
      wickets,
      economy: overs ? +(conceded / overs).toFixed(2) : null,
      isCustom: true,
    },
  }
}

function splitCsvLine(line) {
  const cells = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i++
      } else if (ch === '"') {
        quoted = false
      } else {
        current += ch
      }
    } else if (ch === '"') {
      quoted = true
    } else if (ch === ',') {
      cells.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

const HEADER_ALIASES = {
  name: 'name',
  player: 'name',
  format: 'format',
  team: 'team',
  role: 'role',
  matches: 'matches',
  ballsfaced: 'ballsFaced',
  balls: 'ballsFaced',
  runs: 'runs',
  overs: 'overs',
  conceded: 'conceded',
  runsconceded: 'conceded',
  wickets: 'wickets',
}

export function parsePlayersCsv(text, defaultFormat = 'T20', startId = 101) {
  const lines = String(text ?? '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    return { players: [], errors: ['Include a header row and at least one player row.'] }
  }

  const rawHeaders = splitCsvLine(lines[0])
  const keys = rawHeaders.map((h) => HEADER_ALIASES[h.toLowerCase().replace(/[^a-z]/g, '')] ?? null)
  const required = ['name', 'team', 'role', 'ballsFaced', 'runs']
  const missing = required.filter((k) => !keys.includes(k))
  if (missing.length) {
    return { players: [], errors: [`Missing required column(s): ${missing.join(', ')}.`] }
  }

  const parsed = []
  const errors = []
  let nextId = startId

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i])
    const row = { format: defaultFormat, matches: 10, overs: 0, conceded: 0, wickets: 0 }
    keys.forEach((key, col) => {
      if (key && cells[col] !== undefined && cells[col] !== '') {
        row[key] = cells[col]
      }
    })
    const result = validateCustomPlayer(row, nextId)
    if (result.error) {
      errors.push(`Row ${i + 1}: ${result.error}`)
    } else {
      parsed.push(result.player)
      nextId++
    }
  }

  return { players: parsed, errors }
}
