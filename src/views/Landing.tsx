import { AdSlot } from '../components/AdSlot'
import { ScoreDial } from '../components/ScoreDial'
import { roles } from '../data/roles'
import type { ViewProps } from '../lib/view-types'

const sampleBars = [
  { label: 'Campaign reporting', value: 80, tone: 'coral' },
  { label: 'First-draft copy', value: 70, tone: 'sky' },
  { label: 'Event logistics', value: 30, tone: 'lime' }
]

const steps = [
  { number: '01', title: 'Pick the work', body: 'Choose from ' + roles.length + ' roles or build a custom task list. Edit any task, weight, or tag. No resume upload. No account.' },
  { number: '02', title: 'Mark the exposure', body: 'Mostly me, mixed, or mostly AI. Weights stay visible. The score stays explainable, down to the hour.' },
  { number: '03', title: 'Move the work', body: 'A what-if simulator, three adjacent roles, and a four-week plan sized to the hours you actually have.' }
]

const cards = [
  { kicker: 'THE SCORE', title: 'An honest read, not a headline', body: 'Task-level exposure with the drivers and the moat in plain sight. Confidence is labeled. Hours are estimated. Nothing hides behind a black box.' },
  { kicker: 'THE SIMULATOR', title: 'Move the levers before you move your life', body: 'Automate reporting, protect judgment, save the mix. Watch the score respond in real time and compare scenarios side by side.' },
  { kicker: 'THE PLAN', title: 'Four weeks, sized to your week', body: 'Sprint, steady, or deep. Three tasks a week, one artifact a week, one live conversation a week. A next action always on the screen.' }
]

const faqs = [
  { q: 'Is this a layoff prediction?', a: 'No. Adjacent estimates task exposure, not your future. It is a map for a decision, not a verdict on your worth. The rubric, weights, and limits are published in the method.' },
  { q: 'Do I need an account?', a: 'No. Your assessment, history, scenarios, progress, and tracker stay in this browser. Nothing is sent to a server. Export a backup before changing devices.' },
  { q: 'Where does the data come from?', a: 'O*NET task language, BLS occupational projections, public job-posting patterns, and a published scoring rubric. Salary ranges are illustrative US base ranges, not live local offers.' },
  { q: 'What does Pro include?', a: 'Ads off, a clean printable report, unlimited saved assessments and scenarios, and backup export. One payment. No subscription. A license code unlocks it on this device.' },
  { q: 'What if my role is missing?', a: 'Use the custom task list. Pick the closest family and name the work you actually do. Add, remove, and reweight tasks until the map matches your week.' }
]

export function Landing({ openModal, navigate, consent, state }: ViewProps) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="live-dot" /> TASK-LEVEL EXPOSURE · NO LOGIN</p>
          <h1>Your job is not a prophecy.<br /><span>It is a set of tasks.</span></h1>
          <p className="hero-lede">Adjacent scores the work AI can take, shows the human moat you already have, and maps a 30-day move to a lower-exposure role — with a simulator to test the move before you make it.</p>
          <div className="hero-actions">
            <button className="button primary" onClick={() => navigate('wizard')}>Score my job <span aria-hidden="true">→</span></button>
            <button className="button ghost" onClick={() => openModal('method')}>See the method</button>
            <button className="text-button hero-download" onClick={() => navigate('downloads')}>Get the app <span aria-hidden="true">↓</span></button>
          </div>
          <div className="hero-meta">
            <span>5 minutes</span><span>{roles.length} roles</span><span>Simulator</span><span>No doom</span>
          </div>
        </div>
        <div className="sample-card" aria-label="Sample score card">
          <div className="sample-top">
            <span className="ad-label">SAMPLE SCORE</span>
            <span className="sample-pill">Marketing coordinator</span>
          </div>
          <div className="sample-score-row">
            <ScoreDial score={62} size={156} />
            <div>
              <p className="sample-band">High exposure</p>
              <p className="sample-note">A large share of the week is routine. The move is narrower, not a new identity.</p>
            </div>
          </div>
          <div className="sample-bars">
            {sampleBars.map((bar) => (
              <div className="sample-bar-row" key={bar.label}>
                <span>{bar.label}</span>
                <div className="bar-track"><i className={bar.tone} style={{ width: bar.value + '%' }} /></div>
                <b>{bar.value}%</b>
              </div>
            ))}
          </div>
          <div className="sample-foot">
            <span>NEXT MOVE</span>
            <strong>Customer success</strong>
            <span className="sample-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>Three steps. One honest map.</h2>
          <p className="section-lede">No resume parsing. No account. No model guessing at your worth. You mark the tasks; the rubric does the rest.</p>
        </div>
        <div className="step-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section split-section">
        <div className="section-heading left">
          <p className="eyebrow">WHAT YOU GET</p>
          <h2>A map, a lever, and a plan.</h2>
        </div>
        <div className="benefit-list">
          {cards.map((card) => (
            <article className="benefit-card" key={card.kicker}>
              <p className="ad-label">{card.kicker}</p>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section method-strip">
        <div>
          <p className="eyebrow">THE PRINCIPLE</p>
          <h2>AI does not replace a person. It eats tasks.</h2>
        </div>
        <div className="method-points">
          <p><strong>Transparent rubric.</strong> Every task carries a weight, a tag, and an exposure rating. You can change all three. The score changes with you.</p>
          <p><strong>Human moat.</strong> The same model that finds the risk also shows what protects you: judgment, trust, accountability, physical presence.</p>
          <p><strong>No black box.</strong> The method, sources, and limits are one click away. If the map is wrong, you can see why and fix it.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">THE FIRST MOVE</p>
          <h2>You do not need a new identity.<br />You need the next adjacent role.</h2>
        </div>
        <div className="cta-band">
          <div>
            <p className="eyebrow">FREE · LOCAL-ONLY</p>
            <h3>Score the work you actually do.</h3>
            <p>Five minutes. A score you can defend. A plan you can start on Monday.</p>
          </div>
          <button className="button primary" onClick={() => navigate('wizard')}>Start my score <span aria-hidden="true">→</span></button>
        </div>
      </section>

      <section className="section faq-section">
        <div className="section-heading left">
          <p className="eyebrow">QUESTIONS</p>
          <h2>The honest answers.</h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}<span aria-hidden="true">+</span></summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <AdSlot consent={consent} pro={state.pro} onExplore={() => openModal('method')} />
    </>
  )
}
