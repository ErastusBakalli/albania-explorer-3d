import { nderlysajTrailhead, nderlysajTransfer, valleyWalkingTime, type Interest, type PointOfInterest } from './thethCatalog'
import routes from './thethRoutes.json'
import grunasTrail from './grunasTrail.json'

export type Transport = 'car' | 'walk' | 'public'
export type RouteMode = 'car' | 'walk' | 'public'
export type RouteGeometry = [number, number][]
const segments = routes.segments
type GeometryKey = keyof typeof segments

export type PlanRequest = {
  startId: string
  month: number
  departure: number
  deadline: number
  transport: Transport
  budget?: number
  interests: Interest[]
  group: string
  maxWalk?: number
  maxContinuous?: number
}

type Place = Pick<PointOfInterest, 'id' | 'name' | 'coordinates'>
export type Travel = {
  from: Place
  to: Place
  mode: RouteMode
  minutes: number
  geometryKey: GeometryKey
  reverse: boolean
}
type Timed = { start: number; end: number }
export type PlanStep =
  | ({ kind: 'travel' } & Timed & Travel)
  | ({ kind: 'visit'; point: PointOfInterest; number: number } & Timed)
  | ({ kind: 'wait'; point: PointOfInterest } & Timed)

export type DayPlan = {
  start: Place
  steps: PlanStep[]
  stops: PointOfInterest[]
  departure: number
  arrival: number
  walking: number
  longestWalk: number
  knownCost: number
  unknownCosts: string[]
  publicReturn: boolean
  interestScore: number
  interests: Interest[]
}

export const transportLabels: Record<RouteMode, string> = { car: 'Drive', walk: 'Walk', public: 'Public shuttle' }

export function routeGeometry({ mode, geometryKey, reverse }: Travel): RouteGeometry | null {
  if (mode === 'public') return null
  const coordinates = (geometryKey === 'grunas' ? grunasTrail.coordinates : segments[geometryKey].coordinates) as RouteGeometry | null
  return reverse && coordinates ? [...coordinates].reverse() : coordinates
}

export function getPlanStarts(points: PointOfInterest[]): Place[] {
  return [points.find(({ kind }) => kind === 'church')!, nderlysajTrailhead]
}

function makeLinks(points: PointOfInterest[], transport: Transport) {
  const [village, trailhead] = getPlanStarts(points)
  const walkLinks: Travel[] = points.flatMap((point) => {
    const minutes = point.visit.walking.value.minutes?.[1]
    if (minutes === undefined || point.kind === 'church') return []
    const upperEstimate = point.kind === 'tower' ? minutes : Math.ceil(minutes / 2)
    const geometryKey = point.kind === 'waterfall' ? 'grunas' : point.kind
    return [{ from: point.visit.transfer ? trailhead : village, to: point, mode: 'walk',
      minutes: Math.max(upperEstimate, segments[geometryKey].minutes ?? 0), geometryKey, reverse: false }]
  })
  const valley: Travel = {
    from: village, to: trailhead, mode: transport,
    minutes: transport === 'walk' ? Math.max(valleyWalkingTime.value[1], segments.valleyWalk.minutes ?? 0)
      : Math.max(nderlysajTransfer.oneWay.value[1], transport === 'car' ? segments.valleyDrive.minutes ?? 0 : 0),
    geometryKey: transport === 'walk' ? 'valleyWalk' : 'valleyDrive', reverse: false,
  }
  return [...walkLinks, valley].flatMap((link): Travel[] => [link, {
    ...link, from: link.to, to: link.from, reverse: link.mode !== 'car',
    geometryKey: link.mode === 'car' ? 'valleyDriveBack' : link.geometryKey,
  }])
}

function connection(from: Place, to: Place, links: Travel[]): Travel[] {
  if (from.id === to.id) return []
  const queue = [{ id: from.id, legs: [] as Travel[] }]
  const seen = new Set([from.id])
  for (const { id, legs } of queue) {
    for (const link of links) {
      if (link.from.id !== id || seen.has(link.to.id)) continue
      const next = [...legs, link]
      if (link.to.id === to.id) return next
      seen.add(link.to.id)
      queue.push({ id: link.to.id, legs: next })
    }
  }
  throw new Error(`No planning connection from ${from.id} to ${to.id}`)
}

