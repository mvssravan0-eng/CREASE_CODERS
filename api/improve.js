import { improvementPlan, simulate } from '../src/engine/improvement.mjs'
import { presets } from '../src/engine/cricket.mjs'

export default function handler(req,res) {
  if (req.method!=='GET') {
    res.setHeader('Allow','GET')
    return res.status(405).json({error:'Use GET'})
  }
  const q=req.query
  const {format='T20',team='All',role='All',strategy='Balanced'}=q
  if (Object.values(q).some(v=>typeof v!=='string') || !Object.hasOwn(presets,strategy))
    return res.status(400).json({error:'Use single query values and a known strategy'})
  try {
    const integer=(key,defaultValue)=>{
      if(q[key]===undefined)return defaultValue
      if(!/^\d{1,4}$/.test(q[key])) throw new RangeError('Expected a whole number for '+key)
      return Number(q[key])
    }
    const weights={...presets[strategy]}
    for (const k of Object.keys(weights)) {
      weights[k]=integer('weight_'+k,weights[k])
      if (weights[k]>100) throw new RangeError('Weights must be between 0 and 100')
    }
    const args=[{format,team,role,weights},integer('first'),integer('second')]
    const changes={runs:integer('runs',0),saved:integer('saved',0),wickets:integer('wickets',0)}
    const projected=simulate(...args,changes)
    res.setHeader('Cache-Control','public, s-maxage=60')
    return res.status(200).json({...improvementPlan(...args),changes,projected})
  } catch(error) {
    if(error instanceof RangeError)return res.status(400).json({error:error.message})
    throw error
  }
}
