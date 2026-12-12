import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin, RotateCcw } from 'lucide-react'
import { GeoJSONSource, LngLat, LngLatBounds, Map as MapLibreMap, Marker, type StyleSpecification } from 'maplibre-gl'
import { aerialSource, satelliteSource, terrainId, terrainSource } from './mapStyle'
import { routeGeometry, type Travel } from './dayPlanner'
import type { PointOfInterest } from './thethCatalog'
import grunasTrail from './grunasTrail.json'

type Coordinate = [number, number]
const previewDuration = 1000
const lineSource = 'preview-leg'
const style: StyleSpecification = {
  version: 8,
  sources: { satellite: satelliteSource, aerial: { ...aerialSource, maxzoom: 18 }, [terrainId]: terrainSource,
    [lineSource]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': '#394a40' } },
    { id: 'satellite', type: 'raster', source: 'satellite', paint: { 'raster-fade-duration': 0 } },
    { id: 'aerial', type: 'raster', source: 'aerial', minzoom: 13, paint: { 'raster-fade-duration': 0 } },
    { id: 'route-shadow', type: 'line', source: lineSource, layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#14221b', 'line-width': 7 } },
    { id: 'route-color', type: 'line', source: lineSource, layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['case', ['==', ['get', 'mode'], 'walk'], '#a2f0d6', '#f6c179'], 'line-width': 3.5 } },
  ],
}

const distance = (from: Coordinate, to: Coordinate) => LngLat.convert(from).distanceTo(LngLat.convert(to))

function makeTrack(legs: Travel[]) {
  let total = 0
  const spans: { start: number; end: number; from: Coordinate; to: Coordinate }[] = []
  let previous: Coordinate | undefined
  for (const leg of legs) {
    const line = routeGeometry(leg)
    if (!line || line.length < 2 || (previous && distance(previous, line[0]) > 55)) return null
    for (let index = 1; index < line.length; index++) {
      const from = line[index - 1]
      const to = line[index]
      const end = total + distance(from, to)
      if (end > total) spans.push({ start: total, end, from, to })
      total = end
    }
    previous = line.at(-1)
  }
  if (!total) return null

  return {
    total,
    at(meters: number): Coordinate {
      const span = spans.find(({ end }) => end >= meters) ?? spans[spans.length - 1]
      const fraction = Math.min(1, Math.max(0, (meters - span.start) / (span.end - span.start)))
      return [span.from[0] + (span.to[0] - span.from[0]) * fraction, span.from[1] + (span.to[1] - span.from[1]) * fraction]
    },
  }
}

function heading(from: Coordinate, to: Coordinate) {
  const east = (to[0] - from[0]) * Math.cos(from[1] * Math.PI / 180)
  return Math.atan2(east, to[1] - from[1]) * 180 / Math.PI
}

