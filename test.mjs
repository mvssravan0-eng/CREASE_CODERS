import {analyze,players,teams,roles,formats,presets} from './src/engine/cricket.mjs'
import assert from 'node:assert/strict'
assert.equal(players.length,48)
for(const format of formats)for(const team of ['All',...teams])for(const role of ['All',...roles])for(const weights of Object.values(presets)){
 const {rows,kpis}=analyze({format,team,role,weights})
 assert.equal(rows.length,(team==='All'?4:1)*(role==='All'?6:2))
 assert(rows.every((p,i)=>p.score>=0&&p.score<=100&&(!i||p.score<=rows[i-1].score)))
 assert.equal(kpis.top.rank,1)
 if(role==='Batter')assert.equal(kpis.bestEconomy,null)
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
