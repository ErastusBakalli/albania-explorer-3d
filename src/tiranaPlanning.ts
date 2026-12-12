import { tiranaPlaces, type TiranaPlace } from './tiranaCatalog'
import { tiranaTime, type TiranaTime } from './tiranaTime'
import travel from './tiranaTravel.json'
import { moods, type Profile } from './tiranaProfile'
import { calculateStopCost, type StopCost } from './tiranaPrices'

export const defaultProfile = (): Profile => ({
  companion: 'Solo', size: 1, age: '', interests: [], atmosphere: '', dietary: [],
  date: tiranaTime(new Date()).date, start: '10:00', end: '22:30', budget: null, origin: 'square', transport: 'walk', walking: null,
  moods: [], when: 'today',
})

type Activity = {
  tags: Profile['interests']; vibe?: Profile['atmosphere']; duration: number
  exterior?: boolean; walk?: number; vegetarian?: string
}
const legacyActivities: Record<string, Activity> = {
  pyramid: { tags: ['Culture & history', 'Photography', 'Quiet walks'], vibe: 'Quiet', duration: 25, exterior: true, walk: 12 },
  bunkart: { tags: ['Culture & history'], vibe: 'Quiet', duration: 65, walk: 20 },
  dajti: { tags: ['Nature', 'Photography', 'Kids’ activities', 'Quiet walks'], vibe: 'Quiet', duration: 105, walk: 15 },
  oda: { tags: ['Albanian food', 'Social spots'], vibe: 'Social', duration: 65, vegetarian: 'The menu lists vegetable and rice soup. Ask about stock and dietary requirements.' },
  era: { tags: ['Albanian food', 'Social spots'], vibe: 'Social', duration: 65 },
  mullixhiu: { tags: ['Albanian food'], vibe: 'Quiet', duration: 75, vegetarian: 'The menu lists fli with sour cream and honey. Confirm that your chosen meal suits your diet.' },
  puls: { tags: ['Clubs', 'Live music', 'Social spots'], vibe: 'Lively', duration: 60 },
  radio: { tags: ['Live music', 'Social spots'], vibe: 'Lively', duration: 55 },
  nouvelle: { tags: ['Social spots'], vibe: 'Lively', duration: 50 },
  arena: { tags: ['Sports & matches', 'Photography'], duration: 25, exterior: true, walk: 10 },
  bazaar: { tags: ['Shopping', 'Photography', 'Social spots'], vibe: 'Social', duration: 30, exterior: true, walk: 15 },
}
const activities = Object.fromEntries(tiranaPlaces.map((place) => [place.id, place.activity ?? legacyActivities[place.id]]))
const routeIds = travel.ids
export const origins = [{ id: 'square', name: 'Skanderbeg Square' }, ...tiranaPlaces.filter(({ id }) => id !== 'skanderbeg-square' && routeIds.includes(id))]
export const routingSource = 'https://routing.openstreetmap.de/about.html'
export const profileKey = 'albania-explorer.tirana-profile.v1'

export function loadProfile(): Profile {
  const base = defaultProfile()
  try {
    const stored = JSON.parse(localStorage.getItem(profileKey) ?? 'null')
    if (stored && Array.isArray(stored.interests) && Array.isArray(stored.dietary)) {
      return { ...base, when: stored.date && stored.date !== base.date ? 'date' : 'today', ...stored }
    }
  } catch { /* Storage may be unavailable. */ }
  return base
}

export function resolveProfile(profile: Profile, time: TiranaTime): Profile {
  const selected = moods.filter(({ id }) => profile.moods.includes(id))
  const interests = [...new Set([...profile.interests, ...selected.flatMap((mood) => mood.interests)])]
  const resolved = { ...profile, interests, date: profile.when === 'date' ? profile.date : time.date }
  if (profile.when !== 'tonight') return resolved

  if (time.date !== time.eveningDate) {
    // The continuation of tonight after midnight ends at 04:00 in the guide.
    return { ...resolved, start: clock(time.minute), end: profile.end < '04:00' ? profile.end : '04:00' }
  }
  return { ...resolved, start: profile.start < '18:00' ? '18:00' : profile.start }
}

