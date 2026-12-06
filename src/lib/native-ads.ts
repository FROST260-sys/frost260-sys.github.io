import type { AppPlatform } from './platform'

interface NativeConsent {
  canRequestAds: boolean
  required: boolean
  formAvailable: boolean
}

export interface NativeAdSettings {
  platform: AppPlatform
  enabled: boolean
  testMode: boolean
  bannerId: string
}

export interface NativeAdsSdk {
  requestConsentInfo: () => Promise<NativeConsent>
  showConsentForm: () => Promise<NativeConsent>
  initialize: () => Promise<void>
  showBanner: (options: { adId: string; isTesting: boolean }) => Promise<void>
  removeBanner: () => Promise<void>
}

export async function startNativeBanner(sdk: NativeAdsSdk, settings: NativeAdSettings, isActive = () => true): Promise<{ status: 'disabled' | 'blocked' | 'shown' | 'unavailable' }> {
  if (!settings.enabled || !['android', 'ios'].includes(settings.platform) || !isActive()) return { status: 'disabled' }
  const adId = settings.testMode ? settings.platform === 'ios' ? 'ca-app-pub-3940256099942544/2934735716' : 'ca-app-pub-3940256099942544/6300978111' : settings.bannerId
  if (!/^ca-app-pub-[0-9]{16}[/][0-9]{10}$/.test(adId) || (!settings.testMode && adId.startsWith('ca-app-pub-3940256099942544/'))) return { status: 'disabled' }
  try {
    let consent = await sdk.requestConsentInfo()
    if (!isActive()) return { status: 'disabled' }
    if (consent.required && consent.formAvailable) consent = await sdk.showConsentForm()
    if (!consent.canRequestAds) return { status: 'blocked' }
    if (!isActive()) return { status: 'disabled' }
    await sdk.initialize()
    if (!isActive()) return { status: 'disabled' }
    await sdk.showBanner({ adId, isTesting: settings.testMode })
    if (!isActive()) { await sdk.removeBanner(); return { status: 'disabled' } }
    return { status: 'shown' }
  } catch {
    return { status: 'unavailable' }
  }
}
