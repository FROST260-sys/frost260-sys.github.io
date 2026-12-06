import type { Assessment, AdjacentMatch } from './scoring'
import type { PlanWeek } from './plan'
import { planKey } from './plan'
import type { AppState } from './storage'

export type ReadinessInput = {
  state: AppState
  assessment: Assessment
  target: AdjacentMatch | null
  plan: PlanWeek[]
}

export type ReadinessPart = {
  id: string
  label: string
  detail: string
  points: number
  max: number
}

export type Readiness = {
  score: number
  band: 'Starting' | 'Moving' | 'Interviewing' | 'Closing'
  parts: ReadinessPart[]
  next: string
}

export function readiness({ state, assessment, target, plan }: ReadinessInput): Readiness {
  const keys = target ? plan.flatMap((week) => week.tasks.map((task) => planKey(target.role.id, week.id, task.id))) : []
  const done = keys.filter((key) => state.progress[key]).length
  const planPart = keys.length ? Math.round((done / keys.length) * 45) : 0

  const apps = state.tracker
  const active = apps.filter((item) => item.status === 'Applied' || item.status === 'Interview' || item.status === 'Offer').length
  const interviews = apps.filter((item) => item.status === 'Interview' || item.status === 'Offer').length
  const appPart = Math.min(25, active * 4 + interviews * 3)

  const proofPart = Math.min(20, plan.filter((week) => keys.length && week.tasks.every((task) => state.progress[planKey(target ? target.role.id : '', week.id, task.id)])).length * 5)

  const recencyDays = state.history.length ? Math.floor((Date.now() - new Date(state.history[0].createdAt).getTime()) / 86400000) : 999
  const recencyPart = recencyDays <= 14 ? 10 : recencyDays <= 45 ? 6 : recencyDays <= 120 ? 3 : 0

  const parts: ReadinessPart[] = [
    { id: 'plan', label: 'Plan execution', detail: done + ' of ' + keys.length + ' tasks checked', points: planPart, max: 45 },
    { id: 'apps', label: 'Live applications', detail: active + ' in motion · ' + interviews + ' at interview or offer', points: appPart, max: 25 },
    { id: 'proof', label: 'Proof artifacts', detail: proofPart ? 'Full weeks completed' : 'Finish a week to bank the artifact', points: proofPart, max: 20 },
    { id: 'fresh', label: 'Map freshness', detail: recencyDays <= 14 ? 'Scored in the last two weeks' : recencyDays <= 45 ? 'Scored this quarter' : 'Re-score before the next round', points: recencyPart, max: 10 }
  ]

  const raw = parts.reduce((sum, part) => sum + part.points, 0)
  const score = Math.max(0, Math.min(100, raw))
  const band: Readiness['band'] = score >= 80 ? 'Closing' : score >= 55 ? 'Interviewing' : score >= 25 ? 'Moving' : 'Starting'
  const next = parts.filter((part) => part.points < part.max).sort((a, b) => (b.max - b.points) - (a.max - a.points))[0]

  return {
    score,
    band,
    parts,
    next: next ? next.label + ': ' + next.detail + '. That is the cheapest ' + (next.max - next.points) + ' points on the board.' : 'Everything is banked. Keep the follow-ups warm and re-score next quarter.'
  }
}

export function readinessTone(score: number): 'lime' | 'sky' | 'coral' {
  if (score >= 70) return 'lime'
  if (score >= 40) return 'sky'
  return 'coral'
}
