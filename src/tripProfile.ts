import { diets, type Profile } from './tiranaProfile'
import { clock, defaultProfile, minutes, origins } from './tiranaPlanning'
import { tiranaTime } from './tiranaTime'
import type { PlannerDraft } from './plannerDraft'
import { tripInterests, type TripInterest } from './tripInterests'

export { tripInterests, type TripInterest } from './tripInterests'

export const tripAges = ['Under 18', '18–24', '25–34', '35–44', '45–59', '60+', 'Mixed ages'] as const
export const tripCompanions = ['Solo', 'Couple', 'Friends', 'Family'] as const
export const tripPaces = ['Chill', 'Balanced', 'Energetic'] as const
export const tripTimes = ['A few hours', 'Today', 'Tonight', 'A weekend', '3–5 days', 'Custom dates'] as const
export const budgetTypes = ['Budget friendly', 'Comfortable', 'Premium', 'Flexible'] as const
export const tripTransport = ['Walking', 'Taxi', 'Private car', 'Public transport'] as const
export const accessOptions = ['Step-free access', 'Avoid steep paths', 'Accessible restroom'] as const
export type TravelerProfile = {
  travelCompanions: typeof tripCompanions[number] | null
  groupSize: number | null
  ageGroup: typeof tripAges[number] | null
  interests: TripInterest[]
  travelPace: typeof tripPaces[number] | null
  availableTime: typeof tripTimes[number] | null
  startDate: string
  endDate: string
  longTripDays: number
  budgetType: typeof budgetTypes[number] | null
  budgetPerPerson: number | null
  currency: 'EUR' | 'ALL'
  transportation: typeof tripTransport[number] | null
  startingLocation: string
  walkingLimit: number | null
  dietaryPreferences: Profile['dietary']
  accessibilityPreferences: (typeof accessOptions[number])[]
  returnTime: string
}

export const emptyTraveler: TravelerProfile = {
  travelCompanions: null, groupSize: null, ageGroup: null, interests: [], travelPace: null,
  availableTime: null, startDate: '', endDate: '', longTripDays: 3, budgetType: null,
  budgetPerPerson: null, currency: 'ALL', transportation: null, startingLocation: '', walkingLimit: null,
  dietaryPreferences: [], accessibilityPreferences: [], returnTime: '',
}
export const travelerKey = 'albania-explorer.traveler.v1'
export const euroRate = { value: 89.61, date: '27 Nov 2026', source: 'https://www.bankofalbania.org/Markets/Official_exchange_rate/' }
export const tiranaStarts = origins
export const thethStarts = [
  { id: 'theth-church', name: 'Theth Church' },
  { id: 'nderlysaj-trailhead', name: 'Ndërlysaj trailhead parking' },
]

const nullable = <T,>(value: unknown, options: readonly T[]) => options.find((option) => option === value) ?? null
const validNumber = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : null
const validDate = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value ? value : ''
const selection = <T,>(value: unknown, options: readonly T[]) =>
  Array.isArray(value) ? options.filter((option) => value.includes(option)) : []

export function loadTraveler(): TravelerProfile {
  try {
    const value = JSON.parse(localStorage.getItem(travelerKey) ?? 'null')
    if (value && typeof value === 'object') return {
      travelCompanions: nullable(value.travelCompanions, tripCompanions),
      groupSize: validNumber(value.groupSize, 1, 100),
      ageGroup: nullable(value.ageGroup, tripAges),
      interests: selection(value.interests, Object.keys(tripInterests) as TripInterest[]),
      travelPace: nullable(value.travelPace, tripPaces), availableTime: nullable(value.availableTime, tripTimes),
      startDate: validDate(value.startDate), endDate: validDate(value.endDate),
      longTripDays: nullable(value.longTripDays, [3, 4, 5]) ?? 3,
      budgetType: nullable(value.budgetType, budgetTypes), budgetPerPerson: validNumber(value.budgetPerPerson, 0, 1000000),
      currency: value.currency === 'EUR' ? 'EUR' : 'ALL',
      transportation: nullable(value.transportation, tripTransport),
      startingLocation: typeof value.startingLocation === 'string' ? value.startingLocation.slice(0, 100) : '',
      walkingLimit: validNumber(value.walkingLimit, 0, 720), dietaryPreferences: selection(value.dietaryPreferences, diets),
      accessibilityPreferences: selection(value.accessibilityPreferences, accessOptions),
      returnTime: typeof value.returnTime === 'string' && Number.isFinite(minutes(value.returnTime)) ? value.returnTime : '',
    }
  } catch { /* The trip also works without browser storage. */ }
  return emptyTraveler
}

export function persistTraveler(profile: TravelerProfile) {
  try { localStorage.setItem(travelerKey, JSON.stringify(profile)) } catch { /* Keep the current session. */ }
}

export function budgetInAll(trip: TravelerProfile) {
  return trip.budgetPerPerson === null ? null : Math.floor(trip.budgetPerPerson * (trip.currency === 'EUR' ? euroRate.value : 1))
}

export function partyLabel({ travelCompanions, groupSize }: TravelerProfile) {
  if (travelCompanions === 'Solo') return 'Solo traveler'
  if (travelCompanions === 'Couple') return 'A couple'
  if (travelCompanions === 'Friends') return groupSize ? groupSize + ' friends' : 'Friends'
  if (travelCompanions === 'Family') return groupSize ? 'Family of ' + groupSize : 'Family trip'
  return 'Your trip'
}

