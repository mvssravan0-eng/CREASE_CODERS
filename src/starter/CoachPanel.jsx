import {useMemo, useState} from 'react'
import {coach,blend} from '../engine/coach.mjs'
import './coach.css'

const dotColor = r => (r==='High Fatigue'?'#e11d48':r==='Manage Load'?'#d97706':'#059669')

export default function CoachPanel({format,team,role,weights,baseline,normalization='minmax',first,second,onWeights,records,poolCount=78}) {
  const [excludeFatigued,setExcludeFatigued]=useState(false)
  const report=useMemo(()=>coach({format,team,role,weights,baseline,normalization,excludeFatigued},[first,second],records),
    [format,team,role,weights,baseline,normalization,excludeFatigued,first,second,records])
  const {xi,duel,segments,biggestRise,noSignal,leaders,fitnessSwaps,fatiguedCount}=report
  const clamp = v => (Number.isFinite(+v) ? Math.max(0, Math.min(100, +v)) : 0)
  const [r, sr, w, ec] = ['runs', 'strikeRate', 'wickets', 'economy'].map(k => clamp(weights[k]))
  const total = r + sr + w + ec
  const rawActive = total === 0 ? 50 : r === sr && w === ec ? ((w + ec) / total) * 100 : null
  const active =
    rawActive !== null && Math.abs(rawActive - Math.round(rawActive)) < 1e-9
      ? Math.round(rawActive)
      : rawActive
  return <section className="coach-lab">
    <div className="coach-top"><h2>Coach’s notebook</h2><span>{format} · {team==='All'?'All teams':team} · {role==='All'?'All roles':role}</span></div>
    <div className="coach-grid">
      <div>
        <h3>When does the leader change?</h3>
        <p>Choose the share of points for bowling. Batting gets the rest. Each pair of metrics splits its share equally.</p>
        <div className="coach-track" aria-hidden="true">{segments.map((s,i)=><div key={s.start} style={{flex:s.end-s.start+1,background:['#bcf66a','#67d9da','#a997ff','#ffbf76'][i%4]}}/>)}</div>
        <div className="coach-axis"><span>All batting</span><span>All bowling</span></div>
        <div className="coach-stops">{segments.map(s=><button key={s.start} type="button"
          aria-pressed={active!==null && active>=s.start && active<=s.end}
          onClick={()=>onWeights(blend(s.start))}>
          <b>{s.start}{s.start!==s.end?'–'+s.end:''}%</b> {s.leaders.length>3?s.leaders.length+' tied':s.leaders.join(' + ')}
        </button>)}</div>
        <p>Pick a range to apply its first percentage. Results use 1% steps.</p>
        <h3>Selection call</h3>
        <p aria-live="polite">{noSignal?'No eligible metrics have weight. Add batting weight to compare these players.':
          !duel?'Need at least two players in the active filter to compare a duel.':
          (leaders.length>1?leaders.length+' players share first place. ':'')+duel.summary}</p>
        {excludeFatigued&&<p aria-live="polite">{fitnessSwaps.length?fitnessSwaps.map(s=>s.summary).join(' '):'All selected XI players are within safe workload limits.'}</p>}
        {biggestRise&&!noSignal&&<p>{biggestRise.name} climbed {biggestRise.delta} places from the pinned baseline, now ranked #{biggestRise.rank}.</p>}
      </div>
      <div>
        <div className="coach-xi-head">
          <h3>Recommended XI</h3>
          <label className="coach-fatigue-toggle">
            <input type="checkbox" checked={excludeFatigued} onChange={e=>setExcludeFatigued(e.target.checked)} />
            <span>Exclude High-Fatigue Players ({fatiguedCount})</span>
          </label>
        </div>
        <p>All {poolCount} {format} players · Current weights · Team and role filters excluded to fill all 11 slots.</p>
        <div className="coach-constraints" aria-label="XI balance checks">
          {[
            [`BAT ${xi.constraints.batters}/4`, xi.constraints.batters===4],
            [`AR ${xi.constraints.allRounders}/3`, xi.constraints.allRounders===3],
            [`BOWL ${xi.constraints.bowlers}/4`, xi.constraints.bowlers===4],
            [`WK ${xi.constraints.keepers}/1`, xi.constraints.keepers>=1],
            [`Death Bowl ${xi.constraints.deathBowlers}/2+`, xi.constraints.deathBowlers>=2],
          ].map(([label,ok])=><em key={label} className={ok?'ok':'warn'}>{ok?'✓ ':'! '}{label}</em>)}
        </div>
        {xi.groups.map(group=><div key={group.role} className="coach-group">
          <b>{group.role} × {group.selected.length}</b>
          <div>{group.selected.length?group.selected.map(p=><span key={p.id} title={p.team+' · '+p.score+' pts · '+p.readiness+' (Load '+p.workload+'/100'+(p.safeOversCap?' · '+p.overs+'/'+p.safeOversCap+' ov':'')+')'+(xi.keepers.includes(p.name)?' · Wicketkeeper':'')+(xi.deathBowlers.includes(p.name)?' · Death-over option':'')}><i className="readiness-dot" style={{background:dotColor(p.readiness)}}/>{p.name}{xi.keepers.includes(p.name)?' (WK)':''}{xi.entrants.includes(p.name)?' +':''}</span>):<span>None in pool</span>}</div>
          {group.cutoffTie&&<small>{group.neutral?'No batting weight. ':''}Tie at cutoff, lower player ID selected.</small>}
        </div>)}
        {xi.closestMiss&&<p className="coach-miss"><b>Closest Miss (#12):</b> {xi.closestMiss.name} ({xi.closestMiss.role}, {xi.closestMiss.score.toFixed(2)}) missed {xi.closestMiss.gap===0?`on a tie with ${xi.closestMiss.cutoffName} (lower ID won).`:`by ${xi.closestMiss.gap.toFixed(2)} pts behind ${xi.closestMiss.cutoffName}.`}</p>}
        <p>{xi.entrants.length?'+ Joined since baseline: '+xi.entrants.join(', '):'Same squad as the baseline.'}</p>
      </div>
    </div>
  </section>
}
