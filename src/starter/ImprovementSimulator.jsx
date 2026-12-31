import { useState, useMemo } from 'react'
import { improvementPlan, simulate } from '../engine/improvement.mjs'
import './improvement.css'

const empty = {runs:0,wickets:0,saved:0}
const labels = {runs:'Extra runs',wickets:'Extra wickets',saved:'Runs prevented'}

export default function ImprovementSimulator({format,team,role,weights,normalization='minmax',playerA,playerB,records}) {
  if (!playerA || !playerB || playerA.id===playerB.id) return null
  const [first,second]=playerA.score<playerB.score?[playerA.id,playerB.id]:[playerB.id,playerA.id]
  const options={format,team,role,weights,normalization}
  const recordsKey=records?records.map(p=>p.id+'-'+p.format).join(','):'base'
  return <Experiment key={JSON.stringify([options,first,second,recordsKey])} {...{options,first,second,records}}/>
}

function Experiment({options,first,second,records}) {
  const [changes,set]=useState(empty)
  const plan=useMemo(()=>improvementPlan(options,first,second,records),[options,first,second,records])
  const {player,rival,limits,targets}=plan
  const result=simulate(options,first,second,changes,records)
  const {margin}=result
  const status=margin===0?'Tied':(margin>0?'Ahead by ':'Behind by ')+Math.abs(margin).toFixed(2)
  return <section className="improve-box">
    <div className="improve-title"><h2>Player improvement simulator</h2><button type="button" onClick={()=>set(empty)}>Reset simulation</button></div>
    <p>What would it take for {player.name} to pass {rival.name}? Change the pair in Head to head. Balls faced and overs stay fixed across the same ten matches.</p>
    <div className="improve-cols">
      <div>{Object.keys(labels).filter(k=>limits[k]>0).map(k=>
        <div key={k} className="improve-line">
          <label><div>{labels[k]} <b>{changes[k]}</b></div>
            <input type="range" min="0" max={limits[k]} step="1" value={changes[k]} aria-label={labels[k]}
              onChange={e=>set({...changes,[k]:Number(e.target.value)})}/>
          </label>
          {targets[k]===null?<small>Cannot pass with this change alone</small>:
            <button type="button" onClick={()=>set({...empty,[k]:targets[k]})}>Try {targets[k]} {labels[k].toLowerCase()} alone</button>}
        </div>)}</div>
      <div className="improve-score" aria-live="polite">
        <strong style={{color:margin>0?'#047857':'#b45309'}}>{status}</strong>
        {[player,rival].map((original,i)=>{
          const projected=i?result.rival:result.player
          return <div key={original.id}>
            <div className="improve-title"><b>{original.name} · #{projected.rank}</b><span>{original.score.toFixed(2)} → {projected.score.toFixed(2)}</span></div>
            <div className="improve-bar"><div style={{width:projected.score+'%',background:i?'#0284c7':'#65a30d'}}/></div>
          </div>
        })}
        <p>{result.player.ballsFaced>0?`${result.player.runs} runs · ${result.player.strikeRate} SR`:'No batting data'}
        {player.economy!==null && ' · '+result.player.wickets+' wickets · '+result.player.economy+' economy'}</p>
      </div>
    </div>
    <p>Each shortcut applies the smallest single change for a strict lead. Combine sliders to try alternatives. Scores rescale across the format, so both can change. Original records stay intact.</p>
  </section>
}
