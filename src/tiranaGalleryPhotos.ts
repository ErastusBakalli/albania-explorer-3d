import type { GalleryPhoto, TiranaPlace } from './tiranaCatalog'
import { tiranaPhotoAlbums } from './tiranaPhotoAlbums'
import { tiranaSupplementalPhotos } from './tiranaSupplementalPhotos'
import { supplementalVenuePhotos } from './tiranaPhotoAdditions'
import { restaurantPreviews } from './tiranaRestaurantPhotos'
import { discoveryPhotos } from './tiranaDiscoveryPhotos'
import { researchPhotos } from './tiranaResearchPhotos'

import { nightlifePreviews } from './tiranaNightlifePhotos'
import type { VenuePreview } from './tiranaVenuePhotos'

const preferredCovers = new Set(['pyramid', 'grand-park', 'house-of-leaves', 'tirana-castle', 'bektashi-center', 'bazaar'])

export function tiranaGalleryPhotos(place: TiranaPlace): (GalleryPhoto | VenuePreview)[] {
  const venue = researchPhotos[place.id] ?? discoveryPhotos[place.id] ?? restaurantPreviews[place.id] ?? nightlifePreviews[place.id]
  const moreVenuePhotos = supplementalVenuePhotos[place.id] ?? []
  if (venue?.length) return [...venue, ...moreVenuePhotos]
  const cover = { ...place.photo, asset: place.photoAsset ?? place.id }
  const album = tiranaPhotoAlbums[place.id] ?? []
  const ordered = preferredCovers.has(place.id) ? [...album, cover] : [cover, ...album]
  const all = [...ordered, ...(place.gallery ?? []), ...(tiranaSupplementalPhotos[place.id] ?? [])].filter((photo, index, photos) =>
    photos.findIndex(({ file }) => file === photo.file) === index)
  const authentic = all.filter((photo) => !photo.contextual)
  return [...(authentic.length ? authentic : all.slice(0, 1)), ...moreVenuePhotos]
}
