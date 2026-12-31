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
