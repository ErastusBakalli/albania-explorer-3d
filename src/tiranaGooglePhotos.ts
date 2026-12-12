import { loadPlaces } from './googlePlaces'
import type { TiranaPlace } from './tiranaCatalog'

export type PlacePhotoAlbum = {
  photos: google.maps.places.Photo[]
  attributions: google.maps.places.Attribution[]
}

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

export async function fetchVenueAlbum(venue: TiranaPlace, key: string): Promise<PlacePhotoAlbum> {
  const { Place } = await loadPlaces(key)
  let listing: google.maps.places.Place
  if (venue.placeId) {
    listing = new Place({ id: venue.placeId })
  } else {
    const [lng, lat] = venue.coordinates ?? [19.8187, 41.3275]
    const { places } = await Place.searchByText({
      textQuery: [venue.name, venue.address, 'Tirana, Albania'].join(', '),
      fields: ['id', 'displayName', 'formattedAddress', 'location'],
      maxResultCount: 5,
      region: 'al',
      locationBias: { lat, lng },
    })
    const name = normalize(venue.name)
    const matching = places.filter(({ displayName, location, formattedAddress }) => {
      if (!displayName || !location) return false
      const candidate = normalize(displayName)
      if (venue.coordinates) {
        const nearby = Math.hypot((location.lat() - lat) * 111, (location.lng() - lng) * 83) < 0.35
        return nearby && (candidate === name || candidate.startsWith(name + ' ') || name.startsWith(candidate + ' '))
      }
      return (candidate === name || candidate === name + ' tirana') &&
        /\b(tirane|tirana)\b/.test(normalize(formattedAddress ?? ''))
    })
    if (matching.length !== 1) return { photos: [], attributions: [] }
    listing = matching[0]
  }
  const { place } = await listing.fetchFields({ fields: ['photos', 'attributions'] })
  return { photos: place.photos?.filter((photo) => photo.widthPx >= 480 && photo.heightPx >= 300) ?? [], attributions: place.attributions ?? [] }
}
