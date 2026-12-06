import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './design.css'
import { appPlatform } from './lib/platform'

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="error-page">
        <img src="./icon.svg" width="48" height="48" alt="" />
        <h1>A clean cut, then a hiccup.</h1>
        <p>The view could not open. Reload to try again. Your saved score stays on this device.</p>
        <button className="button primary" onClick={() => location.reload()}>Reload</button>
      </main>
    )
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(<ErrorBoundary><App /></ErrorBoundary>)
document.documentElement.classList.add('platform-' + appPlatform())

if (import.meta.env.PROD && appPlatform() === 'web' && !import.meta.env.VITE_APP_TARGET && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline cache is optional; the app still works online.
    })
  })
}
