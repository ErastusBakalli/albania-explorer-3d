import type { TiranaPlace } from './tiranaCatalog'
import { cityStopIssue, clock, fit, minutes, placeAccessIssue, rankPlaces, resolveProfile } from './tiranaPlanning'
import type { Profile } from './tiranaProfile'
import { calculateStopCost } from './tiranaPrices'
import type { TiranaTime } from './tiranaTime'

export const normalizeTouristText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const interests: [Profile['interests'][number], RegExp][] = [
  ['Culture & history', /\b(history|culture|museum\w*|galler\w*|art|histori\w*|kultur\w*|muze\w*|galeri\w*)\b/],
  ['Albanian food', /\b(food|eat|lunch|dinner|restaurant\w*|cooking|traditional|ushqim\w*|drek\w*|dark\w*|restorant\w*|gatim\w*)\b/],
  ['Sports & matches', /\b(sport\w*|football|soccer|match|padel|paint\s?ball|kart\w*|futboll|ndeshj\w*)\b/],
  ['Live music', /\b(live music|concert\w*|muzike live|koncert\w*|folk music)\b/],
  ['Clubs', /\b(club\w*|nightlife|dance floor|klub\w*|diskotek\w*)\b/],
  ['Social spots', /\b(pub\w*|bar\w*|cocktail\w*|rooftop\w*|shoqer\w*|friends)\b/],
  ['Nature', /\b(nature|mountain\w*|hike|hiking|outdoor\w*|lake|adventure|zip\s?line|quad|natyr\w*|mal\w*|liqen\w*|aventur\w*)\b/],
  ['Photography', /\b(photo\w*|viewpoint|sunset|foto\w*|perendim\w*)\b/],
  ['Shopping', /\b(shopping|shops|blerje)\b/],
  ['Kids’ activities', /\b(kid\w*|children|family|femij\w*|familj\w*|trampoline\w*|bowling)\b/],
  ['Quiet walks', /\b(quiet|relaxing|slow day|stroll|qete\w*|shetit\w*)\b/],
]

const specificRequests: [label: string, query: RegExp, match: RegExp][] = [
  ['Paintball', /\bpaint\s?ball\b/, /paint\s?ball/],
  ['Karting', /\b(?:go[ -]?)?kart(?:ing|s)?\b/, /kart/],
  ['Zipline', /\bzip[ -]?line\b/, /zip[ -]?line/],
  ['Escape room', /\bescape room\b/, /escape room|indoor puzzles/],
  ['Rooftop', /\brooftop\b/, /rooftop|terrace bar/],
  ['Indoor activities', /\b(rainy|raining|indoors?|shi|shiu|brenda)\b/, /indoor|museum|gallery|cinema|theatre|bowling|arcade|opera/],
]

const parseClock = (hour: string, minute: string | undefined, period: string | undefined) => {
  const h = Number(hour), m = Number(minute ?? 0)
  if (m > 59 || h > 23 || (period && (h < 1 || h > 12))) return undefined
  return clock((period ? h % 12 + (period === 'pm' ? 12 : 0) : h) * 60 + m)
}

