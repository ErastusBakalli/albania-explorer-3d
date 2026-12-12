import { useEffect, useRef, useState, type RefObject } from 'react'
import { Mountain, RotateCcw } from 'lucide-react'
import { GeoJSONSource, LngLat, LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, ScaleControl, setWorkerUrl, type LngLatBoundsLike } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { routeGeometry, type DayPlan } from './dayPlanner'
import { destinations, type Destination, type MapTarget, type PointOfInterest } from './destinations'
import { basemapUrl, buildingLayerId, grunasImageryId, satelliteId, styleBasemap, terrainId, terrainSource } from './mapStyle'

setWorkerUrl(workerUrl)

const bounds: LngLatBoundsLike = [[19.06, 39.57], [21.13, 42.72]]
const explorationBounds: LngLatBoundsLike = [[15.0, 36.8], [25.5, 46.2]]
const overviewPitch = 41
const terrain = { source: terrainId, exaggeration: 1.04 }
const urbanDestinations = destinations.filter((place) => place.urban)
type TerrainStatus = 'loading' | 'ready' | 'unavailable'

export type MapActions = {
  focus: (place: MapTarget, onComplete: (arrived: boolean) => void, frame?: Pick<MapTarget, 'coordinates'>[], itinerary?: boolean) => void
  reset: () => void
}

type MapProps = {
  actionsRef: RefObject<MapActions | null>
  selected: Destination | null
  flying: MapTarget | null
  activePoint: PointOfInterest | null
  dayPlan: DayPlan | null
  onSelect: (place: Destination) => void
  onSelectPoint: (point: PointOfInterest) => void
  onReset: () => void
}

function MapCredits() {
  return (
    <div className="map-credits">
      <a href="https://geoportal.asig.gov.al/en/help/qgis" target="_blank" rel="noreferrer">© ASIG</a>
      <a href="https://cloudless.eox.at/" target="_blank" rel="noreferrer">EOxCloudless</a>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      <details>
        <summary>Map credits</summary>
        <div className="credit-popover">
          <p>ASIG aerial orthophoto captured in 2015–2017, with 2007 coverage around Sarandë.</p>
          <p>The Grunas close-up uses the ASIG RGB satellite mosaic. Its documented collection period is 9 May–5 October 2026. <a href="https://geoportal.asig.gov.al/geonetwork/srv/api/records/2a9e9263-c909-4067-8f60-869c6be88ed9" target="_blank" rel="noreferrer">Imagery metadata</a>.</p>
          <p>EOxCloudless by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2025).</p>
          <p>Roads, labels and building footprints from <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>, <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> and OpenStreetMap contributors. Building heights may be estimated.</p>
          <p>Terrain by Mapterhorn, including Copernicus DEM.</p>
          <a href="https://mapterhorn.com/attribution/" target="_blank" rel="noreferrer">Full terrain credits</a>
        </div>
      </details>
    </div>
  )
}

function addMarker(map: MapLibreMap, place: MapTarget, onClick: () => void, isPoint = false, number?: number) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = isPoint ? 'map-pin poi-pin' : 'map-pin'
  if (isPoint) button.dataset.point = place.id
  button.setAttribute('aria-label', `Explore ${place.name} on map`)
  button.setAttribute('aria-pressed', 'false')
  const dot = document.createElement('span')
  dot.className = 'pin-dot'
  dot.setAttribute('aria-hidden', 'true')
  if (number !== undefined) {
    button.classList.add('planned-pin')
    button.setAttribute('aria-label', `Stop ${number}: ${place.name}`)
    dot.textContent = String(number)
  }
  const label = document.createElement('span')
  label.className = 'pin-name'
  label.textContent = place.name
  button.append(dot, label)
  button.addEventListener('click', (event) => {
    event.stopPropagation()
    onClick()
  })
  return new Marker({ element: button, anchor: 'center', opacityWhenCovered: 0.7 })
    .setLngLat(place.coordinates)
    .addTo(map)
}

