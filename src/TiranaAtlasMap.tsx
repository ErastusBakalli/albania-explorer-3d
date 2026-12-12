import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, type FilterSpecification, type GeoJSONSource, type LayerSpecification, type StyleSpecification } from 'maplibre-gl'
import type { FeatureCollection, LineString, Polygon } from 'geojson'
import { atlasFootprints, atlasThemes, cityCenter, type AtlasStop, type AtlasTheme, type Coordinates, type StartPoint } from './tiranaAtlasData'
import { buildingCenter, buildingDetails, hasBuildingDetail, type BuildingId } from './tiranaBuildingDetails'

const cityStyle = 'https://tiles.openfreemap.org/styles/dark'
const basemap: StyleSpecification = {
  version: 8, sources: {},
  light: { anchor: 'viewport', color: '#f2e6ff', intensity: 0.38, position: [1.5, 285, 36] },
  layers: [{ id: 'atlas-land', type: 'background', paint: { 'background-color': '#161832' } }],
}
const empty: FeatureCollection = { type: 'FeatureCollection', features: [] }
const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export type CameraRequest = { points: Coordinates[]; kind: 'reset' | 'filter' | 'stop' | 'route' | 'origin' | 'building'; compactZoom?: number;
  building?: BuildingId; turned?: boolean }
const contextBuildings = ['!', ['has', 'hide_3d']] satisfies FilterSpecification

function dressCity(style: StyleSpecification): StyleSpecification {
  const layers: LayerSpecification[] = style.layers.filter((layer) => layer.type !== 'fill-extrusion').map((layer) => {
    if (layer.type === 'background') return { ...layer, paint: { ...layer.paint, 'background-color': '#1d2042' } }
    if (layer.type === 'fill' && layer['source-layer'] === 'building')
      return { ...layer, paint: { ...layer.paint, 'fill-color': '#464775', 'fill-opacity': 0.92 } }
    if (layer.type === 'fill' && layer['source-layer'] === 'water')
      return { ...layer, paint: { ...layer.paint, 'fill-color': '#123954' } }
    if (layer.type === 'fill' && ['landcover', 'landuse', 'park'].includes(layer['source-layer'] ?? '')) {
      return { ...layer, paint: { ...layer.paint, 'fill-color': '#304454', 'fill-opacity': 0.6 } }
    }
    if (layer.type === 'line' && layer['source-layer'] === 'transportation') {
      const highway = /motorway|primary|trunk/.test(layer.id)
      return { ...layer, paint: { ...layer.paint, 'line-color': highway ? '#6f72a3' : '#5a5b82' } }
    }
    if (layer.type === 'symbol' && layer['source-layer'] === 'poi') return { ...layer, layout: { ...layer.layout, visibility: 'none' as const } }
    if (layer.type === 'symbol') return { ...layer,
      minzoom: layer['source-layer'] === 'transportation_name' ? Math.max(layer.minzoom ?? 0, 14.6) : layer.minzoom,
      paint: { ...layer.paint, 'text-color': '#bfc5e4', 'text-halo-color': '#181b39' } }
    return layer
  })
  if (style.sources.openmaptiles) {
    const firstLabel = layers.findIndex((layer) => layer.type === 'symbol')
    layers.splice(firstLabel < 0 ? layers.length : firstLabel, 0, {
      id: 'atlas-streets-buildings', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 12.75,
      filter: contextBuildings,
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], ['number', ['get', 'render_height'], 9], 0, '#62628c', 26, '#7e7cad', 90, '#9998ca'],
        'fill-extrusion-height': ['*', ['number', ['get', 'render_height'], 9], 1.33],
        'fill-extrusion-base': ['number', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 12.75, 0, 13.7, 0.94],
      },
    })
  }
  return { ...style, light: basemap.light, layers }
}

const accent = (theme?: AtlasTheme) => atlasThemes.find(({ id }) => id === theme)?.color ?? '#b5a7ed'
type BuildingState = { scale: number; height: number; color: string }
const baseBuilding = (height: number): BuildingState => ({ scale: 1, height, color: '#8583ad' })

