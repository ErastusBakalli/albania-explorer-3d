import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, Minus, Plus, RotateCcw, Shuffle, SlidersHorizontal } from 'lucide-react'
import { diets } from './tiranaProfile'
import {
  accessOptions, budgetTypes, euroRate, partyLabel, thethStarts, tiranaStarts, tripAges, tripDates,
  tripInterests, tripTimes, tripTransport, type TravelerProfile, type TripInterest,
} from './tripProfile'
import { interestPhoto, recommendTrip, tripPhoto, type Recommendation } from './tripRecommendations'
import { destinationHref, placeHref } from './tiranaLinks'
import './PersonalizationFlow.css'

const base = import.meta.env.BASE_URL
const imageUrl = (path: string) => path.startsWith('https://') ? path : base + path
type Photo = ReturnType<typeof tripPhoto>
type PatchProfile = (changes: Partial<TravelerProfile>) => void
const headings = [
  "Who's coming along?", 'What makes a trip unforgettable for you?', "What's your kind of day?", 'How much time do we have?',
]
const stepNames = ['Travel companions', 'Interests', 'Travel pace', 'Time and budget']
const firstInterests: TripInterest[] = ['night', 'food', 'hiking', 'beach', 'hidden', 'culture']
const otherInterests = (Object.keys(tripInterests) as TripInterest[]).filter((interest) => !firstInterests.includes(interest))

const partyCards = [
  { value: 'Solo', description: 'Exploring at my own pace', photo: 'berat' },
  { value: 'Couple', description: 'Making memories together', photo: 'saranda' },
  { value: 'Friends', description: 'Good times with my people', photo: 'tirana' },
  { value: 'Family', description: 'Something for everyone', photo: 'dajti' },
] as const
const paceCards = [
  { value: 'Chill', description: 'Coffee, beautiful views and slow walks.', photo: 'saranda' },
  { value: 'Balanced', description: 'Discovery, local food and a few activities.', photo: 'gjirokaster' },
  { value: 'Energetic', description: 'Adventure, social experiences and nightlife.', photo: 'theth' },
] as const

function PhotoCredit({ photo }: { photo: Photo }) {
  return <><a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a>
    {photo.license && <> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></>}
    {' · Cropped for display'}{photo.contextual && ' · Illustrative photo'}</>
}

function ChoiceGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
      || !(event.target instanceof HTMLButtonElement)) return
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    const selected = buttons.indexOf(event.target)
    if (selected < 0) return
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (selected + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    event.preventDefault()
    buttons[index]?.focus()
  }
  return <div className={className} role="group" aria-label={label} onKeyDown={move}>{children}</div>
}

function PhotoChoice({ title, description, photo, selected, onClick }: {
  title: string; description?: string; photo: Photo; selected: boolean; onClick: () => void
}) {
  return <button className="trip-photo-choice" type="button" aria-pressed={selected} aria-label={title} onClick={onClick}>
    <img src={imageUrl(photo.path)} alt="" draggable={false} />
    <span className="trip-choice-check"><Check size={15} aria-hidden="true" /></span>
    <span className="trip-choice-copy"><strong>{title}</strong>{description && <small>{description}</small>}</span>
  </button>
}

function CompanionSelector({ trip, update }: { trip: TravelerProfile; update: PatchProfile }) {
  const grouping = trip.travelCompanions === 'Friends' || trip.travelCompanions === 'Family'
  const size = trip.groupSize
  const changeSize = (offset: number) => update({ groupSize: Math.min(100, Math.max(2, (size ?? 2) + offset)) })
  return <>
    <ChoiceGroup label="Travel companions" className="trip-photo-grid trip-party-grid">
      {partyCards.map(({ value, description, photo }) => <PhotoChoice key={value} title={value} description={description}
        photo={tripPhoto(photo)} selected={trip.travelCompanions === value} onClick={() => update({
          travelCompanions: value, groupSize: value === 'Solo' ? 1 : value === 'Couple' ? 2 : grouping ? size : null,
        })} />)}
    </ChoiceGroup>
    {grouping && <div className="trip-stepper-section">
      <div><strong>How many travelers?</strong><small>Optional</small></div>
      <div className="trip-stepper" role="group" aria-label="Group size">
        <button type="button" aria-label="Remove one traveler" disabled={size === null || size <= 2} onClick={() => changeSize(-1)}><Minus size={19} /></button>
        <output aria-live="polite" key={size ?? 'unspecified'}>{size === null ? 'Add size' : size + ' travelers'}</output>
        <button type="button" aria-label="Add one traveler" disabled={size === 100} onClick={() => changeSize(size === null ? 0 : 1)}><Plus size={19} /></button>
      </div>
      {size !== null && <button type="button" className="trip-text-action" onClick={() => update({ groupSize: null })}>Clear group size</button>}
    </div>}
  </>
}

