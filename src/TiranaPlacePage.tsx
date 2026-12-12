import { useMemo } from 'react'
import { ArrowLeft, ArrowUpRight, Check, MapPin, Moon, Navigation, Plus } from 'lucide-react'
import { tiranaCheckedOn, type PlacePrice, type TiranaEvent, type TiranaPlace } from './tiranaCatalog'
import { GooglePlaceOverview, GooglePlaceReviews } from './GoogleVisitorReviews'
import { TiranaMiniMap } from './TiranaMiniMap'
import { directions } from './tiranaLinks'
import { TiranaPlaceGallery } from './TiranaPlaceGallery'
import { crowdEstimate, datedEvent } from './tiranaPlanning'
import { priceAmount, priceKind, stopPrice } from './tiranaPrices'
import { eveningEvent, openNow, type TiranaTime } from './tiranaTime'
import { venueVisitDetails } from './tiranaVenueVisitDetails'
import type { Profile } from './tiranaProfile'
import './TiranaPlacePage.css'

const checkedDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
const formatDate = (value: string) => checkedDate.format(new Date(value + 'T12:00:00Z'))

function Prices({ place, event }: { place: TiranaPlace; event?: TiranaEvent }) {
  const rows: PlacePrice[] = event ? [
    {
      label: event.name + ' ticket', unit: 'ticket', rate: { kind: 'unknown' }, source: event.url, checkedOn: event.checkedOn, ...event.price,
    },
    ...place.prices.filter(({ label }) => label !== 'Event ticket' && label !== 'Match ticket'),
  ] : place.prices
  return <section className="tirana-place-section" aria-labelledby="tirana-place-prices">
    <h2 id="tirana-place-prices">Prices</h2>
    <dl className="tirana-price-list">
      {rows.map((price) => <div key={price.label}>
        <dt>{price.label}{price.note && <small>{price.note}</small>}</dt>
        <dd>
          {price.rate.kind === 'unknown' ? <><a href={price.source} target="_blank" rel="noreferrer">Check price <ArrowUpRight size={13} aria-hidden="true" /></a> <span>/{price.unit}</span></>
            : <strong>{price.rate.kind === 'fixed' && price.rate.amount === 0 && 'Free · '}{priceAmount(price)} <span>/{price.unit}</span></strong>}
          <small>{priceKind(price)} · <time dateTime={price.checkedOn}>{formatDate(price.checkedOn)}</time>
            {price.rate.kind !== 'unknown' && <> · <a href={price.source} target="_blank" rel="noreferrer">Source <ArrowUpRight size={12} aria-hidden="true" /></a></>}
          </small>
          {price.confirmUrl && <small><a href={price.confirmUrl} target="_blank" rel="noreferrer">Check price <ArrowUpRight size={12} aria-hidden="true" /></a></small>}
        </dd>
      </div>)}
    </dl>
  </section>
}

export function CrowdNote({ place, date, at }: { place: TiranaPlace; date: string; at?: number }) {
  const crowd = crowdEstimate(place, date, at)
  return <p className="tirana-crowd">{crowd
    ? <><strong>Expected to be busy (estimate).</strong> <a href={crowd.url} target="_blank" rel="noreferrer">{crowd.name}</a> · {crowd.date} at {crowd.time} Tirana time, {crowd.venue}. Estimate covers 90 minutes before kickoff through 30 minutes after the estimated end.</>
    : 'Crowd data unavailable'}</p>
}

