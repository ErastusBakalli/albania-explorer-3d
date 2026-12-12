import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Bookmark, CarFront, Check, Compass, Footprints, LocateFixed, MapPin, RotateCcw, Search, ShoppingBag, Landmark, Utensils, Moon, Mountain, X, Route } from 'lucide-react'
import { TiranaAtlasMap, type CameraRequest } from './TiranaAtlasMap'
import { atlasDirections, atlasRoute, atlasStops, atlasThemes, cityBounds, findAtlasStart, initialAtlasStops, knownAtlasTimes, landmarkStart,
  type AtlasRoute, type AtlasStop, type AtlasTheme, type Coordinates, type StartPoint, type TravelMode } from './tiranaAtlasData'
import type { TiranaPlace } from './tiranaCatalog'
import { tiranaGalleryPhotos } from './tiranaGalleryPhotos'
import { placeHref, tiranaImage } from './tiranaLinks'
import { hasBuildingDetail } from './tiranaBuildingDetails'
import './TiranaAtlas.css'

const icons = { all: Compass, malls: ShoppingBag, culture: Landmark, food: Utensils, nightlife: Moon, experiences: Mountain }
const noTimes: Record<string, number> = {}
const cityContains = ([x, y]: Coordinates) => x >= cityBounds[0][0] && x <= cityBounds[1][0] && y >= cityBounds[0][1] && y <= cityBounds[1][1]

