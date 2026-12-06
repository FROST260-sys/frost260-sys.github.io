import { useEffect, useRef, useState } from 'react'
import { useAdConsent } from './components/AdSlot'
import { Logo } from './components/Logo'
import { Modal } from './components/Modal'
import { Toast } from './components/Toast'
import { GoogleAccountButton } from './components/GoogleAccountButton'
import { Landing } from './views/Landing'
import { Wizard } from './views/Wizard'
import { ScoreView } from './views/ScoreView'
import { RolesView } from './views/RolesView'
import { PlanView } from './views/PlanView'
import { TrackerView } from './views/TrackerView'
import { SimulatorView } from './views/SimulatorView'
import { InterviewView } from './views/InterviewView'
import { DownloadsView } from './views/DownloadsView'
import { emptyState, exportState, loadState, parseState, saveState, touchStreak, type AppState } from './lib/storage'
import { googleEnabled, loadGoogle, loadGoogleBackup, readSession, saveGoogleBackup, signInWithGoogle, signOutGoogle, type GoogleSession } from './lib/google'
import { matchAdjacent } from './lib/scoring'
import { copyText, drawShareCard, publicUrl, saveShareImage, shareText, type ShareFormat } from './lib/share'
import type { ModalKind, Screen, ViewProps } from './lib/view-types'

const screens: Screen[] = ['landing', 'wizard', 'score', 'roles', 'plan', 'tracker', 'simulator', 'interview', 'downloads']

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

