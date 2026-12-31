import { formats, teams, roles } from '../engine/cricket.mjs'

export const SAMPLE_CSV = [
  'name,format,team,role,matches,ballsFaced,runs,overs,conceded,wickets',
  'NovaX,T20,INDIA,All-rounder,10,210,365,24,148,17',
  'Blaze,T20,AUS,Batter,10,260,442,0,0,0',
  'Drift,T20,PAK,Bowler,10,55,72,38,220,23',
].join('\r\n')

export const STAR_EXAMPLE = {
  name: 'Apex',
  team: 'INDIA',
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
      smallSample: matches < 5,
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

export const DATASET_SAMPLE_CSV = [
  'player,team,role,format,matches,runs,balls_faced,wickets,overs,runs_conceded',
  'Aarav S,Vipers,Batter,T20,10,418,265,0,0,0',
  'Kabir M,Vipers,All-rounder,T20,8,295,186,12,22,148',
  'Rohan K,Comets,Bowler,T20,3,24,20,7,12,68',
  'Vikram D,Comets,Batter,T20,10,362,254,0,0,0',
  'Neel P,Titans,All-rounder,T20,10,340,210,15,28,176',
  'Dev R,Titans,Bowler,T20,6,38,31,14,24,162',
  'Aarav S,Vipers,Batter,ODI,4,264,290,0,0,0',
  'Kabir M,Vipers,All-rounder,ODI,8,382,395,11,48,224',
  'Rohan K,Comets,Bowler,ODI,3,18,26,6,26,112',
  'Neel P,Titans,All-rounder,ODI,9,410,440,14,56,268',
].join('\r\n')

const DATASET_ALIASES = {
  player: 'name',
  name: 'name',
  team: 'team',
  role: 'role',
  format: 'format',
  runs: 'runs',
  ballsfaced: 'ballsFaced',
  balls: 'ballsFaced',
  wickets: 'wickets',
  overs: 'overs',
  runsconceded: 'conceded',
  conceded: 'conceded',
  matches: 'matches',
}

function normalizeRole(value) {
  const s = String(value ?? '').trim().toLowerCase().replace(/[_\s]+/g, '-')
  if (s === 'batter' || s === 'batsman') return 'Batter'
  if (s === 'all-rounder' || s === 'allrounder') return 'All-rounder'
  if (s === 'bowler') return 'Bowler'
  return ''
}

export function parseDatasetCsv(text) {
  const lines = String(text ?? '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    return { records: [], errors: ['CSV must include a header row and at least 1 player row.'] }
  }

  const rawHeaders = splitCsvLine(lines[0])
  const keys = rawHeaders.map((h) => DATASET_ALIASES[h.toLowerCase().replace(/[^a-z]/g, '')] ?? null)
  const required = [
    ['name', 'player'],
    ['team', 'team'],
    ['role', 'role'],
    ['format', 'format'],
    ['runs', 'runs'],
    ['ballsFaced', 'balls_faced'],
    ['wickets', 'wickets'],
    ['overs', 'overs'],
    ['conceded', 'runs_conceded'],
  ]
  const missing = required.filter(([k]) => !keys.includes(k)).map(([, label]) => label)
  if (missing.length) {
    return { records: [], errors: [`Missing required column(s): ${missing.join(', ')}.`] }
  }

  const idByPlayer = new Map()
  const records = []
  const errors = []
  let nextId = 1

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i])
    const row = {}
    keys.forEach((key, col) => {
      if (key && cells[col] !== undefined) row[key] = cells[col]
    })
    const name = String(row.name ?? '').trim()
    const team = String(row.team ?? '').trim()
    const role = normalizeRole(row.role)
    const format = String(row.format ?? '').trim().toUpperCase()
    if (!name || name.length > 28) {
      errors.push(`Row ${i + 1}: invalid player name.`)
      continue
    }
    if (!team || team.length > 28) {
      errors.push(`Row ${i + 1}: invalid team name.`)
      continue
    }
    if (!roles.includes(role)) {
      errors.push(`Row ${i + 1}: role must be Batter, All-rounder, or Bowler.`)
      continue
    }
    if (!formats.includes(format)) {
      errors.push(`Row ${i + 1}: format must be T20 or ODI.`)
      continue
    }
    const matches = row.matches === '' || row.matches === undefined ? 10 : toInt(row.matches)
    if (matches === null || matches < 1 || matches > 500) {
      errors.push(`Row ${i + 1}: matches must be a whole number (1–500).`)
      continue
    }
    const ballsFaced = toInt(row.ballsFaced)
    const runs = toInt(row.runs)
    const overs = toInt(row.overs === '' || row.overs === undefined ? 0 : row.overs)
    const conceded = overs === 0 ? 0 : toInt(row.conceded === '' || row.conceded === undefined ? 0 : row.conceded)
    const wickets = overs === 0 ? 0 : toInt(row.wickets === '' || row.wickets === undefined ? 0 : row.wickets)
    if (ballsFaced === null || ballsFaced < 1) {
      errors.push(`Row ${i + 1}: balls_faced must be a positive integer.`)
      continue
    }
    if (runs === null || runs < 0 || runs > 6 * ballsFaced) {
      errors.push(`Row ${i + 1}: runs must be between 0 and ${6 * ballsFaced}.`)
      continue
    }
    if (overs === null || overs < 0) {
      errors.push(`Row ${i + 1}: overs must be 0 or a positive integer.`)
      continue
    }
    if (conceded === null || conceded < 0) {
      errors.push(`Row ${i + 1}: runs_conceded must be 0 or a positive integer.`)
      continue
    }
    const maxWickets = overs === 0 ? 0 : Math.min(10 * matches, 6 * overs)
    if (wickets === null || wickets < 0 || wickets > maxWickets) {
      errors.push(`Row ${i + 1}: wickets must be between 0 and ${maxWickets}.`)
      continue
    }

    const identity = `${name.toLowerCase()}|${team.toLowerCase()}|${role}`
    let id = idByPlayer.get(identity)
    if (!id) {
      id = nextId++
      idByPlayer.set(identity, id)
    }

    records.push({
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
      economy: overs > 0 ? +(conceded / overs).toFixed(2) : null,
      smallSample: matches < 5,
      isCustom: true,
    })
  }

  return { records, errors }
}