export function TiranaAtlas({ saved, onSave, onOpen }: {
  saved: string[]; onSave: (id: string) => void; onOpen: (event: React.MouseEvent<HTMLAnchorElement>, place: TiranaPlace) => void
}) {
  const [theme, setTheme] = useState<AtlasTheme>('all')
  const [origin, setOrigin] = useState<StartPoint>()
  const [selected, setSelected] = useState<AtlasStop>()
  const [model, setModel] = useState<{ id: string; ready: boolean }>()
  const [turned, setTurned] = useState(false)
  const [camera, setCamera] = useState<CameraRequest>()
  const [route, setRoute] = useState<AtlasRoute>()
  const [times, setTimes] = useState<{ origin: StartPoint; mode: TravelMode; minutes: Record<string, number> }>()
  const [travelMode, setTravelMode] = useState<TravelMode>('car')
  const [routeStatus, setRouteStatus] = useState<'idle' | 'pending' | 'failed'>('idle')
  const [mapStatus, setMapStatus] = useState<'loading' | 'ready' | 'fallback' | 'unavailable'>('loading')
  const [locationOpen, setLocationOpen] = useState(false)
  const [locationStatus, setLocationStatus] = useState('')
  const [locationQuery, setLocationQuery] = useState('')
  const [locating, setLocating] = useState(false)
  const [searching, setSearching] = useState(false)
  const [candidates, setCandidates] = useState<StartPoint[]>([])
  const [picking, setPicking] = useState(false)
  const recentSearch = useRef<AbortController | undefined>(undefined)
  const geolocationRequest = useRef(0)
  const stops = useMemo(() => theme === 'all' ? initialAtlasStops : atlasStops.filter(({ theme: category }) => category === theme), [theme])
  const cover = selected ? tiranaGalleryPhotos(selected.place)[0] : undefined
  const buildingId = selected && hasBuildingDetail(selected.place.id) ? selected.place.id : undefined
  const remembered = selected ? saved.includes(selected.place.id) : false
  const knownTimes = useMemo(() => origin ? knownAtlasTimes(origin.coordinates, stops, travelMode) : noTimes, [origin, stops, travelMode])
  const displayTimes = theme !== 'malls' ? noTimes : times && times.origin === origin && times.mode === travelMode ? times.minutes : knownTimes
  const knownEstimate = selected ? displayTimes[selected.place.id] ?? knownTimes[selected.place.id] : undefined

  useEffect(() => () => { recentSearch.current?.abort(); geolocationRequest.current += 1 }, [])

  function moveTo(next: AtlasStop) {
    const focus: CameraRequest = hasBuildingDetail(next.place.id)
      ? { kind: 'building', building: next.place.id, points: [] }
      : { kind: 'stop', points: [next.coordinates], compactZoom: next.theme === 'malls' ? 15.05 : undefined }
    setTurned(false)
    if (selected?.place.id === next.place.id) {
      setCamera(focus)
      return
    }
    setModel(undefined)
    setSelected(next)
    setRoute(undefined)
    setCamera(focus)
  }

  function changeTheme(next: AtlasTheme) {
    setTheme(next)
    setSelected(undefined)
    setRoute(undefined)
    setPicking(false)
    setCamera(next === 'all' ? { kind: 'reset', points: [] }
      : { kind: 'filter', points: atlasStops.filter(({ theme }) => theme === next).map(({ coordinates }) => coordinates) })
  }

  function applyOrigin(point: StartPoint) {
    geolocationRequest.current += 1
    setLocating(false)
    setOrigin(point)
    setLocationStatus('')
    setPicking(false)
    setLocationOpen(false)
    setCandidates([])
    setRoute(undefined)
    if (!selected) setCamera({ kind: 'origin', points: [point.coordinates] })
  }

  function locate() {
    if (!navigator.geolocation) { setLocationStatus('Choose an address or a point on the map.'); return }
    const token = ++geolocationRequest.current
    setLocating(true)
    setLocationStatus('')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (token !== geolocationRequest.current) return
      const coordinates: Coordinates = [coords.longitude, coords.latitude]
      if (cityContains(coordinates)) applyOrigin({ label: 'Current location', coordinates })
      else { setLocating(false); setLocationStatus('You’re outside the city map. Choose a starting point in Tirana.') }
    }, (error) => {
      if (token !== geolocationRequest.current) return
      setLocating(false)
      setLocationStatus(error.code === 1 ? 'Location permission was declined. Try an address or a point on the map.'
        : 'Your device couldn’t find its location. Try an address or a point on the map.')
    }, { timeout: 8000, maximumAge: 45000, enableHighAccuracy: true })
  }

  async function findOrigin(event: React.FormEvent) {
    event.preventDefault()
    const query = locationQuery.trim()
    if (query.length < 3 || searching) return
    recentSearch.current?.abort()
    const controller = new AbortController()
    recentSearch.current = controller
    setLocationStatus('')
    setSearching(true)
    setCandidates([])
    try {
      const matches = await findAtlasStart(query, AbortSignal.any([controller.signal, AbortSignal.timeout(8500)]))
      if (controller.signal.aborted) return
      setCandidates(matches)
      if (!matches.length) setLocationStatus('No matching address in Tirana. Try a nearby landmark or place a pin.')
    } catch {
      if (!controller.signal.aborted) setLocationStatus('Address search is unavailable. Choose a point on the map or start at Skanderbeg Square.')
    } finally {
      if (!controller.signal.aborted) setSearching(false)
    }
  }

  useEffect(() => {
    if (theme !== 'malls' || !origin || selected || stops.every(({ place }) => knownTimes[place.id])) return
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(18000)])
    async function compareMalls(start: StartPoint) {
      let minutes = { ...knownTimes }
      for (const stop of stops) {
        if (minutes[stop.place.id]) continue
        try {
          const next = await atlasRoute(start.coordinates, stop.place.coordinates ?? stop.coordinates, travelMode, signal)
          if (signal.aborted) return
          minutes = { ...minutes, [stop.place.id]: next.minutes }
          setTimes({ origin: start, mode: travelMode, minutes })
        } catch { break }
      }
    }
    const timer = window.setTimeout(() => { void compareMalls(origin) }, 460)
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [knownTimes, origin, selected, stops, theme, travelMode])

  useEffect(() => {
    if (!selected || !origin) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setRouteStatus('pending')
      void atlasRoute(origin.coordinates, selected.place.coordinates ?? selected.coordinates, travelMode,
        AbortSignal.any([controller.signal, AbortSignal.timeout(11000)])).then((result) => {
        if (controller.signal.aborted) return
        setRoute(result)
        setRouteStatus('idle')
      }).catch(() => {
        if (controller.signal.aborted) return
        setRouteStatus('failed')
      })
    }, 1050)
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [origin, selected, travelMode])

  return <section className="city-atlas" aria-labelledby="city-atlas-title" data-map-status={mapStatus}>
    <TiranaAtlasMap theme={theme} stops={stops} selected={selected} camera={camera} picking={picking} origin={origin}
      times={displayTimes}
      route={route?.coordinates} onSelect={moveTo} onPick={(coordinates) => applyOrigin({ label: 'Pinned starting point', coordinates })}
      onStatus={setMapStatus} onModel={(id, ready) => setModel({ id, ready })} />
    <div className="atlas-vignette" aria-hidden="true" />
    <div className="atlas-controls">
      <div className="atlas-intro">
        <p><MapPin size={13} aria-hidden="true" /> TIRANA, ALBANIA</p>
        <h1 id="city-atlas-title">Tirana in <em>3D</em></h1>
      </div>
      <div className="atlas-location">
        <div className="atlas-location-actions">
          <button type="button" aria-expanded={locationOpen} onClick={() => {
            setLocationOpen(!locationOpen); setPicking(false)
          }}><Search size={15} aria-hidden="true" /> <span>{origin?.label ?? 'Fill your location'}</span></button>
          <button type="button" className="atlas-locate" disabled={locating} onClick={locate}>
            <LocateFixed size={15} aria-hidden="true" /> {locating ? 'Locating…' : 'Add current location'}
          </button>
        </div>
        {locationOpen && <div className="atlas-location-panel">
          <form onSubmit={(event) => { void findOrigin(event) }}>
            <label className="tirana-sr" htmlFor="atlas-origin">Starting address in Tirana</label>
            <input id="atlas-origin" placeholder="Street, hotel or landmark" value={locationQuery} maxLength={120}
              onChange={(event) => setLocationQuery(event.target.value)} />
            <button type="submit" disabled={searching} aria-label="Find starting address"><Search size={16} aria-hidden="true" /></button>
          </form>
          {candidates.length > 0 && <ul aria-label="Starting point results">{candidates.map((point) => <li key={point.coordinates.join(',') + point.label}>
            <button type="button" onClick={() => applyOrigin(point)}><MapPin size={14} aria-hidden="true" /> {point.label}</button>
          </li>)}</ul>}
          <div className="atlas-location-alternatives">
            {!candidates.some(({ label }) => label === landmarkStart.label) &&
              <button type="button" onClick={() => applyOrigin(landmarkStart)}>Skanderbeg Square</button>}
            <button type="button" disabled={mapStatus === 'unavailable'} onClick={() => { setPicking(true); setLocationOpen(false) }}>Pin on the map</button>
            {origin && <button type="button" onClick={() => { setOrigin(undefined); setRoute(undefined); setLocationOpen(false) }}>Clear</button>}
          </div>
        </div>}
        {locationStatus && <p role="status" className="atlas-notice">{locationStatus}</p>}
      </div>
      {!picking && <div className="atlas-filters" role="group" aria-label="Explore Tirana map filters">
        {atlasThemes.map(({ id, label, color }) => {
          const Icon = icons[id]
          return <button key={id} type="button" aria-pressed={theme === id} style={{ '--filter-color': color } as React.CSSProperties}
            onClick={() => {
              if (theme === id) return
              setRouteStatus('idle')
              changeTheme(id)
            }}>
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        })}
      </div>}
      {!picking && Object.keys(displayTimes).length > 0 && <p className="atlas-estimate-label">{travelMode === 'car' ? 'Driving' : 'Walking'} estimates from {origin?.label}</p>}
      {picking && <p role="status" className="atlas-notice atlas-picker">Tap the map to set your start. <button type="button" onClick={() => setPicking(false)}>Cancel</button></p>}
      {(mapStatus === 'unavailable' || mapStatus === 'fallback') && <div className="atlas-notice">
        <p>{mapStatus === 'unavailable' ? 'The 3D map is unavailable.' : 'City tiles are unavailable. Building outlines are still shown.'}</p>
        <label className="tirana-sr" htmlFor="atlas-place-fallback">Choose a place</label>
        <select id="atlas-place-fallback" value={selected?.place.id ?? ''} onChange={(event) => {
          const stop = stops.find(({ place }) => place.id === event.target.value)
          if (stop) moveTo(stop)
        }}><option value="">Choose a place</option>{stops.map((stop) => <option key={stop.place.id} value={stop.place.id}>{stop.label}</option>)}</select>
      </div>}
    </div>
    <button type="button" className="atlas-reset" onClick={() => { setCamera({ kind: 'reset', points: [] }) }} aria-label="Reset view">
      <RotateCcw size={15} aria-hidden="true" /><span>Reset view</span>
    </button>
    {selected && <article className="atlas-detail" aria-label={selected.place.name}
      data-building-model={buildingId ? model?.id === buildingId ? model.ready ? 'ready' : 'unavailable' : 'loading' : undefined}>
      <button className="atlas-detail-close" type="button" aria-label="Close place card" onClick={() => { setSelected(undefined); setRoute(undefined) }}><X size={17} aria-hidden="true" /></button>
      <div className="atlas-place">
        {cover && <img src={'src' in cover ? cover.src : tiranaImage(cover.asset)} alt={cover.caption} referrerPolicy="no-referrer" />}
        <div><p>{selected.place.area} · {selected.place.kind}</p><h2>{selected.place.name}</h2></div>
      </div>
      {buildingId && model?.id === buildingId && model.ready && <div className="atlas-building-tools">
        <span>3D reconstruction</span>
        <button type="button" aria-pressed={turned} onClick={() => {
          setTurned(!turned)
          setCamera({ kind: 'building', building: buildingId, points: [], turned: !turned })
        }}><RotateCcw size={13} aria-hidden="true" /> Rotate view</button>
      </div>}
      <div className="atlas-route">
        {origin ? <>
          <div className="atlas-modes" role="group" aria-label="Travel mode">
            {(['car', 'foot'] as const).map((mode) => {
              const Icon = mode === 'car' ? CarFront : Footprints
              return <button key={mode} type="button" aria-label={mode === 'car' ? 'Drive' : 'Walk'} aria-pressed={travelMode === mode}
                onClick={() => { if (travelMode !== mode) { setRoute(undefined); setRouteStatus('idle'); setTravelMode(mode) } }}><Icon size={16} aria-hidden="true" /></button>
            })}
          </div>
          <div aria-live="polite">{route ? <><strong>~{route.minutes} min</strong><span>{(route.distance / 1000).toFixed(1)} km · From {origin.label}</span></>
            : <>{knownEstimate !== undefined && <strong>~{knownEstimate} min</strong>}
              <span>{routeStatus === 'failed' ? 'Route unavailable · Open Google Maps' : 'Finding your route…'}</span></>}</div>
          {route && <button type="button" className="atlas-show-route" aria-label={camera?.kind === 'route' ? 'Back to building' : 'Show route'} onClick={() => {
            if (camera?.kind === 'route') moveTo(selected)
            else setCamera({ kind: 'route', points: [origin.coordinates, ...route.coordinates, selected.coordinates] })
          }}><Route size={16} aria-hidden="true" /></button>}
        </> : <button type="button" className="atlas-route-start" onClick={() => { setLocationOpen(true); setPicking(false) }}><MapPin size={15} aria-hidden="true" /> Add a start for travel time</button>}
      </div>
      <div className="atlas-detail-actions">
        <a href={atlasDirections(selected.place, travelMode, origin)} target="_blank" rel="noreferrer">Google Maps <ArrowUpRight size={14} aria-hidden="true" /></a>
        <a href={placeHref(selected.place)} onClick={(event) => onOpen(event, selected.place)}>Details</a>
        <button type="button" aria-pressed={remembered} onClick={() => onSave(selected.place.id)} aria-label={remembered ? 'Remove from My day' : 'Add to My day'}>
          {remembered ? <Check size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
        </button>
      </div>
    </article>}
    <div className="atlas-credits">
      <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      {origin && (selected || theme === 'malls') && <> · <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noreferrer">OSRM / FOSSGIS</a> · <a href="https://www.openstreetmap.org/fixthemap#map=14/41.3279/19.8188" target="_blank" rel="noreferrer">Fix the map</a></>}
      {locationOpen && <> · <a href="https://github.com/komoot/photon" target="_blank" rel="noreferrer">Photon</a></>}
    </div>
  </section>
}
