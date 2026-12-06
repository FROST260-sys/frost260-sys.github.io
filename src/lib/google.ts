export interface GoogleUser {
  sub: string
  email: string
  name: string
  picture: string
}

export interface GoogleSession {
  user: GoogleUser
  token: string
  expiresAt: number
}

interface TokenResponse {
  access_token?: string
  expires_in?: number
  error?: string
}

interface TokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void
}

interface GoogleApi {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string
        scope: string
        callback: (response: TokenResponse) => void
        error_callback?: (error: { type?: string; message?: string }) => void
      }) => TokenClient
      revoke: (token: string, done?: () => void) => void
    }
  }
}

declare global {
  interface Window { google?: GoogleApi }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
const SCOPES = 'openid email profile https://www.googleapis.com/auth/drive.appdata'
const SESSION_KEY = 'adjacent.google.session'
const DRIVE_NAME = 'adjacent-state.json'

export const googleEnabled = /^[0-9]+-[0-9a-z]+\.apps\.googleusercontent\.com$/i.test(CLIENT_ID)

let loader: Promise<void> | null = null

export function loadGoogle(): Promise<void> {
  if (!googleEnabled) return Promise.reject(new Error('Google sign-in is not configured.'))
  if (window.google) return Promise.resolve()
  if (loader) return loader
  loader = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById('adjacent-gsi') as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Google script failed to load.')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.id = 'adjacent-gsi'
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Google script failed to load.'))
    document.head.append(script)
  })
  return loader
}

export function readSession(): GoogleSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const value = JSON.parse(raw) as GoogleSession
    if (!value?.token || !value?.user?.email || value.expiresAt < Date.now() + 30000) return null
    return value
  } catch { return null }
}

function writeSession(session: GoogleSession | null) {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {}
}

export async function signInWithGoogle(): Promise<GoogleSession> {
  await loadGoogle()
  const api = window.google
  if (!api) throw new Error('Google sign-in is unavailable in this browser.')

  const token = await new Promise<TokenResponse>((resolve, reject) => {
    const client = api.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response) => response.error ? reject(new Error(response.error)) : resolve(response),
      error_callback: (error) => reject(new Error(error.message ?? error.type ?? 'Google sign-in was cancelled.'))
    })
    client.requestAccessToken({ prompt: '' })
  })

  if (!token.access_token) throw new Error('Google did not return an access token.')
  const profile = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: 'Bearer ' + token.access_token }
  })
  if (!profile.ok) throw new Error('Google profile could not be read.')
  const user = await profile.json() as GoogleUser
  const session: GoogleSession = {
    user: { sub: user.sub, email: user.email, name: user.name, picture: user.picture },
    token: token.access_token,
    expiresAt: Date.now() + Math.max(60, token.expires_in ?? 3600) * 1000
  }
  writeSession(session)
  return session
}

export function signOutGoogle(session: GoogleSession | null) {
  if (session && window.google?.accounts.oauth2) {
    try { window.google.accounts.oauth2.revoke(session.token, () => {}) } catch {}
  }
  writeSession(null)
}

async function findBackup(token: string): Promise<{ id: string; modifiedTime?: string } | null> {
  const query = encodeURIComponent("name='" + DRIVE_NAME + "' and trashed=false")
  const response = await fetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q=' + query, {
    headers: { Authorization: 'Bearer ' + token }
  })
  if (!response.ok) throw new Error('Drive lookup failed. Sign in again and retry.')
  const data = await response.json() as { files?: Array<{ id: string; modifiedTime?: string }> }
  return data.files?.[0] ?? null
}

export async function saveGoogleBackup(token: string, json: string): Promise<string> {
  const existing = await findBackup(token)
  if (existing) {
    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files/' + existing.id + '?uploadType=media', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: json
    })
    if (!response.ok) throw new Error('Drive backup failed.')
    return new Date().toISOString()
  }
  const boundary = 'adjacent' + Math.random().toString(36).slice(2)
  const body = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify({ name: DRIVE_NAME, parents: ['appDataFolder'] }) +
    '\r\n--' + boundary + '\r\nContent-Type: application/json\r\n\r\n' + json +
    '\r\n--' + boundary + '--'
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'multipart/related; boundary=' + boundary },
    body
  })
  if (!response.ok) throw new Error('Drive backup failed.')
  return new Date().toISOString()
}

export async function loadGoogleBackup(token: string): Promise<string | null> {
  const existing = await findBackup(token)
  if (!existing) return null
  const response = await fetch('https://www.googleapis.com/drive/v3/files/' + existing.id + '?alt=media', {
    headers: { Authorization: 'Bearer ' + token }
  })
  if (!response.ok) throw new Error('Drive restore failed.')
  return response.text()
}
