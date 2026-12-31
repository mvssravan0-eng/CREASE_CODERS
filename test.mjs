import {analyze,players,teams,roles,formats,presets} from './src/engine/cricket.mjs'
import assert from 'node:assert/strict'
assert.equal(players.length,48)
for(const format of formats)for(const team of ['All',...teams])for(const role of ['All',...roles])for(const weights of Object.values(presets)){
 const {rows,kpis}=analyze({format,team,role,weights})
 assert.equal(rows.length,(team==='All'?4:1)*(role==='All'?6:2))
 assert(rows.every((p,i)=>p.score>=0&&p.score<=100&&(!i||p.score<=rows[i-1].score)))
 assert.equal(kpis.top.rank,1)
 assert.deepEqual(kpis.top,rows[0])
 assert.equal(kpis.bestStrikeRate.strikeRate,Math.max(...rows.map(p=>p.strikeRate)))
 if(role==='Batter')assert.equal(kpis.bestEconomy,null)
 else assert.equal(kpis.bestEconomy.economy,Math.min(...rows.filter(p=>p.overs>0).map(p=>p.economy)))
}
assert(analyze({weights:{}}).fallback)
assert.equal(analyze({weights:{economy:100}}).rows[0].score,100)
for(const [name,weights] of Object.entries(presets)){
 const {rows}=analyze({weights})
 console.log(name,rows[0].name,rows[0].score,rows[0].oldRank)
}
const pinned=analyze({weights:presets.Chase,baseline:presets.Chase})
assert(pinned.rows.every(p=>p.delta===0 && p.score===p.oldScore))
assert(analyze({role:'Batter',weights:{wickets:100}}).rows.every(p=>p.rank===1 && p.score===0))
assert.equal(analyze({weights:presets.Defend}).kpis.top.name,'Zephyr')
assert.equal(analyze({weights:presets.Defend}).kpis.top.delta,2)

import {coach,blend} from './src/engine/coach.mjs'
import handler from './api/coach.js'
let checks=0
for(const format of formats) for(const team of ['All',...teams]) for(const role of ['All',...roles]){
 const opts={format,team,role}
 const report=coach(opts)
 const sequence=report.segments.flatMap(s=>Array(s.end-s.start+1).fill(s.leaders))
 assert.equal(sequence.length,101)
 for(let i=0;i<=100;i++){
   const actual=analyze({...opts,weights:blend(i)}).rows.filter(p=>p.rank===1).map(p=>p.name)
   assert.deepEqual(sequence[i],actual)
   checks++
 }
 for(const weights of Object.values(presets)){
   const {xi,duel}=coach({...opts,weights,baseline:weights})
   assert.equal(xi.entrants.length,0)
   assert.deepEqual(xi.groups.map(g=>g.selected.length),[4,3,4])
   assert.equal(new Set(xi.groups.flatMap(g=>g.selected.map(p=>p.id))).size,11)
   const pool=analyze({format,weights}).rows
   for(const g of xi.groups)assert.deepEqual(g.selected.map(p=>p.id),pool.filter(p=>p.role===g.role).slice(0,g.selected.length).map(p=>p.id))
   assert(Math.abs(duel.drivers.reduce((n,d)=>n+d.points,0)-duel.margin)<.031)
 }
}
assert.equal(coach({role:'Batter',weights:blend(100)}).noSignal,true)
assert.equal(coach({role:'Batter',weights:blend(100)}).duel.winner,null)
assert.throws(()=>blend(-1),RangeError)
assert.deepEqual(coach().segments.map(s=>s.start),[0,5,86])
function get(query,method='GET'){
 const res={status(n){this.code=n;return this},setHeader(){},json(data){this.body=data}}
 handler({query,method},res)
 return res
}
assert.equal(get({strategy:'Defend'}).body.leaders[0],'Zephyr')
assert.equal(get({format:'ODI',first:'1',second:'2'}).code,200)
for(const query of [{strategy:'toString'},{format:'xyz'},{first:'1',second:'1'},{team:'Fake'},{role:'Batter',first:'3'}])assert.equal(get(query).code,400)
assert.equal(get({},'POST').code,405)
console.log('Coach checks passed:',checks,'strategy steps, 120 squad scenarios, API and tie cases')

