import { aggregateInterest, interestDestinations, interestMonth, type InterestEvent } from './businessInterest'
import type { TiranaPlace } from './tiranaCatalog'
import type { Profile } from './tiranaProfile'

const latestKey = 'albania-explorer.business-demo-activity.v1'
const journeyKey = 'albania-explorer.monthly-journey.v1'
let memory: InterestEvent[] = []
let recentJourney: { month: string; id: string } | undefined

function currentJourney(month: string) {
  if (recentJourney?.month === month) return recentJourney.id
  try {
    const stored = JSON.parse(localStorage.getItem(journeyKey) ?? 'null')
    if (stored?.month === month && typeof stored.id === 'string') {
      recentJourney = stored
      return stored.id as string
    }
  } catch { /* Continue with an in-memory journey. */ }
  const id = crypto.randomUUID()
  recentJourney = { month, id }
  try { localStorage.setItem(journeyKey, JSON.stringify(recentJourney)) } catch { /* Storage is optional. */ }
  return id
}

function localEvents(): InterestEvent[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(latestKey) ?? 'null')
    if (Array.isArray(saved)) return saved
  } catch { /* Continue with the current page activity. */ }
  return memory
}

function track(properties: Pick<InterestEvent, 'action' | 'destination' | 'category' | 'age'>, place?: string) {
  // Tracking never blocks search, saving, or planning.
  try {
    const month = interestMonth()
    const event: InterestEvent = { id: crypto.randomUUID(), month, journey: currentJourney(month), ...properties }
    // The demo reflects this browser's actions without borrowing a single record from live aggregates.
    const { age: _age, ...demoEvent } = event
    memory = [...localEvents(), demoEvent].slice(-400)
    try { localStorage.setItem(latestKey, JSON.stringify(memory)) } catch { /* Keep the in-memory demo. */ }
    void fetch(import.meta.env.BASE_URL + 'api/business-interest', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ id: event.id, journey: event.journey, action: event.action, destination: event.destination, place, age: event.age }),
    }).catch(() => {})
  } catch { /* Tracking is optional when browser capabilities are unavailable. */ }
}

export function recordDestinationSearch(id: string) {
  if (Object.hasOwn(interestDestinations, id)) track({ action: 'search', destination: id as InterestEvent['destination'], category: 'destination' })
}

export function recordMyDayAddition(place: TiranaPlace, age: Profile['age']) {
  track({ action: 'add', destination: 'tirana', category: place.category, age: age || undefined }, place.id)
}

export function demoInterest(month: string) {
  const fixture = (destination: InterestEvent['destination'], category: InterestEvent['category'], action: InterestEvent['action'], count: number) =>
    Array.from({ length: count }, (_, index): InterestEvent => ({
      id: ['example', month, destination, category, index].join('/'),
      journey: ['example', month, destination, index].join('/'), month, destination, category, action,
    }))
  const current = interestMonth()
  const sample = month === current ? [
    ...fixture('tirana', 'food', 'add', 18), ...fixture('tirana', 'sights', 'add', 12),
    ...fixture('tirana', 'nightlife', 'add', 9), ...fixture('tirana', 'destination', 'search', 22),
    ...fixture('theth', 'destination', 'search', 14),
  ] : []
  return aggregateInterest([...sample, ...localEvents().filter((event) => event.month === month)], 1)
}
