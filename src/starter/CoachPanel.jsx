import {useMemo} from 'react'
import {coach,blend} from '../engine/coach.mjs'
import './coach.css'

export default function CoachPanel({format,team,role,weights,baseline,normalization='minmax',first,second,onWeights,records,poolCount=24}) {
  const report=useMemo(()=>coach({format,team,role,weights,baseline,normalization},[first,second],records),
    [format,team,role,weights,baseline,normalization,first,second,records])
  const {xi,duel,segments,biggestRise,noSignal,leaders}=report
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
        {biggestRise&&!noSignal&&<p>{biggestRise.name} climbed {biggestRise.delta} places from the pinned baseline, now ranked #{biggestRise.rank}.</p>}
      </div>
      <div>
        <h3>Recommended XI</h3>
        <p>All {poolCount} {format} players · Current weights · Team and role filters excluded to fill all 11 slots.</p>
        {xi.groups.map(group=><div key={group.role} className="coach-group">
          <b>{group.role} × {group.selected.length}</b>
          <div>{group.selected.length?group.selected.map(p=><span key={p.id} title={p.team+' · '+p.score+' points'}>{p.name}{xi.entrants.includes(p.name)?' +':''}</span>):<span>None in pool</span>}</div>
          {group.cutoffTie&&<small>{group.neutral?'No batting weight. ':''}Tie at cutoff, lower player ID selected.</small>}
        </div>)}
        <p>{xi.entrants.length?'+ Joined since baseline: '+xi.entrants.join(', '):'Same squad as the baseline.'}</p>
      </div>
    </div>
  </section>
}