const routeSource = 'day-plan-routes'

export function AlbaniaMap({ actionsRef, selected, flying, activePoint, dayPlan, onSelect, onSelectPoint, onReset }: MapProps) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap>(null)
  const markers = useRef(new Map<string, HTMLButtonElement>())
  const pointMarkers = useRef(new Map<string, Marker>())
  const points = dayPlan?.stops ?? selected?.pointsOfInterest
  const terrainEnabled = useRef(true)
  const overview = useRef(true)
  const [mapReady, setMapReady] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  const [terrainStatus, setTerrainStatus] = useState<TerrainStatus>('loading')
  const [showTerrain, setShowTerrain] = useState(true)
  const [imageryFailed, setImageryFailed] = useState(false)

  useEffect(() => {
    if (!container.current) return
    const element = container.current
    let map: MapLibreMap
    try {
      map = new MapLibreMap({
        container: element,
        style: basemapUrl,
        transformStyle: (_, style) => styleBasemap(style),
        center: [20.1, 41.17],
        zoom: 6.5,
        minZoom: 5.6,
        maxZoom: 19,
        maxBounds: explorationBounds,
        maxPitch: 75,
        attributionControl: false,
        renderWorldCopies: false,
      })
    } catch {
      const failure = window.setTimeout(() => setMapFailed(true), 0)
      return () => window.clearTimeout(failure)
    }

    mapRef.current = map
    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-right')
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let openingPending = !reducedMotion.matches
    let terrainTimeout: number | undefined
    let reliefFailed = false
    let reliefReady = false
    let satelliteLoaded = false
    let cancelArrival: (() => void) | undefined

    function fitOverview(animate: boolean) {
      const mobile = element.clientWidth <= 640
      map.fitBounds(bounds, {
        padding: { top: mobile ? 58 : 90, bottom: mobile ? 58 : 65, left: 27, right: 27 },
        pitch: terrainEnabled.current ? (openingPending ? 33 : overviewPitch) : 0,
        bearing: -13,
        linear: true,
        duration: animate && !reducedMotion.matches ? 950 : 0,
      })
    }

    function syncBuildings() {
      if (!map.getLayer(buildingLayerId)) return
      const center = map.getCenter()
      const inCity = map.getZoom() >= 15 && urbanDestinations.some(({ coordinates: [lng, lat] }) =>
        Math.abs(center.lng - lng) < 0.045 && Math.abs(center.lat - lat) < 0.033)
      const visibility = inCity ? 'visible' : 'none'
      if (map.getLayoutProperty(buildingLayerId, 'visibility') !== visibility) {
        map.setLayoutProperty(buildingLayerId, 'visibility', visibility)
      }
    }

    fitOverview(false)
    actionsRef.current = {
      focus(place, onComplete, frame, itinerary) {
        cancelArrival?.()
        openingPending = false
        overview.current = false
        map.stop()
        const viewBounds = new LngLatBounds()
        frame?.forEach((point) => viewBounds.extend(point.coordinates))
        const mobile = element.clientWidth <= 640
        const mobilePadding = itinerary
          ? { top: Math.round(element.clientHeight * 0.25), bottom: Math.round(element.clientHeight * 0.48) + 42, left: 48, right: 54 }
          : { top: 160, bottom: 190, left: 48, right: 54 }
        const camera = frame?.length ? map.cameraForBounds(viewBounds, {
          bearing: place.bearing,
          maxZoom: place.zoom,
          padding: mobile ? mobilePadding : { top: 115, bottom: 90, left: 130, right: 320 },
        }) : undefined
        const { lng: longitude, lat: latitude } = LngLat.convert(camera?.center ?? place.coordinates)
        const zoom = camera?.zoom ?? place.zoom
        function finish() {
          cancelArrival = undefined
          const center = map.getCenter()
          onComplete(Math.abs(center.lng - longitude) < 0.0005
            && Math.abs(center.lat - latitude) < 0.0005 && Math.abs(map.getZoom() - zoom) < 0.12)
        }
        cancelArrival = () => {
          map.off('moveend', finish)
          cancelArrival = undefined
        }
        map.once('moveend', finish)
        map.flyTo({
          center: [longitude, latitude],
          zoom,
          pitch: terrainEnabled.current ? (camera && mobile ? Math.min(place.pitch, 52) : place.pitch) : 0,
          bearing: place.bearing,
          curve: 1.25,
          duration: reducedMotion.matches ? 0 : ('kind' in place ? 1750 : 3000),
        })
      },
      reset() {
        cancelArrival?.()
        openingPending = false
        overview.current = true
        if (!terrainEnabled.current && reliefReady && !reliefFailed) {
          terrainEnabled.current = true
          setShowTerrain(true)
          map.setTerrain(terrain)
        }
        fitOverview(true)
      },
    }

    for (const place of destinations) {
      const marker = addMarker(map, place, () => onSelect(place))
      markers.current.set(place.id, marker.getElement() as HTMLButtonElement)
    }
    const markerElements = markers.current

    function disableRelief() {
      if (reliefFailed) return
      reliefFailed = true
      window.clearTimeout(terrainTimeout)
      terrainEnabled.current = false
      if (map.getTerrain()) map.setTerrain(null)
      if (map.getSource(terrainId)) map.removeSource(terrainId)
      if (!cancelArrival) map.easeTo({ pitch: 0, duration: reducedMotion.matches ? 0 : 350 })
      setTerrainStatus('unavailable')
      setShowTerrain(false)
    }

    map.on('error', (event) => {
      const error = event as typeof event & { sourceId?: string }
      if (error.sourceId === satelliteId && !satelliteLoaded) {
        setImageryFailed(true)
      } else if (!map.getStyle()) {
        setMapFailed(true)
      }
    })

    map.on('sourcedata', (event) => {
      if (!event.coord) return
      if (event.sourceId === terrainId && event.tile?.dem && !reliefReady && !reliefFailed) {
        reliefReady = true
        window.clearTimeout(terrainTimeout)
        setTerrainStatus('ready')
      }
      if (event.sourceId === satelliteId && !satelliteLoaded) {
        satelliteLoaded = true
        setImageryFailed(false)
        if (openingPending && overview.current && !reducedMotion.matches && terrainEnabled.current) {
          openingPending = false
          map.easeTo({ pitch: overviewPitch, bearing: -13, duration: 1800 })
        }
      }
    })

    map.once('style.load', () => {
      setMapReady(true)
      setMapFailed(false)
      map.addSource(terrainId, terrainSource)
      map.setTerrain(terrain)
      map.addSource(routeSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({ id: 'plan-road-outline', type: 'line', source: routeSource, filter: ['==', ['get', 'mode'], 'car'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#172a23', 'line-width': 7 } })
      map.addLayer({ id: 'plan-road', type: 'line', source: routeSource, filter: ['==', ['get', 'mode'], 'car'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffbe68', 'line-width': 4 } })
      map.addLayer({ id: 'plan-walk', type: 'line', source: routeSource, filter: ['==', ['get', 'mode'], 'walk'],
        layout: { 'line-join': 'round' }, paint: { 'line-color': '#a4f3de', 'line-width': 4, 'line-dasharray': [1, 1.25] } })
      syncBuildings()
      terrainTimeout = window.setTimeout(disableRelief, 15000)
    })

    const observer = new ResizeObserver(() => {
      map.resize()
      if (overview.current) fitOverview(false)
    })
    observer.observe(element)
    map.on('moveend', syncBuildings)
    map.on('movestart', (event) => {
      if (event.originalEvent) {
        openingPending = false
        overview.current = false
      }
    })

    return () => {
      observer.disconnect()
      window.clearTimeout(terrainTimeout)
      cancelArrival?.()
      actionsRef.current = null
      mapRef.current = null
      markerElements.clear()
      map.remove()
    }
  }, [actionsRef, onSelect])

  useEffect(() => {
    for (const [id, button] of markers.current) {
      button.toggleAttribute('hidden', Boolean(points?.length && selected?.id === id))
      button.setAttribute('aria-pressed', String(flying?.id === id || selected?.id === id))
    }
  }, [flying, selected, points])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !points?.length) return
    const current = pointMarkers.current
    for (const [index, point] of points.entries()) {
      current.set(point.id, addMarker(map, point, () => onSelectPoint(point), true, dayPlan ? index + 1 : undefined))
    }
    const startMarker = dayPlan && !points.some(({ id }) => id === dayPlan.start.id) ? (() => {
      const label = document.createElement('span')
      label.className = 'plan-start-pin'
      label.textContent = 'Start / return'
      return new Marker({ element: label }).setLngLat(dayPlan.start.coordinates).addTo(map)
    })() : undefined
    return () => {
      startMarker?.remove()
      for (const marker of current.values()) marker.remove()
      current.clear()
    }
  }, [points, onSelectPoint, dayPlan])

  useEffect(() => {
    for (const [id, marker] of pointMarkers.current) {
      marker.getElement().setAttribute('aria-pressed', String(activePoint?.id === id))
    }
  }, [points, activePoint, dayPlan])

  useEffect(() => {
    const source = mapRef.current?.getSource(routeSource)
    if (!mapReady || !(source instanceof GeoJSONSource)) return
    const features = dayPlan?.steps.flatMap((step) => {
      if (step.kind !== 'travel') return []
      const coordinates = routeGeometry(step)
      return coordinates ? [{ type: 'Feature' as const, properties: { mode: step.mode }, geometry: { type: 'LineString' as const, coordinates } }] : []
    }) ?? []
    source.setData({ type: 'FeatureCollection', features })
  }, [mapReady, dayPlan])

  useEffect(() => {
    const map = mapRef.current
    if (!mapReady || !map?.getLayer(grunasImageryId)) return
    map.setLayoutProperty(grunasImageryId, 'visibility', activePoint?.id === 'grunas-waterfall' ? 'visible' : 'none')
  }, [mapReady, activePoint])

  function toggleTerrain() {
    const map = mapRef.current
    if (!map || terrainStatus !== 'ready') return
    const enabled = !terrainEnabled.current
    terrainEnabled.current = enabled
    setShowTerrain(enabled)
    map.setTerrain(enabled ? terrain : null)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.easeTo({ pitch: enabled ? (overview.current ? overviewPitch : selected?.pitch ?? 55) : 0, duration: reducedMotion ? 0 : 450 })
  }

  return (
    <section className="map-panel" aria-label="Interactive map of Albania">
      <div className="map-canvas" ref={container} />
      <button className="reset-button map-button" type="button" onClick={onReset} disabled={mapFailed}>
        <RotateCcw size={16} aria-hidden="true" /> Reset view
      </button>
      {mapReady && terrainStatus !== 'unavailable' && (
        <button className="terrain-button map-button" type="button" onClick={toggleTerrain}
          aria-pressed={showTerrain} disabled={terrainStatus === 'loading' || Boolean(flying)}>
          <Mountain size={17} aria-hidden="true" /> 3D terrain
        </button>
      )}
      <div className="map-status" role="status">
        {mapFailed ? 'Map unavailable. Check your connection and reload.'
          : !mapReady ? 'Loading map…'
          : imageryFailed ? 'Satellite imagery is unavailable. The street map is still available.'
          : terrainStatus === 'unavailable' ? '3D terrain is unavailable. Imagery is still available.'
          : flying ? `Flying to ${flying.name}…`
          : null}
      </div>
      {mapReady && <MapCredits />}
    </section>
  )
}
