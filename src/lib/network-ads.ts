export interface NetworkSlot {
  html: string
  height?: number
  width?: number
  label?: string
}

export interface NetworkAdConfig {
  enabled: boolean
  slots: Record<string, NetworkSlot>
}

const EMPTY: NetworkAdConfig = { enabled: false, slots: {} }
const MAX_HTML = 40000

let cache: Promise<NetworkAdConfig> | null = null

function cleanSlot(value: unknown): NetworkSlot | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (typeof raw.html !== 'string' || !raw.html.trim() || raw.html.length > MAX_HTML) return null
  const height = typeof raw.height === 'number' && Number.isFinite(raw.height) ? Math.min(600, Math.max(50, Math.round(raw.height))) : 250
  const width = typeof raw.width === 'number' && Number.isFinite(raw.width) ? Math.min(1200, Math.max(120, Math.round(raw.width))) : undefined
  return {
    html: raw.html,
    height,
    width,
    label: typeof raw.label === 'string' && raw.label ? raw.label.slice(0, 40) : 'Sponsored'
  }
}

function cleanConfig(value: unknown): NetworkAdConfig {
  if (!value || typeof value !== 'object') return EMPTY
  const raw = value as Record<string, unknown>
  if (raw.enabled !== true) return EMPTY
  const slots: Record<string, NetworkSlot> = {}
  if (raw.slots && typeof raw.slots === 'object') {
    for (const [name, slot] of Object.entries(raw.slots as Record<string, unknown>)) {
      const cleaned = cleanSlot(slot)
      if (cleaned) slots[name] = cleaned
    }
  }
  return { enabled: true, slots }
}

export function loadNetworkAds(): Promise<NetworkAdConfig> {
  if (cache) return cache
  const url = import.meta.env.VITE_AD_SLOTS_URL || new URL('ad-slots.json', document.baseURI).href
  cache = fetch(url, { credentials: 'omit' })
    .then((response) => response.ok ? response.json() : EMPTY)
    .then(cleanConfig)
    .catch(() => EMPTY)
  return cache
}

export function slotFor(config: NetworkAdConfig, placement: string): NetworkSlot | null {
  if (!config.enabled) return null
  return config.slots[placement] ?? config.slots.default ?? null
}

export function buildAdDocument(slot: NetworkSlot): string {
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<base target="_blank"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}' +
    'body{display:flex;align-items:center;justify-content:center;min-height:100%}' +
    'img,iframe{max-width:100%}</style></head><body>' + slot.html + '</body></html>'
}
