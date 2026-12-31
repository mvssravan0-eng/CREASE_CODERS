import { coach } from '../src/engine/coach.mjs'
import { presets } from '../src/engine/cricket.mjs'

export default function handler(req,res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow','GET')
    return res.status(405).json({error:'Use GET'})
  }
  const {format,team,role,strategy='Balanced',baseline='Balanced',first,second} = req.query
  const valid = key => typeof key === 'string' && Object.hasOwn(presets,key)
  if (!valid(strategy) || !valid(baseline)) return res.status(400).json({error:'Expected Balanced, Chase or Defend'})
  try {
    const report = coach({format,team,role,weights:presets[strategy],baseline:presets[baseline]},[Number(first),Number(second)])
    if ((first!==undefined && String(report.duel.first)!==first) || (second!==undefined && String(report.duel.second)!==second))
      return res.status(400).json({error:'Choose two distinct player IDs in the selected group'})
    res.setHeader('Cache-Control','public, s-maxage=60')
    return res.status(200).json(report)
  } catch (err) {
    if (err instanceof RangeError) return res.status(400).json({error:err.message})
    throw err
  }
}
