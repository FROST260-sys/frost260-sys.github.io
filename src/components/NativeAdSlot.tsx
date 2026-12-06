import { useEffect, useState } from 'react'
import { appPlatform } from '../lib/platform'
import { startNativeBanner } from '../lib/native-ads'
import { HouseAd } from './HouseAd'

export function NativeAdSlot({ onExplore }: { onExplore?: () => void }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (import.meta.env.VITE_NATIVE_ADS_ENABLED !== 'true') return
    let disposed = false
    let cleanup: (() => Promise<void>) | undefined
    const setHeight = (height: number) => document.documentElement.style.setProperty('--native-ad-height', String(Math.min(250, Math.max(0, height))) + 'px')

    async function start() {
      try {
        const { AdMob, AdmobConsentStatus, BannerAdSize, BannerAdPosition, BannerAdPluginEvents } = await import('@capacitor-community/admob')
        if (disposed) return
        const listener = await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => { if (!disposed) setHeight(size.height) })
        cleanup = async () => { await listener.remove(); await AdMob.removeBanner() }
        const platform = appPlatform()
        const normalize = (value: { canRequestAds: boolean; status: string; isConsentFormAvailable?: boolean }) => ({
          canRequestAds: value.canRequestAds,
          required: value.status === AdmobConsentStatus.REQUIRED,
          formAvailable: value.isConsentFormAvailable === true
        })
        const result = await startNativeBanner({
          requestConsentInfo: async () => normalize(await AdMob.requestConsentInfo()),
          showConsentForm: async () => normalize(await AdMob.showConsentForm()),
          initialize: () => AdMob.initialize(),
          showBanner: (options) => AdMob.showBanner({ ...options, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, npa: true }),
          removeBanner: () => AdMob.removeBanner()
        }, {
          platform,
          enabled: true,
          testMode: import.meta.env.VITE_NATIVE_ADS_TEST_MODE !== 'false',
          bannerId: platform === 'ios' ? import.meta.env.VITE_ADMOB_IOS_BANNER_ID ?? '' : import.meta.env.VITE_ADMOB_ANDROID_BANNER_ID ?? ''
        }, () => !disposed)
        if (!disposed) {
          setShown(result.status === 'shown')
          if (result.status !== 'shown') setHeight(0)
        }
      } catch {
        if (!disposed) { setShown(false); setHeight(0) }
      }
    }

    void start()
    return () => {
      disposed = true
      setHeight(0)
      void cleanup?.().catch(() => {})
    }
  }, [])

  return shown ? <p className="native-ad-note">Advertisement · Your privacy choices apply.</p> : <HouseAd onExplore={onExplore} compact />
}
