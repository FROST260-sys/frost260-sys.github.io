import type { GoogleSession } from '../lib/google'

export function GoogleAccountButton({ session, enabled, onSignIn, onOpen, busy }: {
  session: GoogleSession | null
  enabled: boolean
  onSignIn: () => void
  onOpen: () => void
  busy: boolean
}) {
  if (!enabled) return null
  if (session) {
    return (
      <button className="google-account" onClick={onOpen} aria-label={'Google account: ' + session.user.email}>
        {session.user.picture
          ? <img src={session.user.picture} alt="" referrerPolicy="no-referrer" />
          : <span className="google-avatar" aria-hidden="true">{session.user.name.slice(0, 1).toUpperCase()}</span>}
        <span className="google-account-name">{session.user.name.split(' ')[0]}</span>
      </button>
    )
  }
  return (
    <button className="button ghost small google-signin" onClick={onSignIn} disabled={busy}>
      <span className="google-g" aria-hidden="true">G</span>{busy ? 'Opening Google…' : 'Sign in'}
    </button>
  )
}