function ageIssue(place: TiranaPlace, profile: Profile) {
  return place.id === 'radio' && ['Under 18', '18–19', '20–24', '18–24', 'Mixed ages'].includes(profile.age)
    ? 'Radio Bar publishes an over-20 entry policy. Confirm everyone qualifies before including this stop.' : ''
}

export function placeAccessIssue(place: TiranaPlace, profile: Profile) {
  const month = Number(profile.date.split('-')[1])
  if (place.seasonMonths && month && !place.seasonMonths.includes(month))
    return place.name + ' is outside its published season for this date.'
  if (place.groupSize && (profile.size < place.groupSize[0] || profile.size > place.groupSize[1]))
    return place.name + ' accepts ' + place.groupSize.join('–') + ' people per session. Ask about a separate booking.'
  const access = profile.accessibility ?? []
  if (access.includes('Step-free access') && place.id === 'dajti') return 'The cable car operator says wheelchairs are not permitted.'
  if (place.id === 'pyramid' && access.some((option) => option === 'Step-free access' || option === 'Avoid steep paths')) return 'The recommended viewpoint requires climbing the Pyramid steps.'
  if (access.includes('Step-free access') && place.id === 'clock-tower') return 'The tower viewpoint requires stairs.'
  if (access.includes('Avoid steep paths') && place.id === 'petrela-castle') return 'The approach to the castle is uphill.'
  return ageIssue(place, profile)
}

export function fit(place: TiranaPlace, profile: Profile) {
  const activity = activities[place.id]
  const matches = profile.interests.filter((interest) => activity.tags.includes(interest))
  const vibe = profile.atmosphere && profile.atmosphere === activity.vibe
  const reason = matches.map((interest) => {
    if (place.id === 'arena' && interest === 'Sports & matches') return 'see the national football stadium from Sheshi Italia'
    if (place.id === 'puls' && interest === 'Live music') return 'house DJ sets, subject to the published lineup'
    if (interest === 'Quiet walks') return 'a slower-paced outdoor stop'
    return interest.toLowerCase()
  })
  const practical = profile.size >= 5 && place.category === 'food' && place.actions.some(({ label }) => label === 'Book')
    ? 'Ask the restaurant for a table for ' + profile.size + '.' : ''
  const dietary = place.category === 'food' && profile.dietary.length
    ? profile.dietary.length === 1 && profile.dietary[0] === 'Vegetarian' && activity.vegetarian
      ? activity.vegetarian : 'Check with venue for ' + profile.dietary.join(', ').toLowerCase() + ' options.' : ''
  const restriction = placeAccessIssue(place, profile)
  return {
    score: matches.length * 8 + (vibe ? 3 : 0) + (dietary === activity.vegetarian && dietary ? 2 : 0)
      - (restriction ? 25 : 0) - (profile.atmosphere === 'Quiet' && activity.vibe === 'Lively' ? 5 : 0),
    text: [reason.length ? 'Matches your interests: ' + reason.join(', ') + '.' : '', vibe ? 'Fits your ' + profile.atmosphere.toLowerCase() + ' atmosphere preference.' : '', practical, dietary, restriction].filter(Boolean).join(' '),
  }
}

export function rankPlaces(places: TiranaPlace[], profile: Profile) {
  const remaining = [...places]
  const ranked: TiranaPlace[] = []
  const covered = new Set<Profile['interests'][number]>()
  const baseScores = new Map(places.map((place) => [place.id, fit(place, profile).score
    - (typeof simulate([place], new Set(), profile, {}) === 'string' ? 12 : 0)]))
  const score = (place: TiranaPlace) => (baseScores.get(place.id) ?? 0) + 4 * activities[place.id].tags.filter(
    (tag) => profile.interests.includes(tag) && !covered.has(tag),
  ).length
  while (remaining.length) {
    remaining.sort((a, b) => score(b) - score(a))
    const next = remaining.shift()!
    ranked.push(next)
    activities[next.id].tags.forEach((tag) => covered.add(tag))
  }
  return ranked
}

