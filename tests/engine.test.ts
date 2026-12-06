import { describe, expect, it } from 'vitest'
import { roles, roleById, searchRoles, type Role } from '../src/data/roles'
import {
  bandFor, clampExposure, confidenceFor, customRole, makeAssessment, makeTasks,
  matchAdjacent, roleExposure, safeMove, scoreTasks, tagProfile, type AssessmentTask
} from '../src/lib/scoring'
import { buildPlan, DEFAULT_SETTINGS, MODE_META, nextPlanTask, planKey, planLoad, planProgress, projectedExposure } from '../src/lib/plan'
import { emptyState, exportState, mergeAssessment, parseState, previousScore, touchStreak } from '../src/lib/storage'

function assessmentFor(role: Role, exposure = 0.8) {
  const tasks = makeTasks(role.tasks).map((task) => ({ ...task, exposure }))
  return makeAssessment({ role, roleTitle: role.title, years: '3–5', location: '', workType: 'Hybrid', tasks })
}

describe('roles', () => {
  it('ships a deep pack with unique ids', () => {
    expect(roles.length).toBeGreaterThanOrEqual(50)
    const ids = new Set(roles.map((role) => role.id))
    expect(ids.size).toBe(roles.length)
  })

  it('every role has at least five weighted tasks and a real project', () => {
    for (const role of roles) {
      expect(role.tasks.length).toBeGreaterThanOrEqual(5)
      expect(role.tasks.reduce((sum, task) => sum + task.weight, 0)).toBeGreaterThanOrEqual(8)
      expect(role.project.length).toBeGreaterThan(20)
      expect(role.artifact.length).toBeGreaterThan(5)
    }
  })

  it('resolves every adjacent id to a real role', () => {
    for (const role of roles) {
      for (const id of role.adjacent) {
        expect(roleById.has(id), role.id + ' -> ' + id).toBe(true)
      }
    }
  })

  it('searches by alias and family', () => {
    expect(searchRoles('sparky').some((role) => role.id === 'electrician')).toBe(true)
    expect(searchRoles('health').every((role) => role.family === 'Health' || /health/i.test(role.title + role.summary))).toBe(true)
  })
})

describe('scoring', () => {
  it('scores the weighted average and clamps the band', () => {
    const tasks = makeTasks(roles[0].tasks).map((task) => ({ ...task, exposure: 0.6 }))
    expect(scoreTasks(tasks).score).toBe(60)
    expect(bandFor(29)).toBe('Low')
    expect(bandFor(30)).toBe('Moderate')
    expect(bandFor(70)).toBe('Severe')
  })

  it('clamps exposure into a safe range', () => {
    expect(clampExposure(4)).toBe(0.98)
    expect(clampExposure(-1)).toBe(0.02)
    expect(clampExposure(0.334)).toBe(0.33)
  })

  it('labels confidence from task count and weight', () => {
    const one = makeTasks(roles[0].tasks).slice(0, 1)
    expect(confidenceFor(one)).toBe('low')
    const full = makeTasks(roles[0].tasks)
    expect(confidenceFor(full)).toBe('high')
  })

  it('returns drivers and moats that explain the score', () => {
    const scored = scoreTasks(makeTasks(roles[0].tasks))
    expect(scored.drivers.length).toBe(4)
    expect(scored.moats.length).toBe(4)
    expect(scored.drivers[0].exposure).toBeGreaterThanOrEqual(scored.drivers[3].exposure)
    expect(scored.moats[0].exposure).toBeLessThanOrEqual(scored.moats[3].exposure)
  })

  it('builds a normalised tag profile', () => {
    const profile = tagProfile(makeTasks(roles[0].tasks))
    const total = Object.values(profile).reduce((sum, value) => sum + value, 0)
    expect(total).toBeCloseTo(1, 5)
  })

  it('matches only lower-exposure roles, ranked', () => {
    const assessment = assessmentFor(roleById.get('marketing-coordinator')!, 0.85)
    const matches = matchAdjacent(assessment, 3)
    expect(matches.length).toBe(3)
    for (const match of matches) expect(match.exposure).toBeLessThanOrEqual(assessment.score + 1)
    expect(matches[0].match).toBeGreaterThanOrEqual(matches[1].match)
  })

  it('proposes a safer mix that actually lowers the score', () => {
    const assessment = assessmentFor(roleById.get('data-analyst')!, 0.8)
    const move = safeMove(assessment.tasks)
    expect(move.target).toBeLessThan(assessment.score)
    expect(move.changes.length).toBeGreaterThan(0)
  })

  it('keeps a custom role on the closest family template', () => {
    const role = customRole('Program lead', 'Operations')
    expect(role.family).toBe('Operations')
    expect(role.tasks.length).toBeGreaterThan(0)
  })
})