import {improvementPlan,simulate} from './src/engine/improvement.mjs'
import improveApi from './api/improve.js'
const unchanged=JSON.stringify(players)
let boundaries=0
for(const format of formats) for(const weights of [...Object.values(presets),{},blend(0),blend(100)]){
  const options={format,weights}
  const rows=analyze(options).rows
  for(let i=1;i<rows.length;i++){
    const args=[options,rows[i].id,rows[i-1].id]
    const {targets,limits}=improvementPlan(...args)
    for(const [key,n] of Object.entries(targets)){
      if(n===null)assert(simulate(...args,{[key]:limits[key]}).margin<=0)
      else {
        assert(simulate(...args,{[key]:n}).margin>0)
        assert(simulate(...args,{[key]:n-1}).margin<=0)
      }
      boundaries++
    }
  }
}
assert.equal(improvementPlan({},21,3).targets.runs,77)
assert.equal(simulate({},21,3,{runs:76}).margin,-0.07)
assert.equal(simulate({},21,3,{runs:77}).margin,0.12)
assert.equal(simulate({},21,3,{runs:77,wickets:1,saved:2}).player.economy,6.62)
assert.equal(improvementPlan({},3,21).targets.runs,0)
assert.throws(()=>simulate({},1,2,{wickets:1}),RangeError)
assert.throws(()=>simulate({team:'Kites'},21,3,{}),RangeError)
assert.equal(JSON.stringify(players),unchanged)
function request(query,method='GET'){
 const headers={}
 const res={status(n){this.code=n;return this},setHeader(k,v){headers[k]=v},json(data){this.body=data},headers}
 improveApi({query,method},res)
 return res
}
const pair={first:'21',second:'3'}
const improveRes=request({...pair,runs:'77'})
assert.equal(improveRes.body.projected.margin,0.12)
assert.equal(improveRes.headers['Cache-Control'],'public, s-maxage=60')
assert.equal(request({...pair,weight_runs:'100',strategy:'Chase'}).code,200)
assert.equal(request(pair,'POST').code,405)
for(const invalid of [{first:'3'},{runs:'0.5'},{saved:'175'},{strategy:'constructor'},{weight_runs:'101'},{role:'Batter'},{first:['3']}])
 assert.equal(request({...pair,...invalid}).code,400)
console.log('Passed',boundaries,'improvement boundaries, combined scenarios and API validation')

import {parseScenarioParams,buildScenarioUrl,buildLeaderboardCsv} from './src/utils/scenario.js'
const scenarioUrl=buildScenarioUrl('https://crease-three-nu.vercel.app/#compare',{format:'ODI',team:'Kites',role:'All-rounder',weights:presets.Defend,playerAId:3,playerBId:24})
assert.equal(scenarioUrl,'https://crease-three-nu.vercel.app/?format=ODI&team=Kites&role=All-rounder&w=5%2C5%2C40%2C50&a=3&b=24')
const parsed=parseScenarioParams(new URL(scenarioUrl).search)
assert.deepEqual(parsed,{format:'ODI',team:'Kites',role:'All-rounder',weights:presets.Defend,playerAId:3,playerBId:24,normalization:'minmax'})
const fallbackScenario=parseScenarioParams('?format=Test&team=Fake&role=Keeper&w=101,-1,x&a=999&b=abc')
assert.deepEqual(fallbackScenario,{format:'T20',team:'All',role:'All',weights:presets.Balanced,playerAId:null,playerBId:null,normalization:'minmax'})
const defendSample=analyze({format:'T20',weights:presets.Defend})
const csv=buildLeaderboardCsv(defendSample.rows,{format:'T20',team:'All',role:'All',shares:defendSample.shares})
const csvLines=csv.split('\r\n')
assert.equal(csvLines.length,25)
assert.equal(csvLines[0].split(',').length,24)
assert(csvLines.some(l=>l.includes(',Cedar,')&&l.includes(',-1,')))
const safeCsv=buildLeaderboardCsv([{...defendSample.rows[0],name:'=SUM(A1)',delta:-2}],{format:'T20',team:'All',role:'All',shares:defendSample.shares})
assert(safeCsv.includes("'=SUM(A1)"))
assert(safeCsv.includes(',-2,'))
console.log('Scenario URL and CSV export checks passed')

