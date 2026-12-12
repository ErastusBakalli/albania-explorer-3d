import { expandedPlaces, type TiranaActivity } from './tiranaExpandedCatalog.ts'
import { discoveryPlaces } from './tiranaDiscoveryCatalog.ts'
import type { TripInterest } from './tripInterests.ts'

export const tiranaCheckedOn = '2026-12-11'
export const tripTypes = ['sights', 'food', 'nightlife'] as const
export type TripType = typeof tripTypes[number]
export type Schedule = { days: number[]; opens: number; closes: number; label: string; source: string }[]
type Source = { label: string; url: string }
type Fact = [label: string, value: string, source?: string]
type Action = { label: 'Book' | 'Menu' | 'Check event' | 'Visitor info' | 'Venue website'; url: string }
type Amount = { kind: 'fixed'; amount: number } | { kind: 'estimate'; amount: number; upper?: number } | { kind: 'range'; amount: number; upper: number } | { kind: 'unknown' }
export type PlacePrice = {
  label: string; unit: 'ticket' | 'person' | 'dish' | 'table' | 'group'; rate: Amount; source: string; checkedOn: string
  forPlan?: boolean; note?: string; ageUpTo?: number; confirmUrl?: string
}
export type GalleryPhoto = Photo & { asset: string }
export type TiranaPlace = {
  id: string; category: TripType; name: string; area: string; address: string; description: string
  kind?: string; checkedOn?: string; photoAsset?: string
  experience?: boolean; searchTerms?: string[]; arrivalQuery?: string
  seasonMonths?: number[]; groupSize?: [min: number, max: number]
  activity?: TiranaActivity
  recommendation?: { interests: TripInterest[]; pace: 'Chill' | 'Balanced' | 'Energetic'; highlight: string }
  coordinates?: [number, number]; placeId?: string; photo: Photo; gallery?: GalleryPhoto[]; venuePhotos?: string
  prices: PlacePrice[]
  hours?: Schedule; hoursNote?: string; facts: Fact[]; actions: Action[]; sources: Source[]
  events?: TiranaEvent[]
  programme?: Source
}
export type TiranaEvent = { date: string; name: string; time: string; venue: string; url: string; checkedOn: string; duration: number; price?: PlacePrice }
type Photo = { file: string; author: string; license: 'BY 2.0' | 'BY 4.0' | 'BY-SA 2.0' | 'BY-SA 4.0' | 'BY-SA 3.0' | 'CC0 1.0'; caption: string; contextual?: boolean }
const daily = [0, 1, 2, 3, 4, 5, 6]
const dajti = 'https://dajtiekspres.com/rates-and-opening-hours/'
const bunk = 'https://bunkart.al/2/slider/orari-i-vizitave-ne-bunkart-2-sezoni-dimeror'
const bunkBooking = 'https://bunkart.al/2/slider/nje-pervoje-ndryshe-ne-bunkart-2-rezervo-edhe-ti-guiden-tende'
const bunkVisit = 'https://bunkart.al/2/slider/what-you-need-to-know-before-visiting-bunkart-2'
const pyramid = 'https://www.visit-tirana.com/locations/the-pyramid-of-tirana/'
const oda = 'https://odagardenrestaurant.eu/'
const eraMenu = 'https://era.al/wp-content/uploads/2026/12/VILA-ANG-Dhjetor-2026.pdf'
const mullixhiu = 'https://www.mullixhiu.al/menu'
const puls = 'https://sphere.al/en/places/puls-house-club-tirana'
const pulsEvents = 'https://www.instagram.com/pulsnightclub/'
const radio = 'https://radiobar.al/'
const radioHours = 'https://barmagazine.com/bars/radio-bar'
const nouvelle = 'https://nouvellevaguetirana.com/'
const nouvelleMusic = 'https://www.the50.com/discovery/Establishments/Albania/Tirana/Nouvelle-Vague.html'
const bazaar = 'https://www.visit-tirana.com/locations/new-bazaar/'
const bazaarGuide = 'https://www.visit-tirana.com/news/why-the-new-bazaar-should-be-your-next-stop-in-tirana/'
const check = 'Check with venue'

