import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { PointOfInterest } from './thethCatalog'

import { googleMapsBrowserKey as browserKey, loadPlaces } from './googlePlaces'

function GooglePlaceWidget({ placeId, apiKey, mode }: { placeId: string; apiKey: string; mode: 'reviews' | 'overview' }) {
  const container = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')

  useEffect(() => {
    const host = container.current
    let cancelled = false
    const fail = () => {
      if (cancelled) return
      cancelled = true
      window.clearTimeout(timeout)
      host?.replaceChildren()
      setStatus('unavailable')
    }
    const timeout = window.setTimeout(fail, 12000)

    loadPlaces(apiKey).then(() => {
      if (cancelled || !host) return
      const widget = document.createElement('gmp-place-details')
      const place = document.createElement('gmp-place-details-place-request')
      place.setAttribute('place', placeId)
      const content = mode === 'overview' ? ['gmp-place-rating'] : ['gmp-place-rating', 'gmp-place-review-summary']
      widget.append(place, ...content.map((tag) => document.createElement(tag)), document.createElement('gmp-place-attribution'))
      widget.addEventListener('gmp-error', fail, { once: true })
      widget.addEventListener('gmp-load', () => {
        if (cancelled) return
        window.clearTimeout(timeout)
        setStatus('ready')
      }, { once: true })
      host.append(widget)
    }).catch(fail)

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      host?.replaceChildren()
    }
  }, [apiKey, placeId, mode])

  return (
    <>
      <div ref={container} className="google-review-widget" />
      {mode === 'reviews' && status === 'loading' && <p role="status">Loading visitor reviews…</p>}
      {mode === 'reviews' && status === 'unavailable' && <p role="status">Google reviews are unavailable here.</p>}
      {mode === 'reviews' && status === 'ready' && <p>If the listing has no review summary, you can open its reviews on Google Maps.</p>}
    </>
  )
}

export function GoogleVisitorReviews({ point }: { point: PointOfInterest }) {
  return <GooglePlaceReviews placeId={point.googlePlace?.id} query={`${point.localName}, Theth, Albania`} />
}

export function GooglePlaceOverview({ placeId }: { placeId?: string }) {
  return browserKey && placeId ? <GooglePlaceWidget placeId={placeId} apiKey={browserKey} mode="overview" /> : null
}

export function GooglePlaceReviews({ placeId, query, heading = 'Visitor reviews' }: { placeId?: string; query: string; heading?: string }) {
  const [opened, setOpened] = useState(false)
  const Heading = heading === 'Visitor reviews' ? 'h4' : 'h2'
  const maps = new URL('https://www.google.com/maps/search/')
  maps.searchParams.set('api', '1')
  maps.searchParams.set('query', query)
  if (placeId) maps.searchParams.set('query_place_id', placeId)

  return (
    <section className="visitor-reviews" aria-label={heading}>
      <Heading>{heading}</Heading>
      {browserKey && placeId && (opened
        ? <GooglePlaceWidget placeId={placeId} apiKey={browserKey} mode="reviews" />
        : <button type="button" onClick={() => setOpened(true)}>Show Google ratings and review summary</button>)}
      <a href={maps.href} target="_blank" rel="noreferrer">Read reviews on Google Maps <ArrowUpRight size={13} aria-hidden="true" /></a>
      {browserKey && placeId && <details className="review-service-notice">
        <summary>Google Maps terms and privacy</summary>
        <p>This card includes Google Maps content. Loading it connects your browser to Google. Use is subject to the current{' '}
          <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noreferrer">Google Maps terms</a> and{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Privacy Policy</a>.</p>
      </details>}
    </section>
  )
}
