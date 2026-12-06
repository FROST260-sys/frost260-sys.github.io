export interface PartnerOffer {
  enabled: boolean
  label: string
  title: string
  copy: string
  cta: string
  url: string
}

const EMPTY: PartnerOffer = { enabled: false, label: 'Partner', title: '', copy: '', cta: 'Visit partner', url: '' }

let cache: Promise<PartnerOffer> | null = null

function clean(value: unknown): PartnerOffer {
  if (!value || typeof value !== 'object') return EMPTY
  const raw = value as Record<string, unknown>
  const url = typeof raw.url === 'string' ? raw.url.trim() : ''
  if (raw.enabled !== true || !/^https:\/\//.test(url)) return EMPTY
  return {
    enabled: true,
    label: typeof raw.label === 'string' && raw.label ? raw.label.slice(0, 24) : 'Partner',
    title: typeof raw.title === 'string' ? raw.title.slice(0, 80) : '',
    copy: typeof raw.copy === 'string' ? raw.copy.slice(0, 240) : '',
    cta: typeof raw.cta === 'string' && raw.cta ? raw.cta.slice(0, 40) : 'Visit partner',
    url
  }
}

export function loadPartner(): Promise<PartnerOffer> {
  if (cache) return cache
  const target = import.meta.env.VITE_PARTNER_URL || new URL('partner.json', document.baseURI).href
  cache = fetch(target, { credentials: 'omit' })
    .then((response) => response.ok ? response.json() : EMPTY)
    .then(clean)
    .catch(() => EMPTY)
  return cache
}
