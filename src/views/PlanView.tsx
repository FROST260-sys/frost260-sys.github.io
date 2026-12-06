import { AdSlot } from '../components/AdSlot'
import { roleById } from '../data/roles'
import { buildPlan, MODE_META, nextPlanTask, planKey, planLoad, planProgress, type PlanMode } from '../lib/plan'
import { demandLabel, formatSalary, matchAdjacent } from '../lib/scoring'
import { buildReportHtml } from '../lib/report'
import { saveTextFile } from '../lib/share'
import type { ViewProps } from '../lib/view-types'

export function PlanView({ state, setState, navigate, openModal, notify, consent }: ViewProps) {
  const assessment = state.assessment
  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No plan yet</p>
        <h1>Start with a score.</h1>
        <p>The plan is built from your exposure and the role you choose.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const matches = matchAdjacent(assessment, 3)
  const target = roleById.get(state.selectedAdjacent ?? '') ?? matches[0]?.role ?? null
  if (!target) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No target yet</p>
        <h1>Pick an adjacent move.</h1>
        <p>Three roles are ranked from your score. Choose one and the plan builds itself.</p>
        <button className="button primary" onClick={() => navigate('roles')}>See the moves <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const settings = state.settings
  const plan = buildPlan(assessment, target, settings)
  const progress = planProgress(plan, state.progress, target.id)
  const load = planLoad(plan)
  const overloaded = load.perWeek > settings.hoursPerWeek
  const next = nextPlanTask(plan, state.progress, target.id)
  const match = matches.find((item) => item.role.id === target.id)

  function toggle(weekId: string, taskId: string) {
    const key = planKey(target.id, weekId, taskId)
    setState((current) => ({ ...current, progress: { ...current.progress, [key]: !current.progress[key] } }))
  }

  function setMode(mode: PlanMode) {
    setState((current) => ({ ...current, settings: { ...current.settings, mode } }))
  }

  function setHours(hours: number) {
    setState((current) => ({ ...current, settings: { ...current.settings, hoursPerWeek: hours } }))
  }

  function reportHtml(): string {
    return buildReportHtml({ state, assessment: assessment!, matches, plan, target })
  }

  function printReport() {
    if (!state.pro) { openModal('pro'); return }
    const html = reportHtml()
    const win = window.open('', '_blank')
    if (!win) { notify('Popup blocked. Use Download report instead.'); return }
    win.document.write(html)
    win.document.close()
    win.focus()
    notify('Report open. Use the print dialog to save it as PDF.')
  }

  async function downloadReport() {
    if (!state.pro) { openModal('pro'); return }
    const result = await saveTextFile('adjacent-report.html', reportHtml())
    notify(result === 'saved' ? 'Report saved.' : result === 'shared' ? 'Report ready to share or save.' : 'Report downloaded.')
  }

  return (
    <div className="plan-page">
      <div className="page-head plan-head">
        <div>
          <p className="eyebrow">30-day move</p>
          <h1>{assessment.roleTitle} <span className="arrow-muted">→</span> {target.title}</h1>
          <p className="page-lede">A narrow, proof-first plan. Three tasks a week, one artifact a week, one live conversation a week. Sized to the hours you actually have.</p>
        </div>
        <div className="plan-head-actions">
          <button className="button ghost small" onClick={() => navigate('roles')}>Change move</button>
          <button className="button ghost small" onClick={() => openModal('share')}>Share</button>
          {state.pro ? <button className="button ghost small" onClick={downloadReport}>Download report</button> : null}
          <button className="button primary small" onClick={state.pro ? printReport : downloadReport}>{state.pro ? 'Print / PDF' : 'Unlock the report'}</button>
        </div>
      </div>

      <div className="plan-toolbar panel">
        <div className="mode-picker" role="group" aria-label="Plan pace">
          {(Object.keys(MODE_META) as PlanMode[]).map((mode) => (
            <button key={mode} className={settings.mode === mode ? 'active' : ''} onClick={() => setMode(mode)}>
              <strong>{MODE_META[mode].label}</strong>
              <small>{MODE_META[mode].blurb.split('.')[0]}.</small>
            </button>
          ))}
        </div>
        <div className="hours-picker">
          <label htmlFor="hours">Hours per week</label>
          <input id="hours" type="range" min={3} max={20} step={1} value={settings.hoursPerWeek} onChange={(event) => setHours(Number(event.target.value))} />
          <output>{settings.hoursPerWeek}h</output>
          <span className={overloaded ? 'load-warn' : 'load-ok'}>
            Plan asks for {load.perWeek}h/week {overloaded ? '· trim with Sprint' : '· fits'}
          </span>
        </div>
      </div>

      <div className="plan-summary">
        <div className="plan-progress-block">
          <div className="plan-progress-top"><span>Plan progress</span><strong>{progress.done} / {progress.total}</strong></div>
          <div className="bar-track big"><i className="lime" style={{ width: Math.max(2, progress.percent) + '%' }} /></div>
          <p>{progress.percent}% complete · {load.hours} hours total · progress stays on this device.</p>
          {next ? (
            <div className="plan-next">
              <span className="ad-label">Next action</span>
              <strong>{next.task.label}</strong>
              <p>{next.task.detail}</p>
              <button className="button primary small" onClick={() => { toggle(next.week.id, next.task.id); notify('Checked. The next one is waiting.') }}>Mark done <span aria-hidden="true">✓</span></button>
            </div>
          ) : (
            <div className="plan-next complete"><span className="ad-label">Plan complete</span><strong>All four weeks are checked.</strong><p>Now the work is follow-up. Keep the applications warm and the proof visible.</p></div>
          )}
        </div>
        <div className="plan-facts">
          <div><span>Target exposure</span><strong>{match ? match.exposure : '—'}<small>/100</small></strong></div>
          <div><span>Salary range</span><strong>{formatSalary(target.salary)}</strong></div>
          <div><span>Demand</span><strong className={target.demand}>{demandLabel(target.demand)}</strong></div>
        </div>
      </div>

      <div className="week-list">
        {plan.map((week, index) => {
          const weekKeys = week.tasks.map((task) => planKey(target.id, week.id, task.id))
          const weekDone = weekKeys.filter((key) => state.progress[key]).length
          const minutes = week.tasks.reduce((sum, task) => sum + task.minutes, 0)
          return (
            <article className="week-card" key={week.id}>
              <div className="week-head">
                <div className="week-number">0{index + 1}</div>
                <div>
                  <p className="ad-label">Week {index + 1} · {Math.round(minutes / 6) / 10}h</p>
                  <h2>{week.title}</h2>
                  <p>{week.outcome}</p>
                </div>
                <span className="week-count">{weekDone}/{week.tasks.length}</span>
              </div>
              <div className="week-tasks">
                {week.tasks.map((task) => {
                  const key = planKey(target.id, week.id, task.id)
                  const done = Boolean(state.progress[key])
                  return (
                    <label className={'plan-task ' + (done ? 'done ' : '') + 'kind-' + task.kind} key={task.id}>
                      <input type="checkbox" checked={done} onChange={() => toggle(week.id, task.id)} />
                      <span className="check-box" aria-hidden="true">{done ? '✓' : ''}</span>
                      <span className="plan-task-copy">
                        <strong>{task.label}<em className="kind">{task.kind}</em></strong>
                        <small>{task.detail}</small>
                      </span>
                      <span className="minutes">{task.minutes} min</span>
                    </label>
                  )
                })}
              </div>
              <div className="week-foot">
                <div><span className="ad-label">Artifact</span><p>{week.artifact}</p></div>
                <div><span className="ad-label">Outreach</span><p>{week.outreach}</p></div>
              </div>
            </article>
          )
        })}
      </div>

      <section className="note-panel">
        <p className="eyebrow">Keep the receipts</p>
        <h2>Proof beats a promise.</h2>
        <p>Every week produces something a hiring manager can see: a gap map, a portfolio piece, an application kit, a set of interview notes. The tracker holds the rest.</p>
        <div className="note-actions">
          <button className="button primary small" onClick={() => navigate('tracker')}>Open my tracker <span aria-hidden="true">→</span></button>
          <button className="text-button" onClick={() => navigate('simulator')}>Run a what-if first</button>
        </div>
      </section>

      <AdSlot consent={consent} pro={state.pro} placement="plan" onExplore={() => openModal('method')} />
    </div>
  )
}
