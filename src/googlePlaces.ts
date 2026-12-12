export const googleMapsBrowserKey = import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim()
let placesLibrary: Promise<google.maps.PlacesLibrary> | undefined

export function loadPlaces(key: string) {
  placesLibrary ??= import('@googlemaps/js-api-loader').then(({ setOptions, importLibrary }) => {
    setOptions({ key, v: 'weekly', language: 'en' })
    return importLibrary('places')
  })
  return placesLibrary
}
