import { useState } from 'react'
import { demandLabel, formatSalary, matchAdjacent } from '../lib/scoring'
import { AdSlot } from '../components/AdSlot'
import type { ViewProps } from '../lib/view-types'

export function RolesView({ state, setState, navigate, openModal, consent }: ViewProps) {
  const [detail, setDetail] = useState<string | null>(null)
  const assessment = state.assessment
  if (!assessment) {
    return (
      <section className="empty-state">
        <p className="eyebrow">No map yet</p>
        <h1>Score the work first.</h1>
        <p>The adjacent roles are ranked from your task exposure, not from a generic list.</p>
        <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
      </section>
    )
  }

  const matches = matchAdjacent(assessment, 3)

  function plan(roleId: string) {
    setState((current) => ({ ...current, selectedAdjacent: roleId }))
    navigate('plan')
  }

  return (
    <div className="roles-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Your adjacent moves</p>
          <h1>Three moves, ranked by distance.</h1>
          <p className="page-lede">Not a new identity. A shorter step. Scored on lower exposure, salary overlap, shared skills, work-shape fit, and demand signal.</p>
        </div>
        <button className="button ghost small" onClick={() => navigate('score')}>Back to score</button>
      </div>

      <div className="role-card-list">
        {matches.map((match, index) => (
          <article className="adjacent-card" key={match.role.id}>
            <div className="adjacent-rank">0{index + 1}</div>
            <div className="adjacent-main">
              <div className="adjacent-head">
                <div>
                  <p className="ad-label">{match.role.family}</p>
                  <h2>{match.role.title}</h2>
                </div>
                <div className="match-score"><strong>{match.match}%</strong><span>match</span></div>
              </div>
              <p className="adjacent-why">{match.why}</p>
              <p className="adjacent-summary">{match.role.summary}</p>
              <div className="adjacent-stats">
                <div><span>Exposure</span><strong>{match.exposure}<small>/100</small></strong></div>
                <div><span>Salary range</span><strong>{formatSalary(match.salary)}</strong></div>
                <div><span>Demand</span><strong className={match.demand}>{demandLabel(match.demand)}</strong></div>
                <div><span>From your score</span><strong>{Math.max(0, assessment.score - match.exposure)}<small> pts lower</small></strong></div>
              </div>
              <div className="skill-row">
                {match.sharedSkills.slice(0, 4).map((skill) => <span className="skill-chip shared" key={skill}>{skill}</span>)}
                {match.skillGaps.map((skill) => <span className="skill-chip gap" key={skill}>Gap: {skill}</span>)}
                {match.bridgeTasks.slice(0, 1).map((task) => <span className="skill-chip bridge" key={task}>Bridge: {task}</span>)}
              </div>
              <button className="text-button detail-toggle" onClick={() => setDetail(detail === match.role.id ? null : match.role.id)} aria-expanded={detail === match.role.id}>
                {detail === match.role.id ? 'Hide the week one move' : 'What is the first move?'} <span aria-hidden="true">→</span>
              </button>
              {detail === match.role.id ? (
                <div className="role-detail">
                  <div><span className="ad-label">Project</span><p>{match.role.project}</p></div>
                  <div><span className="ad-label">Artifact</span><p>{match.role.artifact}</p></div>
                  <div><span className="ad-label">Outreach</span><p>{match.role.outreach}</p></div>
                </div>
              ) : null}
            </div>
            <div className="adjacent-side">
              <button className="button primary" onClick={() => plan(match.role.id)}>Build the plan <span aria-hidden="true">→</span></button>
              <p>4 weeks · 4 artifacts</p>
            </div>
          </article>
        ))}
      </div>

      {!matches.length ? (
        <section className="note-panel">
          <h2>The map is thin for this role.</h2>
          <p>Use a custom task list or read the method to see how the adjacent set is built. More role packs are added over time.</p>
          <button className="button ghost" onClick={() => openModal('method')}>Read the method</button>
        </section>
      ) : null}

      <section className="note-panel compact-note">
        <p className="eyebrow">The fine print</p>
        <p>Salary ranges are illustrative US base ranges. Demand is a national signal, not a local job count. A match score is a conversation starter, not a guarantee. The plan is the part you control.</p>
        <button className="text-button" onClick={() => openModal('method')}>Method and sources <span aria-hidden="true">→</span></button>
      </section>

      <AdSlot consent={consent} pro={state.pro} placement="roles" onExplore={() => openModal('method')} />
    </div>
  )
}
