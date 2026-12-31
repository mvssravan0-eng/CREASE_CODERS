export const teams = ['Kites','Tigers','Waves','Falcons']
export const roles = ['Batter','All-rounder','Bowler']
export const formats = ['T20','ODI']
export const presets = {
  Balanced: {runs:25,strikeRate:25,wickets:25,economy:25},
  Chase: {runs:30,strikeRate:60,wickets:5,economy:5},
  Defend: {runs:5,strikeRate:5,wickets:40,economy:50}
}
const keys=Object.keys(presets.Balanced)
const labels=['Runs','Strike rate','Wickets','Economy']
let seed=2027
const rand=(lo,hi)=>lo+Math.floor(((seed=seed*16807%2147483647)/2147483647)*(hi-lo+1))
const names='Ash Birch Cedar Delta Elm Flint Gale Hawk Iris Jade Kite Lynx Moss Nova Oak Pine Quartz Reed Sage Thorn Vale Wren Yew Zephyr'.split(' ')
export const players=formats.flatMap(format=>names.map((name,i)=>{
  const r=Math.floor(i%6/2), t=format==='T20'
  const ballsFaced=rand(...(t?[[170,310],[105,230],[25,95]]:[[320,620],[160,390],[35,140]])[r])
  const runs=Math.round(ballsFaced*rand(t?104:65,(t?182:126)-r*10)/100)
  const overs=r?rand(...(t?[[16,32],[30,40]]:[[35,70],[70,100]])[r-1]):0
  const conceded=overs?Math.round(overs*rand(t?58:36,t?102:69)/10):0
  const wickets=r?rand(r===1?4:10,r===1?16:24):0
  return {id:i+1,name,format,team:teams[Math.floor(i/6)],role:roles[r],matches:10,
    ballsFaced,runs,strikeRate:+(100*runs/ballsFaced).toFixed(2),overs,conceded,wickets,
    economy:overs?+(conceded/overs).toFixed(2):null}
}))
const eligible=(p,k)=>!['economy','wickets'].includes(k)||p.overs>0
function normalize(pool,p,k){
  if(!eligible(p,k))return 0
  const values=pool.filter(x=>eligible(x,k)).map(x=>x[k])
  const lo=Math.min(...values),hi=Math.max(...values)
  if(hi===lo)return 50
  return 100*(k==='economy'?hi-p[k]:p[k]-lo)/(hi-lo)
}
export function analyze({format='T20',role='All',team='All',weights=presets.Balanced,baseline=presets.Balanced}={},records=players){
  const pool=records.filter(p=>p.format===format)
  function rank(w){
    let raw=keys.map(k=>Number.isFinite(+w[k])?Math.max(0,Math.min(100,+w[k])):0)
    const fallback=raw.every(v=>v===0)
    if(fallback)raw=keys.map(()=>25)
    const total=raw.reduce((a,b)=>a+b,0)
    const shares=Object.fromEntries(keys.map((k,i)=>[k,raw[i]/total]))
    const rows=pool.filter(p=>(role==='All'||role===p.role)&&(team==='All'||team===p.team)).map(p=>{
      const metrics=keys.map((key,i)=>({key,label:labels[i],value:p[key],eligible:eligible(p,key),rating:normalize(pool,p,key)}))
      const active=metrics.filter(m=>m.eligible).sort((a,b)=>b.rating-a.rating)
      const contributions=Object.fromEntries(metrics.map(m=>[m.key,m.rating*shares[m.key]]))
      const score=+Object.values(contributions).reduce((a,b)=>a+b,0).toFixed(2)
      return {...p,score,metrics,contributions,strength:active[0].label,weakness:active.at(-1).label}
    }).sort((a,b)=>b.score-a.score||a.id-b.id)
    rows.forEach((p,i)=>p.rank=rows.findIndex(q=>q.score===p.score)+1)
    return {rows,shares,fallback}
  }
  const current=rank(weights),before=rank(baseline).rows
  const rows=current.rows.map(p=>{
    const old=before.find(q=>q.id===p.id)
    const changes=keys.map((key,i)=>({key,label:labels[i],points:+(p.contributions[key]-old.contributions[key]).toFixed(2)})).sort((a,b)=>Math.abs(b.points)-Math.abs(a.points))
    return {...p,oldScore:old.score,oldRank:old.rank,delta:old.rank-p.rank,changes}
  })
  const bowlers=rows.filter(p=>p.overs).sort((a,b)=>a.economy-b.economy||a.id-b.id)
  const strikers=[...rows].sort((a,b)=>b.strikeRate-a.strikeRate||a.id-b.id)
  return {...current,rows,kpis:{top:rows[0]??null,avgStrikeRate:rows.length?+(rows.reduce((n,p)=>n+p.strikeRate,0)/rows.length).toFixed(2):null,bestStrikeRate:strikers[0]??null,bestEconomy:bowlers[0]??null}}
}