function InterestSelector({ trip, update }: { trip: TravelerProfile; update: PatchProfile }) {
  const [expanded, setExpanded] = useState(() => trip.interests.some((interest) => otherInterests.includes(interest)))
  return <>
    <p className="trip-step-hint">Pick one or more.</p>
    <ChoiceGroup label="Interests" className="trip-photo-grid trip-interest-grid">
      {(expanded ? [...firstInterests, ...otherInterests] : firstInterests).map((interest) => <PhotoChoice key={interest} title={tripInterests[interest]}
        photo={interestPhoto(interest)} selected={trip.interests.includes(interest)} onClick={() => update({
          interests: trip.interests.includes(interest) ? trip.interests.filter((item) => item !== interest) : [...trip.interests, interest],
        })} />)}
    </ChoiceGroup>
    <button type="button" className="trip-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Show fewer interests' : 'Discover more'} <ChevronDown size={16} aria-hidden="true" />
    </button>
  </>
}

function Chips<T extends string>({ label, values, selected, onSelect }: {
  label: string; values: readonly T[]; selected: (value: T) => boolean; onSelect: (value: T) => void
}) {
  return <ChoiceGroup label={label} className="trip-chips">
    {values.map((value) => <button type="button" key={value} aria-pressed={selected(value)} onClick={() => onSelect(value)}>{value}</button>)}
  </ChoiceGroup>
}

function TravelPaceSelector({ trip, update }: { trip: TravelerProfile; update: PatchProfile }) {
  return <>
    <ChoiceGroup label="Travel pace" className="trip-photo-grid trip-pace-grid">
      {paceCards.map(({ value, photo, description }) => <PhotoChoice key={value} title={value.toUpperCase()} description={description}
        photo={tripPhoto(photo)} selected={trip.travelPace === value} onClick={() => update({ travelPace: value })} />)}
    </ChoiceGroup>
    <div className="trip-inline-question">
      <h3>Age group <small>Optional</small></h3>
      <Chips label="Age group" values={tripAges} selected={(value) => trip.ageGroup === value} onSelect={(value) => update({ ageGroup: trip.ageGroup === value ? null : value })} />
    </div>
  </>
}

