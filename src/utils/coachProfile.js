import { formats, roles, normalizations, presets } from '../engine/cricket.mjs'

const STORAGE_KEY = 'crease_coach_workspace_v1'
const KEYS = ['runs', 'strikeRate', 'wickets', 'economy']
const MAX_PRESETS = 8

export function normalizeCoachId(name = '') {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function sanitizeWeights(raw) {
  if (!raw || typeof raw !== 'object') return { ...presets.Balanced }
  const out = {}
  for (const k of KEYS) {
    const n = Number(raw[k])
    out[k] = Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 25
  }
  return out
}

function sanitizePreset(p) {
  if (!p || typeof p !== 'object' || typeof p.name !== 'string' || !p.name.trim()) return null
  return {
    id: String(p.id || Date.now()),
    name: p.name.trim().slice(0, 32),
    format: formats.includes(p.format) ? p.format : 'T20',
    team: typeof p.team === 'string' && p.team.trim() ? p.team.trim().slice(0, 28) : 'All',
    role: p.role === 'All' || roles.includes(p.role) ? p.role : 'All',
    normalization: normalizations.includes(p.normalization) ? p.normalization : 'minmax',
    weights: sanitizeWeights(p.weights),
    savedAt: typeof p.savedAt === 'string' ? p.savedAt : new Date().toISOString(),
  }
}

export function createEmptyStore() {
  return { activeCoachId: null, profiles: {} }
}

export function parseStore(raw) {
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!data || typeof data !== 'object' || !data.profiles || typeof data.profiles !== 'object') {
      return createEmptyStore()
    }
    const profiles = {}
    for (const [id, prof] of Object.entries(data.profiles)) {
      if (!prof || typeof prof !== 'object' || typeof prof.name !== 'string' || !prof.name.trim()) continue
      profiles[id] = {
        id,
        name: prof.name.trim().slice(0, 28),
        focusTeam: typeof prof.focusTeam === 'string' && prof.focusTeam.trim() ? prof.focusTeam.trim().slice(0, 28) : 'All',
        presets: Array.isArray(prof.presets)
          ? prof.presets.map(sanitizePreset).filter(Boolean).slice(0, MAX_PRESETS)
          : [],
        customPlayers: Array.isArray(prof.customPlayers)
          ? prof.customPlayers.filter((p) => p && typeof p.name === 'string' && Number.isFinite(p.id)).slice(0, 30)
          : [],
      }
    }
    const activeCoachId = typeof data.activeCoachId === 'string' && profiles[data.activeCoachId] ? data.activeCoachId : null
    return { activeCoachId, profiles }
  } catch {
    return createEmptyStore()
  }
}

export function loadCoachStore() {
  try {
    return parseStore(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return createEmptyStore()
  }
}

export function saveCoachStore(store) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    return true
  } catch {
    return false
  }
}

export function signInCoach(store, { name, focusTeam = 'All' }) {
  const cleanName = String(name ?? '').trim().slice(0, 28)
  const id = normalizeCoachId(cleanName)
  if (!cleanName || !id) return { error: 'Enter a coach name (letters or numbers).' }
  const existing = store.profiles[id]
  const profile = existing
    ? { ...existing, name: cleanName, focusTeam: focusTeam || existing.focusTeam || 'All' }
    : { id, name: cleanName, focusTeam: focusTeam || 'All', presets: [], customPlayers: [] }
  return {
    store: {
      activeCoachId: id,
      profiles: { ...store.profiles, [id]: profile },
    },
    profile,
  }
}

export function signOutCoach(store) {
  return { ...store, activeCoachId: null }
}

export function savePresetToProfile(store, coachId, snapshot) {
  const prof = store.profiles[coachId]
  if (!prof) return store
  const clean = sanitizePreset({ ...snapshot, id: `p-${Date.now()}`, savedAt: new Date().toISOString() })
  if (!clean) return store
  const deduped = prof.presets.filter((p) => p.name.toLowerCase() !== clean.name.toLowerCase())
  const nextProf = { ...prof, presets: [clean, ...deduped].slice(0, MAX_PRESETS) }
  return { ...store, profiles: { ...store.profiles, [coachId]: nextProf } }
}

export function removePresetFromProfile(store, coachId, presetId) {
  const prof = store.profiles[coachId]
  if (!prof) return store
  const nextProf = { ...prof, presets: prof.presets.filter((p) => p.id !== presetId) }
  return { ...store, profiles: { ...store.profiles, [coachId]: nextProf } }
}

export function updateProfileCustomPlayers(store, coachId, customPlayers) {
  const prof = store.profiles[coachId]
  if (!prof) return store
  const nextProf = { ...prof, customPlayers: Array.isArray(customPlayers) ? customPlayers.slice(0, 30) : [] }
  return { ...store, profiles: { ...store.profiles, [coachId]: nextProf } }
}

export function deleteCoachProfile(store, coachId) {
  const nextProfiles = { ...store.profiles }
  delete nextProfiles[coachId]
  return {
    activeCoachId: store.activeCoachId === coachId ? null : store.activeCoachId,
    profiles: nextProfiles,
  }
}
