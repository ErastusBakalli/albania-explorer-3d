export type VenuePreview = {
  asset: string
  src: string
  thumbnail?: string
  page: string
  author: string
  official?: boolean
  caption: string
  contextual?: false
}

type VenuePhoto = [view: string, src: string, caption: string]

export function venueAlbum(
  id: string, author: string, page: string, photos: VenuePhoto[], official = false,
): VenuePreview[] {
  return photos.map(([view, src, caption]) => ({ asset: id + '-' + view, src, page, author, official, caption }))
}

export const venuePhotoCredit = (photo: VenuePreview) => (photo.official ? 'Official photo from ' : 'Photo via ') + photo.author
