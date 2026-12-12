import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Clock3, Footprints, MapPin, Pencil, X } from 'lucide-react'
import type { DayPlan, Travel } from './dayPlanner'
import { clock } from './plannerDraft'
import { RoutePreview } from './RoutePreview'

const photos: Record<string, { file?: string; author: string; source: string; license: 'CC0 1.0' | 'CC BY-SA 4.0' }> = {
  'theth-church': { file: 'theth', author: 'peter_h', source: 'Theth_Church_Albania.jpg', license: 'CC0 1.0' },
  'theth-lock-in-tower': { author: 'ViolaCiv', source: 'Kulla_e_Ngujimit,_Theth.jpg', license: 'CC BY-SA 4.0' },
  'grunas-waterfall': { author: 'Leeturtle', source: 'Waterfall_of_Grunas_in_Theth.jpg', license: 'CC BY-SA 4.0' },
  'nderlysaj-rock-pools': { author: 'Rrozafa', source: 'Vaskat_ne_Theth.jpg', license: 'CC BY-SA 4.0' },
  'theth-blue-eye': { author: 'HansiBrahimasi', source: 'The_Blue_Eye_of_Theth.jpg', license: 'CC BY-SA 4.0' },
}

function routeToVisits(plan: DayPlan) {
  let legs: Travel[] = []
  return plan.steps.flatMap((step) => {
    if (step.kind === 'travel') legs.push(step)
    if (step.kind !== 'visit') return []
    const visit = { ...step, legs }
    legs = []
    return [visit]
  })
}

type Props = {
  plan: DayPlan
  onEdit: () => void
  onClose: () => void
  extras: ReactNode
  options: ReactNode
  schedule: (select: (id: string) => void, activeId: string) => ReactNode
}

export function TripPreview({ plan, onEdit, onClose, extras, options, schedule }: Props) {
  const visits = useMemo(() => routeToVisits(plan), [plan])
  const [index, setIndex] = useState(0)
  const [brokenPhoto, setBrokenPhoto] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const active = visits[Math.min(index, visits.length - 1)]
  const { point, legs } = active
  const source = photos[point.id]
  const nextVisit = visits[index + 1]
  const walk = legs.filter(({ mode }) => mode === 'walk').reduce((sum, leg) => sum + leg.minutes, 0)
  const matched = plan.interests.filter((interest) => point.planning.interests.includes(interest))
  const socialList = matched.length ? new Intl.ListFormat('en', { type: 'conjunction' }).format(matched) : ''
  const reason = socialList ? `It matches your interest in ${socialList} and fits the time and walking limits for this day.`
    : !legs.length ? 'The visit fits your schedule and starts where you already are.'
    : 'The route and visit fit the time and walking limits for this day.'

  useEffect(() => {
    const panel = heading.current?.closest('.sidebar')
    panel?.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [])

  function selectStop(offset: number) {
    setIndex(offset)
    document.getElementById('preview-title')?.closest('.sidebar')?.scrollTo({ top: 0 })
  }

  return <article className="trip-preview" aria-labelledby="preview-title">
    <div className="trip-preview-inner">
      <header className="trip-preview-header">
        <div><p><MapPin size={14} aria-hidden="true" /> Theth, Albania</p><h2 id="preview-title" ref={heading} tabIndex={-1}>Preview your day</h2></div>
        <div className="trip-preview-actions">
          <button className="trip-secondary" type="button" onClick={onEdit}><Pencil size={15} aria-hidden="true" /> Edit plan</button>
          <button className="icon-button" type="button" aria-label="Close preview" onClick={onClose}><X size={19} /></button>
        </div>
      </header>
      <p className="trip-overview">Starts at <strong>{plan.start.name}</strong><span> · </span><strong>{clock(plan.departure)}–{clock(plan.arrival)}</strong></p>
      <div className="trip-feature">
        <section className="trip-highlight" aria-labelledby="preview-stop-name">
          {source && brokenPhoto !== point.id && <figure>
            <img src={`${import.meta.env.BASE_URL}places/${source.file ?? point.id}.jpg`} alt={point.name} onError={() => setBrokenPhoto(point.id)} />
            <figcaption><a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(source.source)}`} target="_blank" rel="noreferrer">{source.author}</a> · <a
              href={source.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by-sa/4.0/'}
              target="_blank" rel="noreferrer">{source.license}</a> · Cropped for display</figcaption>
          </figure>}
          <div className="trip-highlight-copy" aria-live="polite">
            <p className="trip-stop-index">{index === 0 ? 'First recommendation' : `Stop ${active.number} of ${visits.length}`}</p>
            <h3 id="preview-stop-name">{point.name}</h3>
            <p className="trip-experience">{point.detail}</p>
            <p className="trip-reason"><strong>Why this stop</strong> {reason}</p>
            <dl className="trip-timing">
              <div><dt><Footprints size={16} aria-hidden="true" /> Walk to stop</dt><dd>{walk ? `About ${walk} min` : legs.length ? 'No walking on this leg' : 'At your starting point'}</dd></div>
              <div><dt><Clock3 size={16} aria-hidden="true" /> Time at stop</dt><dd>{active.end - active.start} min planned</dd></div>
            </dl>
          </div>
        </section>
        <RoutePreview point={point} legs={legs} origin={legs[0]?.from.coordinates ?? plan.start.coordinates} />
      </div>
      <section className="trip-stops" aria-labelledby="trip-stops-title">
        <div className="trip-stops-header"><h3 id="trip-stops-title">Your stops</h3>
          <button className="trip-next" type="button" disabled={!nextVisit} onClick={() => selectStop(index + 1)}>
            Next stop <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        <ol>{visits.map(({ point: stop, start, number }, offset) => <li key={stop.id}>
          <button type="button" aria-current={offset === index ? 'step' : undefined} onClick={() => selectStop(offset)}>
            <span className="trip-number">{number}</span><span>{stop.name}</span><time>{clock(start)}</time>
          </button>
        </li>)}</ol>
      </section>
      <div className="trip-extras">{extras}{options}
        <details><summary>Full schedule and travel notes</summary>{schedule((id) => {
          const offset = visits.findIndex(({ point: stop }) => stop.id === id)
          if (offset >= 0) selectStop(offset)
        }, point.id)}</details>
      </div>
    </div>
  </article>
}
