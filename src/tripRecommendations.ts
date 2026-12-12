import { destinations, type Destination } from './destinations'
import { photoLicense, photoSource, tiranaPlaces, type TiranaPlace } from './tiranaCatalog'
import { tiranaGalleryPhotos } from './tiranaGalleryPhotos'
import { venuePhotoCredit } from './tiranaVenuePhotos'
import { cityStopIssue, datedEvent, fit, placeAccessIssue, resolveProfile } from './tiranaPlanning'
import { calculateStopCost } from './tiranaPrices'
import { tiranaTime } from './tiranaTime'
import { budgetInAll, cityProfile, tripDates, tripInterests, type TravelerProfile, type TripInterest } from './tripProfile'

type Image = { path: string; caption: string; credit: string; source: string; license?: string; licenseUrl?: string; contextual?: boolean }
type Match = { interests: TripInterest[]; pace: 'Chill' | 'Balanced' | 'Energetic'; highlight: string }
export type Recommendation = {
  id: string; name: string; where: string; summary: string; reason: string; caveat?: string
  image: Image; score: number; matches: number; matchedInterests: TripInterest[]
} & ({ kind: 'venue'; venue: TiranaPlace } | { kind: 'destination'; destination: Destination })

const site: Record<string, Match> = {
  pyramid: { interests: ['culture', 'photo', 'relaxing'], pace: 'Chill', highlight: 'The outdoor viewpoint looks over Tirana’s boulevards' },
  bunkart: { interests: ['culture', 'hidden'], pace: 'Balanced', highlight: 'The underground museum tells the history of Albania’s Interior Ministry bunker' },
  dajti: { interests: ['mountain', 'photo', 'family', 'relaxing'], pace: 'Chill', highlight: 'The cable car gives the group a mountain outing without hiking to the summit' },
  oda: { interests: ['food', 'local', 'relaxing'], pace: 'Balanced', highlight: 'Oda Garden serves traditional Albanian cooking in a courtyard near the New Bazaar' },
  era: { interests: ['food', 'local'], pace: 'Balanced', highlight: 'Era Vila serves Albanian specialties in a villa near the stadium' },
  mullixhiu: { interests: ['food', 'luxury', 'romance', 'relaxing'], pace: 'Chill', highlight: 'Mullixhiu serves a published tasting menu and seasonal Albanian dishes near the lake' },
  puls: { interests: ['night', 'live'], pace: 'Energetic', highlight: 'Puls programmes house and afro-house DJ sets' },
  radio: { interests: ['night', 'live', 'local'], pace: 'Energetic', highlight: 'Radio Bar programmes live bands and DJ sets in Blloku' },
  nouvelle: { interests: ['night', 'local'], pace: 'Energetic', highlight: 'Nouvelle Vague serves Balkan-inspired cocktails and local raki' },
  arena: { interests: ['sport', 'photo'], pace: 'Energetic', highlight: 'You can see Albania’s national football stadium from Sheshi Italia' },
  bazaar: { interests: ['shopping', 'local', 'photo', 'family'], pace: 'Balanced', highlight: 'The New Bazaar has produce stalls and painted facades around a public square where you can browse at your own pace' },
}

const areas: Record<string, Match> = {
  tirana: { interests: ['culture', 'local', 'photo', 'food'], pace: 'Balanced', highlight: 'Explore Tirana’s markets and painted facades around Skanderbeg Square' },
  berat: { interests: ['culture', 'photo', 'local', 'romance'], pace: 'Balanced', highlight: 'Berat’s Ottoman houses and inhabited castle lanes make a good photography and history stop' },
  gjirokaster: { interests: ['culture', 'photo', 'local', 'food'], pace: 'Balanced', highlight: 'Explore the Old Bazaar and traditional tower houses in the city known for qifqi rice balls' },
  theth: { interests: ['rural', 'villages', 'hidden', 'hiking', 'mountain', 'local', 'photo', 'culture'], pace: 'Energetic', highlight: 'Theth pairs village traditions and the historic lock-in tower with routes into the Albanian Alps' },
  saranda: { interests: ['beach', 'romance', 'relaxing', 'photo'], pace: 'Chill', highlight: 'Sarandë’s Ionian waterfront and promenade suit a slower coastal outing' },
}