export type Locks = Record<string, { pinned: boolean; time: string }>
type Leg = { minutes: number; walk: number }
export type Stop = { place: TiranaPlace; time: number; duration: number; leg: Leg; suggested: boolean; note: string; cost: StopCost; event?: NonNullable<TiranaPlace['events']>[number] }
type Conflict = { place: TiranaPlace; reason: string; proposal: string; canSkip: boolean }
export type CityPlan = { stops: Stop[]; conflicts: Conflict[]; returnAt: number; returnLeg: Leg; walking: number; issue?: string }

export const minutes = (time: string) => {
  const [hours, mins] = time.split(':').map(Number)
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? hours * 60 + mins : NaN
}
export function clock(time: number) {
  return String(Math.floor(time / 60) % 24).padStart(2, '0') + ':' + String(time % 60).padStart(2, '0') + (time >= 1440 ? ' (+1 day)' : '')
}

function leg(from: string, to: string, mode: Profile['transport']): Leg | null {
  const start = routeIds.indexOf(from)
  const finish = routeIds.indexOf(to)
  const foot = travel.foot[start]?.[finish]
  const car = travel.car[start]?.[finish]
  if (start === finish && start >= 0) return { minutes: 0, walk: 0 }
  if ((mode === 'taxi' || mode === 'car') && car != null) return { minutes: Math.ceil(car / 60) + (mode === 'taxi' ? 8 : 10), walk: 0 }
  if (mode === 'walk' && foot != null) return { minutes: Math.ceil(foot / 60), walk: Math.ceil(foot / 60) }
  return null
}

export const datedEvent = (place: TiranaPlace, date: string) => place.events?.find((event) => event.date === date)

export function crowdEstimate(place: TiranaPlace, date: string, at?: number) {
  if (!['arena', 'era'].includes(place.id)) return
  const event = datedEvent(tiranaPlaces.find(({ id }) => id === 'arena')!, date)
  if (event && (at === undefined || (at >= minutes(event.time) - 90 && at <= minutes(event.time) + event.duration + 30))) return event
}

function openingWindows(place: TiranaPlace, day: number) {
  return [-1, 0, 1].flatMap((offset) => place.hours?.filter(({ days }) => days.includes((day + offset + 7) % 7))
    .map(({ opens, closes }) => [opens + offset * 1440, closes + offset * 1440]) ?? [])
}

