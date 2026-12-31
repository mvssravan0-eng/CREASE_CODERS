import { analyze, players } from './cricket.mjs'

const fields = ['runs','wickets','saved']
const round = n => +n.toFixed(2)
const snapshot = ({id,name,score,rank,runs,strikeRate,wickets,economy,conceded}) =>
  ({id,name,score,rank,runs,strikeRate,wickets,economy,conceded})

function setup(options, first, second, records=players) {
  const {rows, shares} = analyze(options, records)
  const player = rows.find(p=>p.id===first)
  const rival = rows.find(p=>p.id===second)
  if (!player || !rival || first===second) throw new RangeError('Select two distinct players in the filtered group')
  const limits = {
    runs: player.ballsFaced > 0 ? Math.max(0, 6 * player.ballsFaced - player.runs) : 0,
    wickets: player.overs > 0 ? Math.max(0, Math.min(10 * player.matches, Math.round(6 * player.overs)) - player.wickets) : 0,
    saved: player.overs > 0 ? player.conceded : 0
  }
  function project(changes={}) {
    const delta = {runs:0,wickets:0,saved:0,...changes}
    for (const [key,n] of Object.entries(delta)) {
      if (!fields.includes(key) || !Number.isInteger(n) || n<0 || n>limits[key])
        throw new RangeError('Invalid improvement for '+key)
    }
    const runs = player.runs+delta.runs
    const conceded = player.conceded-delta.saved
    const updated = records.map(p=>p.id===first && p.format===player.format ? {
      ...p,runs,conceded,wickets:p.wickets+delta.wickets,
      strikeRate:p.ballsFaced>0?round(100*runs/p.ballsFaced):null,economy:p.overs>0?round(conceded/p.overs):null
    } : p)
    const result = analyze(options,updated).rows
    const after = snapshot(result.find(p=>p.id===first))
    const opponent = snapshot(result.find(p=>p.id===second))
    return {player:after,rival:opponent,margin:round(after.score-opponent.score)}
  }
  return {player,rival,limits,shares,project}
}

export function simulate(options,first,second,changes,records=players) {
  return setup(options,first,second,records).project(changes)
}

export function improvementPlan(options,first,second,records=players) {
  const {player,rival,limits,shares,project}=setup(options,first,second,records)
  const enabled={runs:shares.runs+shares.strikeRate,wickets:shares.wickets,saved:shares.economy}
  const targets={}
  for (const key of fields) {
    if (player.score>rival.score) { targets[key]=0; continue }
    let low=1, high=limits[key]
    if (!high || !enabled[key] || project({[key]:high}).margin<=0) {
      targets[key]=null
      continue
    }
    // Under min-max scaling an improved observation cannot increase its rival's
    // rating. Search for the first strict win using the displayed rounded scores.
    while (low<high) {
      const mid=Math.floor((low+high)/2)
      if (project({[key]:mid}).margin>0) high=mid
      else low=mid+1
    }
    targets[key]=low
  }
  return {player:snapshot(player),rival:snapshot(rival),targets,limits}
}