import {SAMPLE_CSV,STAR_EXAMPLE,validateCustomPlayer,parsePlayersCsv} from './src/utils/customPlayers.js'
const star=validateCustomPlayer({...STAR_EXAMPLE,format:'T20'},101)
assert(!star.error)
assert.equal(star.player.isCustom,true)
assert.equal(star.player.strikeRate,177.27)
assert(validateCustomPlayer({...STAR_EXAMPLE,format:'T20',role:'Batter',overs:'2'},102).error)
assert(validateCustomPlayer({...STAR_EXAMPLE,format:'T20',ballsFaced:'10',runs:'61'},102).error)
assert(validateCustomPlayer({...STAR_EXAMPLE,format:'T20',overs:'2',wickets:'13'},102).error)
const imported=parsePlayersCsv(SAMPLE_CSV,'T20',201)
assert.equal(imported.errors.length,0)
assert.equal(imported.players.length,3)
assert.deepEqual(imported.players.map(p=>p.id),[201,202,203])
const withCustom=[...players,star.player]
assert.equal(coach({format:'T20'},[star.player.id,3],withCustom).leaders[0],'Apex')
assert(improvementPlan({format:'T20'},3,star.player.id,withCustom).targets.runs>0)
assert.equal(JSON.stringify(players),unchanged)
console.log('Custom player validation, CSV import, and engine records passthrough passed')

import {normalizations} from './src/engine/cricket.mjs'
import {DATASET_SAMPLE_CSV,parseDatasetCsv} from './src/utils/customPlayers.js'
assert.deepEqual(normalizations,['minmax','zscore','percentile'])
assert.equal(analyze({normalization:'bogus'}).normalization,'minmax')
for(const normalization of normalizations){
  const res=analyze({format:'T20',normalization})
  assert.equal(res.normalization,normalization)
  assert(res.rows.every(p=>p.score>=0&&p.score<=100))
  const c=coach({format:'T20',normalization})
  assert.equal(c.segments.reduce((n,s)=>n+(s.end-s.start+1),0),101)
  const r=res.rows
  const target=improvementPlan({format:'T20',normalization},r[1].id,r[0].id).targets.runs
  if(target!==null&&target>0){
    assert(simulate({format:'T20',normalization},r[1].id,r[0].id,{runs:target}).margin>0)
    assert(simulate({format:'T20',normalization},r[1].id,r[0].id,{runs:target-1}).margin<=0)
  }
}
const ds=parseDatasetCsv(DATASET_SAMPLE_CSV)
assert.equal(ds.errors.length,0)
assert.equal(ds.records.length,10)
assert(ds.records.some(p=>p.overs===0&&p.economy===null))
assert(ds.records.some(p=>p.matches<5&&p.smallSample===true))
assert.equal(coach({format:'T20',team:'Vipers'},[],ds.records).leaders.length>=1,true)
const outlierPool=[
  {id:1,name:'A',format:'T20',team:'X',role:'Batter',matches:10,ballsFaced:100,runs:100,strikeRate:100,overs:0,conceded:0,wickets:0,economy:null},
  {id:2,name:'B',format:'T20',team:'X',role:'Batter',matches:10,ballsFaced:100,runs:110,strikeRate:110,overs:0,conceded:0,wickets:0,economy:null},
  {id:3,name:'C',format:'T20',team:'X',role:'Batter',matches:10,ballsFaced:100,runs:120,strikeRate:120,overs:0,conceded:0,wickets:0,economy:null},
  {id:4,name:'D',format:'T20',team:'X',role:'Batter',matches:10,ballsFaced:100,runs:500,strikeRate:500,overs:0,conceded:0,wickets:0,economy:null},
]
const mmC=analyze({format:'T20',weights:{runs:100},normalization:'minmax'},outlierPool).rows.find(p=>p.id===3).score
const zC=analyze({format:'T20',weights:{runs:100},normalization:'zscore'},outlierPool).rows.find(p=>p.id===3).score
const pctC=analyze({format:'T20',weights:{runs:100},normalization:'percentile'},outlierPool).rows.find(p=>p.id===3).score
assert(mmC<10 && zC>30 && pctC>60)
const normUrl=buildScenarioUrl('https://crease-three-nu.vercel.app/',{format:'T20',team:'All',role:'All',weights:presets.Balanced,normalization:'zscore'})
assert.equal(parseScenarioParams(new URL(normUrl).search).normalization,'zscore')
console.log('Normalization methods (Min-Max, Z-Score, Percentile), outlier robustness, and dataset CSV checks passed')

