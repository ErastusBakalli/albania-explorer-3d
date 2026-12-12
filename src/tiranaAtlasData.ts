import type { FeatureCollection, Polygon } from 'geojson'
import { tiranaPlaces, type TiranaPlace } from './tiranaCatalog'
import footprints from './tiranaAtlasFootprints.json'
import travel from './tiranaTravel.json'

export type Coordinates = [longitude: number, latitude: number]
export type StartPoint = { label: string; coordinates: Coordinates }
export type TravelMode = 'car' | 'foot'
export const cityCenter: Coordinates = [19.8188, 41.3279]
export const landmarkStart: StartPoint = { label: 'Skanderbeg Square', coordinates: cityCenter }
export const cityBounds: [Coordinates, Coordinates] = [[19.68, 41.245], [19.91, 41.391]]
export const atlasThemes = [
  { id: 'all', label: 'Explore', color: '#edfafb' },
  { id: 'malls', label: 'Shopping malls', color: '#ffbe89' },
  { id: 'culture', label: 'Culture', color: '#c0adff' },
  { id: 'food', label: 'Eat & drink', color: '#a6f1c4' },
  { id: 'nightlife', label: 'Nightlife', color: '#ff94c6' },
  { id: 'experiences', label: 'Experiences', color: '#80e1ff' },
] as const
export type AtlasTheme = typeof atlasThemes[number]['id']
export type AtlasStop = { place: TiranaPlace; coordinates: Coordinates; label: string; theme: Exclude<AtlasTheme, 'all'> }

const malls: Record<string, string> = { 'toptani-shopping': 'Toptani', 'emerald-mall': 'Emerald', 'tirana-east-gate': 'TEG', 'qtu-shopping': 'QTU' }
const culture: Record<string, string> = {
  pyramid: 'Pyramid', 'tirana-opera': 'Opera & Ballet', 'house-of-leaves': 'House of Leaves', 'namazgah-mosque': 'Namazgah',
  'national-archaeological-museum': 'Archaeology Museum', bunkart1: 'Bunk’Art 1', 'reja-cloud': 'The Cloud', 'postbllok-memorial': 'Postbllok',
}
const pinPositions: Record<string, Coordinates> = {
  'tirana-east-gate': [19.85737, 41.28328], 'toptani-shopping': [19.8227, 41.32707], 'tirana-opera': [19.8198, 41.3284],
  'emerald-mall': [19.82727, 41.34145],
}
const inCity = ([lng, lat]: Coordinates) => lng >= cityBounds[0][0] && lng <= cityBounds[1][0]
  && lat >= cityBounds[0][1] && lat <= cityBounds[1][1]

export const atlasStops = tiranaPlaces.flatMap((place): AtlasStop[] => {
  const coordinates = pinPositions[place.id] ?? place.coordinates
  if (!coordinates || !inCity(coordinates)) return []
  const theme = malls[place.id] ? 'malls' : culture[place.id] ? 'culture' : place.category === 'food' || place.category === 'nightlife'
    ? place.category : place.experience || ['dajti', 'arena', 'tirana-zoo'].includes(place.id) ? 'experiences' : undefined
  return theme ? [{ place, coordinates, label: malls[place.id] ?? culture[place.id] ?? place.name, theme }] : []
})

export const initialAtlasStops = atlasStops.filter(({ place }) =>
  ['toptani-shopping', 'emerald-mall', 'tirana-east-gate', 'qtu-shopping', 'pyramid', 'tirana-opera', 'arena', 'dajti'].includes(place.id))
export const atlasFootprints = footprints as FeatureCollection<Polygon, { osm: string; height: number }>

export type AtlasRoute = { coordinates: Coordinates[]; minutes: number; distance: number }
const routeCache = new Map<string, AtlasRoute>()
const routingPoint = (point: Coordinates) => point.map((coordinate) => coordinate.toFixed(4)).join(',')
let routingAfter = 0

