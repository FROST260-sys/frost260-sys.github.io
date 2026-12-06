import { useEffect, useMemo, useState } from 'react'
import { AdSlot } from '../components/AdSlot'
import { PartnerCard } from '../components/PartnerCard'
import { copyText } from '../lib/share'
import type { ViewProps } from '../lib/view-types'

type ReleaseFile = {
  name: string
  path: string
  bytes: number
  sha256: string
  modified: string
}

type ReleaseManifest = {
  generatedAt: string
  files: ReleaseFile[]
}

type PlatformId = 'windows' | 'android' | 'macos' | 'linux' | 'ios'

type Platform = {
  id: PlatformId
  label: string
  icon: string
  blurb: string
  match: RegExp
  steps: string[]
}

const PLATFORMS: Platform[] = [
  {
    id: 'windows',
    label: 'Windows',
    icon: 'W',
    blurb: 'Signed-capable desktop build. No installer, no admin rights: unzip and run Adjacent.exe.',
    match: /win|windows/i,
    steps: ['Download the .zip', 'Right-click → Extract All', 'Open Adjacent.exe', 'Windows SmartScreen: More info → Run anyway']
  },
  {
    id: 'android',
    label: 'Android',
    icon: 'A',
    blurb: 'Direct APK. Sideload it or install with your file manager. Play Store listing is separate.',
    match: /\.apk$|android/i,
    steps: ['Download the .apk', 'Open it from Downloads', 'Allow install from this source when asked', 'Open Adjacent']
  },
  {
    id: 'macos',
    label: 'macOS',
    icon: 'M',
    blurb: 'Universal build for Apple silicon and Intel. Drag to Applications.',
    match: /mac|darwin|\.dmg$/i,
    steps: ['Download the .dmg', 'Open it and drag Adjacent to Applications', 'First launch: right-click → Open', 'Approve in Privacy & Security if prompted']
  },
  {
    id: 'linux',
    label: 'Linux',
    icon: 'L',
    blurb: 'AppImage for x64 distributions. Mark executable and run.',
    match: /linux|appimage|\.deb$/i,
    steps: ['Download the AppImage', 'chmod +x Adjacent-*.AppImage', './Adjacent-*.AppImage', 'No install needed']
  },
  {
    id: 'ios',
    label: 'iOS',
    icon: 'i',
    blurb: 'TestFlight or App Store build. Requires an Apple developer signing path.',
    match: /\.ipa$|ios/i,
    steps: ['Join the TestFlight beta when it opens', 'Install from TestFlight', 'Sign in with the Apple ID you used']
  }
]

function detectPlatform(): PlatformId {
  if (typeof navigator === 'undefined') return 'windows'
  const ua = navigator.userAgent.toLowerCase()
  if (/android/.test(ua)) return 'android'
  if (/iphone|ipad|ipod/.test(ua)) return 'ios'
  if (/mac os|macintosh/.test(ua)) return 'macos'
  if (/linux/.test(ua)) return 'linux'
  return 'windows'
}

function size(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  if (bytes >= 1024) return Math.round(bytes / 1024) + ' KB'
  return bytes + ' B'
}

function fileFor(files: ReleaseFile[], platform: Platform): ReleaseFile | null {
  return files.find((file) => platform.match.test(file.name)) ?? null
}