function buildings(states: Map<string, BuildingState>): FeatureCollection<Polygon> {
  return {
    type: 'FeatureCollection',
    features: atlasFootprints.features.map((feature) => {
      const data = states.get(String(feature.id)) ?? baseBuilding(feature.properties.height)
      const outer = feature.geometry.coordinates[0]
      const center = outer.reduce(([x, y], [lng, lat]) => [x + lng / outer.length, y + lat / outer.length], [0, 0])
      const coordinates = feature.geometry.coordinates.map((ring) => ring.map(([lng, lat]) =>
        [center[0] + (lng - center[0]) * data.scale, center[1] + (lat - center[1]) * data.scale]))
      return { ...feature, geometry: { type: 'Polygon', coordinates }, properties: {
        ...feature.properties, venueId: String(feature.id), height: data.height, color: data.color,
      } }
    }),
  }
}

function addAtlasLayers(map: MapLibreMap) {
  map.addSource('atlas-route', { type: 'geojson', data: empty })
  map.addLayer({ id: 'atlas-route-glow', type: 'line', source: 'atlas-route', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#171a37', 'line-width': 11, 'line-opacity': 0.9 } })
  map.addLayer({ id: 'atlas-route-line', type: 'line', source: 'atlas-route', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#86e9ff', 'line-width': 5 } })
  map.addSource('atlas-venues', { type: 'geojson', data: buildings(new Map()) })
  map.addLayer({ id: 'atlas-venue-footprints', type: 'line', source: 'atlas-venues', paint: { 'line-width': 2.5,
    'line-color': ['get', 'color'], 'line-blur': 1.6, 'line-opacity': 0.95 } })
  map.addLayer({ id: 'atlas-venue-buildings', type: 'fill-extrusion', source: 'atlas-venues',
    paint: { 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-color': ['get', 'color'], 'fill-extrusion-vertical-gradient': true } })
}

function makeMarker(stop: AtlasStop, onSelect: (stop: AtlasStop) => void) {
  const element = document.createElement('div')
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'atlas-pin'
  button.dataset.place = stop.place.id
  button.dataset.building = String(hasBuildingDetail(stop.place.id))
  button.style.setProperty('--atlas-pin-color', accent(stop.theme))
  button.setAttribute('aria-label', 'Show ' + stop.label + ' on map')
  const dot = document.createElement('span')
  dot.className = 'atlas-pin-dot'
  const name = document.createElement('span')
  name.className = 'atlas-pin-label'
  name.textContent = stop.label
  button.append(dot, name)
  element.append(button)
  button.addEventListener('click', (event) => {
    event.stopPropagation()
    onSelect(stop)
  })
  return { button, name, marker: new Marker({ element, anchor: 'bottom', offset: [0, -4] }).setLngLat(stop.coordinates) }
}

export function TiranaAtlasMap({ theme, stops, selected, origin, route, times, camera, picking, onSelect, onPick, onStatus, onModel }: {
  theme: AtlasTheme; stops: AtlasStop[]; selected?: AtlasStop; origin?: StartPoint; route?: Coordinates[]
  times: Record<string, number>
  camera?: CameraRequest; picking: boolean; onSelect: (stop: AtlasStop) => void; onPick: (coordinates: Coordinates) => void
  onStatus: (status: 'ready' | 'fallback' | 'unavailable') => void
  onModel: (id: string, available: boolean) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<MapLibreMap | null>(null)
  const pinRefs = useRef(new Map<string, ReturnType<typeof makeMarker>>())
  const animating = useRef(new Map<string, BuildingState>())
  const originMarker = useRef<Marker | null>(null)
  const [ready, setReady] = useState(false)
  const select = useEffectEvent(onSelect)
  const pick = useEffectEvent((coordinates: Coordinates) => { if (picking) onPick(coordinates) })
  const status = useEffectEvent(onStatus)
  const reportModel = useEffectEvent(onModel)
  const visibleStops = useEffectEvent(() => stops)
  const selectedId = selected?.place.id

  useEffect(() => {
    if (!host.current) return
    const container = host.current
    const abort = new AbortController()
    let map: MapLibreMap | undefined
    let layout: ResizeObserver | undefined
    async function launch() {
      let style = basemap
      try {
        const reply = await fetch(cityStyle, { signal: AbortSignal.any([abort.signal, AbortSignal.timeout(7000)]) })
        if (reply.ok) style = dressCity(await reply.json() as StyleSpecification)
      } catch { /* Local building outlines remain available. */ }
      if (abort.signal.aborted) return
      try {
        const compact = container.clientWidth < 650
        map = new MapLibreMap({ container, style, center: cityCenter,
          zoom: motion() ? (compact ? 13.4 : 14) : 12.25, pitch: motion() ? 55 : 22, bearing: motion() ? 17 : -16, minZoom: 10.5, maxZoom: 19.5,
          maxPitch: 72, maxBounds: [[19.35, 41.01], [20.28, 41.65]], renderWorldCopies: false, attributionControl: false })
        instance.current = map
        map.scrollZoom.disable()
        map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')
        map.on('click', ({ lngLat, point }) => {
          if (!map?.getLayer('atlas-venue-buildings')) return
          const feature = map.queryRenderedFeatures(point, { layers: ['atlas-venue-buildings'] })[0]
          const stop = visibleStops().find(({ place }) => place.id === feature?.properties.venueId)
          pick([lngLat.lng, lngLat.lat])
          if (stop && !container.classList.contains('atlas-picking')) select(stop)
        })
        map.on('style.load', () => {
          if (!map || abort.signal.aborted) return
          addAtlasLayers(map)
          setReady(true)
          status(style === basemap ? 'fallback' : 'ready')
          if (!motion()) map.easeTo({ center: cityCenter, zoom: compact ? 13.4 : 14, pitch: 55, bearing: 17, duration: 1350 })
        })
        layout = new ResizeObserver(() => map?.resize())
        layout.observe(container)
      } catch { status('unavailable') }
    }
    void launch()
    const markers = pinRefs.current
    return () => {
      abort.abort()
      layout?.disconnect()
      markers.forEach(({ marker }) => marker.remove())
      markers.clear()
      originMarker.current?.remove()
      originMarker.current = null
      map?.remove()
      if (instance.current === map) instance.current = null
    }
  }, [])

  useEffect(() => {
    const map = instance.current
    if (!map || !ready) return
    const markers = pinRefs.current
    const visible = new Set(stops.map(({ place }) => place.id))
    markers.forEach((entry, key) => {
      if (visible.has(key)) return
      entry.marker.remove()
      markers.delete(key)
    })
    for (const stop of stops) {
      let entry = markers.get(stop.place.id)
      if (!entry) {
        entry = makeMarker(stop, (place) => select(place))
        markers.set(stop.place.id, entry)
        entry.marker.addTo(map)
      }
      entry.button.tabIndex = picking ? -1 : 0
      entry.button.disabled = picking
      entry.button.dataset.named = String(theme !== 'all' || selected?.place.id === stop.place.id)
      entry.button.setAttribute('aria-pressed', String(selected?.place.id === stop.place.id))
      const minutes = times[stop.place.id]
      entry.name.textContent = minutes ? stop.label + ' · ' + minutes + ' min' : stop.label
      entry.button.title = minutes ? stop.label + ', estimated ' + minutes + ' min from your starting point' : stop.label
    }
  }, [picking, ready, selected, stops, theme, times])

  useEffect(() => {
    const map = instance.current
    if (!ready || !map || !selectedId || !hasBuildingDetail(selectedId)) return
    const id = selectedId
    let cancelled = false
    const showModel = (visible: boolean) => {
      const filter: FilterSpecification | null = visible ? ['!=', ['get', 'venueId'], id] : null
      map.setFilter('atlas-venue-buildings', filter)
      map.setFilter('atlas-venue-footprints', filter)
      if (map.getLayer('atlas-streets-buildings')) {
        map.setFilter('atlas-streets-buildings', visible
          ? ['all', contextBuildings, ['!', ['in', ['id'], ['literal', buildingDetails[id].vectorIds]]]]
          : contextBuildings)
      }
    }
    void import('./tiranaBuildingLayer').then(({ tiranaBuildingLayer }) => {
      if (cancelled) return
      map.addLayer(tiranaBuildingLayer(id))
      showModel(true)
      reportModel(id, true)
    }).catch(() => {
      if (cancelled) return
      if (map.getLayer('atlas-building-detail')) map.removeLayer('atlas-building-detail')
      showModel(false)
      reportModel(id, false)
    })
    return () => {
      cancelled = true
      if (instance.current !== map || !map.getLayer('atlas-venue-buildings')) return
      if (map.getLayer('atlas-building-detail')) map.removeLayer('atlas-building-detail')
      showModel(false)
    }
  }, [ready, selectedId])

  useEffect(() => {
    const map = instance.current
    const source = map?.getSource<GeoJSONSource>('atlas-venues')
    if (!map || !ready || !source) return
    const visible = new Map(stops.map((stop) => [stop.place.id, stop]))
    const from = new Map(animating.current)
    const target = new Map(atlasFootprints.features.map(({ id, properties }) => {
      const stop = visible.get(String(id))
      const active = stop && theme !== 'all'
      return [String(id), active && !selected
        ? { scale: 1.42, height: Math.min(280, Math.max(stop?.theme === 'malls' ? 185 : 90, properties.height * 6.5)),
          color: accent(stop?.theme) }
        : baseBuilding(properties.height)]
    }))
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = motion() ? 1 : Math.min(1, (now - start) / 420)
      const t = 1 - (1 - progress) ** 3
      animating.current = new Map([...target].map(([key, next]) => {
        const first = from.get(key) ?? baseBuilding(atlasFootprints.features.find(({ id }) => id === key)!.properties.height)
        return [key, { scale: first.scale + (next.scale - first.scale) * t,
          height: first.height + (next.height - first.height) * t, color: next.color }]
      }))
      void source.setData(buildings(animating.current))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [ready, selected, stops, theme])

  useEffect(() => {
    const source = instance.current?.getSource<GeoJSONSource>('atlas-route')
    if (!ready || !source) return
    const line: FeatureCollection<LineString> = { type: 'FeatureCollection', features: route?.length ? [{
      type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route },
    }] : [] }
    void source.setData(line)
  }, [ready, route])

  useEffect(() => {
    const map = instance.current
    if (!map || !ready) return
    originMarker.current?.remove()
    if (!origin) return
    const element = document.createElement('div')
    element.className = 'atlas-origin-dot'
    element.title = origin.label
    originMarker.current = new Marker({ element }).setLngLat(origin.coordinates).addTo(map)
    return () => { originMarker.current?.remove(); originMarker.current = null }
  }, [origin, ready])

  useEffect(() => {
    const map = instance.current
    if (!map || !ready || !camera) return
    const duration = motion() ? 0 : 760
    const compact = map.getContainer().clientWidth < 650
    const safe = { top: compact ? 205 : 77, bottom: compact ? 147 : 125, left: compact ? 28 : 345, right: compact ? 28 : 69 }
    if (camera.kind === 'building' && camera.building) {
      const view = buildingDetails[camera.building]
      map.easeTo({ center: buildingCenter(camera.building), zoom: view.zoom - (compact ? 0.78 : 0),
        pitch: view.pitch, bearing: view.bearing + (camera.turned ? 52 : 0),
        offset: compact ? [0, 0] : [78, 28], duration })
    } else if (camera.kind === 'reset') {
      map.easeTo({ center: cityCenter, zoom: compact ? 13.4 : 14, pitch: 55, bearing: 17, duration })
    } else if (camera.points.length === 1) {
      const zoom = camera.kind === 'origin' ? 14.2 : compact ? camera.compactZoom ?? 16.05 : 16.05
      map.easeTo({ center: camera.points[0], zoom, pitch: 57,
        offset: compact ? [0, -24] : [87, 0], duration })
    } else if (camera.points.length > 1) {
      const bounds = new LngLatBounds()
      camera.points.forEach((point) => bounds.extend(point))
      if (compact) {
        const view = map.cameraForBounds(bounds, { padding: safe, bearing: 0, maxZoom: 15.55 })
        if (view?.zoom !== undefined) map.easeTo({ ...view, zoom: view.zoom - 0.3, bearing: 0, pitch: 34, duration })
      } else {
        map.fitBounds(bounds, { padding: safe, pitch: camera.kind === 'route' ? 43 : 48, bearing: 14, maxZoom: 15.55, duration })
      }
    }
  }, [camera, ready])

  return <div ref={host} className={'atlas-canvas' + (picking ? ' atlas-picking' : '')} aria-label="Interactive 3D map of Tirana" />
}
