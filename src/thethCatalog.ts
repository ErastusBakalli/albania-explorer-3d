import type { MapTarget } from './destinations'

const checkedOn = '2026-12-11'

export const thethSources = {
  churchMap: { title: 'Church of Theth map', url: 'https://mapcarta.com/W241407466' },
  churchGuide: { title: 'Theth.net church visiting guide', url: 'https://theth.net/landmarks/theth-church' },
  churchHistory: { title: 'RTSH church history', url: 'https://rtsh.al/rti/en/church-of-thethi-a-picturesque-landmark-of-the-northern-village/' },
  towerMap: { title: 'Lock-in Tower map', url: 'https://mapcarta.com/W241407395' },
  towerGuide: { title: 'Theth.net tower visiting guide', url: 'https://theth.net/landmarks/lock-in-tower' },
  grunasMap: { title: 'Grunas Waterfall map', url: 'https://mapcarta.com/N4851692633' },
  grunasOfficial: { title: 'National Tourism Agency waterfall entry', url: 'https://akt.gov.al/en/attractions/Thethi-waterfall--Grunas-waterfall/' },
  grunasGuide: { title: 'Albania Tourism Grunas trail guide', url: 'https://albaniatourism.org/destinations/grunas-theth-waterfall/' },
  grunasHeritage: { title: 'Government atlas of Theth’s heritage', url: 'https://planifikimi.gov.al/index.php?eID=dumpFile&f=4502&t=f&token=f464d69d0aec26e758eb17369005c59bffa445ec#page=13' },
  poolsMap: { title: 'Ndërlysaj main pool map', url: 'https://www.google.com/maps/search/?api=1&query=42.355511%2C19.766164' },
  poolsGuide: { title: 'Walk My World Ndërlysaj pools guide', url: 'https://www.walkmyworld.com/posts/vaskat-nderlysaj-canyon' },
  blueEyeMap: { title: 'Blue Eye of Theth map', url: 'https://mapcarta.com/W515118358' },
  blueEyeGuide: { title: 'Albania Tourism Blue Eye guide', url: 'https://albaniatourism.org/destinations/blue-eye-theth/' },
  nderlysajTransport: { title: 'Theth.net road and transfer guide', url: 'https://theth.net/blog/blue-eye-of-theth-guide' },
} as const

type SourceId = keyof typeof thethSources
export type Minutes = readonly [number, number]

export type VisitFact<T> = {
  value: T
  source: SourceId
  checkedOn: string
  estimate: boolean
}

type Walk = {
  route: string
  difficulty: string
  minutes?: Minutes
}

type RoadTransfer = {
  route: VisitFact<string>
  oneWay: VisitFact<Minutes>
  shuttleTimetable: VisitFact<string> | null
  advice: string
}

type StopVisit = {
  activity: VisitFact<string>
  access: VisitFact<string>
  duration: VisitFact<Minutes>
  walking: VisitFact<Walk>
  season: VisitFact<string> | null
  hours: VisitFact<string> | null
  cost: VisitFact<string> | null
  transport: VisitFact<string>
  context: VisitFact<string>
  transfer?: RoadTransfer
}

export type Interest = 'heritage' | 'nature' | 'hiking' | 'photography'

type PlanningFacts = {
  interests: readonly Interest[]
  months?: readonly [first: number, last: number]
  admissionAll: number | null
  access: 'outdoors' | 'confirm'
  hours?: readonly [opens: number, closes: number]
}

export type PointOfInterest = MapTarget & {
  kind: 'church' | 'tower' | 'waterfall' | 'pools' | 'spring'
  localName: string
  description: string
  detail: string
  locationSource: SourceId
  googlePlace?: { id: string; verifiedOn: string }
  visit: StopVisit
  planning: PlanningFacts
}

const fact = <T,>(value: T, source: SourceId, estimate = false): VisitFact<T> =>
  ({ value, source, checkedOn, estimate })

const villageWalk = fact('On foot from Theth village.', 'churchGuide')

export const nderlysajTrailhead = {
  id: 'nderlysaj-trailhead',
  name: 'Ndërlysaj trailhead parking',
  coordinates: [19.767599, 42.355058] as [number, number],
}

export const valleyWalkingTime = fact<Minutes>([90, 90], 'nderlysajTransport', true)

