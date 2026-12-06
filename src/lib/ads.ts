export interface AdConfig {
  enabled: boolean
  client: string
  slot: string
  testMode: boolean
}

export interface ConsentData {
  cmpStatus?: string
  eventStatus?: string
  gdprApplies?: boolean
  listenerId?: number
  purpose?: { consents?: Record<number, boolean> }
  vendor?: { consents?: Record<number, boolean> }
}

export function validateAdConfig(config: AdConfig): boolean {
  return config.enabled && /^ca-pub-[0-9]{16}$/.test(config.client) && /^[0-9]{10}$/.test(config.slot)
}

export function canRequestAds(config: AdConfig, consent: ConsentData | undefined): boolean {
  if (!validateAdConfig(config) || !consent || consent.cmpStatus !== 'loaded' || !['tcloaded', 'useractioncomplete'].includes(consent.eventStatus ?? '')) return false
  if (consent.gdprApplies === false) return true
  if (consent.gdprApplies !== true) return false
  return [1, 3, 4].every((purpose) => consent.purpose?.consents?.[purpose] === true) && consent.vendor?.consents?.[755] === true
}

export const adConfig: AdConfig = {
  enabled: import.meta.env.VITE_ADS_ENABLED === 'true',
  client: import.meta.env.VITE_ADSENSE_CLIENT ?? '',
  slot: import.meta.env.VITE_ADSENSE_SLOT ?? '',
  testMode: import.meta.env.VITE_ADSENSE_TEST_MODE !== 'false'
}