export function placeImage(place: TiranaPlace): Image {
  const photo = tiranaGalleryPhotos(place)[0]
  if ('src' in photo) return { path: photo.src, caption: photo.caption, credit: venuePhotoCredit(photo), source: photo.page }
  return { path: 'tirana/' + photo.asset + '.jpg', caption: photo.caption, contextual: photo.contextual,
    credit: photo.author, source: photoSource(photo), license: photo.license, licenseUrl: photoLicense(photo) }
}
export function destinationImage(place: Destination): Image {
  return { path: 'places/' + place.id + '.jpg', caption: place.name, credit: place.photoCredit, license: place.photoLicense,
    source: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(place.photoSource),
    licenseUrl: place.photoLicense.startsWith('CC0') ? 'https://creativecommons.org/publicdomain/zero/1.0/'
      : 'https://creativecommons.org/licenses/' + place.photoLicense.toLowerCase().replace(' ', '/') + '/' }
}
export function tripPhoto(id: string) {
  const place = tiranaPlaces.find((item) => item.id === id)
  if (place) return placeImage(place)
  return destinationImage(destinations.find((item) => item.id === id) ?? destinations[0])
}

const interestPhotos: Record<TripInterest, string> = {
  night: 'puls', food: 'oda', hiking: 'theth', beach: 'saranda', hidden: 'theth', culture: 'bunkart',
  sport: 'arena', live: 'puls', shopping: 'bazaar', luxury: 'mullixhiu', local: 'gjirokaster',
  mountain: 'dajti', photo: 'berat', romance: 'saranda', relaxing: 'saranda', family: 'dajti',
  rural: 'theth', villages: 'theth', farms: 'theth', festivals: 'tirana',
}
export const interestPhoto = (id: TripInterest) => tripPhoto(interestPhotos[id])

function matchesFor(match: Match, trip: TravelerProfile) {
  return trip.interests.filter((key) => match.interests.includes(key))
}

function why(match: Match, selected: TripInterest[], pace: TravelerProfile['travelPace']) {
  const evidence = /[.!?]$/.test(match.highlight) ? match.highlight : match.highlight + '.'
  if (selected.length) return evidence + ' Matches ' + selected.map((key) => tripInterests[key].toLowerCase()).join(', ') + '.'
  return pace && pace === match.pace ? evidence + ' Fits your ' + pace.toLowerCase() + ' pace.' : evidence
}

