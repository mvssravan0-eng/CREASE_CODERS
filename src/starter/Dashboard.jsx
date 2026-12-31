import ImprovementSimulator from './ImprovementSimulator.jsx'
import CoachPanel from './CoachPanel.jsx'
import { useState } from 'react'
import {ScatterChart,Scatter,Tooltip,CartesianGrid,XAxis,YAxis,ResponsiveContainer} from 'recharts'
import {ChartNoAxesCombined} from 'lucide-react'
import {analyze,formats,teams,roles,presets} from '../engine/cricket.mjs'
import './dashboard.css'

const labels={runs:'Runs',strikeRate:'Strike rate',wickets:'Wickets',economy:'Economy'}
const colors=['#c0f86a','#57d5d0','#9d99ff','#ffad6a']
const signed=n=>n>0?'+'+n:String(n)
function Pick({name,options,value,set}){
 return <select aria-label={name} value={value} onChange={e=>set(e.target.value)}>
 {options.map(x=><option key={x} value={x}>{x==='All'?'All '+name:x}</option>)}</select>
}
export default function Dashboard(){
 const [format,F]=useState('T20'),[team,T]=useState('All'),[role,R]=useState('All')
 const [weights,W]=useState(presets.Balanced),[baseline,B]=useState(presets.Balanced)
 const [ids,S]=useState([]),[limit,L]=useState(6)
 const {rows,kpis,shares,fallback}=analyze({format,team,role,weights,baseline})
 const a=rows.find(x=>x.id===ids[0])||rows[0]
 const b=rows.find(x=>x.id===ids[1]&&x!==a)||rows.find(x=>x!==a)
 const choose=p=>{if(p&&p!==a)S([p.id,a.id])}
 const top=kpis.top
 const keys=Object.keys(labels)
 return <div className="crease"><div className="shell">
 <header><div className="brand"><ChartNoAxesCombined/> CREASE</div><span>PERFORMANCE LAB</span>
 <div className="controls"><Pick name="format" options={formats} value={format} set={F}/><Pick name="teams" options={['All',...teams]} value={team} set={T}/><Pick name="roles" options={['All',...roles]} value={role} set={R}/></div></header>
 <div className="intro"><h1>Player rankings</h1><span>{rows.length} players · Career stats · Kaggle dataset</span></div>
 <div className="stats">{[['Top player',top.name,top.score+' points'],['Avg. strike rate',kpis.avgStrikeRate,'Runs per 100 balls'],['Best economy',kpis.bestEconomy?.economy??'N/A',kpis.bestEconomy?.name??'No bowlers'],['Most wickets',kpis.bestEconomy?Math.max(...rows.map(x=>x.wickets)):'N/A','Across 10 matches']].map(([title,n,sub])=><section key={title}><span>{title}</span><strong>{n}</strong><small>{sub}</small></section>)}</div>
 <div className="pair"><section><h2>Strategy lab</h2>
 <div className="controls">{Object.entries(presets).map(([key,val])=><button key={key} aria-pressed={keys.every(k=>val[k]===weights[k])} onClick={()=>W(val)}>{key}</button>)}</div>
 {keys.map((k,i)=><label key={k}><div><span><i style={{background:colors[i]}}/>{labels[k]}</span>{weights[k]} · {(shares[k]*100).toFixed(1)}%</div>
 <input aria-label={labels[k]} type="range" min="0" max="100" value={weights[k]} style={{accentColor:colors[i]}} onChange={e=>W({...weights,[k]:Number(e.target.value)})}/></label>)}
 {fallback&&<p>All weights are zero. Using Balanced.</p>}
 <div className="controls"><button onClick={()=>B(weights)}>Pin baseline</button><button onClick={()=>{B(presets.Balanced);W(presets.Balanced)}}>Reset</button></div>
 <small>Baseline weights · {keys.map(k=>baseline[k]).join(' / ')}</small>
 </section><section><h2>Weighted scores</h2><small>Select a player to compare below. Δ shows places gained since baseline.</small>
 {rows.slice(0,limit).map(p=><button key={p.id} className="row" aria-pressed={p===a||p===b} onClick={()=>choose(p)}>
 <span>{p.rank}</span><div>{p.name}<small>{p.team} · {p.role}</small></div>
 <div className="bar">{keys.map((k,i)=><div key={k} title={labels[k]+' '+p.contributions[k].toFixed(2)} style={{background:colors[i],width:p.contributions[k]+'%'}}/>)}</div>
 <b>{p.score.toFixed(2)}</b><span>Δ {signed(p.delta)}</span></button>)}
 {rows.length>6&&<button onClick={()=>L(limit===6?24:6)}>{limit===6?'Show all players':'Show top six'}</button>}
 </section></div>
 <CoachPanel {...{format,team,role,weights,baseline}} first={a.id} second={b.id} onWeights={W}/>
 <div className="charts"><section><h2>Scoring tempo</h2><small>Runs (horizontal) vs strike rate (vertical) · Select a dot</small>
 <ResponsiveContainer width="100%" height={275}><ScatterChart margin={{top:24,right:20}}><CartesianGrid stroke="#263749"/><XAxis type="number" dataKey="runs" name="Runs"/><YAxis type="number" dataKey="strikeRate" name="Strike rate" domain={['auto','auto']}/><Tooltip content={({payload})=>{const p=payload?.[0]?.payload;return p?<div className="tip">{p.name} · {p.runs} runs · {p.strikeRate} SR</div>:null}}/><Scatter data={rows} fill={colors[1]} onClick={point=>choose(rows.find(p=>p.id===(point.payload||point).id))}/></ScatterChart></ResponsiveContainer>
 </section><section><h2>Head to head</h2><div className="controls">{[a,b].map((p,i)=><Pick key={i} name={'player '+(i+1)} value={p.name} options={rows.filter(x=>x!==[b,a][i]).map(x=>x.name)} set={name=>{const pair=[a.id,b.id];pair[i]=rows.find(x=>x.name===name).id;S(pair)}}/>)}</div>
 <small>Raw numbers · longer bars indicate stronger relative performance</small>
 {a.metrics.map((m,i)=><div key={m.key} className="duel"><span>{m.eligible?m.value:'—'}</span><div className="bar"><div style={{width:m.rating+'%',background:colors[0],marginLeft:'auto'}}/></div>{m.label}<div className="bar"><div style={{width:b.metrics[i].rating+'%',background:colors[1]}}/></div><span>{b.metrics[i].eligible?b.metrics[i].value:'—'}</span></div>)}
 {[a,b].map(p=><p key={p.id}><b>{p.name}</b> · Strongest in {p.strength.toLowerCase()}, weakest in {p.weakness.toLowerCase()}. {p.changes[0].points!==0&&'Largest shift in points from '+p.changes[0].label.toLowerCase()+' ('+signed(p.changes[0].points)+').'}</p>)}</section></div>
 <ImprovementSimulator {...{format,team,role,weights}} playerA={a} playerB={b}/>
 <details><summary>Scoring method & data source</summary>Real international career statistics from Kaggle (notkrishna/cricket-statistics-for-all-formats, ESPNcricinfo through 2021): 78 players across T20 and ODI (156 records). Each eligible metric is scaled 0–100 within the format before filtering. Lower economy is better. A constant metric earns 50. Scores sum the four ratings multiplied by their weight shares. Non-bowlers earn no bowling points. Equal scores share rank. Baseline ranks use the same filters as current ranks.</details>
 </div></div>
}