function TimeAndBudget({ trip, update }: { trip: TravelerProfile; update: PatchProfile }) {
  return <>
    <Chips label="Time available" values={tripTimes} selected={(value) => trip.availableTime === value} onSelect={(value) => update({ availableTime: value })} />
    {trip.availableTime === 'Custom dates' && <div className="trip-fields trip-inline-question">
      <label>Start date<input type="date" value={trip.startDate} onChange={(e) => update({ startDate: e.target.value })} /></label>
      <label>End date<input type="date" min={trip.startDate || undefined} value={trip.endDate} onChange={(e) => update({ endDate: e.target.value })} /></label>
    </div>}
    {trip.availableTime === '3–5 days' && <div className="trip-inline-question"><Chips label="Number of days" values={['3 days', '4 days', '5 days'] as const}
      selected={(value) => value === trip.longTripDays + ' days'} onSelect={(value) => update({ longTripDays: Number(value[0]) })} /></div>}
    <div className="trip-inline-question">
      <h3>What's your spending style?</h3>
      <Chips label="Spending style" values={budgetTypes} selected={(value) => trip.budgetType === value} onSelect={(value) => update({ budgetType: value })} />
      <div className="trip-budget">
        <label>Budget per person <small>Optional</small><input type="number" min="0" max="1000000" step="any"
          placeholder="Any amount" value={trip.budgetPerPerson ?? ''} onChange={(e) => update({ budgetPerPerson: e.target.value === '' ? null : Math.min(1000000, Math.max(0, Number(e.target.value))) })} /></label>
        <Chips label="Budget currency" values={['ALL', 'EUR'] as const} selected={(value) => trip.currency === value} onSelect={(value) => update({ currency: value })} />
      </div>
      {trip.currency === 'EUR' && <p className="trip-reference">Planning estimate: €1 ≈ {euroRate.value} ALL · <a href={euroRate.source} target="_blank" rel="noreferrer">Bank of Albania, {euroRate.date}</a></p>}
    </div>
    <details className="trip-advanced">
      <summary><SlidersHorizontal size={16} aria-hidden="true" /> Advanced preferences <ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="trip-fields">
        <label>Starting location<input list="trip-starting-locations" value={trip.startingLocation} maxLength={100} placeholder="e.g. Skanderbeg Square"
          onChange={(e) => update({ startingLocation: e.target.value })} /></label>
        <datalist id="trip-starting-locations">{[...tiranaStarts, ...thethStarts].map(({ id, name }) => <option key={id} value={name} />)}</datalist>
        <label>Maximum walking (minutes)<input type="number" min="0" max="720" value={trip.walkingLimit ?? ''} placeholder="No limit set"
          onChange={(e) => update({ walkingLimit: e.target.value === '' ? null : Math.min(720, Math.max(0, Math.floor(Number(e.target.value)))) })} /></label>
        <label>Latest return time<input type="time" value={trip.returnTime} onChange={(e) => update({ returnTime: e.target.value })} /></label>
      </div>
      <div className="trip-inline-question"><h3>Transportation</h3>
        <Chips label="Transportation" values={tripTransport} selected={(value) => trip.transportation === value} onSelect={(value) => update({ transportation: trip.transportation === value ? null : value })} />
      </div>
      <div className="trip-inline-question"><h3>Dietary preferences</h3>
        <Chips label="Dietary preferences" values={diets} selected={(value) => trip.dietaryPreferences.includes(value)} onSelect={(value) => update({
          dietaryPreferences: trip.dietaryPreferences.includes(value) ? trip.dietaryPreferences.filter((item) => item !== value) : [...trip.dietaryPreferences, value],
        })} />
      </div>
      <div className="trip-inline-question"><h3>Accessibility requirements</h3>
        <Chips label="Accessibility requirements" values={accessOptions} selected={(value) => trip.accessibilityPreferences.includes(value)} onSelect={(value) => update({
          accessibilityPreferences: trip.accessibilityPreferences.includes(value) ? trip.accessibilityPreferences.filter((item) => item !== value) : [...trip.accessibilityPreferences, value],
        })} />
      </div>
    </details>
  </>
}

function TravelProfilePreview({ trip, recommendations, credits }: { trip: TravelerProfile; recommendations: Recommendation[]; credits: Photo[] }) {
  const matched = recommendations.filter((item) => item.matches)
  const photos = (matched.length ? matched : recommendations).slice(0, 3)
  const destination = photos[0]?.kind === 'destination' ? photos[0].destination.name : 'Tirana'
  const vibe = [trip.travelPace, trip.availableTime === 'Tonight' ? 'Evening' : trip.availableTime].filter(Boolean).join(' · ')
  return <aside className="personalize-live-preview">
    <details className="trip-preview-mobile">
      <summary>Your trip preview <ChevronDown size={16} aria-hidden="true" /></summary>
      <PreviewContent trip={trip} photos={photos} destination={destination} vibe={vibe} credits={credits} />
    </details>
    <div className="trip-preview-desktop">
      <PreviewContent trip={trip} photos={photos} destination={destination} vibe={vibe} credits={credits} />
    </div>
  </aside>
}