export const heroPhoto: Photo = { file: 'Tirana Cityscape.jpg', author: 'BBB2021', license: 'BY-SA 4.0', caption: 'Tirana seen from the Pyramid' }
const bazaarPhoto: Photo = { file: 'Pazari i ri.jpg', author: 'Kevin Jasini', license: 'BY-SA 2.0', caption: 'The New Bazaar in Tirana' }
const districtPhoto: Photo = { file: 'Mapillary Blloku Tirana by denisju osm - 2025-03-22 06H25M53S240 (564609189344027 of nZcf2CRPTuK59wxDXOb0tN).jpg', author: 'denisju_osm', license: 'BY-SA 4.0', caption: 'A street in Blloku', contextual: true }
const stadiumPhoto: Photo = { file: 'Air Albania Stadium 2024.jpg', author: 'BBB2021', license: 'BY-SA 4.0', caption: 'Air Albania Stadium seen from Mother Teresa Square' }
const nightPhoto: Photo = { file: 'Savic Music - Público em pista durante apresentação de música eletrônica.jpg', author: 'Victor samuel candido', license: 'CC0 1.0', caption: 'Electronic music dance floor', contextual: true }
const eraPhoto: Photo = { file: 'Tavë kosi në sofër.jpg', author: 'Nesakitchenhome', license: 'BY-SA 4.0', caption: 'Traditional tavë kosi', contextual: true }
const odaPhoto: Photo = { file: 'Fergese-albanian-dish.jpg', author: 'Marcos Escudero Olano', license: 'BY-SA 4.0', caption: 'Albanian fërgesë', contextual: true }

function price(label: string, unit: PlacePrice['unit'], rate: Amount, source: string, details: Pick<PlacePrice, 'forPlan' | 'note' | 'ageUpTo' | 'confirmUrl'> = {}): PlacePrice {
  return { label, unit, rate, source, checkedOn: tiranaCheckedOn, ...details }
}
const fixed = (amount: number): Amount => ({ kind: 'fixed', amount })
const estimate = (amount: number, upper?: number): Amount => ({ kind: 'estimate', amount, upper })
const unknown = { kind: 'unknown' } as const

function nightlifePrices(source: string) {
  return [
    price('General entry', 'person', unknown, source, { forPlan: true }),
    price('Event ticket', 'ticket', unknown, source, { note: 'Check the listing for your date.' }),
    price('Table minimum', 'table', unknown, source, { note: 'Ask the venue if you are booking a table.' }),
  ]
}

