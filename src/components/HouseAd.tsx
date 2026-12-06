export function HouseAd({ onExplore, compact = false }: { onExplore?: () => void; compact?: boolean }) {
  const name = import.meta.env.VITE_SPONSOR_NAME ?? ''
  const url = import.meta.env.VITE_SPONSOR_URL ?? ''
  const copy = import.meta.env.VITE_SPONSOR_COPY ?? 'A useful product for people mapping their next move.'
  const cta = import.meta.env.VITE_SPONSOR_CTA ?? 'Visit sponsor'
  const contact = import.meta.env.VITE_CONTACT_EMAIL ?? ''
  const hasSponsor = Boolean(name && url)

  return (
    <section className={'ad-card ' + (compact ? 'ad-compact' : '')} aria-label="Advertising">
      <div className="ad-mark" aria-hidden="true"><span>A</span></div>
      <div className="ad-copy">
        <p className="ad-label">{hasSponsor ? 'SPONSORED' : 'AD SPACE'}</p>
        <h3>{hasSponsor ? name : 'Put your product in front of people thinking about their next move.'}</h3>
        <p>{hasSponsor ? copy : 'Direct sponsor placement. One clear card, no tracking pixels, no pop-ups.'}</p>
      </div>
      {hasSponsor ? (
        <a className="button ghost small" href={url} target="_blank" rel="sponsored noopener noreferrer">{cta} <span aria-hidden="true">↗</span></a>
      ) : (
        <a className="button ghost small" href={contact ? 'mailto:' + contact + '?subject=Adjacent%20sponsor%20slot' : '#method'} onClick={contact ? undefined : (event) => { event.preventDefault(); onExplore?.() }}>{contact ? 'Ask about this slot' : 'How this works'} <span aria-hidden="true">↗</span></a>
      )}
    </section>
  )
}