async function requestRouting(path: string, mode: TravelMode, signal: AbortSignal) {
  const turn = Math.max(Date.now(), routingAfter)
  routingAfter = turn + 1050
  const delay = turn - Date.now()
  if (delay > 0) await new Promise<void>((resolve) => window.setTimeout(resolve, delay))
  signal.throwIfAborted()
  const response = await fetch('https://routing.openstreetmap.de/routed-' + mode + path, { signal })
  if (response.status === 429) routingAfter = Math.max(routingAfter, Date.now() + 30000)
  if (!response.ok) throw new Error('Route unavailable')
  return response
}

export function knownAtlasTimes(origin: Coordinates, stops: AtlasStop[], mode: TravelMode) {
  const originKey = routingPoint(origin)
  const from = originKey === routingPoint(cityCenter) ? 'square' : tiranaPlaces.find((place) =>
    place.coordinates && routingPoint(place.coordinates) === originKey && travel.ids.includes(place.id))?.id
  const row = from ? travel[mode][travel.ids.indexOf(from)] : undefined
  const entries = stops.flatMap(({ place }) => {
    const seconds = row?.[travel.ids.indexOf(place.id)]
    return typeof seconds === 'number' && Number.isFinite(seconds) ? [[place.id, Math.max(1, Math.round(seconds / 60))] as const] : []
  })
  return Object.fromEntries(entries)
}

export async function atlasRoute(origin: Coordinates, destination: Coordinates, mode: TravelMode, signal: AbortSignal) {
  const pair = [origin, destination].map(routingPoint).join(';')
  const key = mode + '/' + pair
  const previous = routeCache.get(key)
  if (previous) return previous
  const response = await requestRouting('/route/v1/driving/' + pair + '?overview=full&geometries=geojson', mode, signal)
  const { routes } = await response.json() as { routes?: { duration: number; distance: number; geometry: { coordinates: Coordinates[] } }[] }
  const route = routes?.[0]
  if (!route || !Number.isFinite(route.duration) || !Number.isFinite(route.distance) || route.geometry?.coordinates?.length < 2) throw new Error('No route')
  const result = { coordinates: route.geometry.coordinates, minutes: Math.max(1, Math.round(route.duration / 60)), distance: route.distance }
  if (routeCache.size >= 36) routeCache.delete(routeCache.keys().next().value!)
  routeCache.set(key, result)
  return result
}

export async function findAtlasStart(query: string, signal: AbortSignal): Promise<StartPoint[]> {
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const examples = [landmarkStart, ...tiranaPlaces.flatMap((place) => place.id !== 'skanderbeg-square' && place.coordinates && inCity(place.coordinates)
    ? [{ label: place.name, coordinates: place.coordinates }] : [])]
  const matches = examples.filter(({ label }) => normalize(label).includes(normalize(query))).slice(0, 5)
  if (matches.length) return matches
  const numeric = query.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/)
  if (numeric) {
    const coordinates: Coordinates = [+numeric[2], +numeric[1]]
    return inCity(coordinates) ? [{ label: 'Entered coordinates', coordinates }] : []
  }
  const params = new URLSearchParams({ q: query, limit: '5', bbox: cityBounds.flat().join(','), lang: 'en' })
  const response = await fetch('https://photon.komoot.io/api/?' + params, { signal })
  if (!response.ok) throw new Error('Address search unavailable')
  const { features } = await response.json() as {
    features?: { geometry: { coordinates: Coordinates }; properties: { name?: string; street?: string; housenumber?: string; city?: string } }[]
  }
  return (features ?? []).flatMap(({ geometry: { coordinates }, properties: { name, street, housenumber, city } }) => {
    const address = [street, housenumber].filter(Boolean).join(' ')
    const label = [...new Set([name, address, city].filter(Boolean))].join(', ')
    return label && inCity(coordinates) ? [{ label, coordinates }] : []
  })
}

export function atlasDirections(place: TiranaPlace, mode: TravelMode, origin?: StartPoint) {
  const maps = new URL('https://www.google.com/maps/dir/')
  maps.searchParams.set('api', '1')
  maps.searchParams.set('destination', place.name + ', ' + place.address + ', Tirana, Albania')
  if (place.placeId) maps.searchParams.set('destination_place_id', place.placeId)
  maps.searchParams.set('travelmode', mode === 'foot' ? 'walking' : 'driving')
  if (origin) maps.searchParams.set('origin', [...origin.coordinates].reverse().join(','))
  return maps.href
}
