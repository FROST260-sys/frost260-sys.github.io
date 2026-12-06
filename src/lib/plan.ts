import type { Role } from '../data/roles'
import { roleExposure, scoreTasks, type Assessment, type AssessmentTask, type Band } from './scoring'

export type PlanMode = 'sprint' | 'steady' | 'deep'

export type PlanTask = {
  id: string
  label: string
  detail: string
  minutes: number
  kind: 'learn' | 'build' | 'prove' | 'reach'
}

export type PlanWeek = {
  id: string
  title: string
  outcome: string
  tasks: PlanTask[]
  artifact: string
  outreach: string
}

export type PlanSettings = {
  mode: PlanMode
  hoursPerWeek: number
}

export const MODE_META: Record<PlanMode, { label: string; blurb: string; factor: number }> = {
  sprint: { label: 'Sprint', blurb: '4 weeks. One hard push. Best when you need a move now.', factor: 0.72 },
  steady: { label: 'Steady', blurb: '4 weeks at a human pace. Best when you are still working full time.', factor: 1 },
  deep: { label: 'Deep', blurb: '4 weeks with room to go deeper. Best for bigger pivots or senior roles.', factor: 1.35 }
}

export const DEFAULT_SETTINGS: PlanSettings = { mode: 'steady', hoursPerWeek: 6 }

function scale(minutes: number, settings: PlanSettings): number {
  const factor = MODE_META[settings.mode].factor
  const scaled = minutes * factor
  return Math.max(20, Math.round(scaled / 5) * 5)
}

export function weekLoad(week: PlanWeek): number {
  return week.tasks.reduce((sum, task) => sum + task.minutes, 0)
}

export function planLoad(plan: PlanWeek[]): { minutes: number; hours: number; weeks: number; perWeek: number } {
  const minutes = plan.reduce((sum, week) => sum + weekLoad(week), 0)
  return { minutes, hours: Math.round(minutes / 6) / 10, weeks: plan.length, perWeek: plan.length ? Math.round(minutes / plan.length / 6) / 10 : 0 }
}

