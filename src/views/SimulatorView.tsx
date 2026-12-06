import { useMemo, useState } from 'react'
import { ScoreDial } from '../components/ScoreDial'
import { clampExposure, safeMove, scoreTasks, TAG_META, topQuickWins, type AssessmentTask, type Scenario } from '../lib/scoring'
import { AdSlot } from '../components/AdSlot'
import type { ViewProps } from '../lib/view-types'

function scenarioId(): string {
  return 'sc-' + Date.now().toString(36)
}

export function SimulatorView({ state, setState, navigate, notify, openModal, consent }: ViewProps) {
  const assessment = state.assessment
  const [tasks, setTasks] = useState<AssessmentTask[]>(() => assessment ? assessment.tasks.map((task) => ({ ...task })) : [])
  const [label, setLabel] = useState('')
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null)

  const scored = useMemo(() => scoreTasks(tasks), [tasks])
  const quick = useMemo(() => topQuickWins(tasks, 3), [tasks])
  const saved = state.scenarios
  const comparison = saved.find((item) => item.id === selectedScenario) ?? null

  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No baseline yet</p>
        <h1>The what-if needs a starting point.</h1>
        <p>Score your work first. Then move the sliders and watch what changes.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  function setExposure(id: string, value: number) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, exposure: clampExposure(value) } : task))
  }

  function setWeight(id: string, value: number) {
    const weight = Math.min(5, Math.max(1, Math.round(value))) as 1 | 2 | 3 | 4 | 5
    setTasks((current) => current.map((task) => task.id === id ? { ...task, weight } : task))
  }

  function reset() {
    setTasks(assessment ? assessment.tasks.map((task) => ({ ...task })) : [])
    setSelectedScenario(null)
  }

  function saveScenario() {
    const name = label.trim() || 'Scenario ' + (saved.length + 1)
    const scenario: Scenario = {
      id: scenarioId(),
      label: name.slice(0, 48),
      createdAt: new Date().toISOString(),
      tasks: tasks.map((task) => ({ ...task })),
      score: scored.score,
      band: scored.band
    }
    setState((current) => ({ ...current, scenarios: [scenario, ...current.scenarios].slice(0, 12) }))
    setLabel('')
    setSelectedScenario(scenario.id)
    notify('Scenario saved. Compare it against the baseline below.')
  }

  function applySafeMove() {
    const move = safeMove(tasks)
    if (!move.changes.length) { notify('Already at the floor. Nothing left to cut.'); return }
    setTasks((current) => current.map((task) => {
      const change = move.changes.find((item) => item.id === task.id)
      return change ? { ...task, exposure: change.to } : task
    }))
    notify('Cut the top ' + move.changes.length + ' exposed task' + (move.changes.length > 1 ? 's' : '') + '. New score: ' + move.target + '.')
  }

  function deleteScenario(id: string) {
    setState((current) => ({ ...current, scenarios: current.scenarios.filter((item) => item.id !== id) }))
    if (selectedScenario === id) setSelectedScenario(null)
  }

  const delta = scored.score - assessment.score

  return (
    <div className="sim-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">What-if simulator</p>
          <h1>Move the work. Watch the score.</h1>
          <p className="page-lede">This is not the future. It is a set of decisions you control: what to automate, what to keep, and what to stop pretending is safe.</p>
        </div>
        <div className="plan-head-actions">
          <button className="button ghost small" onClick={reset}>Reset to baseline</button>
          <button className="button primary small" onClick={applySafeMove}>Show me a safer mix</button>
        </div>
      </div>

      <div className="sim-grid">
        <section className="panel sim-controls">
          <div className="panel-head">
            <div><p className="eyebrow">The levers</p><h2>Your task mix</h2></div>
            <span className="panel-note">{tasks.length} tasks</span>
          </div>
          <div className="sim-list">
            {tasks.map((task) => (
              <div className="sim-row" key={task.id}>
                <div className="sim-row-head">
                  <span className="sim-label">{task.label}</span>
                  <em className={'tag tag-' + task.tag}>{TAG_META[task.tag].short}</em>
                  <b>{Math.round(task.exposure * 100)}%</b>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(task.exposure * 100)}
                  onChange={(event) => setExposure(task.id, Number(event.target.value) / 100)}
                  aria-label={'AI exposure for ' + task.label}
                  style={{ ['--fill' as string]: Math.round(task.exposure * 100) + '%' }}
                />
                <div className="sim-weight">
                  <span>Weight</span>
                  {[1, 2, 3, 4, 5].map((weight) => (
                    <button key={weight} className={task.weight === weight ? 'active' : ''} onClick={() => setWeight(task.id, weight)} aria-label={'Set weight ' + weight + ' for ' + task.label}>{weight}</button>
                  ))}
                  <span className="sim-hours">{Math.round(task.weight / (tasks.reduce((sum, item) => sum + item.weight, 0) || 1) * 38)}h/wk</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="sim-side">
          <div className="panel sim-dial">
            <ScoreDial score={scored.score} size={200} />
            <p className="sim-band">{scored.band} exposure · about {scored.hours}h/week</p>
            <p className={'sim-delta ' + (delta < 0 ? 'down' : delta > 0 ? 'up' : 'flat')}>
              {delta === 0 ? 'Same as your baseline' : (delta < 0 ? '↓ ' + Math.abs(delta) : '↑ ' + delta) + ' vs baseline (' + assessment.score + ')'}
            </p>
          </div>

          <div className="panel">
            <div className="panel-head"><div><p className="eyebrow">Save the mix</p><h2>Scenarios</h2></div></div>
            <div className="sim-save">
              <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder={'e.g. "automate reporting"' } maxLength={48} />
              <button className="button primary small" onClick={saveScenario}>Save</button>
            </div>
            <div className="scenario-list">
              {saved.map((item) => (
                <div className={'scenario-row ' + (selectedScenario === item.id ? 'selected' : '')} key={item.id}>
                  <button className="scenario-main" onClick={() => setSelectedScenario(selectedScenario === item.id ? null : item.id)}>
                    <strong>{item.label}</strong>
                    <small>{item.score} · {item.band}</small>
                  </button>
                  <button className="icon-button small" onClick={() => deleteScenario(item.id)} aria-label={'Delete ' + item.label}>×</button>
                </div>
              ))}
              {!saved.length ? <p className="empty-note">No scenarios yet. Move a slider and save the mix.</p> : null}
            </div>
          </div>

          {comparison ? (
            <div className="panel compare-panel">
              <p className="eyebrow">SCENARIO vs BASELINE</p>
              <div className="compare-bars">
                <div><span>Baseline</span><div className="bar-track big"><i className="coral" style={{ width: Math.max(2, assessment.score) + '%' }} /></div><b>{assessment.score}</b></div>
                <div><span>{comparison.label}</span><div className="bar-track big"><i className="lime" style={{ width: Math.max(2, comparison.score) + '%' }} /></div><b>{comparison.score}</b></div>
              </div>
              <p className="modal-note">A saved snapshot only. Loading it back would overwrite your current levers, so the simulator keeps them separate.</p>
            </div>
          ) : null}

          {quick.length ? (
            <div className="panel">
              <p className="eyebrow">Quick wins</p>
              <ul className="task-chip-list">
                {quick.map((task) => <li key={task.id}><span>{task.label}</span><em className={'tag tag-' + task.tag}>{Math.round(task.exposure * 100)}%</em></li>)}
              </ul>
              <p className="modal-note">Pull these down first. They buy the most hours back per point of risk.</p>
            </div>
          ) : null}
        </aside>
      </div>

      <div className="sim-actions">
        <button className="button ghost" onClick={() => navigate('plan')}>Take the safer mix to the plan <span aria-hidden="true">→</span></button>
        <button className="text-button" onClick={() => navigate('score')}>Back to my score</button>
      </div>

      <AdSlot consent={consent} pro={state.pro} placement="simulator" onExplore={() => openModal('method')} />
    </div>
  )
}