export const nderlysajTransfer: RoadTransfer = {
  route: fact('Theth village ↔ Ndërlysaj trailhead', 'nderlysajTransport'),
  oneWay: fact<Minutes>([15, 20], 'nderlysajTransport', true),
  shuttleTimetable: null,
  advice: 'Drive or arrange both legs with your guesthouse before setting out. Confirm pickup time and fare directly.',
}

export const thethStops: PointOfInterest[] = [
  {
    id: 'theth-church',
    name: 'Church of Theth',
    kind: 'church',
    localName: 'Kisha e Thethit',
    description: 'Stone church in the valley',
    detail: 'See the stone façade and bell tower, then take in the view across the meadow.',
    locationSource: 'churchMap',
    googlePlace: { id: 'ChIJ4QoHanNtUhMRCfFXQuuUgLI', verifiedOn: checkedOn },
    coordinates: [19.78166, 42.38944],
    zoom: 16.9,
    bearing: -15,
    pitch: 55,
    planning: { interests: ['heritage', 'photography'], admissionAll: 0, access: 'outdoors' },
    visit: {
      activity: fact('Architecture and village heritage', 'churchGuide'),
      access: fact('Church grounds in central Theth', 'churchMap'),
      duration: fact<Minutes>([20, 30], 'churchGuide', true),
      walking: fact({ route: 'Short, flat village paths from nearby guesthouses.', difficulty: 'Easy' }, 'churchGuide', true),
      season: fact('June–September for this day plan', 'blueEyeGuide'),
      hours: fact('Exterior open access. Interior hours: Unconfirmed.', 'churchGuide'),
      cost: fact('Free exterior visit.', 'churchGuide'),
      transport: villageWalk,
      context: fact('The church dates to around 1892 and was later rebuilt on the same site.', 'churchHistory'),
    },
  },
  {
    id: 'theth-lock-in-tower',
    name: 'Lock-in Tower',
    kind: 'tower',
    localName: 'Kulla e Ngujimit',
    description: 'Stone tower and Kanun history',
    detail: 'See the fortified stone tower. Ask the caretaker if an interior visit is possible.',
    locationSource: 'towerMap',
    googlePlace: { id: 'ChIJeeVK0HdtUhMRs4pHJWdKEfg', verifiedOn: checkedOn },
    coordinates: [19.78259, 42.38565],
    zoom: 17.05,
    bearing: -15,
    pitch: 54,
    planning: { interests: ['heritage'], months: [6, 8], admissionAll: 150, access: 'confirm' },
    visit: {
      activity: fact('Heritage and local history', 'towerGuide'),
      access: fact('Tower entrance south of the church', 'towerMap'),
      duration: fact<Minutes>([30, 45], 'towerGuide', true),
      walking: fact({ route: 'Village walk from the church, one way.', difficulty: 'Easy', minutes: [5, 10] }, 'towerMap', true),
      season: fact('Summer for the best chance of an interior visit.', 'towerGuide'),
      hours: fact('Unconfirmed. Visits are arranged locally and access is seasonal.', 'towerGuide'),
      cost: fact('Around 150 ALL in cash, as reported by the guide. Confirm with the caretaker.', 'towerGuide', true),
      transport: fact('Walk from the church.', 'towerMap'),
      context: fact('The tower was a refuge during blood feuds under the customary law known as the Kanun.', 'towerGuide'),
    },
  },
  {
    id: 'grunas-waterfall',
    name: 'Grunas Waterfall',
    kind: 'waterfall',
    localName: 'Ujëvara e Grunasit',
    description: 'Cascade on a limestone cliff',
    detail: 'Follow the path to the foot of the limestone cascade for a view of the falls.',
    locationSource: 'grunasMap',
    googlePlace: { id: 'ChIJz5oawuRtUhMR0KIUJd0C2EA', verifiedOn: checkedOn },
    coordinates: [19.79526, 42.37741],
    zoom: 16.25,
    bearing: 65,
    pitch: 44,
    planning: { interests: ['nature', 'hiking', 'photography'], months: [5, 10], admissionAll: null, access: 'confirm' },
    visit: {
      activity: fact('Waterfall hike', 'grunasOfficial'),
      access: fact('Start at Theth church and follow the trail to the falls.', 'grunasGuide'),
      duration: fact<Minutes>([15, 25], 'grunasGuide', true),
      walking: fact({ route: 'Out and back from the church. The path climbs and becomes rocky.', difficulty: 'Moderate', minutes: [80, 100] }, 'grunasGuide', true),
      season: fact('May–October. The flow is typically strongest in May and June.', 'grunasGuide'),
      hours: null,
      cost: null,
      transport: fact('Final approach on foot from Theth.', 'grunasOfficial'),
      context: fact('Archaeological remains attributed to the Iron Age have been recorded in the Grunas area.', 'grunasHeritage'),
    },
  },
  {
    id: 'nderlysaj-rock-pools',
    name: 'Ndërlysaj Rock Pools',
    kind: 'pools',
    localName: 'Vaskat e Gurit të Ndërlysajt',
    description: 'River-carved pools near the trailhead',
    detail: 'Pause by the main pool to see the shapes the river has carved into the rock.',
    locationSource: 'poolsMap',
    googlePlace: { id: 'ChIJo6uOB6wSUhMR3wBAmY4RqYM', verifiedOn: checkedOn },
    coordinates: [19.766164, 42.355511],
    zoom: 16.7,
    bearing: -35,
    pitch: 46,
    planning: { interests: ['nature', 'photography'], admissionAll: null, access: 'confirm' },
    visit: {
      activity: fact('Riverside viewpoint', 'poolsGuide'),
      access: fact('Road-end parking at Ndërlysaj, then the path toward the main pool.', 'poolsGuide'),
      duration: fact<Minutes>([10, 20], 'poolsGuide', true),
      walking: fact({ route: 'Short return walk from the parking area. Rock surfaces are uneven.', difficulty: 'Easy approach', minutes: [5, 10] }, 'poolsGuide', true),
      season: fact('Visit when the river is low and the access rocks are dry.', 'poolsGuide'),
      hours: null,
      cost: null,
      transport: fact('Drive or prearrange a ride to the Blue Eye trailhead parking.', 'poolsGuide'),
      context: fact('These pools share the Ndërlysaj starting area with the Blue Eye hike.', 'blueEyeGuide'),
      transfer: nderlysajTransfer,
    },
  },
  {
    id: 'theth-blue-eye',
    name: 'Blue Eye of Theth',
    kind: 'spring',
    localName: 'Syri i Kaltër i Thethit',
    description: 'Turquoise pool near Kaprre',
    detail: 'Hike through the gorge to see the small waterfall and turquoise pool near Kaprre.',
    locationSource: 'blueEyeMap',
    googlePlace: { id: 'ChIJu41-xrJyUhMRstXlqAEBBOU', verifiedOn: checkedOn },
    coordinates: [19.74633, 42.36437],
    zoom: 16.7,
    bearing: -42,
    pitch: 49,
    planning: { interests: ['nature', 'hiking', 'photography'], months: [6, 9], admissionAll: 0, access: 'confirm' },
    visit: {
      activity: fact('Gorge hike and spring viewpoint', 'blueEyeGuide'),
      access: fact('Ndërlysaj road end, then the marked trail to Kaprre.', 'blueEyeGuide'),
      duration: fact<Minutes>([20, 30], 'nderlysajTransport', true),
      walking: fact({ route: 'Return hike from Ndërlysaj. The final stretch is steep and rocky.', difficulty: 'Moderate', minutes: [90, 120] }, 'blueEyeGuide', true),
      season: fact('June–September', 'blueEyeGuide'),
      hours: null,
      cost: fact('Free entry. Parking is charged separately and the current rate is Unconfirmed.', 'blueEyeGuide'),
      transport: fact('Drive or prearrange a ride to Ndërlysaj. Continue on foot from the trailhead.', 'blueEyeGuide'),
      context: fact('The Kaprre pool is the Blue Eye in the Albanian Alps, a separate site from the spring near Sarandë.', 'blueEyeGuide'),
      transfer: nderlysajTransfer,
    },
  },
]

export const addMinutes = (ranges: readonly Minutes[]): Minutes =>
  ranges.reduce<Minutes>(([min, max], [a, b]) => [min + a, max + b], [0, 0])

export const stopMinutes = ({ visit }: PointOfInterest): Minutes =>
  addMinutes([visit.duration.value, visit.walking.value.minutes ?? [0, 0]])