export function buildPlan(assessment: Assessment, target: Role, settings: PlanSettings = DEFAULT_SETTINGS): PlanWeek[] {
  const to = target.title
  const anchor = target.project
  const artifact = target.artifact
  const outreach = target.outreach
  const gaps = target.skills.slice(0, 3).join(', ')
  const targetExposure = roleExposure(target)
  const delta = Math.max(0, assessment.score - targetExposure)
  const bridge = assessment.tasks.filter((task) => task.exposure <= 0.45).map((task) => task.tag)
  const bridgeLine = bridge.length ? 'Your strongest work already lives in ' + [...new Set(bridge)].slice(0, 2).join(' and ') + '.' : 'Your edge is domain knowledge the target team will need.'

  return [
    {
      id: 'week-1',
      title: 'Map the real gap',
      outcome: 'You know what the target role actually rewards, and which of your strengths already transfers.',
      tasks: [
        { id: 'w1t1', label: 'Read 12 real ' + to + ' posts', detail: 'Pull the repeated verbs, outcomes, and tools into one list. Mark the three that show up in every post. Skip the wishlist items.', minutes: scale(45, settings), kind: 'learn' },
        { id: 'w1t2', label: 'Audit your proof against ' + gaps, detail: bridgeLine + ' Score yourself 1–5 on each named skill and put one real example next to every 4 or 5.', minutes: scale(40, settings), kind: 'learn' },
        { id: 'w1t3', label: 'Talk to two people doing the work', detail: 'Ask what they hire for, what the posts leave out, and what they wish they had learned sooner. Fifteen minutes each.', minutes: scale(60, settings), kind: 'reach' }
      ],
      artifact: 'A one-page gap map: target skills, your proof, three gaps, one bet.',
      outreach: 'Send two short requests. Ask for fifteen minutes, not for advice in general.'
    },
    {
      id: 'week-2',
      title: 'Build the proof',
      outcome: 'You have a real artifact that shows the target role, not a certificate that describes it.',
      tasks: [
        { id: 'w2t1', label: 'Do the project', detail: anchor, minutes: scale(180, settings), kind: 'build' },
        { id: 'w2t2', label: 'Turn it into the artifact', detail: artifact, minutes: scale(90, settings), kind: 'build' },
        { id: 'w2t3', label: 'Get one hard critique', detail: 'Send it to someone in the field. Ask for the weakest part, not a compliment. Revise once, then stop.', minutes: scale(45, settings), kind: 'reach' }
      ],
      artifact,
      outreach: 'Post the work with a short build note: the problem, the choice, the result. No launch theater.'
    },
    {
      id: 'week-3',
      title: 'Package the story',
      outcome: 'Your experience reads as a bridge to ' + to + ', not a list of things you used to do.',
      tasks: [
        { id: 'w3t1', label: 'Rewrite five resume bullets', detail: 'Lead with the outcome, name the audience, keep the number. Cut every line that only describes activity.', minutes: scale(60, settings), kind: 'prove' },
        { id: 'w3t2', label: 'Write a 300-word case study', detail: 'Problem, constraint, move, result, what you would do differently. Publish it where a hiring manager can find it.', minutes: scale(60, settings), kind: 'prove' },
        { id: 'w3t3', label: 'Update the visible surface', detail: 'Headline, about section, featured work. A stranger should understand the target role in ten seconds.', minutes: scale(45, settings), kind: 'prove' }
      ],
      artifact: 'An application kit: five bullets, one case study, one clear headline.',
      outreach
    },
    {
      id: 'week-4',
      title: 'Run the close',
      outcome: 'Applications are in motion, interview reps are done, and the follow-up does not depend on memory.',
      tasks: [
        { id: 'w4t1', label: 'Apply to 15 roles that fit the move', detail: 'Prioritize teams where the human moat is explicit: trust, regulation, judgment, or physical presence. Skip the keyword lottery.', minutes: scale(120, settings), kind: 'reach' },
        { id: 'w4t2', label: 'Run two mock interviews', detail: 'Record them. Review the answer where you rambled. Tighten the story, not the personality.', minutes: scale(90, settings), kind: 'prove' },
        { id: 'w4t3', label: 'Send ten follow-ups and one referral ask', detail: 'One specific ask per message. Track every send so the week does not disappear.', minutes: scale(45, settings), kind: 'reach' }
      ],
      artifact: 'Interview notes, a live application tracker, and one referral ask in motion.',
      outreach: 'Send one thank-you note within 24 hours of every real conversation. Name the detail you remembered.'
    }
  ]
}

export function nextPlanTask(plan: PlanWeek[], progress: Record<string, boolean>, targetId: string): { week: PlanWeek; task: PlanTask } | null {
  for (const week of plan) {
    for (const task of week.tasks) {
      if (!progress[planKey(targetId, week.id, task.id)]) return { week, task }
    }
  }
  return null
}

export function planKey(targetId: string, weekId: string, taskId: string): string {
  return targetId + ':' + weekId + ':' + taskId
}

export function planProgress(plan: PlanWeek[], progress: Record<string, boolean>, targetId: string): { done: number; total: number; percent: number } {
  const keys = plan.flatMap((week) => week.tasks.map((task) => planKey(targetId, week.id, task.id)))
  const done = keys.filter((key) => progress[key]).length
  return { done, total: keys.length, percent: keys.length ? Math.round((done / keys.length) * 100) : 0 }
}

export function projectedExposure(tasks: AssessmentTask[], completedTags: Set<string>): { from: number; to: number; band: Band } {
  const next = tasks.map((task) => completedTags.has(task.tag) ? { ...task, exposure: Math.max(0.05, task.exposure - 0.12) } : task)
  const from = scoreTasks(tasks).score
  const to = scoreTasks(next).score
  return { from, to, band: scoreTasks(next).band }
}
