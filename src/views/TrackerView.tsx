import { useMemo, useState } from 'react'
import { AdSlot } from '../components/AdSlot'
import { roleById } from '../data/roles'
import { buildPlan, nextPlanTask, planKey, planProgress } from '../lib/plan'
import { formatSalary, matchAdjacent } from '../lib/scoring'
import { readiness, readinessTone } from '../lib/readiness'
import { exportState, makeTrackerItem, parseState, type TrackedItem, type TrackedStatus } from '../lib/storage'
import { saveTextFile } from '../lib/share'
import type { ViewProps } from '../lib/view-types'

const statuses: TrackedStatus[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed']

export function TrackerView({ state, setState, navigate, openModal, notify, consent }: ViewProps) {
  const assessment = state.assessment
  const matches = useMemo(() => assessment ? matchAdjacent(assessment, 3) : [], [assessment])
  const target = roleById.get(state.selectedAdjacent ?? '') ?? matches[0]?.role ?? null
  const plan = assessment && target ? buildPlan(assessment, target, state.settings) : []
  const progress = target ? planProgress(plan, state.progress, target.id) : { done: 0, total: 0, percent: 0 }
  const next = target ? nextPlanTask(plan, state.progress, target.id) : null
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [filter, setFilter] = useState<'all' | TrackedStatus>('all')

  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No tracker yet</p>
        <h1>One score. One move. One trail.</h1>
        <p>Your plan progress and applications live here, on this device.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  function addApplication() {
    if (!company.trim() || !role.trim()) { notify('Add a company and a role first.'); return }
    setState((current) => ({ ...current, tracker: [makeTrackerItem(company, role), ...current.tracker].slice(0, 200) }))
    setCompany('')
    setRole('')
    notify('Application saved. The trail is the point.')
  }

  function updateStatus(id: string, status: TrackedStatus) {
    setState((current) => ({ ...current, tracker: current.tracker.map((item) => item.id === id ? { ...item, status } : item) }))
  }

  function removeItem(id: string) {
    setState((current) => ({ ...current, tracker: current.tracker.filter((item) => item.id !== id) }))
  }

  async function backup() {
    const result = await saveTextFile('adjacent-backup.json', exportState(state))
    notify(result === 'saved' ? 'Backup saved.' : result === 'shared' ? 'Backup ready to share or save.' : 'Backup downloaded.')
  }

  async function restore(file: File) {
    const raw = await file.text()
    const parsed = parseState(raw)
    if (!parsed) { notify('That file is not a valid Adjacent backup.'); return }
    setState(parsed)
    notify('Backup restored.')
  }

  const visible = filter === 'all' ? state.tracker : state.tracker.filter((item) => item.status === filter)
  const inMotion = state.tracker.filter((item) => item.status === 'Interview' || item.status === 'Offer').length
  const history = state.history.slice(0, 6)
  const read = readiness({ state, assessment, target: matches.find((item) => item.role.id === target?.id) ?? null, plan })

  return (
    <div className="tracker-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Your trail</p>
          <h1>Progress you can see.</h1>
          <p className="page-lede">The plan, the applications, and the proof. Nothing leaves this device unless you export it.</p>
        </div>
        <div className="plan-head-actions">
          <button className="button ghost small" onClick={backup}>Export backup</button>
          <label className="button ghost small file-button">Import<input type="file" accept="application/json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void restore(file); event.target.value = '' }} /></label>
          <button className="button ghost small" aria-pressed={state.settings.reduceMotion} onClick={() => setState((current) => ({ ...current, settings: { ...current.settings, reduceMotion: !current.settings.reduceMotion } }))}>{state.settings.reduceMotion ? 'Motion off' : 'Motion on'}</button>
          <button className="text-button danger" onClick={() => openModal('reset')}>Start over</button>
        </div>
      </div>

      <div className="tracker-stats">
        <div><span>Streak</span><strong>{state.streak.days}<small> days</small></strong><small>{state.streak.days ? 'Keep the bench warm.' : 'First check-in today.'}</small></div>
        <div><span>Plan progress</span><strong>{progress.percent}%</strong><small>{progress.done} of {progress.total} tasks</small></div>
        <div><span>Applications</span><strong>{state.tracker.length}</strong><small>{inMotion} in motion</small></div>
        <div><span>Target</span><strong className="text-small">{target ? target.title : 'Pick a move'}</strong><small>{target ? formatSalary(target.salary) : 'No target selected'}</small></div>
      </div>

      <section className={'readiness-panel ' + readinessTone(read.score)}>
        <div className="readiness-score">
          <span className="ad-label">Readiness</span>
          <strong>{read.score}</strong>
          <em>{read.band}</em>
        </div>
        <div className="readiness-body">
          <div className="readiness-bars">
            {read.parts.map((part) => (
              <div className="readiness-row" key={part.id}>
                <span>{part.label}</span>
                <div className="bar-track"><i className={readinessTone(read.score)} style={{ width: Math.max(2, (part.points / part.max) * 100) + '%' }} /></div>
                <b>{part.points}/{part.max}</b>
              </div>
            ))}
          </div>
          <p className="readiness-next">{read.next}</p>
        </div>
      </section>

      {target ? (
        <div className="tracker-grid">
          <section className="panel tracker-plan">
            <div className="panel-head">
              <div><p className="eyebrow">The plan</p><h2>{target.title}</h2></div>
              <button className="text-button" onClick={() => navigate('plan')}>Open plan <span aria-hidden="true">→</span></button>
            </div>
            {next ? (
              <div className="next-action">
                <span className="ad-label">Next action · {next.week.title}</span>
                <strong>{next.task.label}</strong>
                <p>{next.task.detail}</p>
                <button className="button primary small" onClick={() => {
                  const key = planKey(target.id, next.week.id, next.task.id)
                  setState((current) => ({ ...current, progress: { ...current.progress, [key]: true } }))
                  notify('Marked done. Next one is waiting.')
                }}>Mark done <span aria-hidden="true">✓</span></button>
              </div>
            ) : (
              <div className="next-action complete"><span className="ad-label">Plan complete</span><strong>All four weeks are checked.</strong><p>Now the work is follow-up. Keep the applications warm and the proof visible.</p></div>
            )}
            <div className="tracker-weeks">
              {plan.map((week, index) => {
                const keys = week.tasks.map((task) => planKey(target.id, week.id, task.id))
                const done = keys.filter((key) => state.progress[key]).length
                return (
                  <div className="tracker-week" key={week.id}>
                    <span className="tracker-week-number">0{index + 1}</span>
                    <div><strong>{week.title}</strong><small>{done}/{week.tasks.length} tasks · {week.artifact.split(':')[0]}</small></div>
                    <div className="bar-track"><i className="lime" style={{ width: (week.tasks.length ? (done / week.tasks.length) * 100 : 0) + '%' }} /></div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="panel tracker-apps">
            <div className="panel-head">
              <div><p className="eyebrow">Applications</p><h2>The live list</h2></div>
              <span className="panel-note">{state.tracker.length} saved</span>
            </div>
            <div className="app-form">
              <label className="field"><span>Company</span><input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Where" /></label>
              <label className="field"><span>Role</span><input value={role} onChange={(event) => setRole(event.target.value)} placeholder="What" /></label>
              <button className="button primary small" onClick={addApplication}>Add</button>
            </div>
            <div className="filter-row" role="group" aria-label="Filter applications">
              <button className={'chip ' + (filter === 'all' ? 'active' : '')} onClick={() => setFilter('all')}>All</button>
              {statuses.map((status) => (
                <button key={status} className={'chip ' + (filter === status ? 'active' : '')} onClick={() => setFilter(status)}>{status}</button>
              ))}
            </div>
            <div className="app-list">
              {visible.map((item) => (
                <div className="app-row" key={item.id}>
                  <div><strong>{item.company}</strong><small>{item.role}</small></div>
                  <select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value as TrackedStatus)} aria-label={'Status for ' + item.company}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <button className="icon-button small" onClick={() => removeItem(item.id)} aria-label={'Remove ' + item.company}>×</button>
                </div>
              ))}
              {!visible.length ? <p className="empty-note">No applications at this filter. Add one above; the list is your memory.</p> : null}
            </div>
          </section>
        </div>
      ) : (
        <section className="note-panel">
          <h2>Pick a target first.</h2>
          <p>The tracker needs a move. Choose one of your three adjacent roles and the plan shows up here.</p>
          <button className="button primary" onClick={() => navigate('roles')}>See the moves <span aria-hidden="true">→</span></button>
        </section>
      )}

      {history.length > 1 ? (
        <section className="panel history-panel">
          <div className="panel-head">
            <div><p className="eyebrow">History</p><h2>Every score you kept</h2></div>
            <span className="panel-note">Local only · last {history.length}</span>
          </div>
          <div className="history-list">
            {history.map((item) => (
              <div className="history-row" key={item.id}>
                <div><strong>{item.roleTitle}</strong><small>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small></div>
                <span className={'history-score ' + item.band.toLowerCase()}>{item.score}</span>
                <span className="muted">{item.band}</span>
              </div>
            ))}
          </div>
          <button className="text-button" onClick={() => openModal('history')}>See the full trail <span aria-hidden="true">→</span></button>
        </section>
      ) : null}

      <AdSlot consent={consent} pro={state.pro} placement="tracker" onExplore={() => openModal('method')} />
    </div>
  )
}