export const tiranaPlaces: TiranaPlace[] = [
  {
    id: 'pyramid', category: 'sights', name: 'Pyramid of Tirana', area: 'City centre', address: 'Bulevardi Dëshmorët e Kombit',
    coordinates: [19.8214613, 41.3230699], placeId: 'ChIJ13HJcBsxUBMRg0s9vq3gwuA',
    description: 'Climb the outdoor steps of a former regime monument for a view over the boulevard and skyline.',
    photo: { file: 'Pyramid of Tirana October 2023.jpg', author: 'BBB2021', license: 'BY-SA 4.0', caption: 'The renovated Pyramid of Tirana' },
    gallery: [{ ...heroPhoto, asset: 'hero' }],
    prices: [price('Outdoor steps and viewpoint', 'person', fixed(0), pyramid, { forPlan: true, note: 'Applies to the outdoor visit for adults and children.' })],
    facts: [['Visit time', '20–40 min · estimate for the steps and viewpoint.'], ['Practical tip', 'Use the outdoor stairs for the skyline views. Allow time for the descent.', pyramid]],
    actions: [{ label: 'Visitor info', url: pyramid }], sources: [{ label: 'Visit Tirana', url: pyramid }],
  },
  {
    id: 'bunkart', category: 'sights', name: 'Bunk’Art 2', area: 'Skanderbeg Square', address: 'Rruga Abdi Toptani',
    coordinates: [19.8195631, 41.3269805], placeId: 'ChIJ9UMspBoxUBMRfwKKAxuMsQg',
    description: 'Go underground to see how an Interior Ministry bunker became a museum of surveillance and state repression.',
    photo: { file: "Bunk'Art 2, Tirana, Albania (49601710003).jpg", author: 'Andrew Milligan sumo', license: 'BY 2.0', caption: 'Entrance to Bunk’Art 2' },
    gallery: [{ file: "Bunk'Art 2, Tirana, Albania (49602468222).jpg", asset: 'bunkart-interior', author: 'Andrew Milligan sumo', license: 'BY 2.0', caption: 'Inside Bunk’Art 2' }],
    hours: [{ days: daily, opens: 570, closes: 1110, label: 'Daily 09:30–18:30', source: 'https://bunkart.al/' }],
    prices: [
      price('Standard admission', 'ticket', estimate(900), 'https://www.cestee.com/destination/albania/tirana/bunk-art-2', { forPlan: true, note: 'Reported price.', confirmUrl: bunkVisit }),
      price('Children’s admission', 'ticket', unknown, bunkVisit),
    ],
    facts: [['Visit time', 'About 1 hour.', bunkVisit], ['Audio guide', 'Bring your own headphones for the English or Italian audio guide.', bunkVisit]],
    actions: [{ label: 'Book', url: bunkBooking }], sources: [{ label: 'Museum winter notice', url: bunk }, { label: 'Museum visitor information', url: bunkVisit }, { label: 'Museum private tours', url: bunkBooking }],
  },
  {
    id: 'dajti', category: 'sights', name: 'Dajti Ekspres', area: 'Linzë', address: 'Dajti Ekspres lower station, Linzë',
    coordinates: [19.8607574, 41.3506692], placeId: 'ChIJkRG_spw1UBMRQBRzQ1t0t7I',
    description: 'Ride above the city to Mount Dajti for a change of pace and a view over the valley.',
    photo: { file: 'Dajti Ekspres “Cable Car”, Tirana, Albania (49777559491).jpg', author: 'Andrew Milligan sumo', license: 'BY 2.0', caption: 'Dajti Ekspres cable car' },
    gallery: [{ file: 'Dajti Ekspres by Roy Lindman.jpg', asset: 'dajti-cabin', author: 'Roy r lindman', license: 'BY 4.0', caption: 'Dajti Ekspres cable car in 2026' }],
    hours: [
      { days: [1, 3, 4, 5], opens: 540, closes: 1080, label: 'Mon, Wed–Fri 09:00–18:00', source: dajti },
      { days: [0, 6], opens: 540, closes: 1110, label: 'Sat–Sun 09:00–18:30', source: dajti },
    ], hoursNote: 'Normally closed Tuesday. Public holidays and operating changes can affect service.',
    prices: [
      price('Adult return', 'ticket', estimate(1400, 1500), 'https://albaniaguidebook.com/attractions/dajti-express-cable-car-tirana/', { forPlan: true, note: 'Reported fare. The operator asks visitors to confirm at the lower station.', confirmUrl: dajti }),
      price('Children aged 3 and under', 'ticket', fixed(0), dajti, { ageUpTo: 3, note: 'The operator may ask for ID.' }),
      price('Other child fares', 'ticket', unknown, dajti),
    ],
    facts: [['Visit time', '1½–2½ hours · estimate for the return ride and time at the top.'], ['Tickets and access', 'Buy at the lower station. The operator says wheelchairs are not permitted on the cable car.', dajti]],
    actions: [{ label: 'Visitor info', url: dajti }], sources: [{ label: 'Operator hours and tickets', url: dajti }],
  },
  {
    id: 'oda', category: 'food', name: 'Oda Garden', area: 'Pazari i Ri', address: 'Rruga Shenasi Dishnica',
    coordinates: [19.8245044, 41.3294891], placeId: 'ChIJiVh7d6QxUBMR3aQqb8ZxfLg',
    description: 'Sit down for traditional Albanian cooking near the New Bazaar, with simple dishes and a courtyard setting.',
    photo: odaPhoto,
    gallery: [{ ...bazaarPhoto, asset: 'bazaar', caption: 'New Bazaar beside Oda Garden', contextual: true }],
    venuePhotos: oda,
    hours: [{ days: daily, opens: 720, closes: 1440, label: 'Daily 12:00–00:00', source: oda }],
    prices: [
      price('Vegetable and rice soup', 'dish', fixed(370), oda),
      price('Seasonal vegetable salad', 'dish', fixed(250), oda),
      price('Dhallë (buttermilk)', 'person', fixed(300), oda),
      price('Soup and dhallë', 'person', estimate(670), oda, { forPlan: true, note: 'Example order from the menu.' }),
    ],
    facts: [['Visit time', 'Allow about 1 hour for a meal (estimate).'], ['Reservations', 'The restaurant confirms online booking requests by phone.', oda]],
    actions: [{ label: 'Menu', url: oda }, { label: 'Book', url: 'https://odagardenrestaurant.eu/rezervime/' }],
    sources: [{ label: 'Oda Garden menu and hours', url: oda }],
  },
  {
    id: 'era', category: 'food', name: 'Era Vila', area: 'Air Albania Stadium', address: 'Rruga Papa Gjon Pali II, Vila 11',
    coordinates: [19.8237026, 41.3197767], placeId: 'ChIJFdFAMRwxUBMRnh0ncu02O2I',
    description: 'Have an Albanian lunch in a villa near the stadium and try the kitchen’s baked lamb-and-yogurt casserole.',
    photo: eraPhoto, gallery: [{ ...stadiumPhoto, asset: 'arena', caption: 'Air Albania Stadium near Era Vila', contextual: true }],
    venuePhotos: 'https://era.al/en/era-villa/',
    prices: [
      price('Tavë kosi at lunch', 'dish', fixed(990), eraMenu),
      price('Beef meatballs with tomato and narden', 'dish', fixed(930), eraMenu),
      price('Selected traditional mains', 'dish', { kind: 'range', amount: 790, upper: 990 }, eraMenu),
      price('One traditional main', 'person', estimate(790, 990), eraMenu, { forPlan: true, note: 'Menu example. Drinks and sides are extra.' }),
    ],
    facts: [['What to order', 'Try the baked lamb and yogurt casserole at lunch.', eraMenu], ['Visit time', 'Allow about 1 hour for a meal (estimate).']],
    actions: [{ label: 'Menu', url: eraMenu }, { label: 'Book', url: 'tel:+35542255000' }],
    sources: [{ label: 'Era Vila and contact', url: 'https://era.al/en/era-villa/' }, { label: 'Era Vila menu', url: eraMenu }],
  },
  {
    id: 'mullixhiu', category: 'food', name: 'Mullixhiu', area: 'Grand Park', address: 'Bulevardi Lasgush Poradeci',
    coordinates: [19.8165833, 41.3135256], placeId: 'ChIJtU6qmvwwUBMRmQMszz1aCac',
    description: 'Try a contemporary take on Albanian cooking, with stone-milled grains and seasonal plates near the lake.',
    photo: { file: 'Albanian Byrek.jpg', author: 'BlerimBalaj', license: 'BY-SA 3.0', caption: 'Albanian byrek', contextual: true },
    gallery: [{ ...odaPhoto, asset: 'oda' }], venuePhotos: 'https://www.mullixhiu.al/',
    prices: [
      price('Lakror byrek', 'dish', fixed(400), mullixhiu),
      price('Fli with sour cream and chestnut honey', 'dish', fixed(800), mullixhiu),
      price('Dinner tasting menu', 'person', fixed(3000), mullixhiu),
      price('One à la carte main', 'person', estimate(1100, 1600), mullixhiu, { forPlan: true, note: 'Menu example. Drinks and sides are extra.' }),
    ],
    facts: [['What to order', 'Try lakror byrek or fli with sour cream and chestnut honey.', mullixhiu], ['Visit time', 'Allow around 75 minutes (estimate).']],
    actions: [{ label: 'Menu', url: mullixhiu }, { label: 'Book', url: 'tel:+355696660444' }],
    sources: [{ label: 'Mullixhiu menu', url: mullixhiu }, { label: 'Restaurant contact', url: 'https://www.mullixhiu.al/' }],
  },
  {
    id: 'puls', category: 'nightlife', name: 'Puls House Club', area: 'Blloku', address: 'Rruga Pjetër Bogdani 3',
    coordinates: [19.8175288, 41.3216226], placeId: 'ChIJp5VUDwAxUBMRQvLEWWAp7I0',
    programme: { label: 'Public programme', url: puls },
    description: 'Try this Blloku dance floor for house-led DJ sets and lighting built around the night’s lineup.',
    photo: nightPhoto, gallery: [{ ...districtPhoto, asset: 'radio' }], venuePhotos: 'https://gotirana.al/en/places/puls/',
    prices: nightlifePrices(pulsEvents),
    hoursNote: 'Hours follow the individual event.',
    facts: [['Music', 'House and afro-house DJ sets feature in the club’s programme.', 'https://gotirana.al/en/places/puls/'],
      ['Visit time', 'Go Tirana suggests allowing 2–5 hours. The length of a night depends on the lineup.', 'https://gotirana.al/en/places/puls/']],
    actions: [{ label: 'Check event', url: pulsEvents }, { label: 'Book', url: 'tel:+355692931041' }],
    sources: [{ label: 'Puls programme and contact', url: puls }, { label: 'Official Puls announcements', url: pulsEvents }],
  },
  {
    id: 'radio', category: 'nightlife', name: 'Radio Bar', area: 'Blloku', address: 'Rruga Ismail Qemali 29/1',
    coordinates: [19.814965, 41.320198], placeId: 'ChIJDV3ZRAIxUBMR9MnrRpA2OjI',
    description: 'Listen to DJs or live music over a drink among vintage radios and posters from Tirana’s past.',
    photo: districtPhoto, gallery: [{ ...nightPhoto, asset: 'puls' }], venuePhotos: radio,
    prices: nightlifePrices(radio),
    hours: [
      { days: [1, 2, 3, 4], opens: 600, closes: 1500, label: 'Mon–Thu 10:00–01:00 next day', source: radioHours },
      { days: [5, 6], opens: 600, closes: 1560, label: 'Fri–Sat 10:00–02:00 next day', source: radioHours },
      { days: [0], opens: 1020, closes: 1500, label: 'Sun 17:00–01:00 next day', source: radioHours },
    ],
    facts: [['Music', 'Live bands and DJ sets. Lineups vary.', radio], ['Age policy', 'The venue requires guests to be over 20.', radio], ['Reservations', check]],
    actions: [{ label: 'Check event', url: 'https://www.instagram.com/radiobartirana/' }],
    sources: [{ label: 'Radio Bar venue and entry policy', url: radio }, { label: 'Bar Magazine weekly hours', url: radioHours }],
  },
  {
    id: 'nouvelle', category: 'nightlife', name: 'Nouvelle Vague', area: 'Blloku', address: 'Rruga Pjetër Bogdani',
    coordinates: [19.8144292, 41.3211616], placeId: 'ChIJwUqyygMxUBMRSclrxBuvLqQ',
    description: 'Start the evening with Balkan-inspired cocktails in a bar known for local raki and a lively patio.',
    photo: { file: 'Negroni (cocktail).jpg', author: 'Sudhertzen', license: 'BY-SA 4.0', caption: 'Cocktail inspiration', contextual: true },
    gallery: [{ ...districtPhoto, asset: 'radio' }], venuePhotos: nouvelle,
    prices: nightlifePrices(nouvelle),
    facts: [['Music', 'Reggae, funk and tropical tracks are regular selections.', nouvelleMusic], ['Entry', check], ['Reservations', check]],
    actions: [{ label: 'Check event', url: nouvelle }], sources: [{ label: 'Nouvelle Vague news and contact', url: nouvelle }, { label: 'The 50 Discovery music and venue profile', url: nouvelleMusic }],
  },
  {
    id: 'arena', category: 'sights', name: 'Air Albania Stadium', area: 'Sheshi Italia', address: 'Sheshi Italia 1',
    coordinates: [19.8236, 41.3185], placeId: 'ChIJS79COdUxUBMRU0wvAlm5KQw',
    description: 'See Albania’s national football stadium from Sheshi Italia and check the federation’s fixture announcements.',
    photo: stadiumPhoto,
    gallery: [{ asset: 'arena-exterior', file: 'Tirana National Stadium - Arena Kombëtare - October 2022.jpg', author: 'Bdx', license: 'CC0 1.0', caption: 'Arena Kombëtare exterior in 2022' }],
    prices: [
      price('Exterior visit', 'person', fixed(0), 'https://sphere.al/en/places/air-albania-stadium-tirane', { forPlan: true, note: 'Applies to the public square only.' }),
      price('Match ticket', 'ticket', unknown, 'https://fshf.org/sq/'),
    ],
    hoursNote: 'The suggested visit is outside the stadium. Match entry and hours depend on the fixture.',
    facts: [['Exterior visit', 'Free from the public square. Allow around 25 minutes.'], ['Match tickets', check]],
    events: [{
      date: '2026-11-12', name: 'Albania vs Finland', time: '20:45', venue: 'Air Albania Stadium',
      url: 'https://fshf.org/sq/shqiperi-finlande-stadiumi-air-albania-do-te-jete-plot-shitet-cdo-bilete/',
      checkedOn: tiranaCheckedOn, duration: 120,
    }, {
      date: '2026-12-10', name: 'Egnatia vs Kauno Žalgiris', time: '21:00', venue: 'Air Albania Stadium',
      url: 'https://fshf.org/sq/uefa-conference-league-egnatia-kerkon-nje-tjeter-mbremje-historike-ne-europe-neser-perballet-me-kauno-zalgiris-ne-air-albania/',
      checkedOn: tiranaCheckedOn, duration: 120,
    }],
    actions: [{ label: 'Check event', url: 'https://fshf.org/sq/' }],
    sources: [{ label: 'Albanian Football Association', url: 'https://fshf.org/sq/' }, { label: 'Stadium location and profile', url: 'https://sphere.al/en/places/air-albania-stadium-tirane' }],
  },
  {
    id: 'bazaar', category: 'sights', name: 'New Bazaar', area: 'Pazari i Ri', address: 'Avni Rustemi Square',
    coordinates: [19.82439, 41.3301], placeId: 'ChIJ6dNfLzoxUBMR4Ql1bov11Cg',
    description: 'Browse fresh produce and photograph the painted facades around Avni Rustemi Square.',
    photo: bazaarPhoto,
    gallery: [{ asset: 'bazaar-pavilion', file: 'The New Bazaar of Tirana.jpg', author: 'Besara1', license: 'BY-SA 4.0', caption: 'The New Bazaar’s glass pavilion' }],
    prices: [price('Public square and stalls', 'person', fixed(0), bazaar, { forPlan: true, note: 'Purchases are extra.' })],
    hoursNote: 'For produce stalls, go in the morning or afternoon. Individual traders set their own hours.',
    facts: [['Entry', 'Free to explore the public square and browse. Purchases are extra.', bazaar], ['Visit time', '30–45 min · estimate.']],
    actions: [{ label: 'Visitor info', url: bazaar }], sources: [{ label: 'Visit Tirana market profile', url: bazaar }, { label: 'Visit Tirana market guide', url: bazaarGuide }],
  },
  ...expandedPlaces,
  ...discoveryPlaces,
]

export function photoSource(photo: Photo) {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file.replaceAll(' ', '_'))}`
}

export function photoLicense(photo: Photo) {
  return photo.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/'
    : `https://creativecommons.org/licenses/${photo.license.toLowerCase().replace(' ', '/')}/`
}
