import { roles, roleById, defaultExposure, inferTag, type Role, type TaskSeed, type TaskTag } from '../data/roles'

export type { TaskTag }

export type AssessmentTask = {
  id: string
  label: string
  weight: 1 | 2 | 3 | 4 | 5
  exposure: number
  why: string
  tag: TaskTag
  defaultExposure: number
}

export type Contribution = {
  label: string
  weight: number
  exposure: number
  contribution: number
  why: string
  tag: TaskTag
}

export type Band = 'Low' | 'Moderate' | 'High' | 'Severe'
export type Confidence = 'high' | 'medium' | 'low'
export type Exercise = 'clock' | 'tag' | 'both'

export type Assessment = {
  id: string
  roleId: string
  roleTitle: string
  family: string
  years: string
  location: string
  workType: string
  tasks: AssessmentTask[]
  score: number
  band: Band
  drivers: Contribution[]
  moats: Contribution[]
  confidence: Confidence
  createdAt: string
}

export type AdjacentMatch = {
  role: Role
  match: number
  exposure: number
  salary: [number, number]
  demand: Role['demand']
  why: string
  skillGaps: string[]
  sharedSkills: string[]
  bridgeTasks: string[]
  hoursDelta: number
}

export type Scenario = {
  id: string
  label: string
  createdAt: string
  tasks: AssessmentTask[]
  score: number
  band: Band
}

export const TAG_META: Record<TaskTag, { label: string; short: string; color: string }> = {
  routine: { label: 'Routine', short: 'Routine', color: 'coral' },
  data: { label: 'Data & reports', short: 'Data', color: 'sky' },
  creative: { label: 'Creative', short: 'Creative', color: 'gold' },
  judgment: { label: 'Judgment', short: 'Judgment', color: 'lime' },
  trust: { label: 'Trust & relationships', short: 'Trust', color: 'lime' },
  physical: { label: 'Physical & on-site', short: 'Physical', color: 'lime' }
}

export const HOURS_PER_WEEK = 38

const BASE_TASKS: TaskSeed[] = [
  { label: 'Routine email and status updates', weight: 3, exposure: 0.75, why: 'Recurring written updates are a strong model use case.', tag: 'routine' },
  { label: 'Scheduling and coordination', weight: 2, exposure: 0.7, why: 'Calendars and reminders are already automated in most tools.', tag: 'routine' },
  { label: 'Reports and data gathering', weight: 2, exposure: 0.7, why: 'Structured collection and first-pass summaries are fast to automate.', tag: 'data' },
  { label: 'Judgment calls with incomplete information', weight: 2, exposure: 0.25, why: 'Ambiguity and accountability still need a person.', tag: 'judgment' },
  { label: 'Relationships, trust, and conflict', weight: 2, exposure: 0.2, why: 'Human trust is the hardest layer to replace.', tag: 'trust' }
]

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function roleExposure(role: Role): number {
  const total = role.tasks.reduce((sum, task) => sum + task.weight, 0)
  if (!total) return 0
  return Math.round((role.tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0) / total) * 100)
}

export function roleHours(role: Role): number {
  const total = role.tasks.reduce((sum, task) => sum + task.weight, 0) || 1
  return Math.round(role.tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0) / total * HOURS_PER_WEEK)
}

export function bandFor(score: number): Band {
  if (score <= 29) return 'Low'
  if (score <= 49) return 'Moderate'
  if (score <= 69) return 'High'
  return 'Severe'
}

export function bandCopy(band: Band): string {
  if (band === 'Low') return 'Most of your work still depends on human judgment, context, or physical presence. The move is to protect and deepen that moat, not to panic.'
  if (band === 'Moderate') return 'AI can take a meaningful share of the routine work. The risk is not the whole job; it is the parts that used to buy you time. Build proof in the human layer.'
  if (band === 'High') return 'A large share of your week is exposed to automation. You do not need a new identity. You need a narrower move toward tasks that carry trust, judgment, or accountability.'
  return 'Most of the tasks in this role are already being automated somewhere. Treat this as a signal to move, not a verdict on your worth. The fastest path is an adjacent role where your domain knowledge still counts.'
}

export function makeTasks(seeds: TaskSeed[]): AssessmentTask[] {
  return seeds.map((seed, index) => ({
    id: slug(String(index + 1) + '-' + seed.label),
    label: seed.label,
    weight: clampWeight(seed.weight),
    exposure: defaultExposure(seed),
    why: seed.why,
    tag: seed.tag ?? inferTag(seed.label, seed.exposure),
    defaultExposure: defaultExposure(seed)
  }))
}

function clampWeight(value: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(value)
  if (rounded <= 1) return 1
  if (rounded >= 5) return 5
  return rounded as 1 | 2 | 3 | 4 | 5
}

export function clampExposure(value: number): number {
  return Math.min(0.98, Math.max(0.02, Math.round(value * 100) / 100))
}

export function confidenceFor(tasks: AssessmentTask[]): Confidence {
  const weight = tasks.reduce((sum, task) => sum + task.weight, 0)
  const filled = tasks.filter((task) => task.weight >= 2).length
  if ((tasks.length >= 6 && weight >= 12) || (tasks.length >= 5 && filled >= 4 && weight >= 10)) return 'high'
  if (tasks.length >= 4 && weight >= 7) return 'medium'
  return 'low'
}

