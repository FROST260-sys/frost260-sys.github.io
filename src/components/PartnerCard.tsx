import { useEffect, useState } from 'react'
import { loadPartner, type PartnerOffer } from '../lib/partner'

export function PartnerCard() {
  const [offer, setOffer] = useState<PartnerOffer | null>(null)

  useEffect(() => {
    let live = true
    void loadPartner().then((value) => { if (live) setOffer(value) })
    return () => { live = false }
  }, [])

  if (!offer || !offer.enabled) return null

  return (
    <section className="partner-card" aria-label={offer.label}>
      <div className="partner-mark" aria-hidden="true">A</div>
      <div className="partner-copy">
        <p className="ad-label">{offer.label}</p>
        <h3>{offer.title}</h3>
        <p>{offer.copy}</p>
      </div>
      <a className="button ghost small" href={offer.url} target="_blank" rel="sponsored nofollow noopener noreferrer">
        {offer.cta} <span aria-hidden="true">↗</span>
      </a>
    </section>
  )
}