function schedule(order: PointOfInterest[], start: Place, links: Travel[], request: PlanRequest) {
  let time = request.departure
  let current = start
  let walking = 0
  let continuous = 0
  let longestWalk = 0
  let knownCost = 0
  let publicReturn = false
  const unknownCosts = new Set<string>()
  const steps: PlanStep[] = []

  function moveTo(place: Place) {
    for (const link of connection(current, place, links)) {
      steps.push({ kind: 'travel', ...link, start: time, end: time + link.minutes })
      time += link.minutes
      if (link.mode === 'walk') {
        walking += link.minutes
        continuous += link.minutes
        longestWalk = Math.max(longestWalk, continuous)
      } else {
        continuous = 0
        unknownCosts.add(link.mode === 'car' ? 'Fuel and parking' : 'Shuttle fare')
      }
      if (link.mode === 'public') publicReturn = true
    }
    current = place
  }

  for (const [index, point] of order.entries()) {
    moveTo(point)
    const { hours, admissionAll } = point.planning
    const visit = point.visit.duration.value[1]
    if (hours && time + visit > hours[1]) return { blocked: 'opening hours' } as const
    if (hours && time < hours[0]) {
      steps.push({ kind: 'wait', point, start: time, end: hours[0] })
      time = hours[0]
      if (time + visit > hours[1]) return { blocked: 'opening hours' } as const
    }
    steps.push({ kind: 'visit', point, number: index + 1, start: time, end: time + visit })
    time += visit
    continuous = 0
    if (admissionAll === null) unknownCosts.add(`${point.name} admission`)
    else knownCost += admissionAll
  }
  moveTo(start)

  const blockers = [
    time > request.deadline && 'time including the return',
    walking > (request.maxWalk ?? Infinity) && 'total walking limit',
    longestWalk > (request.maxContinuous ?? Infinity) && 'uninterrupted walking limit',
    knownCost > (request.budget ?? Infinity) && 'known costs over budget',
  ].filter((reason): reason is string => Boolean(reason))
  if (blockers.length) return { blocked: blockers.join(', ') } as const

  const matching = order.flatMap((point) => request.interests.filter((interest) => point.planning.interests.includes(interest)))
  const plan: DayPlan = {
    start, steps, stops: order, departure: request.departure, arrival: time,
    walking, longestWalk, knownCost, unknownCosts: [...unknownCosts], publicReturn,
    interestScore: new Set(matching).size * 100 + matching.length, interests: request.interests,
  }
  return { plan }
}

export function planDay(points: PointOfInterest[], request: PlanRequest) {
  const starts = getPlanStarts(points)
  const start = starts.find(({ id }) => id === request.startId) ?? starts[0]
  const available = points.filter(({ planning: { months } }) => !months || request.month >= months[0] && request.month <= months[1])
  const outsideSeason = points.filter((point) => !available.includes(point)).map(({ name }) => name)
  const links = makeLinks(points, request.transport)
  const bestByStops = new Map<string, DayPlan>()
  const singleStopBlockers = new Map<string, string>()
  const preferGentle = request.group === 'family' || request.group === 'older'
  const opensAtGrunas = (plan: DayPlan) => Number(plan.stops[0].id === 'grunas-waterfall')
  const compare = (a: DayPlan, b: DayPlan) =>
    b.interestScore - a.interestScore || b.stops.length - a.stops.length
    || Number(a.publicReturn) - Number(b.publicReturn)
    || (request.budget !== undefined ? a.unknownCosts.length - b.unknownCosts.length : 0)
    || opensAtGrunas(b) - opensAtGrunas(a)
    || (preferGentle ? a.longestWalk - b.longestWalk : 0)
    || a.arrival - b.arrival || a.walking - b.walking || a.knownCost - b.knownCost

  function tryOrders(order: PointOfInterest[], remaining: PointOfInterest[]) {
    for (const point of remaining) {
      const next = [...order, point]
      const result = schedule(next, start, links, request)
      if (result.plan) {
        const key = next.map(({ id }) => id).sort().join(',')
        const previous = bestByStops.get(key)
        if (!previous || compare(result.plan, previous) < 0) bestByStops.set(key, result.plan)
      } else if (next.length === 1) singleStopBlockers.set(point.name, result.blocked)
      // Another stop can shorten an uninterrupted walk by introducing a visit break.
      tryOrders(next, remaining.filter((candidate) => point !== candidate))
    }
  }

  tryOrders([], available)
  return {
    plans: [...bestByStops.values()].sort(compare).slice(0, 3),
    outsideSeason,
    singleStopBlockers: [...singleStopBlockers],
  }
}