export function DownloadsView({ state, navigate, openModal, notify, consent }: ViewProps) {
  const [manifest, setManifest] = useState<ReleaseManifest | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const detected = useMemo(detectPlatform, [])
  const baseUrl = String(import.meta.env.VITE_DOWNLOAD_BASE ?? '').replace(/[/]$/, '')

  useEffect(() => {
    let live = true
    const manifestUrl = String(import.meta.env.VITE_RELEASES_URL ?? import.meta.env.BASE_URL + 'releases.json')
    fetch(manifestUrl, { cache: 'no-cache' })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('manifest')))
      .then((data: ReleaseManifest) => { if (live) setManifest(data) })
      .catch(() => { if (live) setError('The release manifest is not reachable right now.') })
    return () => { live = false }
  }, [])

  const files = manifest?.files ?? []
  const primary = PLATFORMS.find((platform) => platform.id === detected) ?? PLATFORMS[0]
  const primaryFile = fileFor(files, primary)
  const built = PLATFORMS.filter((platform) => fileFor(files, platform))

  function urlFor(file: ReleaseFile): string {
    if (baseUrl) return baseUrl + '/' + file.name
    return import.meta.env.BASE_URL + 'downloads/' + file.path.split('/').map(encodeURIComponent).join('/')
  }

  async function copyChecksum(file: ReleaseFile) {
    const ok = await copyText(file.sha256)
    setCopied(ok ? file.name : '')
    notify(ok ? 'SHA-256 copied. Compare it after the download.' : 'Copy is unavailable in this browser.')
    if (ok) setTimeout(() => setCopied(''), 3000)
  }

  return (
    <div className="downloads-page">
      <div className="download-hero">
        <div>
          <p className="eyebrow"><span className="live-dot" /> Downloads · free · local-first</p>
          <h1>Your next move.<br /><span>Same app, every screen.</span></h1>
          <p className="page-lede">The web app runs now in this tab. Native builds carry the same engine offline: score, simulator, plan, tracker, prep. Your data stays on the device. No account, ever.</p>
          <div className="download-cta-row">
            {primaryFile ? (
              <a className="button primary" href={urlFor(primaryFile)} download>
                Download for {primary.label} <span aria-hidden="true">↓</span>
              </a>
            ) : (
              <button className="button primary" onClick={() => navigate('wizard')}>Use the web app <span aria-hidden="true">→</span></button>
            )}
            <button className="button ghost" onClick={() => navigate('landing')}>Just looking?</button>
          </div>
          <div className="download-meta">
            <span>{built.length} of {PLATFORMS.length} platforms built</span>
            <span>No login</span>
            <span>Offline after first load</span>
            {manifest ? <span>Updated {new Date(manifest.generatedAt).toLocaleDateString()}</span> : null}
          </div>
          {error ? <p className="form-error" role="status">{error} The web app is unaffected.</p> : null}
        </div>
        <div className="download-hero-card">
          <p className="ad-label">Available now</p>
          <ul className="platform-status">
            {PLATFORMS.map((platform) => {
              const file = fileFor(files, platform)
              return (
                <li key={platform.id} className={file ? 'ready' : 'pending'}>
                  <span className="platform-icon letter" aria-hidden="true">{platform.icon}</span>
                  <div><strong>{platform.label}</strong><small>{file ? size(file.bytes) : platform.id === 'ios' ? 'TestFlight pending' : 'Build pending'}</small></div>
                  <span className="platform-dot" aria-hidden="true" />
                </li>
              )
            })}
          </ul>
          <button className="text-button" onClick={() => openModal('install')}>Install the web app instead <span aria-hidden="true">→</span></button>
        </div>
      </div>

      <section className="section">
        <div className="section-heading left">
          <p className="eyebrow">Every build</p>
          <h2>Pick the screen you are on.</h2>
        </div>
        <div className="download-grid">
          {PLATFORMS.map((platform) => {
            const file = fileFor(files, platform)
            return (
              <article className={'download-card ' + (file ? 'ready' : 'pending') + (platform.id === detected ? ' detected' : '')} key={platform.id}>
                <div className="download-card-head">
                  <span className="platform-icon big letter" aria-hidden="true">{platform.icon}</span>
                  <div>
                    <h3>{platform.label}{platform.id === detected ? <em className="detected-tag">your device</em> : null}</h3>
                    <p>{platform.blurb}</p>
                  </div>
                </div>
                {file ? (
                  <>
                    <div className="file-row">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">{size(file.bytes)}</span>
                    </div>
                    <div className="file-hash">
                      <code>{file.sha256.slice(0, 16)}…</code>
                      <button className="text-button tiny" onClick={() => copyChecksum(file)}>{copied === file.name ? 'Copied ✓' : 'Copy full SHA-256'}</button>
                    </div>
                    <a className="button primary small full" href={urlFor(file)} download>Download {platform.label} <span aria-hidden="true">↓</span></a>
                  </>
                ) : (
                  <div className="pending-box">
                    <strong>{platform.id === 'ios' ? 'Signing not wired yet' : 'Build not published yet'}</strong>
                    <p>{platform.id === 'ios' ? 'iOS needs macOS, Xcode, and an Apple developer account. The project is scaffolded and synced in this repo.' : platform.id === 'android' ? 'The Android project is synced. Build the APK in Android Studio and drop it into releases/downloads/.' : 'Package this platform on its own OS with npm run desktop:package and publish it here.'}</p>
                  </div>
                )}
                <ol className="install-steps">
                  {platform.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
              </article>
            )
          })}
        </div>
      </section>

      <section className="note-panel">
        <p className="eyebrow">No trapdoors</p>
        <h2>Same build, same guarantees.</h2>
        <p>Every package runs the same engine as the web app. Local storage only, no account, no telemetry. Pro is one code, checked on the device. If a download is blocked, the web app is not.</p>
        <div className="note-actions">
          <button className="button primary small" onClick={() => navigate('wizard')}>Score my job in the browser <span aria-hidden="true">→</span></button>
          <button className="text-button" onClick={() => openModal('method')}>Read the method</button>
        </div>
      </section>

      <PartnerCard />
      <AdSlot consent={consent} pro={state.pro} placement="downloads" onExplore={() => openModal('method')} />
    </div>
  )
}
