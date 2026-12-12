import type { TiranaPlace } from './tiranaCatalog'

export const placeHref = (place: TiranaPlace) => '#/tirana/places/' + place.id
export const myDayHref = '#/tirana/my-day'
export const destinationHref = (id: string) => '#explore/' + id
export const tiranaImage = (asset: string) => import.meta.env.BASE_URL + 'tirana/' + asset + '.jpg'

export function placeMapsLink(place: TiranaPlace) {
  const url = new URL('https://www.google.com/maps/search/')
  url.searchParams.set('api', '1')
  url.searchParams.set('query', [place.name, place.address, 'Tirana, Albania'].join(', '))
  if (place.placeId) url.searchParams.set('query_place_id', place.placeId)
  return url.href
}

export function directions(place: TiranaPlace) {
  const url = new URL('https://www.google.com/maps/dir/')
  url.searchParams.set('api', '1')
  url.searchParams.set('destination', place.arrivalQuery ?? (place.name + ', ' + place.address + ', Tirana, Albania'))
  if (place.placeId) url.searchParams.set('destination_place_id', place.placeId)
  return url.href
}