export function interpretTouristMessage(message: string, time: TiranaTime) {
  const text = normalizeTouristText(message)
  const patch: Partial<Profile> = {}
  const preferenceText = text.replace(/\b(before dinner|by dinner|para darkes)\b/g, '')
  const found = interests.filter(([, pattern]) => pattern.test(preferenceText)).map(([name]) => name)
  if (found.length) patch.interests = found
  const group = text.match(/\b(\d{1,3})\s*(?:people|friends|adults|of us|veta|persona|shoke|te rritur|udhetare)\b/)
  if (group && +group[1] >= 1 && +group[1] <= 100) patch.size = +group[1]
  if (/\b(friends|shoke|shoqe|shoqeri)\b/.test(text)) patch.companion = 'Friends'
  if (/\b(family|familj\w*|children|femij\w*)\b/.test(text)) patch.companion = 'Family'
  if (/\b(quiet|calm|qete\w*)\b/.test(text)) patch.atmosphere = 'Quiet'
  if (/\b(lively|energetic|atmosfere e gjalle)\b/.test(text)) patch.atmosphere = 'Lively'
  const dietary: NonNullable<Profile['dietary']> = []
  if (/\b(vegetarian\w*|vegjetarian\w*)\b/.test(text)) dietary.push('Vegetarian')
  if (/\b(vegan\w*)\b/.test(text)) dietary.push('Vegan')
  if (/\b(gluten[ -]free|pa gluten)\b/.test(text)) dietary.push('Gluten-free')
  if (/\b(halal|hallall)\b/.test(text)) dietary.push('Halal')
  if (dietary.length) patch.dietary = dietary
  const budget = text.match(/\b(\d{1,7})\s*(?:all|lek\w*)\b/)
  if (budget && /per person|each|per (?:person|vete)|buxhet|budget/.test(text) && +budget[1] <= 1000000) patch.budget = +budget[1]
  const walking = text.match(/\b(\d{1,3})\s*(?:min(?:ute)?s?|minuta)\s*(?:of walking|walking|on foot|ecje|ne kembe)\b/)
  const continuous = /without a break|pa pushim/.test(text)
  if (walking && !continuous) patch.walking = +walking[1]
  if (/\b(taxi|taksi)\b/.test(text)) patch.transport = 'taxi'
  else if (/\b(no car|without a car|don't have a car|on foot|pa makin\w*|ne kembe)\b/.test(text)) patch.transport = 'walk'
  else if (/\b(by car|with a car|me makin\w*)\b/.test(text)) patch.transport = 'car'
  if (/\b(tonight|sonte)\b/.test(text)) patch.when = 'tonight'
  if (/\b(tomorrow|neser)\b/.test(text)) {
    patch.when = 'date'
    patch.date = new Date(Date.parse(time.date + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10)
  }
  const deadline = text.match(/\b(?:by|before|until|return at|para(?: ores)?|deri(?: ne)?|kthehem ne)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/)
  if (deadline && (deadline[2] || deadline[3] || Number(deadline[1]) > 12)) patch.end = parseClock(deadline[1], deadline[2], deadline[3])
  const start = text.match(/\b(?:start(?: at)?|nis(?:em)?(?: ne)?)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/)
  if (start && (start[2] || start[3] || Number(start[1]) > 12)) patch.start = parseClock(start[1], start[2], start[3])
  const duration = text.match(/\b(?:only|just|have|vetem|kam|kemi|brenda)\s+(\d{1,3})\s*(hours?|hrs?|ore|minutes?|mins?|minuta)\b/)
  return {
    patch, duration: duration ? +duration[1] * (/^h|ore/.test(duration[2]) ? 60 : 1) : undefined,
    ambiguousReturn: !patch.end && Boolean(deadline || /\b(before dinner|by dinner|before dark|para darkes|para se te erresohet)\b/.test(text)),
    continuous, requested: specificRequests.filter(([, query]) => query.test(text)),
  }
}

type Request = ReturnType<typeof interpretTouristMessage>

export function applyTouristIntent(profile: Profile, request: Request, modelPatch: Partial<Profile>, time: TiranaTime) {
  const interests = [...new Set([...(request.patch.interests ?? []), ...(modelPatch.interests ?? [])])]
  const combined = { ...profile, ...modelPatch, ...request.patch, ...(interests.length ? { interests, moods: [] } : {}) }
  if (modelPatch.date && !request.patch.when) combined.when = 'date'
  if (modelPatch.age) combined.ageDeclared = false
  if (request.continuous) combined.walking = profile.walking
  if (request.ambiguousReturn) combined.end = profile.end
  const resolved = resolveProfile(combined, time)
  if (request.duration && request.duration < 1440 && !request.patch.end && !request.ambiguousReturn) {
    combined.start = resolved.start
    combined.end = clock((minutes(resolved.start) + request.duration) % 1440)
  }
  return combined
}

export function touristPicks(places: TiranaPlace[], profile: Profile, request: Request, message: string) {
  const text = normalizeTouristText(message)
  const named = places.filter(({ name }) => {
    const normalized = normalizeTouristText(name)
    return normalized.length >= 4 && new RegExp('(?:^|[^a-z0-9])' + normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z0-9])').test(text)
  })
  const description = (place: TiranaPlace) => normalizeTouristText([place.name, place.kind, ...(place.searchTerms ?? [])].join(' '))
  const suitable = places.filter((place) => {
    if (placeAccessIssue(place, profile)) return false
    const cost = calculateStopCost(place, profile)
    return profile.budget === null || cost.max <= profile.budget * profile.size
  })
  const issues = new Map(suitable.map((place) => [place.id, cityStopIssue(place, profile)]))
  const indoor = request.requested.find(([label]) => label === 'Indoor activities')?.[2]
  const relevant = suitable.filter((place) => !indoor || place.category !== 'sights' || indoor.test(description(place)))
  const general = rankPlaces(relevant.filter((place) => !profile.interests.length || fit(place, profile).score > 0), profile)
  const specialized = request.requested.map(([, , pattern]) => suitable.filter((place) => pattern.test(description(place)))
    .sort((a, b) => fit(b, profile).score - fit(a, profile).score || Number(Boolean(issues.get(a.id))) - Number(Boolean(issues.get(b.id)))))
  const perRequest = specialized.length === 1 ? 3 : 2
  const picks = [...new Set([...named, ...specialized.flatMap((group) => group.slice(0, perRequest)), ...general, ...specialized.flat()])].slice(0, 6)
  return { picks: picks.map((place) => ({ place, reason: fit(place, profile).text || (named.includes(place) ? 'Matches a place you named.' : place.kind ?? 'In the Tirana guide.'),
    issue: issues.get(place.id) ?? cityStopIssue(place, profile), pendingCost: calculateStopCost(place, profile).pending })),
  missing: request.requested.filter(([, , pattern]) => !picks.some((place) => pattern.test(description(place)))).map(([label]) => label) }
}
