import { AdSlot } from '../components/AdSlot'
import { ScoreDial } from '../components/ScoreDial'
import { bandCopy, demandLabel, formatSalary, matchAdjacent, TAG_META, topProtect, topQuickWins } from '../lib/scoring'
import { previousScore } from '../lib/storage'
import type { ViewProps } from '../lib/view-types'

export function ScoreView({ state, navigate, openModal, consent }: ViewProps) {
  const assessment = state.assessment
  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No score yet</p>
        <h1>Start with the work you actually do.</h1>
        <p>Five minutes. A score you can explain. A next move that is closer than a whole new career.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const matches = matchAdjacent(assessment, 3)
  const next = matches[0] ?? null
  const created = new Date(assessment.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  const prior = previousScore(state, assessment.roleId)
  const delta = prior ? assessment.score - prior.score : 0
  const quickWins = topQuickWins(assessment.tasks)
  const protect = topProtect(assessment.tasks)
  const hours = Math.round(assessment.tasks.reduce((sum, task) => sum + task.weight * task.exposure, 0) / Math.max(1, assessment.tasks.reduce((sum, task) => sum + task.weight, 0)) * 38)
  const history = state.history.slice(0, 8).reverse()

  return (
    <div className="score-page">
      <div className="score-hero">
        <div className="score-hero-copy">
          <p className="eyebrow">Your task-level score · {created}</p>
          <h1>{assessment.roleTitle}</h1>
          <p className="score-band-line"><span className={'band-dot ' + assessment.band.toLowerCase()} /> {assessment.band} exposure · {assessment.confidence} confidence · ~{hours}h/week</p>
          {prior ? (
            <p className={'score-delta ' + (delta < 0 ? 'down' : delta > 0 ? 'up' : 'flat')}>
              {delta < 0 ? '↓ ' + Math.abs(delta) + ' points since ' + new Date(prior.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : delta > 0 ? '↑ ' + delta + ' points since last score' : 'Holding steady since last score'}
            </p>
          ) : null}
          <p className="score-lede">{bandCopy(assessment.band)}</p>
          <div className="score-actions">
            <button className="button primary" onClick={() => navigate('roles')}>See 3 adjacent moves <span aria-hidden="true">→</span></button>
            <button className="button ghost" onClick={() => openModal('share')}>Share score</button>
            <button className="button ghost" onClick={() => navigate('simulator')}>Run a what-if</button>
            <button className="text-button" onClick={() => navigate('wizard')}>Retake</button>
          </div>
        </div>
        <div className="score-dial-wrap">
          <ScoreDial score={assessment.score} size={244} />
          <p>out of 100 task exposure</p>
          {history.length > 1 ? (
            <div className="spark" aria-label="Score history">
              {history.map((item) => (
                <i key={item.id} className={item.id === assessment.id ? 'now' : ''} style={{ height: Math.max(6, item.score) + '%' }} title={item.score + ' on ' + new Date(item.createdAt).toLocaleDateString()} />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="score-meta-row">
        <div><span>Tasks scored</span><strong>{assessment.tasks.length}</strong></div>
        <div><span>Experience</span><strong>{assessment.years} years</strong></div>
        <div><span>Setup</span><strong>{assessment.workType}</strong></div>
        <div><span>Family</span><strong>{assessment.family}</strong></div>
        <div><span>Confidence</span><strong className={assessment.confidence}>{assessment.confidence}</strong></div>
      </div>

      <div className="driver-grid">
        <section className="panel">
          <div className="panel-head">
            <div><p className="eyebrow">What is driving it</p><h2>The exposed work</h2></div>
            <span className="panel-note">Top 4 by weight × exposure</span>
          </div>
          <div className="driver-list">
            {assessment.drivers.map((driver, index) => (
              <div className="driver-row" key={driver.label}>
                <div className="driver-top"><span className="driver-index">0{index + 1}</span><strong>{driver.label}</strong><b>{Math.round(driver.exposure * 100)}%</b></div>
                <div className="bar-track"><i className={index === 0 ? 'coral' : index === 1 ? 'sky' : 'lime'} style={{ width: Math.max(6, driver.exposure * 100) + '%' }} /></div>
                <p>{driver.why} <span className="muted">Weight {driver.weight} · {driver.contribution}% of the score.</span></p>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div><p className="eyebrow">What protects you</p><h2>The human moat</h2></div>
            <span className="panel-note">Top 4 by human margin</span>
          </div>
          <div className="driver-list">
            {assessment.moats.map((moat, index) => (
              <div className="driver-row" key={moat.label}>
                <div className="driver-top"><span className="driver-index">0{index + 1}</span><strong>{moat.label}</strong><b>{Math.round((1 - moat.exposure) * 100)}%</b></div>
                <div className="bar-track"><i className="lime" style={{ width: Math.max(6, (1 - moat.exposure) * 100) + '%' }} /></div>
                <p>{moat.why} <span className="muted">Human margin · weight {moat.weight}.</span></p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="work-grid">
        <section className="panel">
          <div className="panel-head"><div><p className="eyebrow">Automate first</p><h2>Quick wins</h2></div><span className="panel-note">High exposure, high weight</span></div>
          <ul className="task-chip-list">
            {quickWins.map((task) => (
              <li key={task.id}><span>{task.label}</span><em className={'tag tag-' + task.tag}>{TAG_META[task.tag].short}</em></li>
            ))}
            {!quickWins.length ? <li className="muted">Nothing is screaming to be automated. That is a good sign.</li> : null}
          </ul>
        </section>
        <section className="panel">
          <div className="panel-head"><div><p className="eyebrow">Protect first</p><h2>Your moat tasks</h2></div><span className="panel-note">Low exposure, high weight</span></div>
          <ul className="task-chip-list">
            {protect.map((task) => (
              <li key={task.id}><span>{task.label}</span><em className={'tag tag-' + task.tag}>{TAG_META[task.tag].short}</em></li>
            ))}
          </ul>
        </section>
      </div>

      {next ? (
        <section className="next-move">
          <div>
            <p className="eyebrow">The closest move</p>
            <h2>{next.role.title}</h2>
            <p>{next.why}</p>
            <div className="next-move-meta">
              <span>{next.exposure} exposure</span>
              <span>{formatSalary(next.salary)}</span>
              <span>{demandLabel(next.demand)} demand</span>
              {next.bridgeTasks.length ? <span>Bridge: {next.bridgeTasks[0]}</span> : null}
            </div>
          </div>
          <div className="next-move-side">
            <strong>{next.match}%</strong>
            <span>match</span>
            <button className="button primary small" onClick={() => navigate('roles')}>See all three <span aria-hidden="true">→</span></button>
          </div>
        </section>
      ) : null}

      <section className="note-panel">
        <p className="eyebrow">Read this before you panic</p>
        <h2>The score is a map, not a verdict.</h2>
        <p>Exposure is not replacement. A task can be automated and the job can still grow. The useful question is which tasks buy you time, which ones carry trust, and which adjacent role pays you to do more of the second kind.</p>
        <button className="text-button" onClick={() => openModal('method')}>Read the method and the limits <span aria-hidden="true">→</span></button>
      </section>

      <AdSlot consent={consent} pro={state.pro} placement="score" onExplore={() => openModal('method')} />
    </div>
  )
}
