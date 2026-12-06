import type { AdjacentMatch, Assessment } from './scoring'
import { formatSalary, TAG_META } from './scoring'
import type { Role } from '../data/roles'

export type QuestionKind = 'behavioral' | 'technical' | 'role' | 'close'

export type InterviewQuestion = {
  id: string
  kind: QuestionKind
  question: string
  why: string
  scaffold: string[]
}

export type InterviewPack = {
  target: Role
  questions: InterviewQuestion[]
  salary: { floor: number; ask: number; line: string; note: string }
  story: { title: string; beats: string[] }
}

const KIND_ORDER: QuestionKind[] = ['behavioral', 'technical', 'role', 'close']

export const KIND_META: Record<QuestionKind, { label: string; blurb: string }> = {
  behavioral: { label: 'Behavioral', blurb: 'Proof from your own week. Answer with a story, not an opinion.' },
  technical: { label: 'Gap probe', blurb: 'The new skills the role names. Show how you learn, not that you already know.' },
  role: { label: 'The work', blurb: 'How the role actually runs. Answer in trade-offs and trade language.' },
  close: { label: 'Ask them', blurb: 'Questions that make you look like a peer, not an applicant.' }
}

function excerpt(text: string, limit = 90): string {
  return text.length > limit ? text.slice(0, limit - 1).trimEnd() + '…' : text
}

export function buildInterview(assessment: Assessment, match: AdjacentMatch): InterviewPack {
  const target = match.role
  const moatTasks = [...assessment.tasks].filter((task) => task.exposure <= 0.45).sort((a, b) => b.weight - a.weight).slice(0, 3)
  const exposed = [...assessment.tasks].filter((task) => task.exposure >= 0.6).sort((a, b) => b.weight - a.weight).slice(0, 2)
  const gaps = match.skillGaps.slice(0, 3)
  const shared = match.sharedSkills.slice(0, 3)
  const questions: InterviewQuestion[] = []

  for (const [index, task] of moatTasks.entries()) {
    questions.push({
      id: 'b' + index,
      kind: 'behavioral',
      question: 'Tell me about a time you handled ' + task.label.toLowerCase() + ' when the answer was not obvious.',
      why: 'This is a moat task: low exposure, high weight. It is the strongest proof you carry into ' + target.title + '.',
      scaffold: [
        'Situation: the stakes and who was affected.',
        'Constraint: time, money, or a person who could not be moved.',
        'Move: the call you made and the trade-off you accepted.',
        'Result: the outcome, in numbers if you have them.',
        'Mirror: what you would do differently, one line.'
      ]
    })
  }

  for (const [index, skill] of gaps.entries()) {
    questions.push({
      id: 't' + index,
      kind: 'technical',
      question: 'You have not done ' + skill + ' in this role yet. Walk me through the closest thing you have built and how you would close the gap in the first 60 days.',
      why: 'The gap is named in the target role. The interviewer is testing the learning loop, not the vocabulary.',
      scaffold: [
        'Nearest neighbor: the adjacent thing you have actually done.',
        'Transfer: the principle that carries over.',
        'Plan: the first project, the first feedback loop, the first measure.',
        'Honesty: name what you do not know without shrinking.'
      ]
    })
  }

  if (exposed[0]) {
    questions.push({
      id: 'r0',
      kind: 'role',
      question: 'Part of this role still looks like ' + exposed[0].label.toLowerCase() + '. How would you keep that work from eating the week?',
      why: 'It shows you understand the job below the title, and that you think in systems.',
      scaffold: [
        'Name the work and how often it actually happens.',
        'Propose the automation, template, or handoff.',
        'Name the guardrail that keeps quality up.',
        'Say what you would measure for the first month.'
      ]
    })
  }

  questions.push({
    id: 'r1',
    kind: 'role',
    question: 'What would you want to see in the first 30 days to believe this ' + target.title + ' hire is working?',
    why: 'A senior question. It moves the room from evaluating you to designing the job with you.',
    scaffold: [
      'One outcome the team would feel.',
      'One artifact you would produce.',
      'One relationship you would build.',
      'One risk you would surface early.'
    ]
  })

  questions.push({
    id: 'c0',
    kind: 'close',
    question: 'Ask: which decision in this role is hardest to reverse, and who owns it today?',
    why: 'Reveals the real power map and gives you language for the next interview.',
    scaffold: ['Listen for a name and a process.', 'Follow with: what makes that decision hard?']
  })
  questions.push({
    id: 'c1',
    kind: 'close',
    question: 'Ask: what does the team wish the last person in this role had done differently?',
    why: 'A respectful question that surfaces the actual success criteria.',
    scaffold: ['Write down the first sentence they say.', 'That sentence is the cover letter for the follow-up.']
  })

  const floor = Math.round(target.salary[0] / 1000) * 1000
  const ask = Math.round((target.salary[0] + (target.salary[1] - target.salary[0]) * 0.25) / 1000) * 1000
  const sharedLine = shared.length ? 'You already share ' + shared.join(' and ') + '.' : 'Your domain knowledge is the bridge.'
  const storyTask = moatTasks[0]
  const storyExposed = exposed[0]

  return {
    target,
    questions: KIND_ORDER.flatMap((kind) => questions.filter((question) => question.kind === kind)),
    salary: {
      floor,
      ask,
      line: 'Based on the range for ' + target.title + ' and the ' + (storyTask ? storyTask.label.toLowerCase() : 'work') + ' I already own, I am targeting ' + formatSalary([ask, target.salary[1]]) + '.',
      note: sharedLine + ' Lead with the proof, then the number.'
    },
    story: {
      title: 'The 90-second bridge story',
      beats: [
        'What I did before: ' + (storyTask ? excerpt(storyTask.label) : assessment.roleTitle) + '.',
        storyExposed ? 'What AI took: ' + excerpt(storyExposed.label) + ' — and what that freed up.' : 'What changed around me, in plain terms.',
        'What I kept: ' + (moatTasks[0] ? excerpt(moatTasks[0].label) : 'judgment, trust, and accountability') + '.',
        'What I built to move: the project in this plan and the proof it produced.',
        'What I want now: ' + target.title + ', because ' + match.why.replace(/[.]$/, '') + '.'
      ]
    }
  }
}

export function interviewMarkdown(pack: InterviewPack, assessment: Assessment): string {
  const lines: string[] = []
  lines.push('# Interview prep — ' + pack.target.title)
  lines.push('')
  lines.push('From ' + assessment.roleTitle + ' (exposure ' + assessment.score + '/100) to ' + pack.target.title + ' — a narrower, lower-exposure move.')
  lines.push('')
  lines.push('## Salary script')
  lines.push(pack.salary.line)
  lines.push('')
  lines.push(pack.salary.note)
  lines.push('')
  lines.push('## ' + pack.story.title)
  for (const beat of pack.story.beats) lines.push('- ' + beat)
  for (const kind of KIND_ORDER) {
    const group = pack.questions.filter((question) => question.kind === kind)
    if (!group.length) continue
    lines.push('')
    lines.push('## ' + KIND_META[kind].label)
    for (const question of group) {
      lines.push('')
      lines.push('**' + question.question + '**')
      lines.push('_' + question.why + '_')
      for (const step of question.scaffold) lines.push('- ' + step)
    }
  }
  lines.push('')
  lines.push('Built with Adjacent. Estimates only; the words are yours.')
  return lines.join('\n')
}