export function TiranaPlacePage({ place, time, profile, saved, onSave, onBack, backTo, category }: {
  place: TiranaPlace; time: TiranaTime; profile: Profile; saved: boolean; onSave: () => void
  onBack: () => void; backTo: 'browse' | 'day' | 'trip-results'; category: string
}) {
  const locations = useMemo(() => [place], [place])
  const event = datedEvent(place, profile.date)
  const tonight = eveningEvent(place, time)
  const featured = stopPrice(place, event)
  const checkedOn = place.checkedOn ?? tiranaCheckedOn
  const practical = place.facts.filter(([label]) => !['Price level', 'Entry', 'Ticket', 'Match tickets'].includes(label))
  const visitDetails = venueVisitDetails[place.id]

  return <article className="tirana-place">
    <button type="button" className="tirana-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {backTo === 'day' ? 'Back to My day' : backTo === 'trip-results' ? 'Back to recommendations' : 'Back to places'}</button>
    <div className="tirana-place-top">
      <TiranaPlaceGallery place={place} />
      <div className="tirana-place-overview">
        <div className="tirana-card-meta"><span><MapPin size={14} aria-hidden="true" /> {place.area} · {place.kind ?? category}</span>
          {openNow(place.hours, time) && <span className="tirana-open"><i />Open now</span>}</div>
        <h1>{place.name}</h1>
        <p className="tirana-lead">{place.description}</p>
        <GooglePlaceOverview placeId={place.placeId} />
        {featured && featured.rate.kind !== 'unknown' && <div className="tirana-featured-price">
          <strong>{priceAmount(featured)} <span>/{featured.unit}</span></strong><small>{featured.label} · {priceKind(featured)}</small>
        </div>}
        <div className="tirana-place-actions">
          <button type="button" className="tirana-primary" aria-pressed={saved} onClick={onSave}>{saved ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}{saved ? 'Added to My day' : 'Add to My day'}</button>
          <a className="tirana-outline" href={directions(place)} target="_blank" rel="noreferrer"><Navigation size={15} aria-hidden="true" /> Directions</a>
          {place.actions.map(({ label, url }) => {
            const href = label === 'Check event' && event ? event.url : url
            return <a className="tirana-outline" key={label} href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noreferrer' : undefined}>{label} <ArrowUpRight size={14} aria-hidden="true" /></a>
          })}
        </div>
      </div>
    </div>
    <div className="tirana-place-layout tirana-detail-layout">
      <div className="tirana-detail-content">
        <section className="tirana-place-section" aria-labelledby="tirana-place-visit">
          <h2 id="tirana-place-visit">What you can do here</h2>
          <dl className="tirana-facts">
            <div><dt>{place.category === 'nightlife' ? 'Regular hours' : 'Opening hours'}</dt><dd>
              {place.hours?.map(({ label, source }) => <span key={label}>{label} <a href={source} target="_blank" rel="noreferrer" aria-label={'Source for ' + label}><ArrowUpRight size={13} /></a></span>)}
              {place.hoursNote && <span>{place.hoursNote}</span>}
              {!place.hours && !place.hoursNote && <span>Check with venue.</span>}
            </dd></div>
            {practical.map(([label, value, source]) => <div key={label}><dt>{label}</dt><dd>{value} {source && <a href={source} target="_blank" rel="noreferrer" aria-label={'Source for ' + label}><ArrowUpRight size={13} /></a>}</dd></div>)}
          </dl>
          {visitDetails?.length && <div className="tirana-visit-details">
            <h3>{place.category === 'sights' ? 'What to expect' : 'Atmosphere & service'}</h3>
            <dl className="tirana-facts">
              {visitDetails.map(({ label, description, source }) => <div key={label}><dt>{label}</dt>
                <dd>{description} <a href={source} target="_blank" rel="noreferrer" aria-label={'Source for ' + label}><ArrowUpRight size={13} aria-hidden="true" /></a></dd></div>)}
            </dl>
          </div>}
          {event && <p className="tirana-event-detail"><strong><a href={event.url} target="_blank" rel="noreferrer">{event.name}</a></strong> · {formatDate(event.date)} at {event.time}, Tirana time · Checked {formatDate(event.checkedOn)}</p>}
          {place.category === 'nightlife' && <div className="tirana-tonight">
            <h3><Moon size={16} aria-hidden="true" /> Tonight</h3>
            <p>{time.eveningLabel} · Tirana local time</p>
            <p>{tonight ? <><a href={tonight.url} target="_blank" rel="noreferrer">{tonight.name}</a> · {tonight.time}</> : 'No dated event has been verified. Check the venue’s announcements.'}</p>
            {place.programme && <p><a href={place.programme.url} target="_blank" rel="noreferrer">{place.programme.label}</a></p>}
          </div>}
          <CrowdNote place={place} date={profile.date} />
        </section>
        <Prices place={place} event={event} />
        <GooglePlaceReviews heading="Reviews" placeId={place.placeId} query={place.name + ', ' + place.address + ', Tirana, Albania'} />
        <details className="tirana-sources"><summary>Sources · checked <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></summary>
          <ul>{place.sources.map(({ label, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
        </details>
      </div>
      <aside className="tirana-map-aside"><h2><MapPin size={17} aria-hidden="true" /> Find it</h2><p>{place.address}</p>
        {place.coordinates && <TiranaMiniMap places={locations} />}
      </aside>
    </div>
  </article>
}
