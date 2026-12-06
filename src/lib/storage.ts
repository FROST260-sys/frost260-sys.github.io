import type { Assessment, AssessmentTask, Scenario } from './scoring'

export type TrackedStatus = 'Saved' | 'Applied' | 'Interview' | 'Offer' | 'Closed'

export type TrackedItem = {
  id: string
  company: string
  role: string
  status: TrackedStatus
  createdAt: string
}

export type AppSettings = {
  mode: 'sprint' | 'steady' | 'deep'
  hoursPerWeek: number
  reduceMotion: boolean
}

export type AppState = {
  version: 2
  assessment: Assessment | null
  history: Assessment[]
  selectedAdjacent: string | null
  progress: Record<string, boolean>
  tracker: TrackedItem[]
  scenarios: Scenario[]
  settings: AppSettings
  pro: boolean
  streak: { lastActive: string; days: number }
}

const KEY = 'adjacent.v2'
const LEGACY_KEY = 'adjacent.v1'

export function emptyState(): AppState {
  return {
    version: 2,
    assessment: null,
    history: [],
    selectedAdjacent: null,
    progress: {},
    tracker: [],
    scenarios: [],
    settings: { mode: 'steady', hoursPerWeek: 6, reduceMotion: false },
    pro: false,
    streak: { lastActive: '', days: 0 }
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function validTask(value: unknown): value is AssessmentTask {
  if (!isObject(value)) return false
  return typeof value.id === 'string' && typeof value.label === 'string' && typeof value.weight === 'number' && typeof value.exposure === 'number'
}

function validAssessment(value: unknown): value is Assessment {
  if (!isObject(value)) return false
  if (typeof value.id !== 'string' || typeof value.roleTitle !== 'string' || typeof value.score !== 'number') return false
  if (!Array.isArray(value.tasks) || !value.tasks.length || !value.tasks.every(validTask)) return false
  return true
}

function validTracker(value: unknown): value is TrackedItem {
  return isObject(value) && typeof value.id === 'string' && typeof value.company === 'string' && typeof value.role === 'string' && typeof value.status === 'string'
}

function parseSettings(value: unknown): AppSettings {
  const fallback = emptyState().settings
  if (!isObject(value)) return fallback
  const mode = value.mode === 'sprint' || value.mode === 'deep' ? value.mode : 'steady'
  const hours = typeof value.hoursPerWeek === 'number' && value.hoursPerWeek >= 2 && value.hoursPerWeek <= 30 ? Math.round(value.hoursPerWeek) : 6
  return { mode, hoursPerWeek: hours, reduceMotion: value.reduceMotion === true }
}

function parseScenario(value: unknown): Scenario | null {
  if (!isObject(value) || typeof value.id !== 'string' || typeof value.label !== 'string') return null
  if (!Array.isArray(value.tasks) || !value.tasks.length || !value.tasks.every(validTask)) return null
  if (typeof value.score !== 'number') return null
  return {
    id: value.id,
    label: value.label.slice(0, 48),
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString(),
    tasks: value.tasks as AssessmentTask[],
    score: value.score,
    band: value.band === 'Low' || value.band === 'Moderate' || value.band === 'High' || value.band === 'Severe' ? value.band : 'Moderate'
  }
}

export function parseState(raw: string): AppState | null {
  try {
    const value = JSON.parse(raw)
    if (!isObject(value)) return null
    const candidate = isObject(value.state) ? value.state : value
    if (!isObject(candidate)) return null
    if (candidate.assessment !== undefined && candidate.assessment !== null && !validAssessment(candidate.assessment)) return null
    const assessment = candidate.assessment ? (candidate.assessment as Assessment) : null
    const history = Array.isArray(candidate.history) ? candidate.history.filter(validAssessment).slice(0, 24) : assessment ? [assessment] : []
    const progress = isObject(candidate.progress) ? Object.fromEntries(Object.entries(candidate.progress).filter(([, done]) => done === true)) as Record<string, boolean> : {}
    const tracker = Array.isArray(candidate.tracker) ? candidate.tracker.filter(validTracker).slice(0, 200) : []
    const scenarios = Array.isArray(candidate.scenarios) ? candidate.scenarios.map(parseScenario).filter((item): item is Scenario => Boolean(item)).slice(0, 12) : []
    const streak = isObject(candidate.streak) && typeof candidate.streak.days === 'number' ? { lastActive: typeof candidate.streak.lastActive === 'string' ? candidate.streak.lastActive : '', days: Math.max(0, Math.min(9999, Math.round(candidate.streak.days))) } : { lastActive: '', days: 0 }
    return {
      version: 2,
      assessment,
      history,
      selectedAdjacent: typeof candidate.selectedAdjacent === 'string' ? candidate.selectedAdjacent : null,
      progress,
      tracker,
      scenarios,
      settings: parseSettings(candidate.settings),
      pro: candidate.pro === true,
      streak
    }
  } catch {
    return null
  }
}

function migrateLegacy(): AppState | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) return null
    const value = JSON.parse(raw)
    const candidate = isObject(value) && isObject(value.state) ? value.state : value
    if (!isObject(candidate)) return null
    const assessment = validAssessment(candidate.assessment) ? candidate.assessment : null
    const progress = isObject(candidate.progress) ? Object.fromEntries(Object.entries(candidate.progress).filter(([, done]) => done === true)) as Record<string, boolean> : {}
    const tracker = Array.isArray(candidate.tracker) ? candidate.tracker.filter(validTracker).slice(0, 200) : []
    const state = emptyState()
    return {
      ...state,
      assessment,
      history: assessment ? [assessment] : [],
      progress,
      tracker,
      pro: candidate.pro === true
    }
  } catch {
    return null
  }
}

export function loadState(): { state: AppState; warning?: string } {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = parseState(raw)
      return parsed ? { state: parsed } : { state: emptyState(), warning: 'Saved data could not be read. Starting clean.' }
    }
    const legacy = migrateLegacy()
    if (legacy) return { state: legacy }
    return { state: emptyState() }
  } catch {
    return { state: emptyState(), warning: 'Device storage is unavailable. Changes stay in this tab only.' }
  }
}

export function saveState(state: AppState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return { ok: true }
  } catch {
    return { ok: false, error: 'Device storage is unavailable. Export a backup to keep your work.' }
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify({ app: 'adjacent', version: 2, exportedAt: new Date().toISOString(), state }, null, 2)
}

export function makeTrackerItem(company: string, role: string): TrackedItem {
  return {
    id: 'tr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    company: company.trim().slice(0, 80),
    role: role.trim().slice(0, 80),
    status: 'Saved',
    createdAt: new Date().toISOString()
  }
}

export function touchStreak(state: AppState): AppState {
  const today = new Date().toISOString().slice(0, 10)
  if (state.streak.lastActive === today) return state
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const days = state.streak.lastActive === yesterday ? state.streak.days + 1 : 1
  return { ...state, streak: { lastActive: today, days } }
}

export function mergeAssessment(state: AppState, assessment: Assessment): AppState {
  const history = [assessment, ...state.history.filter((item) => item.id !== assessment.id)].slice(0, 24)
  return { ...state, assessment, history, selectedAdjacent: null, progress: {} }
}

export function previousScore(state: AppState, roleId: string): Assessment | null {
  return state.history.find((item) => item.roleId === roleId && item.id !== state.assessment?.id) ?? null
}