function PreviewContent({ trip, photos, destination, vibe, credits }: {
  trip: TravelerProfile; photos: Recommendation[]; destination: string; vibe: string; credits: Photo[]
}) {
  const limits = [trip.budgetPerPerson !== null ? trip.budgetPerPerson + ' ' + trip.currency + ' per person' : trip.budgetType,
    trip.walkingLimit !== null ? 'Up to ' + trip.walkingLimit + ' min walking' : null].filter(Boolean)
  return <>
    <div className="trip-preview-copy" aria-live="polite">
      <h2>{partyLabel(trip)}{trip.travelCompanions ? ' exploring ' + destination : ' in ' + destination}</h2>
      {trip.interests.length > 0 && <p>{trip.interests.map((key) => tripInterests[key]).join(' · ')}</p>}
      {vibe && <p className="trip-preview-vibe">{vibe}</p>}
      {limits.length > 0 && <p>{limits.join(' · ')}</p>}
    </div>
    {photos.length > 0 && <div className="trip-preview-photos" tabIndex={0} aria-label="Matching places. Scroll to see more.">
      {photos.map((item) => <figure key={item.id}>
        <img src={imageUrl(item.image.path)} alt="" draggable={false} />
        <figcaption>{item.name}</figcaption>
      </figure>)}
    </div>}
    <details className="trip-credits"><summary>Photo credits</summary><ul>
      {[...new Map([...credits, ...photos.map((item) => item.image)].map((photo) => [photo.path, photo])).values()].map((photo) =>
        <li key={photo.path}>{photo.caption} · <PhotoCredit photo={photo} /></li>)}
    </ul></details>
  </>
}