for(const format of formats){
  const rows=analyze({format}).rows
  assert(rows.every(p=>Number.isInteger(p.workload)&&p.workload>=0&&p.workload<=100))
  assert(rows.every(p=>['Fresh','Manage Load','High Fatigue'].includes(p.readiness)))
  assert(rows.some(p=>p.readiness==='High Fatigue'))
  assert(rows.some(p=>p.readiness==='Fresh'))
  const safe=coach({format,excludeFatigued:true})
  assert(safe.fitnessSwaps.length>0)
  assert(safe.xi.groups.flatMap(g=>g.selected).every(p=>p.readiness!=='High Fatigue'))
  const baseCoach=coach({format})
  assert.equal(baseCoach.xi.constraints.batters,4)
  assert.equal(baseCoach.xi.constraints.allRounders,3)
  assert.equal(baseCoach.xi.constraints.bowlers,4)
  assert(baseCoach.xi.closestMiss && baseCoach.xi.closestMiss.gap>=0)
  console.log(format,'XI constraints:',baseCoach.xi.constraints,'WK:',baseCoach.xi.keepers,'Death:',baseCoach.xi.deathBowlers,'ClosestMiss:',baseCoach.xi.closestMiss)
}
console.log('Fitness & Workload readiness checks and fatigue-safe XI swaps passed')

import {
  createEmptyStore,
  parseStore,
  signInCoach,
  signOutCoach,
  savePresetToProfile,
  removePresetFromProfile,
  updateProfileCustomPlayers,
  deleteCoachProfile,
} from './src/utils/coachProfile.js'
assert.deepEqual(parseStore('{corrupted json'),createEmptyStore())
const s0=createEmptyStore()
assert(signInCoach(s0,{name:'   '}).error)
const s1=signInCoach(s0,{name:'Coach Prasad',focusTeam:'Kites'})
assert.equal(s1.profile.id,'coach-prasad')
let store=savePresetToProfile(s1.store,s1.profile.id,{name:'Finals',format:'T20',team:'All',role:'All',normalization:'zscore',weights:presets.Defend})
store=updateProfileCustomPlayers(store,s1.profile.id,[star.player])
assert.equal(store.profiles['coach-prasad'].presets.length,1)
assert.equal(store.profiles['coach-prasad'].presets[0].normalization,'zscore')
assert.equal(store.profiles['coach-prasad'].customPlayers.length,1)
const reloaded=parseStore(JSON.stringify(store))
assert.equal(reloaded.activeCoachId,'coach-prasad')
const presetId=reloaded.profiles['coach-prasad'].presets[0].id
const afterDel=removePresetFromProfile(reloaded,'coach-prasad',presetId)
assert.equal(afterDel.profiles['coach-prasad'].presets.length,0)
const signedOut=signOutCoach(afterDel)
assert.equal(signedOut.activeCoachId,null)
const removed=deleteCoachProfile(signedOut,'coach-prasad')
assert.deepEqual(removed.profiles,{})
console.log('Optional local Coach Workspace checks passed')