const cityInterests: Partial<Record<TripInterest, Profile['interests']>> = {
  night: ['Clubs'], food: ['Albanian food'], sport: ['Sports & matches'], culture: ['Culture & history'],
  live: ['Live music'], shopping: ['Shopping'], local: ['Social spots'], mountain: ['Nature'],
  photo: ['Photography'], relaxing: ['Quiet walks'], family: ['Kids’ activities'],
}

export function tripDates(trip: TravelerProfile, now = new Date()) {
  const { date } = tiranaTime(now)
  const daysFrom = (day: string, offset: number) => {
    const local = new Date(day + 'T12:00:00Z')
    local.setUTCDate(local.getUTCDate() + offset)
    return local.toISOString().slice(0, 10)
  }
  if (trip.availableTime === 'Custom dates' && trip.startDate) return { first: trip.startDate, last: trip.endDate || trip.startDate }
  if (trip.availableTime === 'A weekend') {
    const weekday = new Date(date + 'T12:00:00Z').getUTCDay()
    const first = daysFrom(date, (6 - weekday + 7) % 7)
    return { first, last: daysFrom(first, 1) }
  }
  return { first: date, last: trip.availableTime === '3–5 days' ? daysFrom(date, trip.longTripDays - 1) : date }
}

export function cityProfile(trip: TravelerProfile, base: Profile = defaultProfile(), now = new Date()): Profile {
  const { first } = tripDates(trip, now)
  const local = tiranaTime(now)
  const tonight = trip.availableTime === 'Tonight'
  const short = trip.availableTime === 'A few hours'
  const current = Math.min(1438, Math.ceil(local.minute / 15) * 15)
  const start = tonight ? (local.date === local.eveningDate ? Math.max(1080, current) : 1080)
    : first === local.date ? Math.max(short ? 9 * 60 : 10 * 60, current) : 10 * 60
  const shortEnd = Math.min(start + 180, 1439)
  const end = short ? Math.min(shortEnd, trip.returnTime ? minutes(trip.returnTime) : shortEnd)
    : trip.returnTime ? minutes(trip.returnTime) : tonight && start >= 22 * 60 + 30 ? 120 : start >= 22 * 60 + 30 ? 1439 : 22 * 60 + 30
  const nearest = origins.find(({ name }) => name.toLowerCase() === trip.startingLocation.trim().toLowerCase())
  const atmosphere = trip.travelPace === 'Chill' ? 'Quiet' : trip.travelPace === 'Energetic' ? 'Lively' : ''
  return {
    ...base, companion: trip.travelCompanions ?? base.companion, size: trip.groupSize ?? (trip.travelCompanions ? (trip.travelCompanions === 'Solo' ? 1 : 2) : base.size),
    age: trip.ageGroup ?? '', ageDeclared: trip.ageGroup !== null,
    interests: [...new Set(trip.interests.flatMap((id) => cityInterests[id] ?? []))],
    moods: [], atmosphere, dietary: trip.dietaryPreferences,
    date: first, when: tonight ? 'tonight' : 'date', origin: nearest?.id ?? 'square',
    start: clock(start), end: clock(end),
    budget: budgetInAll(trip), walking: trip.walkingLimit, accessibility: trip.accessibilityPreferences,
    transport: trip.transportation === 'Taxi' ? 'taxi' : trip.transportation === 'Private car' ? 'car' : 'walk',
  }
}

export function unsupportedCityRequest(trip: TravelerProfile) {
  if (trip.transportation === 'Public transport') return 'Tirana public transport schedules are not verified in this planner.'
  if (trip.startingLocation.trim() && !origins.some(({ name }) => name.toLowerCase() === trip.startingLocation.trim().toLowerCase())) return 'Choose a supported Tirana starting point to calculate a route.'
  const city = cityProfile(trip)
  const start = minutes(city.start)
  const end = minutes(city.end)
  if (trip.returnTime && end <= start && !(city.when === 'tonight' && end < 240)) return 'Choose a return time after the start of your trip.'
  return ''
}

export function thethDraft(trip: TravelerProfile, base: PlannerDraft): PlannerDraft {
  const range = tripDates(trip)
  const now = tiranaTime(new Date())
  const origin = thethStarts.find((item) => item.name.toLowerCase() === trip.startingLocation.trim().toLowerCase())
  const interestMap: Partial<Record<TripInterest, PlannerDraft['interests'][number]>> = {
    culture: 'heritage', hidden: 'heritage', villages: 'heritage', local: 'heritage', hiking: 'hiking', mountain: 'nature',
    rural: 'nature', photo: 'photography', food: 'food',
  }
  const budget = budgetInAll(trip)
  return {
    ...base, calendarMode: 'date', date: range.first, startId: origin?.id ?? base.startId,
    outsideStart: trip.startingLocation.trim() && !origin ? trip.startingLocation.trim() : '',
    transport: trip.transportation === 'Walking' ? 'walk' : trip.transportation === 'Public transport' ? 'public' : 'car',
    maxWalk: trip.walkingLimit === null ? '' : String(trip.walkingLimit),
    budget: budget === null ? '' : String(budget),
    interests: [...new Set(trip.interests.flatMap((key) => interestMap[key] ? [interestMap[key]] : []))],
    group: trip.travelCompanions === 'Family' ? 'family' : '',
    departure: range.first === now.date ? clock(Math.min(1438, Math.max(540, Math.ceil(now.minute / 15) * 15))) : base.departure,
    returnBy: trip.returnTime || base.returnBy,
    endMode: trip.availableTime === 'A few hours' && !trip.returnTime ? 'duration' : 'time',
    duration: trip.availableTime === 'A few hours' ? '180' : '',
  }
}