export function scoreTasks(tasks: AssessmentTask[]): { score: number; band: Band; drivers: Contribution[]; moats: Contribution[]; confidence: Confidence; hours: number } {
  const total = tasks.reduce((sum, task) => sum + task.weight, 0) || 1
  const weighted = tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0)
  const score = Math.round((weighted / total) * 100)
  const contributions: Contribution[] = tasks.map((task) => ({
    label: task.label,
    weight: task.weight,
    exposure: task.exposure,
    contribution: Math.round((task.weight * task.exposure / total) * 100),
    why: task.why,
    tag: task.tag
  }))
  const drivers = [...contributions].sort((a, b) => b.weight * b.exposure - a.weight * a.exposure).slice(0, 4)
  const moats = [...contributions].sort((a, b) => b.weight * (1 - b.exposure) - a.weight * (1 - a.exposure)).slice(0, 4)
  return { score, band: bandFor(score), drivers, moats, confidence: confidenceFor(tasks), hours: Math.round((weighted / total) * HOURS_PER_WEEK) }
}

export function tagProfile(tasks: Array<{ tag?: TaskTag; weight: number }>): Record<TaskTag, number> {
  const total = tasks.reduce((sum, task) => sum + task.weight, 0) || 1
  const profile = { routine: 0, data: 0, creative: 0, judgment: 0, trust: 0, physical: 0 } as Record<TaskTag, number>
  for (const task of tasks) profile[task.tag ?? 'judgment'] += task.weight / total
  return profile
}

function profileFit(source: Record<TaskTag, number>, target: Record<TaskTag, number>): number {
  let overlap = 0
  for (const key of Object.keys(source) as TaskTag[]) overlap += Math.min(source[key], target[key])
  return Math.min(1, overlap)
}

export function makeAssessment(input: {
  role: Role
  roleTitle: string
  years: string
  location: string
  workType: string
  tasks: AssessmentTask[]
}): Assessment {
  const scored = scoreTasks(input.tasks)
  return {
    id: 'as-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    roleId: input.role.id,
    roleTitle: input.roleTitle,
    family: input.role.family,
    years: input.years,
    location: input.location,
    workType: input.workType,
    tasks: input.tasks,
    score: scored.score,
    band: scored.band,
    drivers: scored.drivers,
    moats: scored.moats,
    confidence: scored.confidence,
    createdAt: new Date().toISOString()
  }
}

export function customRole(title: string, family: string): Role {
  const template = roles.find((role) => role.family === family) ?? roles[0]
  return {
    ...template,
    id: 'custom',
    title: title.trim() || 'My role',
    aliases: [],
    family: template.family,
    summary: 'A custom task list built around the work you actually do.',
    tasks: BASE_TASKS
  }
}

export function blankTask(index: number): AssessmentTask {
  return {
    id: 'custom-' + Date.now().toString(36) + '-' + index,
    label: 'New task',
    weight: 2,
    exposure: 0.5,
    why: 'Name the work and mark how much of it a model could do today.',
    tag: 'routine',
    defaultExposure: 0.5
  }
}

export function salaryOverlap(a: [number, number], b: [number, number]): number {
  const start = Math.max(a[0], b[0])
  const end = Math.min(a[1], b[1])
  if (end <= start) return 0
  const narrower = Math.min(a[1] - a[0], b[1] - b[0]) || 1
  return Math.min(1, (end - start) / narrower)
}

export function skillOverlap(a: string[], b: string[]): { score: number; shared: string[]; gaps: string[] } {
  const left = a.map((item) => item.toLowerCase())
  const right = b.map((item) => item.toLowerCase())
  const shared = b.filter((item) => left.includes(item.toLowerCase()))
  const union = new Set([...left, ...right])
  const gaps = b.filter((item) => !left.includes(item.toLowerCase())).slice(0, 4)
  return { score: union.size ? shared.length / union.size : 0, shared, gaps }
}

function demandScore(demand: Role['demand']): number {
  return demand === 'rising' ? 1 : demand === 'steady' ? 0.55 : 0.15
}

function bridgeTasks(source: AssessmentTask[], target: Role): string[] {
  const strongTags = new Set(source.filter((task) => task.exposure <= 0.45 && task.weight >= 2).map((task) => task.tag))
  return target.tasks.filter((task) => strongTags.has(task.tag ?? inferTag(task.label, task.exposure))).map((task) => task.label).slice(0, 3)
}

function whyFor(target: Role, exposureDelta: number, shared: string[], salary: number, bridge: string[]): string {
  const parts: string[] = []
  if (exposureDelta >= 10) parts.push('About ' + exposureDelta + ' points less exposed')
  else if (exposureDelta > 0) parts.push('A little less exposed')
  if (salary >= 0.45) parts.push('salary bands overlap')
  if (shared.length) parts.push('you already share ' + shared.slice(0, 2).join(' and '))
  if (bridge.length) parts.push('your strongest work maps to ' + bridge[0].toLowerCase())
  if (target.demand === 'rising') parts.push('demand is rising')
  if (!parts.length) parts.push('Your domain knowledge transfers with a focused gap plan')
  return parts.join(', ') + '.'
}