export function recommendTrip(trip: TravelerProfile): Recommendation[] {
  const now = new Date()
  const city = resolveProfile(cityProfile(trip, undefined, now), tiranaTime(now))
  const budget = budgetInAll(trip)
  const access = trip.accessibilityPreferences.length > 0
  const short = trip.availableTime === 'A few hours' || trip.availableTime === 'Tonight'
  const range = tripDates(trip, now)
  const longer = range.first !== range.last
  const places = tiranaPlaces.flatMap((venue): Recommendation[] => {
    const match = venue.recommendation ?? site[venue.id]
    if (!match || placeAccessIssue(venue, city)) return []
    const selected = matchesFor(match, trip)
    const cost = calculateStopCost(venue, city, datedEvent(venue, city.date))
    if (budget !== null && !cost.pending && cost.max > budget * city.size) return []
    const issue = cityStopIssue(venue, city)
    if (trip.walkingLimit !== null && issue.toLowerCase().includes('walking')) return []
    if (trip.returnTime && issue.toLowerCase().includes('return deadline')) return []
    const byPace = trip.travelPace === match.pace ? 4 : 0
    const bySpend = trip.budgetType === 'Budget friendly' && !cost.pending && cost.max <= 700 * city.size ? 3
      : trip.budgetType === 'Premium' && venue.id === 'mullixhiu' ? 4
        : trip.budgetType === 'Comfortable' && !cost.pending && cost.min > 0 ? 2 : 0
    const group = city.size >= 5 && venue.category === 'food' ? 2 : 0
    const familyFit = trip.travelCompanions === 'Family' && venue.id === 'dajti' ? 3 : 0
    const nightFit = trip.availableTime === 'Tonight' && venue.category === 'nightlife' ? 4 : 0
    const notes = [
      issue || (venue.category === 'nightlife' && (!venue.hours || !datedEvent(venue, city.date)) ? 'Check venue hours, entry and lineup.' : ''),
      access ? 'Confirm your accessibility requirements with the venue.' : '',
      budget !== null && cost.pending ? 'Price needs confirmation.' : '',
      trip.dietaryPreferences.length && venue.category === 'food' ? fit(venue, city).text.split('Check with venue')[1] !== undefined
        ? 'Confirm dietary options with the venue.' : '' : '',
    ].filter(Boolean)
    return [{
      id: venue.id, name: venue.name, kind: 'venue', venue, where: 'Tirana · ' + venue.area, summary: venue.description,
      image: placeImage(venue), reason: why(match, selected, trip.travelPace) + (group ? ' Ask about a table for ' + city.size + '.' : ''),
      score: selected.length * 12 + byPace + bySpend + group + familyFit + nightFit + (short ? 5 : 0) - (issue ? 8 : 0)
        + (venue.id === 'puls' && selected.includes('night') ? 3 : 0),
      matches: selected.length, matchedInterests: selected, caveat: notes.join(' '),
    }]
  })
  const national = destinations.filter(({ id }) => id !== 'tirana').flatMap((destination): Recommendation[] => {
    const match = areas[destination.id]
    const selected = matchesFor(match, trip)
    if (!selected.length) return []
    const hills = destination.id === 'theth' || destination.id === 'berat' || destination.id === 'gjirokaster'
    const limitedWalk = hills && trip.walkingLimit !== null && trip.walkingLimit < 45
    const caveat = [short ? 'Allow separate travel time. This is an area to explore on a longer visit.' : '',
      limitedWalk ? 'Some paths and streets are steep. Check access before adding a walk.' : '',
      access ? 'Accessibility and step-free routes are not confirmed in the catalogue.' : '',
      budget !== null ? 'Travel and admission costs are not included.' : '',
      destination.id === 'saranda' && selected.includes('beach') ? 'Check seasonal swimming conditions.' : '',
    ].filter(Boolean).join(' ')
    return [{
      id: destination.id, name: destination.name, kind: 'destination', destination, where: destination.category, summary: destination.description,
      image: destinationImage(destination), reason: why(match, selected, trip.travelPace), caveat,
      score: selected.length * 12 + (trip.travelPace === match.pace ? 4 : 0) + (longer ? 9 : 0) - (limitedWalk ? 9 : 0) - (short ? 16 : 0),
      matches: selected.length, matchedInterests: selected,
    }]
  })
  const remaining = [...places, ...national].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
  const featured: Recommendation[] = []
  const featuredInterests = new Set<TripInterest>()
  while (featured.length < 3 && remaining.length) {
    const value = (item: Recommendation) => item.score + item.matchedInterests.filter((key) => !featuredInterests.has(key)).length * 7
      - (item.kind === 'venue' && featured.some((pick) => pick.kind === 'venue' && pick.venue.category === item.venue.category) ? 4 : 0)
    const bestIndex = remaining.reduce((best, candidate, index) => value(candidate) > value(remaining[best]) ? index : best, 0)
    const [best] = remaining.splice(bestIndex, 1)
    featured.push(best)
    best.matchedInterests.forEach((key) => featuredInterests.add(key))
  }
  return [...featured, ...remaining]
}
