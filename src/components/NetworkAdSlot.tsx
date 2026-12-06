import { useEffect, useState } from 'react'
import { buildAdDocument, loadNetworkAds, slotFor, type NetworkSlot } from '../lib/network-ads'
import { HouseAd } from './HouseAd'

export function NetworkAdSlot({ placement, onExplore }: { placement: string; onExplore?: () => void }) {
  const [slot, setSlot] = useState<NetworkSlot | null | undefined>(undefined)

  useEffect(() => {
    let live = true
    void loadNetworkAds().then((config) => { if (live) setSlot(slotFor(config, placement)) })
    return () => { live = false }
  }, [placement])

  if (slot === undefined) return null
  if (!slot || navigator.globalPrivacyControl) return <HouseAd onExplore={onExplore} />

  return (
    <section className="live-ad network-ad" aria-label={slot.label ?? 'Sponsored'}>
      <span className="ad-label">{slot.label ?? 'Sponsored'}</span>
      <iframe
        title={slot.label ?? 'Sponsored placement'}
        srcDoc={buildAdDocument(slot)}
        style={{ height: slot.height ?? 250, width: slot.width ? '100%' : undefined, maxWidth: slot.width ? slot.width + 'px' : undefined, margin: slot.width ? '0 auto' : undefined }}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  )
}
