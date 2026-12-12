import { useEffect, useRef, useState } from 'react'
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, type StyleSpecification } from 'maplibre-gl'
import { basemapUrl } from './mapStyle'
import type { TiranaPlace } from './tiranaCatalog'

const fallback: StyleSpecification = { version: 8, sources: {}, layers: [{ id: 'base', type: 'background', paint: { 'background-color': '#e4ebdf' } }] }

export function TiranaMiniMap({ places }: { places: TiranaPlace[] }) {
  const container = useRef<HTMLDivElement>(null)
  const [notices, setNotices] = useState('')

  useEffect(() => {
    const host = container.current
    if (!host) return
    const located = places.flatMap((place, index) => place.coordinates ? [{ ...place, coordinates: place.coordinates, index }] : [])
    const idleNotice = (message: string) => {
      const timeout = window.setTimeout(() => setNotices(message), 0)
      return () => window.clearTimeout(timeout)
    }
    if (!located.length) return idleNotice('Use Directions for the venue address.')

    let map: MapLibreMap
    try {
      map = new MapLibreMap({ container: host, style: fallback, center: located[0].coordinates, zoom: 15.05, minZoom: 10, maxZoom: 18,
        renderWorldCopies: false, attributionControl: false })
    } catch {
      return idleNotice('Map unavailable. Directions still works.')
    }

    let cancelled = false
    const controller = new AbortController()
    const timeout = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
    fetch(basemapUrl, { signal: timeout }).then(async (response) => {
      if (!response.ok) throw new Error('Map style unavailable')
      const style = await response.json() as StyleSpecification
      if (!cancelled) {
        setNotices('')
        map.setStyle(style)
      }
    }).catch(() => { if (!cancelled) setNotices('Street tiles unavailable. The place markers are still shown.') })

    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    const markers = located.map((place) => {
      const pin = document.createElement('span')
      pin.className = 'tirana-map-pin'
      pin.textContent = String(place.index + 1)
      pin.title = place.name
      return new Marker({ element: pin }).setLngLat(place.coordinates).addTo(map)
    })
    if (located.length > 1) {
      const bounds = new LngLatBounds()
      located.forEach(({ coordinates }) => bounds.extend(coordinates))
      map.fitBounds(bounds, { padding: 38, maxZoom: 15, duration: 0 })
    }
    const observed = new ResizeObserver(() => map.resize())
    observed.observe(host)
    return () => {
      cancelled = true
      controller.abort()
      observed.disconnect()
      markers.forEach((marker) => marker.remove())
      map.remove()
    }
  }, [places])

  return <div className="tirana-map-frame">
    <div className="tirana-map-canvas" ref={container} aria-label="Map of selected Tirana stops" />
    <p className="tirana-map-credits"><a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></p>
    {notices && <p role="status">{notices}</p>}
  </div>
}