describe('plan', () => {
  const role = roleById.get('marketing-coordinator')!
  const target = roleById.get('community-manager')!
  const assessment = assessmentFor(role, 0.7)

  it('builds four weeks with twelve tasks and real artifacts', () => {
    const plan = buildPlan(assessment, target)
    expect(plan).toHaveLength(4)
    expect(plan.flatMap((week) => week.tasks)).toHaveLength(12)
    for (const week of plan) {
      expect(week.artifact.length).toBeGreaterThan(10)
      expect(week.tasks.every((task) => task.minutes >= 20)).toBe(true)
    }
  })

  it('scales the load by pace', () => {
    const sprint = planLoad(buildPlan(assessment, target, { ...DEFAULT_SETTINGS, mode: 'sprint' }))
    const deep = planLoad(buildPlan(assessment, target, { ...DEFAULT_SETTINGS, mode: 'deep' }))
    expect(sprint.minutes).toBeLessThan(deep.minutes)
    expect(MODE_META.sprint.factor).toBeLessThan(1)
  })

  it('tracks progress with stable keys and a next action', () => {
    const plan = buildPlan(assessment, target)
    const first = plan[0].tasks[0]
    const key = planKey(target.id, plan[0].id, first.id)
    const progress = { [key]: true }
    expect(planProgress(plan, progress, target.id)).toEqual({ done: 1, total: 12, percent: 8 })
    expect(nextPlanTask(plan, progress, target.id)?.task.id).not.toBe(first.id)
  })

  it('projects a lower exposure when plan tags are completed', () => {
    const projection = projectedExposure(assessment.tasks, new Set(['routine']))
    expect(projection.to).toBeLessThanOrEqual(projection.from)
  })
})

describe('storage', () => {
  it('round-trips a full state', () => {
    const role = roleById.get('nurse')!
    const assessment = assessmentFor(role, 0.5)
    const state = mergeAssessment(touchStreak(emptyState()), assessment)
    const parsed = parseState(exportState(state))
    expect(parsed).not.toBeNull()
    expect(parsed?.assessment?.id).toBe(assessment.id)
    expect(parsed?.history).toHaveLength(1)
    expect(parsed?.version).toBe(2)
  })

  it('fails closed on garbage', () => {
    expect(parseState('not json')).toBeNull()
    expect(parseState('{"state":{"assessment":{"id":1}}}')).toBeNull()
  })

  it('drops hostile task shapes instead of trusting them', () => {
    const role = roleById.get('teacher')!
    const assessment = assessmentFor(role, 0.5)
    const raw = JSON.parse(exportState(mergeAssessment(emptyState(), assessment)))
    raw.state.assessment.tasks = [{ id: 'x', label: 'bad' }]
    const parsed = parseState(JSON.stringify(raw))
    expect(parsed).toBeNull()
  })

  it('migrates a v1 payload', () => {
    const role = roleById.get('graphic-designer')!
    const assessment = assessmentFor(role, 0.4)
    const legacy = JSON.stringify({ state: { version: 1, assessment, progress: {}, tracker: [], pro: true } })
    const parsed = parseState(legacy)
    expect(parsed?.assessment?.id).toBe(assessment.id)
    expect(parsed?.pro).toBe(true)
  })

  it('finds a previous score for a role', () => {
    const role = roleById.get('customer-support')!
    const first = assessmentFor(role, 0.6)
    const second = { ...assessmentFor(role, 0.4), id: 'as-second' }
    const state = { ...emptyState(), assessment: second, history: [second, first] }
    expect(previousScore(state, role.id)?.id).toBe(first.id)
  })
})