function simulate(order: TiranaPlace[], saved: Set<string>, profile: Profile, locks: Locks, retainedTimes?: Map<string, number>) {
  const begin = minutes(profile.start)
  const end = minutes(profile.end) + (minutes(profile.end) < begin ? 1440 : 0)
  const day = new Date(profile.date + 'T12:00:00Z').getUTCDay()
  if (![begin, end, day].every(Number.isFinite) || begin === end) return 'Enter a date and a start and return time that differ.'
  const earlyTonight = profile.when === 'tonight' && begin < 240
  if (profile.when === 'tonight' && minutes(profile.end) < begin && (earlyTonight || minutes(profile.end) >= 240)) return 'Choose a return time within tonight’s planning window.'
  let now = begin, from = profile.origin, walking = 0, groupCost = 0
  const stops: Stop[] = []

  for (const place of order) {
    const activity = activities[place.id]
    const restriction = placeAccessIssue(place, profile)
    if (restriction) return restriction
    const event = datedEvent(place, profile.date)
    const movement = leg(from, place.id, profile.transport)
    if (!movement) return 'A route estimate is unavailable for ' + place.name + '.'
    const visitDuration = event?.duration ?? activity.duration
    const timeLock = locks[place.id]?.time
    const listedTime = timeLock || event?.time
    const fixed = listedTime ? minutes(listedTime) : undefined
    const fixedTime = retainedTimes?.get(place.id) ?? (fixed !== undefined && end >= 1440 && fixed < begin ? fixed + 1440 : fixed)
    const arrival = now + movement.minutes
    const preferred = earlyTonight ? begin : place.category === 'food' ? (arrival < 15 * 60 ? 12 * 60 : 18 * 60)
      : place.category === 'nightlife' ? (place.id === 'puls' ? 21 * 60 : 18 * 60) : begin
    const earliest = fixedTime ?? Math.max(arrival, preferred)
    const buffer = (timeLock || event) && movement.minutes ? 10 : 0
    if (earliest < arrival + buffer || (event && earliest % 1440 !== minutes(event.time))) return 'There is not enough time to reach ' + place.name + ' with a buffer before the fixed time.'
    const windows = openingWindows(place, day)
    const time = place.hours ? windows.map(([open, close]) => ({ time: Math.max(earliest, open), close }))
      .filter(({ time, close }) => time + visitDuration <= close && (fixedTime === undefined || time === fixedTime))
      .sort((a, b) => a.time - b.time)[0]?.time : earliest
    if (time === undefined) return 'Published hours do not allow the visit at ' + place.name + '.'
    if (time + visitDuration > end) return 'There is not enough time to visit ' + place.name + ' before the return deadline.'
    walking += movement.walk + (activity.walk ?? 0)
    const cost = calculateStopCost(place, profile, event)
    groupCost += cost.max
    if (profile.budget !== null && groupCost > profile.budget * profile.size) return 'Published prices and menu estimates exceed the per-person budget at ' + place.name + '.'
    const note = [
      event ? 'Fixed kickoff from the organiser. Confirm ticket availability and entry conditions.' : timeLock ? 'Your fixed time is kept.' : '',
      buffer ? 'Leave the previous location by ' + clock(time - movement.minutes - buffer) + ' to allow a ' + buffer + ' min arrival buffer.' : '',
      !place.hours && !activity.exterior ? 'Hours are unverified. Check with venue before travelling.' : '',
      place.id === 'puls' ? 'Check event and entry conditions.' : '',
      place.id === 'bazaar' ? 'Confirm individual stall hours. The public square is the fallback.' : '',
      !timeLock && !event && time > arrival && place.hours ? 'Timed within published opening hours.' : '',
    ].filter(Boolean).join(' ')
    stops.push({ place, time, duration: visitDuration, leg: movement, suggested: !saved.has(place.id), event, note, cost })
    now = time + visitDuration
    from = place.id
  }
  const returnLeg = leg(from, profile.origin, profile.transport)
  if (!returnLeg) return 'The return route is unavailable.'
  walking += returnLeg.walk
  if (now + returnLeg.minutes > end) return 'The return leg would arrive after your deadline.'
  if (profile.walking !== null && walking > profile.walking) return 'Estimated walking exceeds your limit, including the return.'
  return { stops, conflicts: [],
    returnAt: now + returnLeg.minutes, returnLeg, walking } satisfies CityPlan
}

export function cityStopIssue(place: TiranaPlace, profile: Profile) {
  const result = simulate([place], new Set(), profile, {})
  return typeof result === 'string' ? result : ''
}

