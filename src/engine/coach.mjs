import { analyze, formats, teams, roles } from './cricket.mjs'


const round = n => Number(n.toFixed(2))
const quota = { Batter: 4, 'All-rounder': 3, Bowler: 4 }

// Compare weighted contributions, not raw statistics in incompatible units.
export function comparePair(a, b) {
  if (!a || !b || a.id === b.id || a.format !== b.format) return null
  const drivers = a.metrics.map(({key,label}) => ({
    key, label, points: round(a.contributions[key] - b.contributions[key])
  })).sort((x,y) => Math.abs(y.points) - Math.abs(x.points))
  const margin = round(a.score - b.score)
  const winner = margin === 0 ? null : margin > 0 ? a : b
  const driver = drivers.find(d => d.points * margin > 0)
  const summary = winner
    ? winner.name + ' leads by ' + Math.abs(margin).toFixed(2) + ' points.' +
      (driver ? ' Biggest advantage: ' + driver.label.toLowerCase() + ' (+' + Math.abs(driver.points).toFixed(2) + ').' : '')
    : a.name + ' and ' + b.name + ' are level at ' + a.score.toFixed(2) + ' points.'
  return { first:a.id, second:b.id, winner:winner?.id ?? null, margin, drivers, summary }
}

// For fixed, disjoint role quotas, the top k in each role maximize the total.
function selectXI(rows, shares) {
  const groups = roles.map(role => {
    const pool = rows.filter(p => p.role === role)
    const selected = pool.slice(0, quota[role])
    const neutral = role === 'Batter' && shares.runs + shares.strikeRate === 0
    return { role, selected, neutral, cutoffTie: selected.length > 0 && selected.at(-1).score === pool[selected.length]?.score }
  })
  const squad = groups.flatMap(g => g.selected)
  return { groups, total:round(squad.reduce((sum,p) => sum+p.score,0)) }
}

export function blend(percent) {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) throw new RangeError('Expected an integer from 0 to 100')
  return {runs:100-percent, strikeRate:100-percent, wickets:percent, economy:percent}
}

// Split each discipline equally between its two metrics. Raw weights sum to 200.
// Sample every whole step. Preserve joint leaders after two-decimal rounding.
function sweep(rows) {
  const segments = []
  for (let step=0; step<=100; step++) {
    const w = blend(step)
    const scores = rows.map(p => round(p.metrics.reduce((s,m)=>s+m.rating*(w[m.key]/200),0)))
    const best = Math.max(...scores)
    const leaders = rows.filter((_,i)=>scores[i]===best).sort((a,b)=>a.id-b.id).map(p=>p.name)
    const last = segments.at(-1)
    if (last && last.leaders.join() === leaders.join()) last.end = step
    else segments.push({start:step, end:step, leaders})
  }
  return segments
}

const KEEPERS = new Set([
  'MS Dhoni',
  'Q de Kock',
  'JC Buttler',
  'JM Bairstow',
  'KC Sangakkara',
  'Mushfiqur Rahim',
  'BB McCullum',
  'Kamran Akmal',
  'Mohammad Shahzad',
])
const isKeeper = p => p.role === 'Batter' && KEEPERS.has(p.name)
const isDeathBowler = (p, format) =>
  p.overs / Math.max(1, p.matches || 10) >= (format === 'T20' ? 3.0 : 7.0) &&
  p.economy !== null &&
  p.economy <= (format === 'T20' ? 7.8 : 5.2)

export function coach(options={}, ids=[], records) {
  const {format='T20',team='All',role='All',excludeFatigued=false} = options
  const validTeams = records ? ['All', ...new Set([...teams, ...records.map(r => r.team)])] : ['All', ...teams]
  if (!formats.includes(format) || !validTeams.includes(team) || !['All',...roles].includes(role))
    throw new RangeError('Unknown format, team or role')
  const result = analyze(options, records)
  const {rows,shares} = result
  const first = rows.find(p=>p.id===ids[0]) || rows[0]
  const second = rows.find(p=>p.id===ids[1] && p!==first) || rows.find(p=>p!==first)
  const all = team==='All' && role==='All' ? rows : analyze({...options,role:'All',team:'All'}, records).rows
  const baseXI = selectXI(all,shares)
  const xiPool = excludeFatigued ? all.filter(p=>p.readiness!=='High Fatigue') : all
  const xi = excludeFatigued ? selectXI(xiPool,shares) : baseXI
  const previous = selectXI([...all].sort((a,b)=>b.oldScore-a.oldScore || a.id-b.id),shares)
  const priorIds = new Set(previous.groups.flatMap(g=>g.selected.map(p=>p.id)))
  const squad = xi.groups.flatMap(g=>g.selected)
  const squadIds = new Set(squad.map(p=>p.id))
  xi.entrants = squad.filter(p=>!priorIds.has(p.id)).map(p=>p.name)
  xi.keepers = squad.filter(isKeeper).map(p=>p.name)
  xi.deathBowlers = squad.filter(p=>isDeathBowler(p,format)).map(p=>p.name)
  xi.constraints = {
    batters: xi.groups[0].selected.length,
    allRounders: xi.groups[1].selected.length,
    bowlers: xi.groups[2].selected.length,
    keepers: xi.keepers.length,
    deathBowlers: xi.deathBowlers.length,
  }
  const misses = xi.groups.flatMap(g => {
    const cutoff = g.selected.at(-1)
    if (!cutoff) return []
    const next = xiPool.find(p => p.role === g.role && !squadIds.has(p.id))
    if (!next) return []
    return [{
      name: next.name,
      role: g.role,
      score: next.score,
      cutoffName: cutoff.name,
      gap: round(cutoff.score - next.score),
    }]
  }).sort((a,b)=>a.gap-b.gap || b.score-a.score)
  xi.closestMiss = misses[0] ?? null
  const fitnessSwaps = []
  if (excludeFatigued) {
    baseXI.groups.forEach((bg, idx) => {
      const nextIds = new Set(xi.groups[idx].selected.map(p=>p.id))
      const baseIds = new Set(bg.selected.map(p=>p.id))
      const removed = bg.selected.filter(p=>!nextIds.has(p.id))
      const added = xi.groups[idx].selected.filter(p=>!baseIds.has(p.id))
      removed.forEach((out, i) => {
        const rep = added[i]
        const reason = out.oversLoadRisk
          ? `${out.overs}/${out.safeOversCap} ov`
          : `fatigue ${out.workload}/100`
        const protect = out.overs>0 ? 'to protect bowling workload' : 'to manage batting fatigue'
        fitnessSwaps.push({
          out: out.name,
          in: rep?.name ?? null,
          role: bg.role,
          summary: rep
            ? `Replaced ${out.name} (High Fatigue, ${reason}) with ${rep.name} (${rep.readiness}) ${protect}.`
            : `No non-fatigued ${bg.role.toLowerCase()} available to replace ${out.name} (High Fatigue, ${reason}).`,
        })
      })
    })
  }
  const fatiguedCount = all.filter(p=>p.readiness==='High Fatigue').length
  return {
    duel:comparePair(first,second), xi, fitnessSwaps, fatiguedCount, excludeFatigued,
    segments:rows.length?sweep(rows):[],
    leaders:rows.filter(p=>p.rank===1).map(p=>p.name),
    noSignal:rows.length>0 && rows.every(p=>p.metrics.every(m=>!m.eligible || !shares[m.key])),
    biggestRise:[...rows].filter(p=>p.delta>0).sort((a,b)=>b.delta-a.delta)[0] ?? null
  }
}
