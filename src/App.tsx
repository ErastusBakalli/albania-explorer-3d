import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CalendarDays, ChevronDown, Landmark, MapPin, Mountain, Utensils, X } from 'lucide-react'
import { AlbaniaMap, type MapActions } from './AlbaniaMap'
import { DayPlannerPanel } from './DayPlannerPanel'
import { DestinationSearch } from './DestinationSearch'
import { ThethPanel } from './ThethPanel'
import { planDay, type DayPlan } from './dayPlanner'
import { destinations, type Destination, type MapTarget, type PointOfInterest } from './destinations'
import { loadTraveler, thethDraft } from './tripProfile'
import { initialDraft, toPlanRequest } from './plannerDraft'
import './App.css'

const photo = (place: Destination) => `${import.meta.env.BASE_URL}places/${place.id}.jpg`
const planningDestination = destinations.find(({ id }) => id === 'theth')!

function PhotoCredit({ place }: { place: Destination }) {
  const license = place.photoLicense.startsWith('CC0')
    ? 'https://creativecommons.org/publicdomain/zero/1.0/'
    : `https://creativecommons.org/licenses/${place.photoLicense.toLowerCase().replace(' ', '/')}/`
  return (
    <p className="photo-credit">
      Photo by <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(place.photoSource)}`} target="_blank" rel="noreferrer">{place.photoCredit}</a>
      {' · '}<a href={license} target="_blank" rel="noreferrer">{place.photoLicense}</a> · Cropped for display
    </p>
  )
}

export default function App({ initialDestination, personalizedPlan = false }: { initialDestination?: string; personalizedPlan?: boolean }) {
  const [initialPlace] = useState(() => destinations.find(({ id }) => id === initialDestination) ?? null)
  const [selected, setSelected] = useState<Destination | null>(initialPlace)
  const [flying, setFlying] = useState<MapTarget | null>(null)
  const [activePoint, setActivePoint] = useState<PointOfInterest | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const [showDayPlan, setShowDayPlan] = useState(false)
  const [plannerOpen, setPlannerOpen] = useState(personalizedPlan)
  const [seed] = useState(() => {
    if (!personalizedPlan) return undefined
    const draft = thethDraft(loadTraveler(), initialDraft('theth-church'))
    const request = toPlanRequest(draft)
    return { draft, result: request ? planDay(planningDestination.pointsOfInterest ?? [], request) : null }
  })
  const [plannedDay, setPlannedDay] = useState<DayPlan | null>(seed?.result?.plans[0] ?? null)
  const [query, setQuery] = useState(initialPlace?.name ?? '')
  const map = useRef<MapActions>(null)
  const drawerToggle = useRef<HTMLButtonElement>(null)
  const plannerToggle = useRef<HTMLButtonElement>(null)
  const points = selected?.pointsOfInterest

  useEffect(() => {
    if (initialPlace && !seed?.result?.plans.length) map.current?.focus(initialPlace, () => {}, initialPlace.pointsOfInterest)
  }, [initialPlace, seed])

  const select = useCallback((place: Destination) => {
    setQuery(place.name)
    setPlannerOpen(false)
    setPlannedDay(null)
    if (!map.current) {
      setListOpen(false)
      setActivePoint(null)
      setShowDayPlan(false)
      setSelected(place)
      return
    }
    setFlying(place)
    map.current.focus(place, (arrived) => {
      setFlying(null)
      if (arrived) {
        setListOpen(false)
        setActivePoint(null)
        setShowDayPlan(false)
        setSelected(place)
      }
    }, place.pointsOfInterest)
  }, [])

  const selectPoint = useCallback((point: PointOfInterest) => {
    setShowDayPlan(false)
    setActivePoint(point)
    if (!map.current) return
    setFlying(point)
    map.current.focus(point, () => setFlying(null), plannerOpen ? [point] : undefined, plannerOpen)
  }, [plannerOpen])

  function closePanel() {
    if (plannerOpen) {
      setPlannerOpen(false)
      setPlannedDay(null)
      plannerToggle.current?.focus({ preventScroll: true })
      return
    }
    setSelected(null)
    setActivePoint(null)
    setShowDayPlan(false)
    setPlannerOpen(false)
    setPlannedDay(null)
    setListOpen(false)
    drawerToggle.current?.focus({ preventScroll: true })
  }

  function reset() {
    setFlying(null)
    setSelected(null)
    setActivePoint(null)
    setListOpen(false)
    setShowDayPlan(false)
    setPlannerOpen(false)
    setPlannedDay(null)
    setQuery('')
    map.current?.reset()
  }

  function toggleList() {
    setPlannerOpen(false)
    setPlannedDay(null)
    setSelected(null)
    setActivePoint(null)
    setListOpen(!listOpen)
  }

  function showPlan(plan: DayPlan | null) {
    setPlannedDay(plan)
    setActivePoint(null)
    if (!plan) return
    setSelected(planningDestination)
    setQuery(planningDestination.name)
  }

  return (
    <main className="workspace">
      <AlbaniaMap actionsRef={map} selected={selected} flying={flying} activePoint={activePoint} dayPlan={plannedDay}
        onSelect={select} onSelectPoint={selectPoint} onReset={reset} />
      <header className="masthead">
        <h1 className="brand"><a href="#tirana" className="brand-mark" aria-label="Back to Tirana city guide"><Mountain size={24} aria-hidden="true" /></a>
          <span>Albania Explorer <span className="brand-3d">3D</span></span>
        </h1>
        <div className="masthead-actions">
          <button ref={plannerToggle} type="button" className="map-button planner-toggle" aria-expanded={plannerOpen} aria-controls="destination-panel"
            onClick={() => {
              if (plannerOpen) closePanel()
              else { setListOpen(false); setPlannerOpen(true) }
            }}><CalendarDays size={16} aria-hidden="true" /> Plan my day</button>
          <button ref={drawerToggle} className="drawer-toggle map-button" onClick={toggleList}
            type="button" aria-label="Destinations" aria-expanded={listOpen} aria-controls="destination-panel">
            <MapPin size={16} aria-hidden="true" /> <span>Destinations</span> <ChevronDown size={15} aria-hidden="true" />
          </button>
        </div>
      </header>
      <DestinationSearch value={query} onChange={setQuery} onSelect={select} />

      <aside className={`sidebar${plannerOpen ? ' planner-sidebar' : points?.length ? ' point-panel' : ''}`} id="destination-panel"
        aria-label={plannerOpen ? 'Day planner' : selected ? selected.name : 'Destinations'}
        hidden={!plannerOpen && !listOpen && !selected} onKeyDown={(event) => {
          if (event.key === 'Escape') closePanel()
        }}>
        {plannerOpen ? <DayPlannerPanel destination={planningDestination} currentPlan={plannedDay} seedDraft={seed?.draft} seedResult={seed?.result}
          onClose={closePanel} onPlan={showPlan} /> : selected && points?.length ? (
          <ThethPanel destination={selected} points={points} activePoint={activePoint} showPlan={showDayPlan}
            onShowPlan={setShowDayPlan} onSelect={selectPoint} onClose={closePanel} />
        ) : selected ? (
          <article className="detail" aria-labelledby="detail-title" key={selected.id}>
            <div className="detail-photo">
              <img src={photo(selected)} alt="" />
              <button className="icon-button detail-close" onClick={closePanel} aria-label="Close destination"><X size={20} /></button>
              <div className="detail-title">
                <span>{selected.category}</span>
                <h2 id="detail-title">{selected.name}</h2>
              </div>
            </div>
            <div className="detail-copy">
              <p>{selected.description}</p>
              <div className="detail-line"><Landmark size={17} aria-hidden="true" /><div><h3>Cultural experience</h3><p>{selected.experience}</p></div></div>
              <div className="detail-line"><Utensils size={17} aria-hidden="true" /><div><h3>Local food</h3><p>{selected.food}</p></div></div>
              <PhotoCredit place={selected} />
            </div>
          </article>
        ) : listOpen && (
          <>
            <div className="sidebar-heading">
              <h2>Destinations</h2>
              <button className="icon-button" onClick={closePanel} aria-label="Close destinations"><X size={20} /></button>
            </div>
            <ul className="destination-list">
              {destinations.map((place) => (
                <li key={place.id}>
                  <button className="destination" onClick={() => select(place)}>
                    <img src={photo(place)} alt="" />
                    <span className="destination-text"><strong>{place.name}</strong><span>{place.category}</span></span>
                    <ArrowUpRight className="destination-arrow" size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </main>
  )
}
