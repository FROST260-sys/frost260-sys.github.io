import { useMemo, useState } from 'react'
import { families, roles, searchRoles, exposureLabel, exposureValue, type Role } from '../data/roles'
import { blankTask, clampExposure, customRole, formatSalary, makeAssessment, makeTasks, roleExposure, scoreTasks, TAG_META, type AssessmentTask } from '../lib/scoring'
import { mergeAssessment, touchStreak } from '../lib/storage'
import type { ViewProps } from '../lib/view-types'

const yearOptions = ['0–1', '1–3', '3–5', '5–10', '10+']
const workOptions = ['Remote', 'Hybrid', 'On-site']

export function Wizard({ state, setState, navigate, notify }: ViewProps) {
  const [step, setStep] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Role | null>(null)
  const [isCustom, setIsCustom] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [customTitle, setCustomTitle] = useState('')
  const [customFamily, setCustomFamily] = useState(families[0])
  const [years, setYears] = useState('3–5')
  const [location, setLocation] = useState('')
  const [workType, setWorkType] = useState('Hybrid')
  const [tasks, setTasks] = useState<AssessmentTask[]>([])

  const results = useMemo(() => searchRoles(query, query ? 12 : 8), [query])
  const scored = useMemo(() => scoreTasks(tasks), [tasks])
  const selectedExposure = selected ? roleExposure(selected) : 0
  const weeks = Math.max(1, Math.round(scored.hours / 4))
  const totalWeight = tasks.reduce((sum, task) => sum + task.weight, 0) || 1

  function choose(role: Role) {
    setSelected(role)
    setIsCustom(role.id === 'custom')
    setTasks(makeTasks(role.tasks))
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function chooseCustom() {
    const title = customTitle.trim() || query.trim() || 'My role'
    const role = customRole(title, customFamily)
    choose(role)
  }

  function setExposure(taskId: string, value: number) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, exposure: clampExposure(value) } : task))
  }

  function setWeight(taskId: string, weight: number) {
    const next = Math.min(5, Math.max(1, Math.round(weight))) as 1 | 2 | 3 | 4 | 5
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, weight: next } : task))
  }

  function setLabel(taskId: string, label: string) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, label: label.slice(0, 90) } : task))
  }

  function setTag(taskId: string, tag: AssessmentTask['tag']) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, tag } : task))
  }

  function addTask() {
    setTasks((current) => [...current, blankTask(current.length + 1)])
  }

  function removeTask(taskId: string) {
    setTasks((current) => current.length > 1 ? current.filter((task) => task.id !== taskId) : current)
  }

  function resetRatings() {
    setTasks((current) => current.map((task) => ({ ...task, exposure: task.defaultExposure })))
  }

  function finish() {
    if (!selected || !tasks.length) return
    const assessment = makeAssessment({ role: selected, roleTitle: selected.title, years, location, workType, tasks })
    setState((current) => touchStreak(mergeAssessment(current, assessment)))
    notify(state.history.length ? 'Scored. Your history now shows the delta.' : 'Score ready. The drivers and the moat are next.')
    navigate('score')
  }

  return (
    <div className="wizard-shell">
      <div className="wizard-head">
        <button className="text-button" onClick={() => { if (step === 0) navigate('landing'); else setStep(step - 1) }}><span aria-hidden="true">←</span> Back</button>
        <div className="wizard-progress" aria-label={'Step ' + (step + 1) + ' of 3'}>
          {['Role', 'Tasks', 'Review'].map((label, index) => (
            <div className={'wizard-step ' + (index === step ? 'active ' : '') + (index < step ? 'done' : '')} key={label}>
              <span>{index < step ? '✓' : index + 1}</span>
              <b>{label}</b>
            </div>
          ))}
        </div>
        <span className="wizard-time">{step === 0 ? 'Pick one' : step === 1 ? 'Mark the work' : 'One last look'}</span>
      </div>

      {step === 0 ? (
        <section className="wizard-panel">
          <p className="eyebrow">Step 1 · the work</p>
          <h1>What do you actually do?</h1>
          <p className="wizard-lede">{roles.length} roles, or build your own task list. The title is only the starting point — you will mark the tasks next.</p>
          <label className="search-field">
            <span className="sr-only">Search roles</span>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.7" /><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your role, e.g. nurse, analyst, electrician" autoFocus />
          </label>
          <div className="chip-row" aria-label="Filter by family">
            <button className={'chip ' + (!query ? 'active' : '')} onClick={() => setQuery('')}>All</button>
            {families.slice(0, 10).map((family) => (
              <button className={'chip ' + (query === family ? 'active' : '')} key={family} onClick={() => setQuery(family)}>{family}</button>
            ))}
          </div>
          <div className="role-results">
            {results.map((role) => (
              <button className="role-option" key={role.id} onClick={() => choose(role)}>
                <span className="role-option-main">
                  <strong>{role.title}</strong>
                  <small>{role.family} · {formatSalary(role.salary)} · {role.demand}</small>
                </span>
                <span className={'role-exposure ' + (roleExposure(role) >= 60 ? 'high' : roleExposure(role) >= 40 ? 'mid' : 'low')}>{roleExposure(role)}</span>
              </button>
            ))}
            {!results.length ? <p className="empty-note">No exact match. Build a custom task list below — it works the same way.</p> : null}
          </div>
          {!customOpen ? (
            <button className="custom-toggle" onClick={() => setCustomOpen(true)}>
              <span aria-hidden="true">+</span> My role is not here. Build a custom task list.
            </button>
          ) : (
            <div className="custom-form">
              <div className="field-row">
                <label className="field"><span>Your role title</span><input value={customTitle} onChange={(event) => setCustomTitle(event.target.value)} placeholder="e.g. program manager" /></label>
                <label className="field"><span>Closest family</span><select value={customFamily} onChange={(event) => setCustomFamily(event.target.value)}>{families.map((family) => <option key={family}>{family}</option>)}</select></label>
              </div>
              <button className="button primary small" onClick={chooseCustom}>Use this role <span aria-hidden="true">→</span></button>
            </div>
          )}
          <p className="wizard-note">Prefer a direct route? Pick the closest role and edit the task list. The score is yours, not the label's.</p>
        </section>
      ) : null}

      {step === 1 && selected ? (
        <section className="wizard-panel">
          <p className="eyebrow">Step 2 · the tasks</p>
          <div className="wizard-title-row">
            <div>
              <h1>Mark the work, not the title.</h1>
              <p className="wizard-lede">{selected.title} · {selected.family} {isCustom ? '· custom list' : '· ' + selectedExposure + ' baseline'} · edit anything</p>
            </div>
            <div className="live-score" aria-live="polite">
              <span>Live score</span>
              <strong className={scored.score >= 60 ? 'high' : scored.score >= 40 ? 'mid' : 'low'}>{scored.score}</strong>
              <small>{scored.band} · about {scored.hours}h/week</small>
            </div>
          </div>

          <div className="context-grid">
            <label className="field"><span>Years in the work</span><select value={years} onChange={(event) => setYears(event.target.value)}>{yearOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
            <label className="field"><span>Work setup</span><select value={workType} onChange={(event) => setWorkType(event.target.value)}>{workOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
            <label className="field"><span>City or region <em>optional</em></span><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Context only, never sent" /></label>
          </div>

          <div className="task-list">
            {tasks.map((task, index) => (
              <article className="task-card" key={task.id}>
                <div className="task-head">
                  <div className="task-title-wrap">
                    <input
                      className="task-title-input"
                      value={task.label}
                      onChange={(event) => setLabel(task.id, event.target.value)}
                      aria-label={'Task ' + (index + 1) + ' name'}
                    />
                    <p>{task.why}</p>
                  </div>
                  <div className="task-tools">
                    <span className="weight-badge">Weight {task.weight}</span>
                    <button className="icon-button small" onClick={() => removeTask(task.id)} aria-label={'Remove ' + task.label} disabled={tasks.length <= 1}>×</button>
                  </div>
                </div>
                <div className="task-controls">
                  <div className="segmented" role="group" aria-label={'Exposure for ' + task.label}>
                    {(['Mostly me', 'Mixed', 'Mostly AI'] as const).map((label) => (
                      <button
                        key={label}
                        className={exposureLabel(task.exposure) === label ? 'active ' + (label === 'Mostly me' ? 'me' : label === 'Mixed' ? 'mixed' : 'ai') : ''}
                        aria-pressed={exposureLabel(task.exposure) === label}
                        onClick={() => setExposure(task.id, exposureValue(label))}
                      >{label}</button>
                    ))}
                  </div>
                  <div className="micro-controls">
                    <label className="micro">
                      <span>Weight</span>
                      <input type="range" min={1} max={5} step={1} value={task.weight} onChange={(event) => setWeight(task.id, Number(event.target.value))} aria-label={'Weight for ' + task.label} />
                    </label>
                    <label className="micro">
                      <span>Tag</span>
                      <select value={task.tag} onChange={(event) => setTag(task.id, event.target.value as AssessmentTask['tag'])} aria-label={'Tag for ' + task.label}>
                        {(Object.keys(TAG_META) as AssessmentTask['tag'][]).map((tag) => <option key={tag} value={tag}>{TAG_META[tag].label}</option>)}
                      </select>
                    </label>
                    <span className="task-hours">{Math.round(task.weight / totalWeight * 38)}h/wk</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button className="add-task" onClick={addTask}><span aria-hidden="true">+</span> Add a task that is actually in your week</button>

          <div className="wizard-actions">
            <button className="text-button" onClick={resetRatings}>Reset the ratings</button>
            <button className="button primary" onClick={() => setStep(2)}>Review my score <span aria-hidden="true">→</span></button>
          </div>
        </section>
      ) : null}

      {step === 2 && selected ? (
        <section className="wizard-panel review-panel">
          <p className="eyebrow">Step 3 · the review</p>
          <h1>Here is the read.</h1>
          <p className="wizard-lede">Check the inputs before the score. You can go back and change any rating, weight, or tag.</p>
          <div className="review-grid">
            <div className="review-score">
              <span>Your score</span>
              <strong className={scored.score >= 60 ? 'high' : scored.score >= 40 ? 'mid' : 'low'}>{scored.score}</strong>
              <b>{scored.band} exposure</b>
              <small>{scored.confidence} confidence · {tasks.length} tasks · ~{scored.hours}h/week exposed</small>
            </div>
            <div className="review-details">
              <div><span>Role</span><strong>{selected.title}</strong></div>
              <div><span>Family</span><strong>{selected.family}</strong></div>
              <div><span>Experience</span><strong>{years} years</strong></div>
              <div><span>Setup</span><strong>{workType}</strong></div>
              {location ? <div><span>Location</span><strong>{location}</strong></div> : null}
              <div><span>Roughly</span><strong>{weeks} task-hours a week at risk</strong></div>
            </div>
          </div>
          <div className="review-tasks">
            {tasks.map((task) => (
              <div className="review-task" key={task.id}>
                <span>{task.label}<em className={'tag tag-' + task.tag}>{TAG_META[task.tag].short}</em></span>
                <b className={exposureLabel(task.exposure) === 'Mostly AI' ? 'high' : exposureLabel(task.exposure) === 'Mixed' ? 'mid' : 'low'}>{exposureLabel(task.exposure)} · w{task.weight}</b>
              </div>
            ))}
          </div>
          <div className="wizard-actions">
            <button className="text-button" onClick={() => setStep(1)}>Change a rating</button>
            <button className="button primary" onClick={finish}>Get my score <span aria-hidden="true">→</span></button>
          </div>
          <p className="wizard-note">An exposure estimate, not a prediction about you. The method and limits are one tap away.</p>
        </section>
      ) : null}
    </div>
  )
}
