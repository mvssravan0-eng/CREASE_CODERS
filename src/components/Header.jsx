import {useEffect, useMemo, useRef, useState} from 'react'
import {Menu, X, Search, ChevronDown, ChevronRight} from 'lucide-react'
import {analyze,presets,players} from '../engine/cricket.mjs'
import '@fontsource-variable/outfit'
import '@fontsource/anton'
import './Cover.css'

const links = {overview:'Dashboard',leaderboard:'Rankings',compare:'Compare',visuals:'Charts',whatif:'What-if',coach:'Playing XI',simulator:'Simulator',methodology:'Method'}
export default function Header({format,formats,onFormatChange,onPlayer,onStory}) {
  const [menu,setMenu]=useState(null)
  const [query,search]=useState('')
  const dialog=useRef()
  const navRef=useRef()
  useEffect(()=>{
    const urls=['/cover-odi.jpg','/odi-story-0.jpg','/odi-story-1.jpg','/odi-story-2.jpg','/odi-story-3.jpg','/odi-story-4.jpg','/odi-story-5.jpg']
    urls.forEach(src=>{const img=new Image();img.src=src})
  },[])
  useEffect(()=>{
    if(!menu)return
    const onKey=e=>{if(e.key==='Escape')setMenu(null)}
    const onClick=e=>{if(navRef.current&&!navRef.current.contains(e.target))setMenu(null)}
    document.addEventListener('keydown',onKey)
    document.addEventListener('mousedown',onClick)
    return ()=>{
      document.removeEventListener('keydown',onKey)
      document.removeEventListener('mousedown',onClick)
    }
  },[menu])
  const {ranks,defend,chase,best}=useMemo(()=>{
    const ranks=analyze({format}).rows
    return {
      ranks,
      defend:analyze({format,weights:presets.Defend}).rows,
      chase:analyze({format,weights:presets.Chase}).rows,
      best:[...ranks].sort((a,b)=>b.strikeRate-a.strikeRate)[0]
    }
  },[format])
  const [leader,second]=ranks
  const stories=[
    ['Bowling',defend[0].name+' takes the top spot when defending a total','leaderboard','Defend'],
    ['Player rankings',chase[0].name+' leads the chase with a strike rate of '+chase[0].strikeRate.toFixed(2),'leaderboard','Chase'],
    ['Selection','Who makes the best XI across all four teams?','coach'],
    ['Head to head',leader.name+' vs '+second.name+' — where the points are won','compare'],
    ['Performance','Can '+second.name+' close the gap on '+leader.name+'?','simulator'],
    ['Batting',best.name+' sets the pace in the strike rate charts','visuals']
  ]
  const jump=id=>requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView())
  const open=(id,preset='Balanced')=>{onStory(preset);jump(id)}
  return <div className={format==='ODI'?'cover is-odi':'cover'} id="home">
    <div className="campaign"><a href="#home"><b>CRICKET LAB</b><span>SEASON 2027 · {format}</span></a><i/><a href="#overview" className="outline-link">Dashboard <ChevronRight size={16}/></a></div>
    <header ref={navRef} className="sports-nav">
      <a href="#home" className="wordmark"><svg viewBox="0 0 40 40" width="36" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="white"/><path d="M24 1Q6 16 13 39M30 2Q12 20 19 39" fill="none" stroke="#01185e" strokeWidth="3"/></svg>CREASE</a>
      <button className="drop" aria-label="Explore sections" aria-expanded={menu==='left'} onClick={()=>setMenu(menu==='left'?null:'left')}><ChevronDown style={menu==='left'?{transform:'rotate(180deg)',transition:'transform .15s'}:{transition:'transform .15s'}}/></button>
      <nav>{Object.entries(links).slice(0,6).map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
      <button className="finder" aria-label="Search players" onClick={()=>{setMenu(null);search('');dialog.current.showModal()}}><span>Search</span><Search size={21}/></button>
      <div className="formats">{formats.map(f=><button key={f} aria-pressed={format===f} onClick={()=>onFormatChange(f)}>{f}</button>)}</div>
      <button aria-label="Section menu" aria-expanded={menu==='right'} onClick={()=>setMenu(menu==='right'?null:'right')}>{menu==='right'?<X/>:<Menu/>}</button>
      {menu&&<div className="section-list" style={menu==='left'?{left:0,right:'auto'}:undefined}>{Object.entries(links).map(([id,label])=><a key={id} href={'#'+id} onClick={()=>setMenu(null)}>{label}</a>)}</div>}
    </header>
    <dialog ref={dialog} className="players-search" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <button aria-label="Close search" onClick={()=>dialog.current.close()}><X/></button>
      <h2>Find a player</h2>
      <input aria-label="Search by player or team" autoFocus placeholder="Player or team" value={query} onChange={e=>search(e.target.value)}/>
      <div>{players.filter(p=>p.format===format&&(p.name+' '+p.team).toLowerCase().includes(query.trim().toLowerCase())).map(p=>
        <button key={p.id} onClick={()=>{onPlayer(p.id);dialog.current.close();jump('compare')}}>{p.name}<span>{p.team} · {p.role}</span></button>)}</div>
    </dialog>
    <button className="lead-story" onClick={()=>open('leaderboard')}>
      <span>{format} player rankings</span>
      <strong>{leader.name} leads the {format} rankings as {second.name} takes second place</strong>
      <small>Balanced strategy · 24 players</small>
    </button>
    <div className="story-row">{stories.map(([topic,title,id,preset],i)=>
      <button className="story" key={topic} onClick={()=>open(id,preset)}>
        <div className="story-image" style={format==='ODI'?{backgroundImage:`url('/odi-story-${i}.jpg')`,backgroundSize:'cover',backgroundPosition:'center'}:{backgroundPosition:(i%2)*100+'% '+Math.floor(i/2)*50+'%'}}/>
        <span>{topic}</span><strong>{title}</strong><small>{format} · {preset||'Balanced'}</small>
      </button>)}</div>
  </div>
}
