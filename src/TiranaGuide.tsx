import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Clock3, Compass, Images, Landmark, MapPin, Moon, Mountain, Navigation, Play, Search, Sparkles, Utensils, X } from 'lucide-react'
import type { MouseEvent } from 'react'
import { heroPhoto, photoSource, tiranaPlaces, tripTypes, type TiranaPlace, type TripType } from './tiranaCatalog'
import { eveningEvent, openNow, overlapsTonight, tiranaTime, type TiranaTime } from './tiranaTime'
import { TiranaMiniMap } from './TiranaMiniMap'
import { TiranaPreferences } from './TiranaPreferences'
import { CrowdNote, TiranaPlacePage } from './TiranaPlacePage'
import { destinationHref, directions, myDayHref, placeHref, tiranaImage as imageUrl } from './tiranaLinks'
import { tiranaGalleryPhotos } from './tiranaGalleryPhotos'
import { venueVideos } from './tiranaVenueVideos'
import { all, calculateStopCost, summarizeCosts, type StopCost } from './tiranaPrices'
import { clock, datedEvent, fit, loadProfile, optimize, profileKey, rankPlaces, replaceStop, resolveProfile, routingSource, type CityPlan, type Locks } from './tiranaPlanning'
import { moods, type Profile } from './tiranaProfile'
import { recordMyDayAddition } from './businessTracking'
import { destinations } from './destinations'
import { PersonalizationFlow, PersonalizedResults } from './PersonalizationFlow'
import { cityProfile, emptyTraveler, loadTraveler, persistTraveler, tripDates, unsupportedCityRequest, type TravelerProfile } from './tripProfile'
import type { Recommendation } from './tripRecommendations'
import { TouristAssistant } from './TouristAssistant'
import { TiranaAtlas } from './TiranaAtlas.tsx'
import './TiranaGuide.css'

type Scope = 'all' | 'now' | 'tonight'
type Category = TripType | 'experiences'
type View = { kind: 'browse' } | { kind: 'day' } | { kind: 'personalize' } | { kind: 'trip-results' } | { kind: 'missing' } | { kind: 'place'; place: TiranaPlace; backTo: 'browse' | 'day' | 'trip-results' }
type Destination = Exclude<View, { kind: 'missing' }>
const categories = {
  sights: { label: 'Things to do', description: 'Landmarks & views', icon: Landmark, slot: 'Visit' },
  experiences: { label: 'Experiences', description: 'Adventure, games & tours', icon: Mountain },
  food: { label: 'Eat & drink', description: 'Restaurants & cafés', icon: Utensils, slot: 'Eat & drink' },
  nightlife: { label: 'Nightlife', description: 'Pubs, bars & clubs', icon: Moon, slot: 'After dark' },
}
const storageKey = 'albania-explorer.tirana-day.v1'
const tripDestinationKey = 'albania-explorer.saved-trip-destinations.v1'
const tripStepKey = 'albania-explorer.personalization-step.v1'
const guideTitle = 'Albania Explorer 3D'
const searchable = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '')

function readView(): View {
  const hash = window.location.hash
  if (hash === myDayHref) return { kind: 'day' }
  if (hash === '#/personalize') return { kind: 'personalize' }
  if (hash === '#/my-trip') return { kind: 'trip-results' }
  if (!hash.startsWith('#/tirana/places/')) return { kind: 'browse' }
  const place = tiranaPlaces.find((entry) => placeHref(entry) === hash)
  const previous = window.history.state?.tiranaBack
  return place ? { kind: 'place', place, backTo: previous === 'day' || previous === 'trip-results' ? previous : 'browse' } : { kind: 'missing' }
}

function loadSaved(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(data) ? [...new Set(data.filter((id): id is string => typeof id === 'string' && tiranaPlaces.some((place) => place.id === id)))] : []
  } catch { return [] }
}