export function PersonalizationFlow({ trip, step, update, onStep, onClose, onFinish, onReset }: {
  trip: TravelerProfile; step: number; update: PatchProfile; onStep: (step: number) => void; onClose: () => void
  onFinish: (profile: TravelerProfile) => void; onReset: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState('')
  const recommendations = useMemo(() => recommendTrip(trip), [trip])
  const credits = step === 0 ? partyCards.map(({ photo }) => tripPhoto(photo))
    : step === 1 ? [...firstInterests, ...otherInterests].map(interestPhoto)
      : step === 2 ? paceCards.map(({ photo }) => tripPhoto(photo)) : []
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => { heading.current?.focus(); content.current?.scrollTo({ top: 0 }) }, [step])
  useEffect(() => {
    const handle = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') { window.clearTimeout(timer.current); onClose() }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [onClose])

  function transition(next: number, skip = false) {
    if (leaving) return
    let submitted = trip
    if (next > 3 && trip.availableTime === 'Custom dates' && (!trip.startDate || (trip.endDate && trip.endDate < trip.startDate))) {
      if (!skip) { setError('Choose a start date and an end date on or after it.'); return }
      const cleared = { availableTime: null, startDate: '', endDate: '' }
      update(cleared)
      submitted = { ...trip, ...cleared }
    }
    setError('')
    setDirection(next < step ? 'back' : 'forward')
    const finish = () => {
      setLeaving(false)
      if (next < 0) onClose()
      else if (next > 3) onFinish(submitted)
      else onStep(next)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else { setLeaving(true); timer.current = window.setTimeout(finish, 135) }
  }

  return <section className="trip-flow" aria-label="Personalize my trip">
    <div className="trip-top">
      <button type="button" className="trip-text-action" onClick={() => transition(step - 1)}><ArrowLeft size={17} aria-hidden="true" /> Back</button>
      <div className="trip-progress" aria-label={'Step ' + (step + 1) + ' of 4: ' + stepNames[step]}>
        {stepNames.map((label, index) => <span key={label} className={index <= step ? 'filled' : ''} aria-hidden="true" />)}
      </div>
      <button type="button" className="trip-text-action" onClick={onClose}>Exit</button>
    </div>
    <div className="trip-flow-grid">
      <div className="trip-question-panel">
        <div className={'trip-question-scroll ' + direction + (leaving ? ' leaving' : '')} key={step} ref={content}>
          <h1 ref={heading} tabIndex={-1}>{headings[step]}</h1>
          {step === 0 && <CompanionSelector trip={trip} update={update} />}
          {step === 1 && <InterestSelector trip={trip} update={update} />}
          {step === 2 && <TravelPaceSelector trip={trip} update={update} />}
          {step === 3 && <TimeAndBudget trip={trip} update={update} />}
          {error && <p className="trip-error" role="alert">{error}</p>}
        </div>
        <div className="trip-flow-footer">
          <button type="button" className="trip-text-action" onClick={onReset}><RotateCcw size={14} aria-hidden="true" /> Reset profile</button>
          <div>
            <button type="button" className="trip-text-action" disabled={leaving} onClick={() => transition(step + 1, true)}>Skip</button>
            <button type="button" className="tirana-primary trip-primary" disabled={leaving} onClick={() => transition(step + 1)}>
              {step === 3 ? 'See my recommendations' : 'Continue'} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <TravelProfilePreview trip={trip} recommendations={recommendations} credits={credits} />
    </div>
  </section>
}

export function PersonalizedResults({ trip, saved, onToggle, onEdit, onBuild, onBrowse, onOpenVenue }: {
  trip: TravelerProfile; saved: Set<string>; onToggle: (item: Recommendation) => void; onEdit: () => void
  onBuild: (item: Recommendation | undefined, excluded: string[]) => string | void; onBrowse: () => void
  onOpenVenue: (event: import('react').MouseEvent<HTMLAnchorElement>, place: Extract<Recommendation, { kind: 'venue' }>['venue']) => void
}) {
  const recommendations = useMemo(() => recommendTrip(trip), [trip])
  const [replacements, setReplacements] = useState<Record<string, string>>(() => {
    try {
      const recent = JSON.parse(sessionStorage.getItem('albania-explorer.trip-replacements') ?? 'null')
      return recent?.profile === JSON.stringify(trip) && recent.replacements ? recent.replacements : {}
    } catch { return {} }
  })
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    try { sessionStorage.setItem('albania-explorer.trip-replacements', JSON.stringify({ profile: JSON.stringify(trip), replacements })) } catch { /* Keep replacements in memory. */ }
  }, [trip, replacements])
  const getCard = (item: Recommendation) => recommendations.find((next) => next.id === replacements[item.id]) ?? item
  const matches = recommendations.filter((item) => item.matches)
  const visible = matches.length ? matches : recommendations
  const top = visible[0] && getCard(visible[0])
  const region = top?.kind === 'destination' ? top.destination.name : 'Tirana'
  const venue = visible.filter((item) => item.kind === 'venue')
  const areas = visible.filter((item) => item.kind === 'destination')
  const date = tripDates(trip)
  const multiday = date.first !== date.last
  const missing = trip.interests.filter((interest) => interest === 'farms' || interest === 'festivals')
  const picked = visible.slice(0, 3)
  const food = trip.interests.includes('food')
    ? venue.filter((item) => !picked.includes(item) && item.kind === 'venue' && item.venue.category === 'food').slice(0, 2) : []
  const groups = [
    { title: trip.interests.length && !matches.length ? 'Other places to explore' : 'Picked for your group', items: picked },
    { title: 'Local favorites', items: food },
    { title: trip.availableTime === 'Tonight' ? 'More for tonight' : 'More in Tirana', items: venue.filter((item) => !picked.includes(item) &&
      !food.includes(item) && (trip.availableTime !== 'Tonight' || item.kind === 'venue' && item.venue.category === 'nightlife')).slice(0, 3) },
    { title: 'Beyond Tirana', items: areas.filter((item) => !picked.includes(item)).slice(0, 3) },
  ].filter((group) => group.items.length)
  const shown = new Set(groups.flatMap(({ items }) => items.map((item) => getCard(item).id)))

  function replace(slot: Recommendation, item: Recommendation) {
    const available = recommendations.filter((candidate) => !shown.has(candidate.id) && candidate.kind === item.kind
      && !Object.hasOwn(replacements, candidate.id))
    const next = available.find((candidate) => candidate.matches > 0) ?? available[0]
    if (!next) { setNotice('There are no more places of this type in the current catalogue.'); return }
    setReplacements({ ...replacements, [slot.id]: next.id })
    setNotice(next.name + ' replaces ' + item.name + (trip.interests.length && !next.matches ? ' as another option to explore.' : '.'))
  }

  return <section className="trip-results" aria-labelledby="trip-results-heading">
    <div className="trip-results-hero" style={top ? { backgroundImage: 'linear-gradient(90deg, #142f25f0, #142f2580), url("' + imageUrl(top.image.path) + '")' } : undefined}>
      <div>
        <p>{partyLabel(trip)}{trip.travelPace ? ' · ' + trip.travelPace : ''}{trip.availableTime ? ' · ' + trip.availableTime : ''}</p>
        <h1 id="trip-results-heading" ref={heading} tabIndex={-1}>Your {region}, your way.</h1>
        <div className="trip-result-actions">
          <button type="button" className="trip-light-button" onClick={() => {
            const message = onBuild(top, Object.keys(replacements))
            if (message) setNotice(message)
          }}>Build my trip <ArrowRight size={17} aria-hidden="true" /></button>
          <button type="button" className="trip-result-edit" onClick={onEdit}>Edit profile</button>
          <button type="button" className="trip-result-edit" onClick={onBrowse}>Explore on my own</button>
        </div>
      </div>
      {top && <small className="trip-result-hero-credit"><PhotoCredit photo={top.image} /></small>}
    </div>
    <p className="trip-result-notice" role="status">{notice}</p>
    {multiday && <p className="trip-result-note">Your trip runs from {date.first} to {date.last}. The planner can schedule one day at a time.</p>}
    {trip.accessibilityPreferences.length > 0 && <p className="trip-result-note">Venue accessibility and the full route need confirmation before travel.</p>}
    {missing.length > 0 && <p className="trip-result-note">The catalogue has no verified listings for {missing.map((interest) => tripInterests[interest].toLowerCase()).join(' or ')}.</p>}
    {recommendations.length > 0 && trip.interests.length > 0 && !recommendations.some((item) => item.matches) &&
      <p className="trip-result-note">The catalogue has no verified matches for your selected interests within these limits.</p>}
    {!groups.length && <p className="trip-result-note">No places fit these constraints. Edit your profile to try another time or walking limit.</p>}
    {groups.map(({ title, items }) => <section className="trip-result-section" aria-label={title} key={title}>
      <h2>{title}</h2>
      <div className="trip-result-grid">
        {items.map((slot) => {
          const item = getCard(slot)
          const marked = saved.has(item.id)
          return <article className="trip-result-card" key={slot.id}>
            <div className="trip-result-image"><img src={imageUrl(item.image.path)} alt={item.image.caption} loading="lazy" />
              {item.image.contextual && <small>Illustrative photo</small>}</div>
            <div className="trip-result-card-copy">
              <small>{item.where}</small><h3>{item.name}</h3><p>{item.reason}</p>
              {item.caveat && <p className="trip-result-caveat">{item.caveat}</p>}
              <a className="trip-detail-action" href={item.kind === 'venue' ? placeHref(item.venue) : destinationHref(item.destination.id)}
                onClick={item.kind === 'venue' ? (event) => onOpenVenue(event, item.venue) : undefined}>
                View details <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <div className="trip-result-card-actions">
                <button type="button" className="tirana-outline" aria-pressed={marked} aria-label={(marked ? 'Remove from My day: ' : 'Add to My day: ') + item.name} onClick={() => onToggle(item)}>
                  {marked ? <Check size={15} aria-hidden="true" /> : <Bookmark size={15} aria-hidden="true" />}{marked ? 'Added to My day' : 'Add to My day'}
                </button>
                <button type="button" className="trip-text-action" aria-label={'Replace suggestion: ' + item.name} onClick={() => replace(slot, item)}><Shuffle size={14} aria-hidden="true" /> Replace suggestion</button>
              </div>
              <details className="trip-credits"><summary>Photo credit</summary><PhotoCredit photo={item.image} /></details>
            </div>
          </article>
        })}
      </div>
    </section>)}
  </section>
}