export function matchAdjacent(current: Assessment, limit = 3): AdjacentMatch[] {
  const source = roleById.get(current.roleId)
  const sourceSkills = source?.skills ?? []
  const sourceProfile = tagProfile(current.tasks)
  const candidateIds = new Set<string>()
  if (source) for (const id of source.adjacent) candidateIds.add(id)
  for (const role of roles) if (role.family === current.family && role.id !== current.roleId) candidateIds.add(role.id)
  for (const role of roles) if (roleExposure(role) + 8 < current.score) candidateIds.add(role.id)
  candidateIds.delete(current.roleId)
  candidateIds.delete('custom')

  const scored = [...candidateIds].map((id) => roleById.get(id)).filter((role): role is Role => Boolean(role)).map((role) => {
    const exposure = roleExposure(role)
    const delta = current.score - exposure
    const salary = salaryOverlap(source?.salary ?? [0, 0], role.salary)
    const skills = skillOverlap(sourceSkills, role.skills)
    const fit = profileFit(sourceProfile, tagProfile(role.tasks))
    const exposureNorm = Math.max(0, Math.min(1, delta / 30))
    const bridge = bridgeTasks(current.tasks, role)
    const bridgeNorm = Math.min(1, bridge.length / 3)
    const match = Math.round((0.28 * exposureNorm + 0.18 * salary + 0.18 * skills.score + 0.13 * demandScore(role.demand) + 0.13 * fit + 0.10 * bridgeNorm) * 100)
    return {
      role,
      match: Math.max(1, Math.min(99, match)),
      exposure,
      salary: role.salary,
      demand: role.demand,
      why: whyFor(role, delta, skills.shared, salary, bridge),
      skillGaps: skills.gaps,
      sharedSkills: skills.shared,
      bridgeTasks: bridge,
      hoursDelta: Math.max(0, Math.round((current.tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0) / Math.max(1, current.tasks.reduce((sum, task) => sum + task.weight, 0))) * HOURS_PER_WEEK) - roleExposure(role) / 100 * HOURS_PER_WEEK)
    }
  }).filter((item) => item.exposure < current.score + 1)

  const ranked = scored.sort((a, b) => b.match - a.match)
  if (ranked.length >= limit) return ranked.slice(0, limit)
  const fallback = roles
    .filter((role) => role.id !== current.roleId && role.id !== 'custom')
    .sort((a, b) => roleExposure(a) - roleExposure(b))
    .slice(0, limit)
    .map((role) => ({
      role,
      match: 42,
      exposure: roleExposure(role),
      salary: role.salary,
      demand: role.demand,
      why: 'A lower-exposure role worth mapping while the closer matches are thin.',
      skillGaps: role.skills.slice(0, 3),
      sharedSkills: [],
      bridgeTasks: [],
      hoursDelta: 0
    }))
  return [...ranked, ...fallback].slice(0, limit)
}

export function formatSalary(range: [number, number]): string {
  const short = (value: number) => '$' + Math.round(value / 1000) + 'k'
  return short(range[0]) + '–' + short(range[1])
}

export function demandLabel(demand: Role['demand']): string {
  return demand === 'rising' ? 'Rising' : demand === 'steady' ? 'Steady' : 'Cooling'
}

export function scoreTone(score: number): 'lime' | 'sky' | 'coral' | 'red' {
  if (score <= 29) return 'lime'
  if (score <= 49) return 'sky'
  if (score <= 69) return 'coral'
  return 'red'
}

export function taskRisk(task: AssessmentTask): number {
  return Math.round(task.weight * task.exposure * 20)
}

export function topQuickWins(tasks: AssessmentTask[], limit = 3): AssessmentTask[] {
  return [...tasks].filter((task) => task.exposure >= 0.55).sort((a, b) => taskRisk(b) - taskRisk(a)).slice(0, limit)
}

export function topProtect(tasks: AssessmentTask[], limit = 3): AssessmentTask[] {
  return [...tasks].filter((task) => task.exposure <= 0.45).sort((a, b) => b.weight - a.weight).slice(0, limit)
}

export function safeMove(tasks: AssessmentTask[]): { target: number; changes: Array<{ id: string; label: string; from: number; to: number }>; reachable: boolean } {
  const changes: Array<{ id: string; label: string; from: number; to: number }> = []
  const next = tasks.map((task) => ({ ...task }))
  const sorted = [...next].sort((a, b) => b.weight * b.exposure - a.weight * a.exposure)
  for (const task of sorted) {
    if (task.exposure > 0.35) {
      const from = task.exposure
      const to = 0.3
      task.exposure = to
      changes.push({ id: task.id, label: task.label, from, to })
    }
    const candidate = scoreTasks(next)
    if (candidate.score <= 40) return { target: candidate.score, changes, reachable: true }
  }
  const candidate = scoreTasks(next)
  return { target: candidate.score, changes, reachable: candidate.score <= 40 }
}