function screenFromHash(): Screen {
  const raw = location.hash.replace(/^#[/]?/, '').split('?')[0]
  return (screens as string[]).includes(raw) ? raw as Screen : 'landing'
}

async function hashCode(value: string): Promise<string | null> {
  try {
    const bytes = new TextEncoder().encode(value.trim().toUpperCase())
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  } catch {
    return null
  }
}

export default function App() {
  const initial = loadState()
  const [state, setState] = useState<AppState>(() => touchStreak(initial.state))
  const [storageWarning, setStorageWarning] = useState(initial.warning ?? '')
  const [screen, setScreen] = useState<Screen>(screenFromHash)
  const [modal, setModal] = useState<ModalKind | null>(null)
  const [toast, setToast] = useState('')
  const [shareBlob, setShareBlob] = useState<Blob | null>(null)
  const [shareUrl, setShareUrl] = useState('')
  const [shareBusy, setShareBusy] = useState(false)
  const [shareFormat, setShareFormat] = useState<ShareFormat>('landscape')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [activating, setActivating] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  const [googleSession, setGoogleSession] = useState<GoogleSession | null>(() => readSession())
  const [googleBusy, setGoogleBusy] = useState(false)
  const firstSave = useRef(true)
  const consent = useAdConsent()

  const checkout = import.meta.env.VITE_CHECKOUT_URL ?? ''
  const contact = import.meta.env.VITE_CONTACT_EMAIL ?? ''
  const checkoutReady = Boolean(checkout || contact)
  const proPrice = import.meta.env.VITE_PRO_PRICE ?? '9'
  const isPro = state.pro

  useEffect(() => {
    const onHash = () => setScreen(screenFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (googleEnabled) void loadGoogle().catch(() => {})
  }, [])

  useEffect(() => {
    const onPrompt = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPrompt) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  useEffect(() => {
    if (firstSave.current) { firstSave.current = false; return }
    const result = saveState(state)
    if (!result.ok) setStorageWarning(result.error ?? 'Storage is unavailable.')
  }, [state])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = state.settings.reduceMotion ? 'true' : 'false'
  }, [state.settings.reduceMotion])

  useEffect(() => {
    window.scrollTo(0, 0)
    const labels: Record<Screen, string> = {
      landing: 'Know your next move',
      wizard: 'Score your role',
      score: 'Your score',
      roles: 'Adjacent moves',
      plan: '30-day plan',
      tracker: 'Your tracker',
      simulator: 'What-if simulator',
      interview: 'Interview prep',
      downloads: 'Downloads'
    }
    document.title = 'Adjacent — ' + labels[screen]
  }, [screen])

  useEffect(() => {
    if (modal !== 'share' || !state.assessment) return
    let disposed = false
    let objectUrl = ''
    setShareBusy(true)
    setShareBlob(null)
    setShareUrl('')
    const next = matchAdjacent(state.assessment, 1)[0] ?? null
    drawShareCard(state.assessment, next, publicUrl(), shareFormat).then((blob) => {
      if (disposed) return
      objectUrl = URL.createObjectURL(blob)
      setShareBlob(blob)
      setShareUrl(objectUrl)
    }).catch(() => {
      if (!disposed) notify('The share card could not be created on this device.')
    }).finally(() => {
      if (!disposed) setShareBusy(false)
    })
    return () => {
      disposed = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [modal, state.assessment, shareFormat])

  function navigate(next: Screen) {
    setScreen(next)
    location.hash = next === 'landing' ? '/' : '/' + next
  }

  function openModal(kind: ModalKind) {
    setCodeError('')
    setModal(kind)
  }

  function notify(message: string) {
    setToast(message)
  }

  function closeModal() {
    setModal(null)
  }

  async function downloadShare() {
    if (!shareBlob) return
    const result = await saveShareImage(shareBlob, shareFormat === 'story' ? 'adjacent-story.png' : 'adjacent-score.png')
    notify(result === 'saved' ? 'Share card saved.' : result === 'shared' ? 'Share sheet opened.' : 'Share card downloaded.')
  }

  async function copyShare() {
    if (!state.assessment) return
    const ok = await copyText(shareText(state.assessment, matchAdjacent(state.assessment, 1)[0] ?? null))
    notify(ok ? 'Link and summary copied.' : 'Copy is unavailable in this browser.')
  }

  async function install() {
    if (!installPrompt) { notify('Use your browser menu → Install app, or add to home screen.'); return }
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    setInstallPrompt(null)
    notify(choice.outcome === 'accepted' ? 'Installing. The bench is on the home screen.' : 'Install skipped.')
    closeModal()
  }

  function buyPro() {
    if (checkout) {
      window.open(checkout, '_blank', 'noopener,noreferrer')
      return
    }
    if (contact) {
      location.href = 'mailto:' + contact + '?subject=Adjacent%20Pro&body=I%20want%20to%20unlock%20Adjacent%20Pro.'
      return
    }
    notify('Checkout is not configured in this build. Set VITE_CHECKOUT_URL or VITE_CONTACT_EMAIL.')
  }

  async function activate() {
    if (!code.trim()) { setCodeError('Enter a license code.'); return }
    const hashes = String(import.meta.env.VITE_PRO_HASHES ?? '').split(',').map((item: string) => item.trim()).filter(Boolean)
    if (!hashes.length) { setCodeError('No license codes are configured in this build.'); return }
    setActivating(true)
    const hash = await hashCode(code)
    setActivating(false)
    if (!hash) { setCodeError('This device cannot verify the code. Try a browser with secure context.'); return }
    if (!hashes.includes(hash)) { setCodeError('That code is not valid. Check the email or receipt.'); return }
    setState((current) => ({ ...current, pro: true }))
    setCode('')
    notify('Pro is active. Ads are off and the clean report is unlocked.')
    closeModal()
  }

  function resetAll() {
    try { localStorage.removeItem('adjacent.v2'); localStorage.removeItem('adjacent.v1') } catch { /* Storage may be unavailable. */ }
    setState(emptyState())
    setStorageWarning('')
    closeModal()
    navigate('landing')
    notify('Fresh start. Nothing was kept.')
  }

  async function googleSignIn() {
    if (googleBusy) return
    setGoogleBusy(true)
    try {
      const session = await signInWithGoogle()
      setGoogleSession(session)
      notify('Signed in as ' + session.user.email + '.')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Google sign-in failed.')
    } finally {
      setGoogleBusy(false)
    }
  }

  function googleSignOut() {
    signOutGoogle(googleSession)
    setGoogleSession(null)
    closeModal()
    notify('Signed out of Google. Your local data stays on this device.')
  }

  async function googleBackup() {
    if (!googleSession || googleBusy) return
    setGoogleBusy(true)
    try {
      const at = await saveGoogleBackup(googleSession.token, exportState(state))
      notify('Backed up to your Google Drive app folder · ' + new Date(at).toLocaleTimeString())
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Drive backup failed.')
    } finally {
      setGoogleBusy(false)
    }
  }

  async function googleRestore() {
    if (!googleSession || googleBusy) return
    setGoogleBusy(true)
    try {
      const raw = await loadGoogleBackup(googleSession.token)
      if (!raw) { notify('No backup found in that Google account.'); return }
      const parsed = parseState(raw)
      if (!parsed) { notify('That Drive backup is not a valid Adjacent file.'); return }
      setState(parsed)
      closeModal()
      notify('Restored from Google Drive. Your local state was replaced.')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Drive restore failed.')
    } finally {
      setGoogleBusy(false)
    }
  }

  const viewProps: ViewProps = { state, setState, navigate, openModal, notify, consent }
  const hasScore = Boolean(state.assessment)

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <button className="brand" onClick={() => navigate('landing')} aria-label="Adjacent home">
          <Logo size={32} />
          <span>adjacent<span className="brand-dot">.</span></span>
        </button>
        <nav className="site-nav" aria-label="Main navigation">
          {hasScore ? <button className={screen === 'score' ? 'active' : ''} onClick={() => navigate('score')}>My score</button> : null}
          {hasScore ? <button className={screen === 'simulator' ? 'active' : ''} onClick={() => navigate('simulator')}>Simulator</button> : null}
          {hasScore ? <button className={screen === 'plan' ? 'active' : ''} onClick={() => navigate('plan')}>Plan</button> : null}
          {hasScore ? <button className={screen === 'interview' ? 'active' : ''} onClick={() => navigate('interview')}>Prep</button> : null}
          {hasScore ? <button className={screen === 'tracker' ? 'active' : ''} onClick={() => navigate('tracker')}>Tracker</button> : null}
          <button onClick={() => openModal('method')}>Method</button>
          <button className={screen === 'downloads' ? 'active' : ''} onClick={() => navigate('downloads')}>Downloads</button>
          <button className={isPro ? 'pro-link active' : 'pro-link'} onClick={() => openModal('pro')}>{isPro ? 'Pro · active' : 'Pro'}</button>
        </nav>
        <div className="header-actions">
          <GoogleAccountButton session={googleSession} enabled={googleEnabled} onSignIn={googleSignIn} onOpen={() => openModal('account')} busy={googleBusy} />
          <button className="button primary small" onClick={() => navigate(hasScore ? 'score' : 'wizard')}>{hasScore ? 'View my score' : 'Score my job'} <span aria-hidden="true">→</span></button>
        </div>
      </header>

      {storageWarning ? <div className="storage-warning" role="status"><span>{storageWarning}</span><button onClick={() => setStorageWarning('')} aria-label="Dismiss storage message">×</button></div> : null}

      <main id="main" className="site-main">
        {screen === 'landing' ? <Landing {...viewProps} /> : null}
        {screen === 'wizard' ? <Wizard {...viewProps} /> : null}
        {screen === 'score' ? <ScoreView {...viewProps} /> : null}
        {screen === 'roles' ? <RolesView {...viewProps} /> : null}
        {screen === 'plan' ? <PlanView {...viewProps} /> : null}
        {screen === 'tracker' ? <TrackerView {...viewProps} /> : null}
        {screen === 'simulator' ? <SimulatorView {...viewProps} /> : null}
        {screen === 'interview' ? <InterviewView {...viewProps} /> : null}
        {screen === 'downloads' ? <DownloadsView {...viewProps} /> : null}
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <Logo size={30} />
          <div><strong>adjacent<span className="brand-dot">.</span></strong><p>Know your next move.</p></div>
        </div>
        <p className="footer-attribution">Built by Olivia — <a href="https://discord.gg/ojailbreaks" target="_blank" rel="noopener noreferrer">https://discord.gg/ojailbreaks</a></p>
        <div className="footer-links">
          <button onClick={() => openModal('method')}>Method</button>
          <button onClick={() => openModal('privacy')}>Privacy</button>
          <button onClick={() => openModal('terms')}>Terms</button>
          <button onClick={() => openModal('install')}>Install</button>
          <button onClick={() => navigate('downloads')}>Downloads</button>
          <button onClick={() => openModal('pro')}>Pro</button>
        </div>
        <p className="footer-fine">Exposure estimates only. Not career, legal, or financial advice. Your data stays on this device.</p>
      </footer>

      {hasScore ? (
        <nav className="mobile-nav" aria-label="App navigation">
          <button className={screen === 'score' ? 'active' : ''} onClick={() => navigate('score')}>Score</button>
          <button className={screen === 'simulator' ? 'active' : ''} onClick={() => navigate('simulator')}>What-if</button>
          <button className={screen === 'plan' ? 'active' : ''} onClick={() => navigate('plan')}>Plan</button>
          <button className={screen === 'interview' ? 'active' : ''} onClick={() => navigate('interview')}>Prep</button>
          <button className={screen === 'tracker' ? 'active' : ''} onClick={() => navigate('tracker')}>Trail</button>
        </nav>
      ) : null}

      {modal === 'pro' ? (
        <Modal title={isPro ? 'Pro is active.' : 'Ads off. Report on. One payment.'} eyebrow="Adjacent Pro" onClose={closeModal}>
          {isPro ? (
            <div className="pro-active">
              <p>Ads are off, the clean print report is unlocked, and your plans stay on this device. Thank you for keeping the lights on.</p>
              <button className="button primary" onClick={closeModal}>Back to the work</button>
            </div>
          ) : (
            <>
              <div className="pro-price"><strong>{'$' + proPrice}</strong><span>one-time · not a subscription</span></div>
              <ul className="check-list">
                <li>Ads off across web, desktop, Android, and iOS</li>
                <li>Clean printable report for the 30-day plan</li>
                <li>Unlimited saved assessments, scenarios, and plans</li>
                <li>Backup export and restore</li>
              </ul>
              {checkoutReady ? (
                <>
                  <button className="button primary full" onClick={buyPro}>Unlock Pro — {'$' + proPrice} <span aria-hidden="true">→</span></button>
                  <p className="modal-note">Payment is handled by the configured checkout link. The license code is checked on this device; keep the code.</p>
                </>
              ) : (
                <p className="pro-setup">Card checkout is not configured yet. Add <code>VITE_CHECKOUT_URL</code> or <code>VITE_CONTACT_EMAIL</code> to enable it; codes still activate below.</p>
              )}
              <div className="code-box">
                <label className="field"><span>Already have a code?</span><input value={code} onChange={(event) => { setCode(event.target.value); setCodeError('') }} placeholder="ADJ-XXXX-XXXX-XXXX" autoComplete="off" /></label>
                <button className="button ghost" onClick={activate} disabled={activating}>{activating ? 'Checking…' : 'Activate'}</button>
              </div>
              {codeError ? <p className="form-error" role="alert">{codeError}</p> : null}
            </>
          )}
        </Modal>
      ) : null}

      {modal === 'account' && googleSession ? (
        <Modal title="Google account" eyebrow="Optional sync" onClose={closeModal}>
          <div className="google-profile">
            {googleSession.user.picture ? <img src={googleSession.user.picture} alt="" referrerPolicy="no-referrer" /> : null}
            <div><strong>{googleSession.user.name}</strong><span>{googleSession.user.email}</span></div>
          </div>
          <p className="modal-note">Backups go to the private app data folder in your own Google Drive. No Adjacent server receives them. The token lives in this tab only and expires with the session.</p>
          <div className="account-actions">
            <button className="button primary" onClick={googleBackup} disabled={googleBusy}>{googleBusy ? 'Working…' : 'Back up now'}</button>
            <button className="button ghost" onClick={googleRestore} disabled={googleBusy}>Restore latest</button>
            <button className="text-button" onClick={googleSignOut}>Sign out</button>
          </div>
        </Modal>
      ) : null}

      {modal === 'share' ? (
        <Modal title="Put the score where people can see it." eyebrow="Share" onClose={closeModal} wide>
          <div className="format-toggle" role="group" aria-label="Share format">
            <button className={shareFormat === 'landscape' ? 'active' : ''} onClick={() => setShareFormat('landscape')}>Wide card</button>
            <button className={shareFormat === 'story' ? 'active' : ''} onClick={() => setShareFormat('story')}>Story 9:16</button>
          </div>
          {shareBusy ? <p className="modal-note">Building the card…</p> : null}
          {shareUrl ? <img className={'share-preview ' + shareFormat} src={shareUrl} alt="Share card preview" /> : null}
          <div className="share-actions">
            <button className="button primary" onClick={downloadShare} disabled={!shareBlob}>Download PNG</button>
            <button className="button ghost" onClick={copyShare}>Copy link + summary</button>
          </div>
          <p className="modal-note">The card carries your score, your role, and your next move. No email. No tracking link.</p>
        </Modal>
      ) : null}

      {modal === 'history' ? (
        <Modal title="Every score you kept." eyebrow="History" onClose={closeModal} wide>
          {state.history.length ? (
            <div className="history-list full">
              {state.history.map((item) => (
                <div className="history-row" key={item.id}>
                  <div><strong>{item.roleTitle}</strong><small>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })} · {item.tasks.length} tasks</small></div>
                  <span className={'history-score ' + item.band.toLowerCase()}>{item.score}</span>
                  <span className="muted">{item.band} · {item.confidence}</span>
                </div>
              ))}
            </div>
          ) : <p className="modal-note">No scores yet. The first one starts the trail.</p>}
        </Modal>
      ) : null}

      {modal === 'install' ? (
        <Modal title="Put the bench on your home screen." eyebrow="Install" onClose={closeModal}>
          <div className="prose">
            <p>The web app installs as a real app: home screen icon, full screen, offline shell. On desktop it opens in its own window.</p>
            <p><strong>Chrome / Edge:</strong> menu → Install app.</p>
            <p><strong>iPhone:</strong> Share → Add to Home Screen. <strong>Android:</strong> menu → Install app.</p>
            <p>Native builds are already scaffolded for Android and iOS in this project, and the desktop build ships as a signed-capable Electron app.</p>
          </div>
          <div className="share-actions">
            <button className="button primary" onClick={install}>Install now</button>
            <button className="button ghost" onClick={closeModal}>Not now</button>
          </div>
        </Modal>
      ) : null}

      {modal === 'method' ? (
        <Modal title="The method, in plain sight." eyebrow="Method" onClose={closeModal} wide>
          <div className="prose">
            <p><strong>The unit is the task.</strong> A job title is too blunt. Adjacent asks which tasks fill your week, how much weight each one carries, and how exposed each one is to AI. You can edit every task, weight, and tag before the score is saved.</p>
            <h3>The score</h3>
            <p>Exposure = the weighted average of your task ratings × 100. A weight of 5 means the task takes a large share of the week. The rating is 0–1: mostly you, mixed, or mostly AI. The score is not a probability of losing your job. It is a read of how much of the work is exposed. The hours figure is the same math mapped to a 38-hour week.</p>
            <h3>The bands</h3>
            <p><strong>0–29 Low:</strong> most of the work still depends on human judgment, context, or presence. <strong>30–49 Moderate:</strong> AI can take a meaningful share of the routine. <strong>50–69 High:</strong> a large share of the week is exposed. <strong>70–100 Severe:</strong> most tasks are already being automated somewhere. Every band is a prompt to build proof, not a verdict.</p>
            <h3>The moat and the match</h3>
            <p>The moat ranks tasks with low exposure and high weight: the parts to protect, deepen, and put on a resume. Adjacent roles are scored on lower exposure, salary overlap, shared skills, work-shape fit (the mix of routine, judgment, trust, creative, data, and physical work), and demand signal. You can see the bridge tasks that already connect you to the target.</p>
            <h3>Sources and limits</h3>
            <p>Task language and role families are informed by O*NET and BLS occupational data, public job-posting patterns, and published AI task-exposure research. Salary ranges are illustrative US base ranges. Demand is a national signal, not a live local count. The role pack is a curated map, not a census. AI changes fast; re-score every quarter.</p>
            <p>This is an estimate for a decision, not career, legal, financial, or mental-health advice. No outcome is guaranteed. If the map is wrong for your work, edit the task list and run it again.</p>
            <div className="source-links">
              <a href="https://www.onetcenter.org/database.html" target="_blank" rel="noopener noreferrer">O*NET database</a>
              <a href="https://www.bls.gov/ooh/" target="_blank" rel="noopener noreferrer">BLS Occupational Outlook</a>
            </div>
          </div>
        </Modal>
      ) : null}

      {modal === 'privacy' ? (
        <Modal title="Your work stays on your device." eyebrow="Privacy" onClose={closeModal}>
          <div className="prose">
            <p>No account. No server-side profile. Your score, task ratings, plan progress, scenarios, tracker, and Pro status are stored in this browser's local storage. Export a backup before clearing browser data or changing devices.</p>
            <p>If ads are enabled, the ad network may set its own cookies or identifiers under its policies and your consent choices. The direct sponsor card is a plain link; it does not load a tracking pixel from us. If you open a sponsor or checkout link, that site's privacy policy applies.</p>
            <p>No analytics service is bundled into this build. The app does not send your task list anywhere. The share card is generated on your device.</p>
            <p>Questions or removal requests: use the contact address configured by the publisher of this build.</p>
          </div>
        </Modal>
      ) : null}

      {modal === 'terms' ? (
        <Modal title="A map, not a guarantee." eyebrow="Terms" onClose={closeModal}>
          <div className="prose">
            <p>Adjacent provides an educational estimate of task exposure. It is not career counselling, legal advice, financial advice, or a prediction of employment outcomes. You are responsible for the decisions you make with it.</p>
            <p>Salary ranges and demand signals are illustrative. Role packs are curated and may not include your exact job. AI capability changes; the score can age quickly.</p>
            <p>Ads and sponsor placements are labeled. Pro is a one-time license for this device unless the checkout terms say otherwise. License codes are non-transferable in this implementation.</p>
            <p>Use the app lawfully and do not misrepresent the score as a professional assessment. The publisher's contact address is the route for support and refund questions.</p>
          </div>
        </Modal>
      ) : null}

      {modal === 'reset' ? (
        <Modal title="Start over?" eyebrow="Reset" onClose={closeModal}>
          <p className="modal-note">This clears the score, history, scenarios, plan progress, applications, and Pro status stored on this device. It cannot be undone. Export a backup first if you want the trail.</p>
          <div className="share-actions">
            <button className="button ghost" onClick={closeModal}>Keep my data</button>
            <button className="button danger-button" onClick={resetAll}>Clear everything</button>
          </div>
        </Modal>
      ) : null}

      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
