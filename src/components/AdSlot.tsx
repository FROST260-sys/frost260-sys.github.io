import { useEffect, useRef, useState } from 'react'
import { adConfig, canRequestAds, type ConsentData } from '../lib/ads'
import { appPlatform, permitsBrowserAds } from '../lib/platform'
import { HouseAd } from './HouseAd'
import { NativeAdSlot } from './NativeAdSlot'
import { NetworkAdSlot } from './NetworkAdSlot'

type TcfApi = (command: string, version: number, callback: (data: ConsentData, success: boolean) => void, parameter?: number) => void

declare global {
  interface Window {
    __tcfapi?: TcfApi
    adsbygoogle?: Record<string, never>[]
    googlefc?: { showRevocationMessage?: () => void }
  }
  interface Navigator {
    readonly globalPrivacyControl?: boolean
  }
}

export function useAdConsent() {
  const [consent, setConsent] = useState<ConsentData>()
  useEffect(() => {
    if (!adConfig.enabled || !permitsBrowserAds(appPlatform()) || navigator.globalPrivacyControl) return
    const cmpEnabled = import.meta.env.VITE_GOOGLE_CMP_ENABLED !== 'false'
    if (cmpEnabled && /^ca-pub-[0-9]{16}$/.test(adConfig.client) && !document.getElementById('adjacent-cmp')) {
      const script = document.createElement('script')
      script.id = 'adjacent-cmp'
      script.async = true
      script.src = 'https://fundingchoicesmessages.google.com/i/' + adConfig.client.replace('ca-', '') + '?ers=1'
      document.head.append(script)
    }
    let listenerId: number | undefined
    let attempts = 0
    let disposed = false
    let previouslyAllowed = false
    let timer: ReturnType<typeof setTimeout>
    function attach() {
      if (disposed) return
      if (window.__tcfapi) {
        try {
          window.__tcfapi('addEventListener', 2, (data, success) => {
            if (disposed) return
            listenerId = data?.listenerId
            const next = success && data ? data : undefined
            const allowed = canRequestAds(adConfig, next)
            if (previouslyAllowed && !allowed) { window.location.reload(); return }
            previouslyAllowed = allowed
            setConsent(next)
          })
        } catch { setConsent(undefined) }
      } else if (++attempts < 40) {
        timer = setTimeout(attach, 250)
      }
    }
    attach()
    return () => {
      disposed = true
      clearTimeout(timer)
      if (listenerId !== undefined) window.__tcfapi?.('removeEventListener', 2, () => {}, listenerId)
    }
  }, [])
  return consent
}

function WebAdSlot({ consent, onExplore, placement }: { consent: ConsentData | undefined; onExplore?: () => void; placement: string }) {
  const allowed = canRequestAds(adConfig, consent) && !navigator.globalPrivacyControl
  const ref = useRef<HTMLModElement>(null)
  const pushed = useRef(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!allowed || pushed.current) return
    let disposed = false
    function requestAd() {
      if (disposed || pushed.current || !ref.current || ref.current.offsetWidth === 0) return
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({})
        pushed.current = true
      } catch {
        setFailed(true)
      }
    }
    let script = document.getElementById('adjacent-adsense') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'adjacent-adsense'
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + adConfig.client
      document.head.append(script)
    }
    const onLoad = () => { if (script) script.dataset.loaded = 'true'; requestAd() }
    const onError = () => { if (!disposed) setFailed(true) }
    script.addEventListener('load', onLoad)
    script.addEventListener('error', onError)
    if (script.dataset.loaded === 'true') requestAd()
    return () => { disposed = true; script?.removeEventListener('load', onLoad); script?.removeEventListener('error', onError) }
  }, [allowed])

  if (allowed && !failed) {
    return (
      <section className="live-ad" aria-label="Advertisement">
        <span className="ad-label">ADVERTISEMENT{adConfig.testMode ? ' · TEST MODE' : ''}</span>
        <ins
          ref={ref}
          className="adsbygoogle"
          style={{ display: 'block', minHeight: 120 }}
          data-ad-client={adConfig.client}
          data-ad-slot={adConfig.slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
          data-adtest={adConfig.testMode ? 'on' : undefined}
        />
      </section>
    )
  }
  return <NetworkAdSlot placement={placement} onExplore={onExplore} />
}

export function AdSlot({ consent, pro, onExplore, placement = 'default' }: { consent: ConsentData | undefined; pro: boolean; onExplore?: () => void; placement?: string }) {
  if (pro) return null
  const platform = appPlatform()
  if (platform === 'android' || platform === 'ios') return <NativeAdSlot onExplore={onExplore} />
  if (platform === 'desktop') return <HouseAd onExplore={onExplore} />
  return <WebAdSlot consent={consent} onExplore={onExplore} placement={placement} />
}