export function TiranaGuide() {
  const [category, setCategory] = useState<Category | null>(null)
  const [query, setQuery] = useState('')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [showAllPlaces, setShowAllPlaces] = useState(false)
  const [scopeOverride, setScopeOverride] = useState<{ scope: Scope; when: Profile['when']; date: string } | null>(null)
  const [view, setView] = useState(readView)
  const [saved, setSaved] = useState(loadSaved)
  const [savedDestinations, setSavedDestinations] = useState<string[]>(() => {
    try {
      const list: unknown = JSON.parse(localStorage.getItem(tripDestinationKey) ?? '[]')
      return destinations.filter((place) => Array.isArray(list) && list.includes(place.id)).map(({ id }) => id)
    } catch { return [] }
  })
  const [traveler, setTraveler] = useState(loadTraveler)
  const [tripStep, setTripStep] = useState(() => {
    try { return Math.min(3, Math.max(0, Number.parseInt(sessionStorage.getItem(tripStepKey) ?? '0', 10) || 0)) } catch { return 0 }
  })
  const [backToResults, setBackToResults] = useState(false)
  const [tripNote, setTripNote] = useState('')
  const [profile, setProfile] = useState(loadProfile)
  const [locks, setLocks] = useState<Locks>({})
  const [plan, setPlan] = useState<CityPlan | null>(null)
  const [skipped, setSkipped] = useState<string[]>([])
  const [time, setTime] = useState(() => tiranaTime(new Date()))
  const itineraryProfile = resolveProfile(profile, time)
  const scope = scopeOverride?.when === profile.when && scopeOverride.date === itineraryProfile.date
    ? scopeOverride.scope : profile.when === 'tonight' ? 'tonight' : 'all'
  const setScope = (next: Scope) => setScopeOverride({ scope: next, when: profile.when, date: itineraryProfile.date })

  useEffect(() => {
    const update = () => setTime(tiranaTime(new Date()))
    const interval = window.setInterval(update, 15000)
    document.addEventListener('visibilitychange', update)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', update) }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(profileKey, JSON.stringify(profile)) } catch { /* Preferences still work in this session. */ }
  }, [profile])
  useEffect(() => { persistTraveler(traveler) }, [traveler])
  useEffect(() => {
    try { sessionStorage.setItem(tripStepKey, String(tripStep)) } catch { /* Keep the current step in memory. */ }
  }, [tripStep])

  useEffect(() => {
    const sync = () => {
      if (window.location.hash !== '#/businesses') setView(readView())
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useEffect(() => {
    document.title = view.kind === 'place' ? view.place.name + ' · ' + guideTitle
      : view.kind === 'personalize' || view.kind === 'trip-results' ? 'Personalize my trip · ' + guideTitle : guideTitle
    return () => { document.title = guideTitle }
  }, [view])

  const day = useMemo(() => tripTypes.flatMap((type) => saved.flatMap((id) => {
    const place = tiranaPlaces.find((candidate) => candidate.id === id && candidate.category === type)
    return place ? [place] : []
  })), [saved])
  const terms = searchable(query.trim()).split(/\s+/).filter(Boolean)
  const matching = tiranaPlaces.filter((place) => {
    if (category === 'experiences' ? !place.experience : category && place.category !== category) return false
    if (scope === 'now' && !openNow(place.hours, time)) return false
    if (scope === 'tonight' && !eveningEvent(place, time) && !overlapsTonight(place.hours, time)
      && (place.hours || place.category === 'sights')) return false
    if (!terms.length) return true
    const description = searchable([place.name, place.area, place.address, place.kind, place.description, categories[place.category].label,
      place.experience ? 'Experiences' : '', ...(place.searchTerms ?? [])].join(' '))
    return terms.every((term) => description.includes(term))
  })
  const personalized = Boolean(itineraryProfile.interests.length || profile.atmosphere || profile.dietary.length || profile.age || profile.size >= 5
    || profile.budget !== null || profile.walking !== null || profile.origin !== 'square' || profile.transport !== 'walk'
    || itineraryProfile.date !== time.date || itineraryProfile.start !== '10:00' || itineraryProfile.end !== '22:30')
  const ranked = personalized ? rankPlaces(matching, itineraryProfile) : matching
  const featuredOnly = !category && !terms.length && !showAllPlaces
  const display = !featuredOnly ? ranked : personalized ? ranked.slice(0, 9)
    : tripTypes.flatMap((_, index) => tripTypes.flatMap((type) => {
      const places = ranked.filter((place) => place.category === type)
      const lead = index === 2 ? places.find((place) => place.kind) ?? places[index] : places[index]
      return lead ? [lead] : []
    }))

  function updateProfile(update: (current: Profile) => Profile) {
    setProfile(update)
    setPlan(null)
    setSkipped([])
  }

  function toggleSave(id: string) {
    const next = saved.includes(id) ? saved.filter((entry) => entry !== id) : [...saved, id]
    setSaved(next)
    setPlan(null)
    setSkipped([])
    if (saved.includes(id)) setLocks((current) => {
      const remaining = { ...current }
      delete remaining[id]
      return remaining
    })
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* The list still works in this session. */ }
    if (!saved.includes(id)) {
      const place = tiranaPlaces.find((entry) => entry.id === id)
      if (place) recordMyDayAddition(place, profile.ageDeclared ? profile.age : '')
    }
  }

  function show(next: Destination) {
    const hash = next.kind === 'place' ? placeHref(next.place) : next.kind === 'day' ? myDayHref
      : next.kind === 'personalize' ? '#/personalize' : next.kind === 'trip-results' ? '#/my-trip' : ''
    if (window.location.hash !== hash) {
      const url = hash || window.location.pathname + window.location.search
      window.history.pushState(next.kind === 'place' ? { tiranaBack: next.backTo } : null, '', url)
    }
    setView(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function follow(event: MouseEvent<HTMLAnchorElement>, next: Destination) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    show(next)
  }

  function goBack(from: Extract<View, { kind: 'place' }>) {
    if (window.history.state?.tiranaBack === from.backTo) window.history.back()
    else show({ kind: from.backTo })
  }

  function toggleDestination(id: string) {
    const next = savedDestinations.includes(id) ? savedDestinations.filter((entry) => entry !== id) : [...savedDestinations, id]
    setSavedDestinations(next)
    try { localStorage.setItem(tripDestinationKey, JSON.stringify(next)) } catch { /* Keep this session’s choices. */ }
  }

  function updateTraveler(changes: Partial<TravelerProfile>) {
    setTraveler((current) => ({ ...current, ...changes }))
  }

  function buildTravelerTrip(top: Recommendation | undefined, excluded: string[]) {
    if (top?.kind === 'destination' && top.id === 'theth') {
      if (traveler.accessibilityPreferences.length) return 'Confirm trail accessibility before planning a route in Theth. You can still open the destination details.'
      if (traveler.availableTime === 'Tonight') return 'The Theth routes in this catalogue are daytime routes. Choose Today or a future date to plan one.'
      persistTraveler(traveler)
      window.location.hash = '#explore/theth/plan'
      return
    }
    if (top?.kind === 'destination') {
      setPlan(null)
      setTripNote('Timed routes are available for Tirana and Theth. Your other saved destinations are listed separately.')
      show({ kind: 'day' })
      return
    }
    const issue = unsupportedCityRequest(traveler)
    if (issue) return issue
    const next = cityProfile(traveler, profile)
    const dates = tripDates(traveler)
    const notes = [
      dates.first !== dates.last ? 'This itinerary covers the first day of your selected trip.' : '',
      !traveler.groupSize && (traveler.travelCompanions === 'Family' || traveler.travelCompanions === 'Friends')
        ? 'The cost estimate assumes two travelers. Set your group size to update it.' : '',
    ].filter(Boolean)
    updateProfile(() => next)
    setTripNote(notes.join(' '))
    setPlan(optimize(day, resolveProfile(next, time), locks, [], excluded))
    show({ kind: 'day' })
  }

  function buildAssistantPlan(next: Profile, preferred: string[]) {
    const revised = optimize(day, resolveProfile(next, time), locks, [], [], preferred)
    const previousCount = view.kind === 'day' ? plan?.stops.length : undefined
    updateProfile(() => next)
    setTripNote(previousCount === undefined ? '' : 'Itinerary updated from ' + previousCount + ' to ' + revised.stops.length
      + ' stops for your revised trip brief.')
    setPlan(revised)
    show({ kind: 'day' })
  }

  function assistant(editing = false) {
    return <TouristAssistant profile={profile} time={time} saved={saved} onSave={toggleSave} editing={editing}
      onOpen={(event, place) => follow(event, { kind: 'place', place, backTo: editing ? 'day' : 'browse' })}
      onApply={(next) => updateProfile(() => next)} onBuild={buildAssistantPlan} />
  }

  return <div className="tirana-guide" id="tirana">
    <header className="tirana-header"><div className="tirana-shell tirana-header-inner">
      <button className="tirana-brand" type="button" onClick={() => { setCategory(null); setScope('all'); show({ kind: 'browse' }) }}>
        <span className="tirana-brand-icon"><Mountain size={20} aria-hidden="true" /></span><span>Albania Explorer <b>3D</b></span>
      </button>
      <nav aria-label="Main navigation">
        <a className="tirana-business-link" href="#/businesses">For businesses</a>
        <a className="tirana-explore" href="#explore"><Compass size={16} aria-hidden="true" /> <span>Explore Albania in 3D</span></a>
        <button type="button" className="tirana-day-button" onClick={() => show({ kind: 'day' })}>
          <Bookmark size={16} aria-hidden="true" /> My day <span className="tirana-count" aria-label={`${day.length + savedDestinations.length} saved`}>{day.length + savedDestinations.length}</span>
        </button>
      </nav>
    </div></header>

    {view.kind === 'browse' && <TiranaAtlas saved={saved} onSave={toggleSave} onOpen={(event, place) => follow(event, { kind: 'place', place, backTo: 'browse' })} />}

    <main className="tirana-shell tirana-main">
      {view.kind === 'browse' ? <>
        <section className="tirana-hero" aria-labelledby="tirana-title">
          <img src={imageUrl('hero')} alt={heroPhoto.caption} fetchPriority="high" />
          <div className="tirana-hero-content">
            <p className="tirana-locator"><MapPin size={15} aria-hidden="true" /> TIRANA, ALBANIA</p>
            <h2 id="tirana-title">What do you want to do in <em>Tirana?</em></h2>
            <p>Find something to see, somewhere to eat, or a place to go after dark.</p>
            <div className="tirana-hero-actions">
              <button type="button" className="trip-light-button" aria-expanded={assistantOpen} aria-controls="ask-tourist"
                onClick={() => setAssistantOpen(!assistantOpen)}><Sparkles size={17} aria-hidden="true" /> Ask AI Tourist</button>
              <button type="button" className="trip-hero-secondary" onClick={() => { setBackToResults(false); show({ kind: 'personalize' }) }}>Personalize my trip <ArrowRight size={16} aria-hidden="true" /></button>
              <a className="trip-hero-secondary" href="#tirana-results">Explore on my own</a>
            </div>
          </div>
          <a className="tirana-hero-credit" href={photoSource(heroPhoto)} target="_blank" rel="noreferrer">Photo by BBB2021 · CC BY-SA 4.0</a>
        </section>

        {assistantOpen && assistant()}

        <nav className="tirana-categories" aria-label="Place categories">
          {(['sights', 'experiences', 'food', 'nightlife'] as const).map((type) => {
            const { label, icon: Icon, description } = categories[type]
            return <button type="button" key={type} aria-pressed={category === type} onClick={() => setCategory(category === type ? null : type)}>
              <span className={`tirana-category-icon ${type}`}><Icon size={22} aria-hidden="true" /></span>
              <span><strong>{label}</strong><small>{description}</small></span><ArrowRight size={16} className="tirana-category-arrow" aria-hidden="true" />
            </button>
          })}
        </nav>

        <TiranaPreferences profile={profile} time={time} onChange={updateProfile} onBuild={() => {
          setPlan(optimize(day, itineraryProfile, locks, skipped))
          show({ kind: 'day' })
        }} />

        <section className="tirana-recommendations" aria-labelledby="tirana-results">
          <div className="tirana-section-heading">
            <h2 id="tirana-results">{category ? categories[category].label : 'Explore Tirana'}</h2>
            <div className="tirana-times" role="group" aria-label="When to go">
              {(['all', 'now', 'tonight'] as const).map((option) => <button type="button" key={option} aria-pressed={scope === option} onClick={() => setScope(option)}>
                {option === 'now' && <Clock3 size={14} aria-hidden="true" />}{option === 'tonight' && <Moon size={14} aria-hidden="true" />}
                {option === 'all' ? 'Anytime' : option === 'now' ? 'Now' : 'Tonight'}
              </button>)}
            </div>
          </div>
          <div className="tirana-directory">
            <label className="tirana-directory-search">
              <Search size={17} aria-hidden="true" />
              <input type="search" aria-label="Search places in Tirana" placeholder="Search places or activities" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </label>
            <span className="tirana-directory-count" role="status">{matching.length} {matching.length === 1 ? 'place' : 'places'}</span>
          </div>
          {scope !== 'all' && <p className="tirana-filter-note" role="status">{scope === 'now'
            ? 'Places with published hours that cover the current time in Tirana.'
            : `${time.eveningLabel} · Tirana time. Check the venue for any unconfirmed hours or programme.`}</p>}
          <div className="tirana-card-grid">
            {display.map((place, index) => {
              const photos = tiranaGalleryPhotos(place)
              const cover = photos[0]
              const outsideSeason = place.seasonMonths && !place.seasonMonths.includes(Number(itineraryProfile.date.slice(5, 7)))
              return <article className="tirana-card" key={place.id}>
                <a className="tirana-card-link" href={placeHref(place)} onClick={(event) => follow(event, { kind: 'place', place, backTo: 'browse' })} aria-label={`View details for ${place.name}`}>
                  <div className="tirana-card-image">
                    {'src' in cover ? <img src={cover.src} alt={cover.caption} referrerPolicy="no-referrer" loading={index < 3 ? 'eager' : 'lazy'}
                      onError={(event) => { event.currentTarget.hidden = true }} />
                      : <img src={imageUrl(cover.asset)} alt={cover.caption} loading={index < 3 ? 'eager' : 'lazy'} />}
                    <span className="tirana-card-tag">{place.kind ?? categories[place.category].label}</span>
                    {cover.contextual && <span className="tirana-photo-caption">Illustrative photo</span>}
                    {photos.length > 1 && <span className="tirana-card-photo-count"><Images size={14} aria-hidden="true" />{photos.length} photos</span>}
                    {venueVideos[place.id]?.length && <span className="tirana-card-photo-count tirana-card-video"><Play size={13} aria-hidden="true" />Video</span>}
                  </div>
                  <div className="tirana-card-copy">
                    <div className="tirana-card-meta"><span><MapPin size={13} aria-hidden="true" /> {place.area}</span>
                      {openNow(place.hours, time) && <span className="tirana-open"><i />Open now</span>}
                      {outsideSeason && <span className="tirana-check">Out of season</span>}
                      {scope === 'tonight' && !place.hours && !eveningEvent(place, time) && <span className="tirana-check">Check with venue</span>}
                    </div>
                    <h3>{place.name}</h3><p>{place.description}</p>
                    {personalized && index < 4 && fit(place, itineraryProfile).text &&
                      <p className="tirana-fit"><strong>Why it fits your group</strong> {fit(place, itineraryProfile).text}</p>}
                    <span className="tirana-view-label">View details <ArrowUpRight size={15} aria-hidden="true" /></span>
                  </div>
                </a>
              </article>
            })}
          </div>
          {featuredOnly && display.length < matching.length && <button type="button" className="tirana-outline tirana-directory-more"
            onClick={() => setShowAllPlaces(true)}>Show all {matching.length} places</button>}
          {!display.length && <div className="tirana-empty"><Clock3 size={24} aria-hidden="true" />
            <p>{terms.length ? 'No places match your search and filters.' : 'No places in this category have confirmed hours for this time.'}</p>
            {terms.length && <button type="button" className="tirana-outline" onClick={() => setQuery('')}>Clear search</button>}
            {scope !== 'all' && <button type="button" className="tirana-outline" onClick={() => setScope('all')}>View all hours</button>}
          </div>}
        </section>
      </> : view.kind === 'personalize' ? <PersonalizationFlow trip={traveler} step={tripStep} update={updateTraveler} onStep={setTripStep}
        onClose={() => show({ kind: backToResults ? 'trip-results' : 'browse' })}
        onFinish={(submitted) => {
          if (!unsupportedCityRequest(submitted)) updateProfile((current) => cityProfile(submitted, current))
          setTripStep(0)
          show({ kind: 'trip-results' })
        }}
        onReset={() => { setTraveler(emptyTraveler); setTripStep(0) }} />
        : view.kind === 'trip-results' ? <PersonalizedResults trip={traveler} saved={new Set([...saved, ...savedDestinations])}
          onToggle={(item) => item.kind === 'venue' ? toggleSave(item.id) : toggleDestination(item.id)}
          onOpenVenue={(event, place) => follow(event, { kind: 'place', place, backTo: 'trip-results' })}
          onEdit={() => { setBackToResults(true); setTripStep(0); show({ kind: 'personalize' }) }}
          onBrowse={() => show({ kind: 'browse' })} onBuild={buildTravelerTrip} />
        : view.kind === 'place' ? <TiranaPlacePage key={view.place.id} place={view.place} time={time} profile={itineraryProfile} saved={saved.includes(view.place.id)}
        onSave={() => toggleSave(view.place.id)} onBack={() => goBack(view)} backTo={view.backTo} category={categories[view.place.category].label} />
        : view.kind === 'missing' ? <section className="tirana-empty"><h1>Place not found</h1><button className="tirana-primary" type="button" onClick={() => show({ kind: 'browse' })}>Back to places</button></section>
        : <DayView places={day} profile={itineraryProfile} preferences={profile} time={time} onChange={updateProfile} locks={locks} plan={plan} skipped={skipped} onPlan={setPlan}
          assistant={assistant(true)}
          tripNote={tripNote} savedDestinations={savedDestinations} onRemoveDestination={toggleDestination}
          onLock={(id, lock) => { setLocks({ ...locks, [id]: lock }); setPlan(null); setSkipped([]) }}
          onSkip={(id) => { const next = [...skipped, id]; setSkipped(next); setPlan(optimize(day, itineraryProfile, locks, next)) }}
          onBrowse={() => show({ kind: 'browse' })} onRemove={toggleSave} onOpen={(event, place) => follow(event, { kind: 'place', place, backTo: 'day' })} />}
    </main>
  </div>
}

function DayView({ places, profile, preferences, time, onChange, locks, onLock, plan, onPlan, skipped, onSkip, onBrowse, onRemove, onOpen, tripNote, savedDestinations, onRemoveDestination, assistant }: {
  places: TiranaPlace[]; profile: Profile; preferences: Profile; time: TiranaTime; onChange: (update: (current: Profile) => Profile) => void
  locks: Locks; onLock: (id: string, lock: Locks[string]) => void
  plan: CityPlan | null; onPlan: (plan: CityPlan) => void; skipped: string[]; onSkip: (id: string) => void
  onBrowse: () => void; onRemove: (id: string) => void; onOpen: (event: MouseEvent<HTMLAnchorElement>, place: TiranaPlace) => void
  tripNote: string; savedDestinations: string[]; onRemoveDestination: (id: string) => void
  assistant: React.ReactNode
}) {
  const [notice, setNotice] = useState('')
  const plannedPlaces = useMemo(() => plan ? plan.stops.map(({ place }) => place) : places, [places, plan])
  return <section className="tirana-day" aria-labelledby="tirana-day-title">
    <button className="tirana-back" type="button" onClick={onBrowse}><ArrowLeft size={16} aria-hidden="true" /> Back to places</button>
    <h1 id="tirana-day-title">My day in Tirana</h1>
    <details className="tirana-sources"><summary>Adjust with AI Tourist</summary>{assistant}</details>
    {tripNote && <p className="trip-result-note">{tripNote}</p>}
    {preferences.accessibility?.length ? <p className="trip-result-note">Confirm venue access and the full route before traveling.</p> : null}
    <details className="tirana-edit-profile"><summary>Edit preferences</summary>
      <TiranaPreferences profile={preferences} time={time} onChange={(update) => { onChange(update); setNotice('') }} />
    </details>
    <div className="tirana-day-actions"><button type="button" className="tirana-primary" onClick={() => { onPlan(optimize(places, profile, locks, skipped)); setNotice('') }}>Optimize my day <ArrowRight size={16} aria-hidden="true" /></button>
      <span>{profile.date} · {profile.start}–{profile.end} · Tirana time</span></div>
    {preferences.moods.length > 0 && <p className="tirana-plan-context">{preferences.companion} · {preferences.size} {preferences.size === 1 ? 'person' : 'people'} · {moods.filter(({ id }) => preferences.moods.includes(id)).map(({ title }) => title).join(' + ')}</p>}
    <div className="tirana-day-layout">
      <div className="tirana-day-main">
        {plan && <section className="tirana-itinerary" aria-label="Optimized itinerary">
          <h2>Optimized itinerary</h2>
          {plan.issue && <p role="alert">{plan.issue}</p>}
          {!plan.stops.length && !plan.issue && <p>No stops fit the current plan. Save a place, choose interests or adjust your limits.</p>}
          {plan.conflicts.length > 0 && <ul className="tirana-conflicts" aria-label="Plan conflicts">
            {plan.conflicts.map(({ place, reason, proposal, canSkip }) => <li key={place.id}><strong>{place.name}</strong><p>{reason} {proposal}</p>
              {canSkip && <button type="button" className="tirana-outline" onClick={() => { onSkip(place.id); setNotice(place.name + ' stays saved and was left out of the itinerary.') }}>Accept change</button>}</li>)}
          </ul>}
          {plan.stops.length > 0 && <>
            <ol className="tirana-timeline">
              {plan.stops.map(({ place, time, duration, leg, suggested, note, cost, event }) => <li key={place.id}>
                <p className="tirana-stop-time">{clock(time)} · {duration} min visit (estimate){suggested && ' · Suggested stop'}</p>
                <a href={placeHref(place)} className="tirana-stop-title" onClick={(event) => onOpen(event, place)}>{place.name}</a>
                <p>{event ? event.name + ' at ' + event.venue : place.description}</p>
                <p>{leg.minutes ? leg.minutes + ' min ' + (profile.transport === 'walk' ? 'walk' : profile.transport === 'taxi' ? 'by taxi, including pickup' : 'by car, including parking time') + ' (estimate)' : 'At your starting point'}</p>
                <StopCostLine cost={cost} />
                {(suggested || fit(place, profile).text) && <p className="tirana-fit"><strong>Why it fits your group</strong> {fit(place, profile).text || 'Fits the available time without moving the other stops.'}</p>}
                {note && <p className="tirana-plan-note">{note}</p>}
                <CrowdNote place={place} date={profile.date} at={time} />
                <div className="tirana-stop-actions">
                  <a href={directions(place)} target="_blank" rel="noreferrer">Directions <span className="tirana-sr">to {place.name}</span></a>
                  {place.actions.filter(({ label }) => label === 'Book' || (label === 'Check event' && !event)).map(({ label, url }) => <a key={label} href={url} target={url.startsWith('https:') ? '_blank' : undefined} rel="noreferrer">{label}</a>)}
                  {event && <a href={event.url} target="_blank" rel="noreferrer">Check event</a>}
                  {suggested && <button type="button" className="tirana-outline" aria-label={'Replace stop: ' + place.name} onClick={() => {
                    const replacement = replaceStop(plan, place.id, profile, locks, places, skipped)
                    if (replacement) {
                      const newStop = replacement.stops[plan.stops.findIndex((stop) => stop.place.id === place.id)]
                      onPlan(replacement)
                      setNotice(place.name + ' was replaced with ' + newStop.place.name + '.')
                    } else setNotice('No replacement fits this slot and your current limits.')
                  }}>Replace stop</button>}
                </div>
              </li>)}
            </ol>
            <p className="tirana-plan-total"><strong>{clock(plan.returnAt)} return</strong> · {plan.returnLeg.minutes} min return travel · {plan.walking} min total walking (estimate)</p>
            <DayCosts stops={plan.stops} profile={profile} transport={profile.transport} />
            <p className="tirana-routes-credit">Routing snapshot checked 11 Dec 2026 · <a href={routingSource} target="_blank" rel="noreferrer">FOSSGIS / OSRM</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · <a href="https://www.openstreetmap.org/#map=15/41.3275/19.8186" target="_blank" rel="noreferrer">Fix the map</a></p>
            <PlanExplanation key={plan.stops.map(({ place, time }) => place.id + time).join(',')} plan={plan} profile={profile} />
          </>}
        </section>}
        <p className="tirana-profile-status" role="status">{notice}</p>
        {!places.length ? <div className="tirana-empty"><Bookmark size={26} aria-hidden="true" /><p>Save a few places to see your day here.</p>
          <button type="button" className="tirana-primary" onClick={onBrowse}>Browse places <ArrowRight size={16} aria-hidden="true" /></button>
        </div> : <section aria-label="Saved places"><h2 className="tirana-saved-title">Saved places</h2>
          {!plan?.stops.length && <DayCosts stops={places.map((place) => ({ place, cost: calculateStopCost(place, profile, datedEvent(place, profile.date)) }))} profile={profile} />}
          <ol className="tirana-day-list">
          {places.map((place, index) => {
            const lock = locks[place.id] ?? { pinned: false, time: '' }
            return <li key={place.id}>
              <span className="tirana-stop-number">{index + 1}</span>
              <div><small>{categories[place.category].slot} · {place.area}</small><a href={placeHref(place)} className="tirana-stop-title" onClick={(event) => onOpen(event, place)}>{place.name}</a>
                <a href={directions(place)} target="_blank" rel="noreferrer"><Navigation size={13} aria-hidden="true" /> Directions <span className="tirana-sr">to {place.name}</span></a>
                <div className="tirana-lock">
                  <label><input type="checkbox" aria-label={'Pin ' + place.name} checked={lock.pinned} onChange={(event) => onLock(place.id, { ...lock, pinned: event.target.checked })} /> Pin stop</label>
                  <label>Fixed time <input type="time" aria-label={'Fixed time for ' + place.name} value={lock.time} onChange={(event) => onLock(place.id, { ...lock, time: event.target.value })} /></label>
                  {lock.time && <button type="button" className="tirana-outline" onClick={() => onLock(place.id, { ...lock, time: '' })}>Clear time</button>}
                </div>
                {skipped.includes(place.id) && <button type="button" className="tirana-outline" onClick={() => onLock(place.id, lock)}>Include in next optimization</button>}
              </div>
              <button className="tirana-remove" type="button" onClick={() => onRemove(place.id)} aria-label={'Remove ' + place.name}><X size={16} aria-hidden="true" /></button>
            </li>
          })}
        </ol></section>}
      </div>
      {plannedPlaces.length > 0 && <aside className="tirana-map-aside"><h2><CalendarDays size={17} aria-hidden="true" /> Your stops</h2><TiranaMiniMap places={plannedPlaces} /></aside>}
    </div>
    {savedDestinations.length > 0 && <section className="trip-saved-destinations" aria-label="Saved destinations">
      <h2 className="tirana-saved-title">Saved destinations</h2>
      <ul>{destinations.filter(({ id }) => savedDestinations.includes(id)).map((place) => <li key={place.id}>
        <a href={destinationHref(place.id)}>{place.name}</a>
        <button type="button" className="trip-text-action" aria-label={'Remove destination: ' + place.name} onClick={() => onRemoveDestination(place.id)}>Remove</button>
      </li>)}</ul>
    </section>}
  </section>
}

function StopCostLine({ cost }: { cost: StopCost }) {
  return <p className="tirana-stop-cost">{cost.pending
    ? cost.label + ' · Check price'
    : <>{cost.label} · <strong>{all(cost.min, cost.max)}</strong> for the group{cost.estimated && ' (estimate)'}{cost.freeChildren > 0 && <> · {cost.freeChildren} {cost.freeChildren === 1 ? 'child' : 'children'} free</>}</>}
  </p>
}

function DayCosts({ stops, profile, transport }: { stops: { place: TiranaPlace; cost: StopCost }[]; profile: Profile; transport?: Profile['transport'] }) {
  const { confirmed, minEstimate, maxEstimate, pending } = summarizeCosts(stops, transport === 'taxi')
  if (transport === 'car' && stops.length) pending.push('Fuel and parking')
  const hasFixed = stops.some(({ cost }) => !cost.estimated && !cost.pending)
  const hasEstimate = stops.some(({ cost }) => cost.estimated)
  return <section className="tirana-day-costs" aria-label="Day costs">
    <h3>Costs for {profile.size} {profile.size === 1 ? 'traveller' : 'travellers'}</h3>
    {hasFixed && <p>Fixed prices <strong>{all(confirmed)}</strong></p>}
    {hasEstimate && <p>Estimated costs <strong>{all(minEstimate, maxEstimate)}</strong></p>}
    {hasFixed && hasEstimate && <p>Planning subtotal <strong>{all(confirmed + minEstimate, confirmed + maxEstimate)}</strong></p>}
    {pending.length > 0 && <div className="tirana-unconfirmed-costs"><strong>Prices to confirm</strong>
      <ul>{pending.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>}
  </section>
}

function PlanExplanation({ plan, profile }: { plan: CityPlan; profile: Profile }) {
  const [summary, setSummary] = useState('')
  const [pending, setPending] = useState(false)
  async function explain() {
    setPending(true)
    try {
      const response = await fetch('/api/planner-intent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'tirana-explain', stops: plan.stops.length,
          factors: ['interests', 'time', ...(profile.walking !== null ? ['walking'] : []), ...(profile.budget !== null ? ['cost'] : [])],
          fixedStops: plan.stops.filter(({ note }) => note.includes('fixed time') || note.includes('Fixed kickoff')).length,
        }),
      })
      if (!response.ok) throw new Error('Unavailable')
      const { summary } = await response.json() as { summary: string }
      setSummary(summary)
    } catch { setSummary('AI explanation unavailable. The itinerary shows the timing and matching reasons for each stop.') }
    finally { setPending(false) }
  }
  return <div><button type="button" className="tirana-outline" disabled={pending} onClick={explain}>{pending ? 'Preparing explanation…' : 'Explain plan choices'}</button>
    {summary && <p role="status">{summary}</p>}</div>
}