export function RoutePreview({ point, legs, origin }: { point: PointOfInterest; legs: Travel[]; origin: Coordinate }) {
  const container = useRef<HTMLDivElement>(null)
  const initialCenter = useRef(origin)
  const mapRef = useRef<MapLibreMap | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [phase, setPhase] = useState<'loading' | 'playing' | 'settled'>('loading')
  const [replay, setReplay] = useState(0)
  const track = useMemo(() => makeTrack(legs), [legs])
  const fromGrunasData = legs.some(({ geometryKey }) => geometryKey === 'grunas')

  useEffect(() => {
    const host = container.current
    if (!host) return
    let map: MapLibreMap
    try {
      map = new MapLibreMap({ container: host, style, center: initialCenter.current, zoom: 15.5, pitch: 42,
        maxPitch: 65, minZoom: 11, maxZoom: 18, pixelRatio: 1, fadeDuration: 0, attributionControl: false, renderWorldCopies: false })
    } catch {
      const timer = window.setTimeout(() => setFailed(true), 0)
      return () => window.clearTimeout(timer)
    }
    mapRef.current = map
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(host)
    map.on('error', (event) => {
      if ((event as { sourceId?: string }).sourceId === terrainId && map.getTerrain()) map.setTerrain(null)
    })
    map.once('style.load', () => {
      map.setTerrain({ source: terrainId, exaggeration: 1 })
      setReady(true)
    })
    return () => {
      observer.disconnect()
      mapRef.current = null
      map.remove()
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!ready || !map) return
    const source = map.getSource(lineSource)
    if (!(source instanceof GeoJSONSource)) return
    const features = legs.flatMap((leg) => {
      const coordinates = routeGeometry(leg)
      return coordinates ? [{ type: 'Feature' as const, properties: { mode: leg.mode }, geometry: { type: 'LineString' as const, coordinates } }] : []
    })
    source.setData({ type: 'FeatureCollection', features })
    const badge = document.createElement('span')
    badge.className = 'preview-map-marker'
    badge.title = point.name
    const marker = new Marker({ element: badge, opacityWhenCovered: 0.85 }).setLngLat(point.coordinates).addTo(map)
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let wait = 0
    let began = false
    const pitch = 53
    const finish = (bearing = point.bearing) => {
      map.jumpTo({ center: point.coordinates, bearing, pitch, zoom: Math.min(point.zoom, 16.5) })
      setPhase('settled')
    }
    const still = () => {
      if (!track) { finish(); return }
      const bounds = new LngLatBounds()
      features.forEach(({ geometry }) => geometry.coordinates.forEach((coordinate) => bounds.extend(coordinate)))
      bounds.extend(point.coordinates)
      map.fitBounds(bounds, { padding: Math.min(39, Math.round(map.getContainer().clientHeight * 0.18)), bearing: 0, pitch: 0, maxZoom: 16.1, duration: 0 })
      setPhase('settled')
    }
    const start = () => {
      if (began) return
      began = true
      window.clearTimeout(wait)
      if (!track || preference.matches) { still(); return }
      const lookAhead = Math.min(100, track.total * 0.2)
      let bearing = heading(track.at(0), track.at(lookAhead))
      const zoom = track.total > 4000 ? 14.3 : 15.55
      let startedAt: number | null = null
      let previousTime = 0
      setPhase('playing')
      const animate = (now: number) => {
        startedAt ??= now
        const fraction = Math.min((now - startedAt) / previewDuration, 1)
        const traveled = track.total * fraction
        const center = track.at(traveled)
        const lead = track.at(traveled + lookAhead)
        const before = track.at(traveled - lookAhead * 0.28)
        const target = heading(before, lead)
        const turn = ((target - bearing + 540) % 360) - 180
        bearing += turn * (1 - Math.exp(-(now - (previousTime || now)) / 70))
        previousTime = now
        const approach = Math.max(0, (fraction - 0.75) * 4)
        map.jumpTo({ center, bearing, pitch, zoom: zoom + (Math.min(point.zoom, 16.5) - zoom) * approach * approach })
        if (fraction < 1) frame = requestAnimationFrame(animate)
        else finish(bearing)
      }
      frame = requestAnimationFrame(animate)
    }
    const motionChanged = () => {
      if (preference.matches) { cancelAnimationFrame(frame); began = true; window.clearTimeout(wait); still() }
    }
    preference.addEventListener('change', motionChanged)
    frame = requestAnimationFrame(() => {
      if (!track || preference.matches) { still(); return }
      setPhase('loading')
      map.jumpTo({ center: track.at(0), zoom: 15.55, pitch, bearing: heading(track.at(0), track.at(80)) })
      map.once('idle', start)
      wait = window.setTimeout(start, replay ? 300 : 1500)
    })

    return () => {
      map.off('idle', start)
      window.clearTimeout(wait)
      cancelAnimationFrame(frame)
      preference.removeEventListener('change', motionChanged)
      marker.remove()
    }
  }, [ready, legs, track, point, replay])

  return <section className="route-preview" aria-label="Route preview" data-route-phase={failed ? 'unavailable' : phase}>
    <div className="route-preview-toolbar"><h3><MapPin size={16} aria-hidden="true" /> Route preview</h3>
      <button type="button" disabled={failed || !ready || !track} onClick={() => setReplay((value) => value + 1)}>
        <RotateCcw size={14} aria-hidden="true" /> Replay route
      </button>
    </div>
    <div ref={container} className="route-preview-canvas" aria-label={`Map of the route to ${point.name}`} />
    <div className="route-preview-caption">
      <span>{failed ? 'Map unavailable' : !legs.length ? 'At your starting point' : track ? 'Approx. 1 sec preview' : 'Complete route unavailable'}</span>
      <span><a href={fromGrunasData ? grunasTrail.source : 'https://www.openstreetmap.org/copyright'} target="_blank" rel="noreferrer">© OpenStreetMap</a> · <a href="https://geoportal.asig.gov.al/" target="_blank" rel="noreferrer">ASIG</a> · <a href="https://cloudless.eox.at/" target="_blank" rel="noreferrer">EOx</a> · <a href="https://mapterhorn.com/attribution/" target="_blank" rel="noreferrer">Terrain</a></span>
    </div>
  </section>
}
