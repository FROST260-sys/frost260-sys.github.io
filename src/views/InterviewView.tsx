import { useMemo, useState } from 'react'
import { roleById } from '../data/roles'
import { KIND_META, buildInterview, interviewMarkdown, type QuestionKind } from '../lib/interview'
import { copyText, saveTextFile } from '../lib/share'
import { formatSalary, matchAdjacent } from '../lib/scoring'
import { AdSlot } from '../components/AdSlot'
import type { ViewProps } from '../lib/view-types'

const kinds: QuestionKind[] = ['behavioral', 'technical', 'role', 'close']

export function InterviewView({ state, navigate, notify, openModal, consent }: ViewProps) {
  const assessment = state.assessment
  const matches = useMemo(() => assessment ? matchAdjacent(assessment, 3) : [], [assessment])
  const [targetId, setTargetId] = useState<string | null>(state.selectedAdjacent)
  const [filter, setFilter] = useState<'all' | QuestionKind>('all')

  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No interview yet</p>
        <h1>Prep starts with a target.</h1>
        <p>Score your work, pick an adjacent move, and the questions build from your own tasks and gaps.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const target = roleById.get(targetId ?? '') ?? matches[0]?.role ?? null
  const match = matches.find((item) => item.role.id === target?.id) ?? matches[0] ?? null

  if (!target || !match) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No match yet</p>
        <h1>Pick a move first.</h1>
        <p>Three adjacent roles are ranked from your score. Choose one and the interview pack builds around it.</p>
        <button className="button primary" onClick={() => navigate('roles')}>See the moves <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const scored = assessment
  const pack = buildInterview(scored, match)
  const visible = filter === 'all' ? pack.questions : pack.questions.filter((question) => question.kind === filter)

  async function copyPack() {
    const ok = await copyText(interviewMarkdown(pack, scored))
    notify(ok ? 'Interview pack copied. Paste it into your notes.' : 'Copy is unavailable. Download the pack instead.')
  }

  async function downloadPack() {
    const result = await saveTextFile('adjacent-interview-' + target.id + '.md', interviewMarkdown(pack, scored))
    notify(result === 'saved' ? 'Interview pack saved.' : result === 'shared' ? 'Interview pack ready to share.' : 'Interview pack downloaded.')
  }

  return (
    <div className="interview-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Interview prep · {target.family}</p>
          <h1>Walk in with their questions already answered.</h1>
          <p className="page-lede">Built from the tasks that protect you, the gaps the role names, and the salary band. {pack.questions.length} questions, each with a scaffold you can fill in ten minutes.</p>
        </div>
        <div className="plan-head-actions">
          <button className="button ghost small" onClick={copyPack}>Copy pack</button>
          <button className="button primary small" onClick={downloadPack}>Download .md</button>
        </div>
      </div>

      <div className="target-picker" role="group" aria-label="Interview target">
        {matches.map((item) => (
          <button
            key={item.role.id}
            className={'target-chip ' + (item.role.id === target.id ? 'active' : '')}
            onClick={() => { setTargetId(item.role.id); notify('Pack rebuilt for ' + item.role.title + '.') }}
          >
            <strong>{item.role.title}</strong>
            <small>{item.match}% match · {item.exposure} exposure</small>
          </button>
        ))}
      </div>

      <div className="interview-grid">
        <section className="panel story-panel">
          <div className="panel-head"><div><p className="eyebrow">The story</p><h2>{pack.story.title}</h2></div><span className="panel-note">Say it in 90 seconds</span></div>
          <ol className="story-beats">
            {pack.story.beats.map((beat, index) => <li key={index}><span>0{index + 1}</span><p>{beat}</p></li>)}
          </ol>
          <div className="salary-box">
            <span className="ad-label">Salary script</span>
            <p className="salary-line">“{pack.salary.line}”</p>
            <p className="modal-note">Floor {formatSalary([pack.salary.floor, pack.salary.ask])} · ask {formatSalary([pack.salary.ask, target.salary[1]])}. {pack.salary.note}</p>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><div><p className="eyebrow">The questions</p><h2>What they will ask</h2></div><span className="panel-note">{visible.length} shown</span></div>
          <div className="filter-row" role="group" aria-label="Question kind">
            <button className={'chip ' + (filter === 'all' ? 'active' : '')} onClick={() => setFilter('all')}>All {pack.questions.length}</button>
            {kinds.map((kind) => (
              <button key={kind} className={'chip ' + (filter === kind ? 'active' : '')} onClick={() => setFilter(kind)}>{KIND_META[kind].label}</button>
            ))}
          </div>
          <div className="question-list">
            {visible.map((question) => (
              <details className={'question-card kind-' + question.kind} key={question.id}>
                <summary>
                  <span className={'q-kind tag-' + question.kind}>{KIND_META[question.kind].label}</span>
                  <strong>{question.question}</strong>
                  <span className="q-open" aria-hidden="true">+</span>
                </summary>
                <p className="q-why">{question.why}</p>
                <ul className="q-scaffold">
                  {question.scaffold.map((step) => <li key={step}>{step}</li>)}
                </ul>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section className="note-panel">
        <p className="eyebrow">The follow-up</p>
        <h2>The note that keeps the door open.</h2>
        <p>Within 24 hours: name one specific thing you heard, connect it to the proof you showed, and ask the one question you did not get to. Two paragraphs. No template smell.</p>
        <div className="note-actions">
          <button className="button primary small" onClick={() => navigate('tracker')}>Log the application <span aria-hidden="true">→</span></button>
          <button className="text-button" onClick={() => navigate('plan')}>Back to the plan</button>
        </div>
      </section>

      <AdSlot consent={consent} pro={state.pro} placement="interview" onExplore={() => openModal('method')} />
    </div>
  )
}