export function optimize(places: TiranaPlace[], profile: Profile, locks: Locks, skipped: string[], excludedSuggestions: string[] = [], preferredSuggestions: string[] = []): CityPlan {
  const saved = new Set(places.map(({ id }) => id))
  const eligible = places.filter(({ id }) => !skipped.includes(id))
  const required = eligible.filter(({ id }) => locks[id]?.pinned || locks[id]?.time)
  const base = simulate([], saved, profile, locks)
  if (typeof base === 'string') return { stops: [], conflicts: [], returnAt: 0, returnLeg: { minutes: 0, walk: 0 }, walking: 0, issue: base }
  const preferred = new Set(preferredSuggestions)
  const suggestions = profile.interests.length || preferred.size ? rankPlaces(tiranaPlaces.filter((place) =>
    !saved.has(place.id) && !excludedSuggestions.includes(place.id) && (preferred.has(place.id) || fit(place, profile).score > 0) && !cityStopIssue(place, profile)), profile)
    .sort((a, b) => Number(preferred.has(b.id)) - Number(preferred.has(a.id))) : []
  // Keep alternatives in each category without searching every permutation of the directory.
  const candidates = [...eligible, ...(['sights', 'food', 'nightlife'] as const).flatMap((category) =>
    suggestions.filter((place) => place.category === category).slice(0, 4))]
  let best: CityPlan = base
  let highest = -Infinity
  function evaluate(order: TiranaPlace[]) {
    const result = simulate(order, saved, profile, locks)
    if (typeof result !== 'string') {
      const preserved = order.filter(({ id }) => saved.has(id)).length
      const covered = new Set(order.flatMap(({ id }) => activities[id].tags.filter((tag) => profile.interests.includes(tag)))).size
      const score = preserved * 1000 + covered * 30 + order.reduce((total, place) => total + fit(place, profile).score + (preferred.has(place.id) ? 28 : 0), 0)
        - (order.length - preserved) * 14 - result.walking / 60
        - (result.returnAt - minutes(profile.start)) / 140
        - result.stops.filter(({ place, time }) => activities[place.id].exterior && !datedEvent(place, profile.date) && time >= 18 * 60).length * 4
        - result.stops.reduce((total, stop) => total + stop.leg.minutes, result.returnLeg.minutes) / 40
        - order.filter(({ id }) => !saved.has(id)).length * (profile.budget === null ? 0 : 6)
      if (score > highest && required.every((place) => order.includes(place))) { highest = score; best = result }
      return score
    }
    return null
  }
  const maxStops = Math.max(4, Math.min(6, eligible.length))
  function search(order: TiranaPlace[], remaining: TiranaPlace[]) {
    const score = evaluate(order)
    if (order.length >= maxStops) return
    if (score === null && !remaining.some((place) => required.includes(place))) return
    for (const place of remaining) {
      if (!saved.has(place.id) && order.some((existing) => existing.category === place.category)) continue
      search([...order, place], remaining.filter((candidate) => candidate !== place))
    }
  }
  if (eligible.length <= 6) search([], candidates)
  else {
    // Search feasible partial plans first when users save a large part of the directory.
    let frontier: { order: TiranaPlace[]; priority: number }[] = [{ order: [], priority: 0 }]
    for (let depth = 0; depth < maxStops && frontier.length; depth++) {
      const next = frontier.flatMap(({ order }) => candidates.flatMap((place) => {
        if (order.includes(place) || (!saved.has(place.id) && order.some((existing) => existing.category === place.category))) return []
        const sequence = [...order, place]
        const score = evaluate(sequence)
        if (score === null) return []
        return [{ order: sequence, priority: score + required.filter((stop) => sequence.includes(stop)).length * 2000 }]
      }))
      frontier = next.sort((a, b) => b.priority - a.priority).slice(0, 100)
    }
  }
  const unplanned = eligible.filter((place) => !best.stops.some((stop) => stop.place.id === place.id))
  return { ...best, conflicts: unplanned.map((place) => {
    const current = best.stops.map((stop) => stop.place)
    const attempts = Array.from({ length: current.length + 1 }, (_, index) =>
      simulate([...current.slice(0, index), place, ...current.slice(index)], saved, profile, locks))
    const fixed = Boolean(locks[place.id]?.pinned || locks[place.id]?.time)
    return { place, reason: attempts.find((result) => typeof result === 'string') ?? 'This stop could not be combined with all the selected stops.',
      proposal: fixed ? 'Review the saved fixed time, walking limit or return deadline.' : 'Leave this stop out of the itinerary and keep it in your saved places.',
      canSkip: !fixed }
  }), issue: required.length && highest === -Infinity ? 'No itinerary can keep all fixed stops with these settings.' : undefined }
}

export function replaceStop(plan: CityPlan, id: string, profile: Profile, locks: Locks, savedPlaces: TiranaPlace[], skipped: string[]): CityPlan | null {
  const active = plan.stops.find((stop) => stop.place.id === id)
  if (!active?.suggested) return null
  const saved = new Set(savedPlaces.map((place) => place.id))
  const choices = tiranaPlaces.filter((place) => !saved.has(place.id) && !skipped.includes(place.id) && !plan.stops.some((stop) => stop.place.id === place.id))
    .sort((a, b) => Number(b.category === active.place.category) - Number(a.category === active.place.category) || fit(b, profile).score - fit(a, profile).score)
  const retainedTimes = new Map(plan.stops.filter(({ place }) => place.id !== id).map(({ place, time }) => [place.id, time]))
  for (const choice of choices) {
    if (profile.atmosphere === 'Quiet' && activities[choice.id].vibe === 'Lively') continue
    const result = simulate(plan.stops.map(({ place }) => place.id === id ? choice : place), saved, profile, locks, retainedTimes)
    if (typeof result !== 'string') return { ...result, conflicts: plan.conflicts }
  }
  return null
}


