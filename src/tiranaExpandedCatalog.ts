import type { Schedule, TiranaPlace } from './tiranaCatalog.ts'
import type { Profile } from './tiranaProfile.ts'
import type { TripInterest } from './tripInterests.ts'
import { locationMedia } from './tiranaPlaceMedia.ts'

export type TiranaActivity = {
  tags: Profile['interests']; vibe?: Profile['atmosphere']; duration: number
  exterior?: boolean; walk?: number; vegetarian?: string
}

type Entry = {
  id: string; name: string; area: string; address: string; kind: string; summary: string; source: [string, string]
  duration: number; interests: TripInterest[]; tags: Profile['interests']; vibe: NonNullable<TiranaActivity['vibe']>
  tip?: string; free?: boolean; walking?: number; hours?: Schedule; link?: TiranaPlace['actions'][number]
  prices?: TiranaPlace['prices']
}

const verifiedOn = '2026-12-11'
const visit = (page: string): Entry['source'] => ['Visit Tirana', 'https://www.visit-tirana.com/locations/' + page + '/']
const city: Entry['source'] = ['Municipality of Tirana', 'https://tirana.al/en/page/1-2-3-days-in-tirana']
const national: Entry['source'] = ['National Tourism Agency', 'https://akt.gov.al/en/itinerare/tur-1-ditor-ne-tirane/']
const traditional: Entry['source'] = ['Things to Do in Tirana', 'https://thingstodointirana.com/best-traditional-restaurants-tirana/']
const dining: Entry['source'] = ['Albania 360', 'https://albania360.com/sq/eats/15-best-restaurants-in-tirana/']
const beer: Entry['source'] = ['Love Albania beer guide', 'https://lovealbania.al/best-beer-bars-tirana/']
const bunkOne: Entry['source'] = ['Bunk’Art 1 visitor information', 'https://bunkart.al/1/slider/new-opening-hours-of-bunkart-1-museum']
const instagram = (handle: string): NonNullable<Entry['link']> => ({ label: 'Venue website', url: 'https://www.instagram.com/' + handle + '/' })

const sights: Entry[] = [
  { id: 'skanderbeg-square', name: 'Skanderbeg Square', area: 'City centre', address: 'Sheshi Skënderbej', kind: 'Public square',
    summary: 'Start in Tirana’s main square for views of the Skanderbeg monument, Palace of Culture and surrounding landmarks.',
    source: visit('skanderbeg-monument-and-square'), duration: 25, walking: 10, free: true, vibe: 'Quiet', interests: ['culture', 'photo', 'relaxing'], tags: ['Culture & history', 'Photography', 'Quiet walks'] },
  { id: 'grand-park', name: 'Grand Park & Artificial Lake', area: 'Grand Park', address: 'Parku i Madh i Tiranës', kind: 'Park',
    summary: 'Walk by the artificial lake and choose a short stretch of path or a longer outing through the park.',
    source: national, duration: 55, walking: 30, free: true, vibe: 'Quiet', interests: ['family', 'photo', 'relaxing'], tags: ['Nature', 'Quiet walks', 'Kids’ activities'],
    tip: 'The suggested stop is a short lakeside walk. A full loop takes longer.' },
  { id: 'ethem-bey', name: 'Et’hem Bey Mosque', area: 'Skanderbeg Square', address: 'Sheshi Skënderbej', kind: 'Religious site',
    summary: 'Look for frescoes of trees, bridges and waterfalls in this Ottoman-era mosque.',
    source: visit('ethem-bey-mosque'), duration: 20, walking: 5, vibe: 'Quiet', interests: ['culture', 'photo'], tags: ['Culture & history', 'Photography'],
    tip: 'It is an active place of worship. Confirm visitor access around prayer times.' },
  { id: 'clock-tower', name: 'Clock Tower of Tirana', area: 'Skanderbeg Square', address: 'Rruga Ludovik Shllaku', kind: 'Landmark',
    summary: 'Find the early nineteenth-century tower next to the mosque and ask about climbing it for a view of the square.',
    source: city, duration: 25, walking: 10, vibe: 'Social', interests: ['culture', 'photo'], tags: ['Culture & history', 'Photography'],
    tip: 'The viewpoint requires stairs. Confirm tower access before counting on the climb.' },
  { id: 'house-of-leaves', name: 'House of Leaves', area: 'City centre', address: 'Rruga Dëshmorët e 4 Shkurtit', kind: 'Museum',
    summary: 'See how state surveillance worked in the former wiretapping headquarters, now a national museum.',
    source: visit('house-of-leaves-museum'), duration: 65, walking: 15, vibe: 'Quiet', interests: ['culture'], tags: ['Culture & history'],
    link: { label: 'Visitor info', url: 'https://muzeugjethi.gov.al/' },
    prices: [{ label: 'Adult admission', unit: 'ticket', rate: { kind: 'fixed', amount: 700 }, checkedOn: verifiedOn,
      source: visit('house-of-leaves-museum')[1], forPlan: true },
    { label: 'Children under 12', unit: 'ticket', rate: { kind: 'fixed', amount: 0 }, ageUpTo: 11, checkedOn: verifiedOn,
      source: visit('house-of-leaves-museum')[1], note: 'Confirm eligibility with the museum.' }] },
  { id: 'tirana-castle', name: 'Tirana Castle', area: 'Murat Toptani', address: 'Rruga Murat Toptani', kind: 'Historic site',
    summary: 'Walk through the restored castle lane, where restaurants and shops sit inside the historic walls.',
    source: visit('tirana-castle'), duration: 30, walking: 15, free: true, vibe: 'Social', interests: ['culture', 'shopping', 'photo'], tags: ['Culture & history', 'Shopping', 'Photography'] },
  { id: 'tanners-bridge', name: 'Tanners’ Bridge', area: 'Lana River', address: 'Bulevardi Zhan D’Ark', kind: 'Landmark',
    summary: 'See the Ottoman stone footbridge for a short look at Tirana before the modern boulevards.',
    source: ['National Tourism Agency', 'https://akt.gov.al/en/itinerare/cfare-te-beni-ne-tirane/'], duration: 15, walking: 5, free: true, vibe: 'Quiet', interests: ['culture', 'photo', 'hidden'], tags: ['Culture & history', 'Photography'] },
  { id: 'rinia-park', name: 'Rinia Park', area: 'City centre', address: 'Bulevardi Dëshmorët e Kombit', kind: 'Park',
    summary: 'Take a short break in the green space beside the main boulevard and look for the Independence Monument.',
    source: national, duration: 25, walking: 10, free: true, vibe: 'Quiet', interests: ['family', 'relaxing'], tags: ['Nature', 'Quiet walks', 'Kids’ activities'] },
  { id: 'orthodox-cathedral', name: 'Resurrection of Christ Cathedral', area: 'City centre', address: 'Rruga Dëshmorët e 4 Shkurtit', kind: 'Religious site',
    summary: 'See the dome and bell tower of Tirana’s Orthodox cathedral, across from the House of Leaves.',
    source: ['National Tourism Agency', 'https://akt.gov.al/en/walking-tour-in-tirana/'], duration: 25, walking: 5, vibe: 'Quiet', interests: ['culture', 'photo'], tags: ['Culture & history', 'Photography'],
    tip: 'Confirm visitor access for an interior visit, especially during services.' },
  { id: 'bektashi-center', name: 'Bektashi World Centre', area: 'Eastern Tirana', address: 'Rruga Dhimitër Kamarda', kind: 'Cultural site',
    summary: 'Visit the spiritual centre of the Bektashi community and see the architecture of the tekke.',
    source: ['Visit Tirana', 'https://www.visit-tirana.com/things-to-do/attractions/'], duration: 40, walking: 10, vibe: 'Quiet', interests: ['culture', 'hidden'], tags: ['Culture & history', 'Quiet walks'],
    tip: 'Ask which areas are open to visitors when you arrive.' },
  { id: 'tirana-mosaic', name: 'Tirana Mosaic', area: '21 Dhjetori', address: 'Rruga Sandër Prosi', kind: 'Archaeology',
    summary: 'Discover a surviving mosaic floor from a Roman-period site away from the main tourist square.',
    source: ['National Tourism Agency', 'https://akt.gov.al/en/itinerare/cfare-te-beni-ne-tirane/'], duration: 25, walking: 5, vibe: 'Quiet', interests: ['culture', 'hidden'], tags: ['Culture & history'],
    tip: 'Check access before making a special trip.' },
  { id: 'tirana-zoo', name: 'Tirana Zoo', area: 'Artificial Lake', address: 'Rruga Liqeni i Thatë', kind: 'Family attraction',
    summary: 'Plan a family visit to the city zoo on the south side of the artificial lake.',
    source: ['Visit Tirana', 'https://www.visit-tirana.com/sq/locations/kopshti-zoologjik-ne-tirane/'], duration: 75, walking: 35, vibe: 'Social', interests: ['family', 'relaxing'], tags: ['Kids’ activities'],
    tip: 'Confirm current ticket options before travelling.' },
  { id: 'petrela-castle', name: 'Petrelë Castle', area: 'Petrelë · outside the city', address: 'Kalaja e Petrelës, Petrelë', kind: 'Castle',
    summary: 'Head outside the city to a hilltop castle overlooking the Erzen valley.',
    source: city, duration: 50, walking: 25, vibe: 'Quiet', interests: ['culture', 'photo', 'villages', 'hidden'], tags: ['Culture & history', 'Photography', 'Nature'],
    tip: 'Allow travel time from Tirana. The approach is uphill and can include uneven stone.' },
  { id: 'bunkart1', name: 'Bunk’Art 1', area: 'Linzë', address: 'Rruga Fadil Deliu', kind: 'Museum',
    summary: 'Explore the rooms and corridors of a Cold War bunker near the lower Dajti cable-car station.',
    source: bunkOne, duration: 85, walking: 25, vibe: 'Quiet', interests: ['culture', 'hidden'], tags: ['Culture & history'],
    hours: [{ days: [1, 2, 3, 4], opens: 570, closes: 990, label: 'Mon–Thu 09:30–16:30', source: bunkOne[1] },
      { days: [5, 6, 0], opens: 570, closes: 1050, label: 'Fri–Sun 09:30–17:30', source: bunkOne[1] }],
    tip: 'Allow time for the corridors. Check the museum’s current visiting notice.' },
]

const food: Entry[] = [
  { id: 'ceren-castle', name: 'Ceren Ismet Shehu', area: 'Tirana Castle', address: 'Rruga Murat Toptani', kind: 'Albanian restaurant', summary: 'Try a traditional Albanian meal in the castle, with grilled meats, byrek and house-made sausage among the options.', source: traditional, duration: 80, vibe: 'Social', interests: ['local', 'food', 'romance'], tags: ['Albanian food', 'Social spots'] },
  { id: 'mrizi-tirana', name: 'Mrizi i Zanave Tirana', area: 'Tirana Castle', address: 'Rruga Murat Toptani', kind: 'Farm-to-table restaurant', summary: 'Try seasonal produce, cheeses and cured meats from the Tirana branch of the Lezhë agritourism restaurant.', source: traditional, duration: 80, vibe: 'Quiet', interests: ['local', 'food', 'rural'], tags: ['Albanian food'], tip: 'This is the city restaurant. Ask for the current seasonal menu.' },
  { id: 'tymi', name: 'Tymi', area: 'City centre', address: 'Rruga Kavajës', kind: 'Grill', summary: 'Order grilled meat in a casual, lively dining room near the city centre.', source: traditional, duration: 55, vibe: 'Lively', interests: ['food', 'local'], tags: ['Albanian food', 'Social spots'] },
  { id: 'zgara-tirones', name: 'Zgara e Tironës 2', area: 'Rruga e Kavajës', address: 'Rruga e Kavajës', kind: 'Grill', summary: 'Stop on Rruga e Kavajës for grilled qofte and a casual Albanian meal.', source: traditional, duration: 50, vibe: 'Social', interests: ['local', 'food'], tags: ['Albanian food', 'Social spots'] },
  { id: 'sofra-ariut', name: 'Sofra e Ariut', area: 'Grand Park', address: 'Rruga e Elbasanit', kind: 'Albanian restaurant', summary: 'Make time for a sit-down Albanian meal near the park on the southeastern side of the city.', source: ['Sofra e Ariut', 'https://sofraeariut.com/en/contact/'], duration: 75, vibe: 'Social', interests: ['local', 'food', 'family'], tags: ['Albanian food', 'Social spots'], link: { label: 'Book', url: 'https://sofraeariut.com/en/contact/' } },
  { id: 'artigiano-vila', name: 'Artigiano Vila', area: 'Near the Pyramid', address: 'Rruga Papa Gjon Pali II 9', kind: 'Italian restaurant', summary: 'Choose pizza or pasta in a villa setting close to the Pyramid.', source: ['Artigiano Vila', 'https://artigiano.al/locations/artigiano-at-vila/'], duration: 70, vibe: 'Social', interests: ['food', 'romance'], tags: ['Social spots'], link: { label: 'Book', url: 'https://artigiano.al/locations/artigiano-at-vila/' } },
  { id: 'padam', name: 'Padam', area: 'Near the Pyramid', address: 'Rruga Papa Gjon Pali II', kind: 'Fine dining', summary: 'Book a longer dinner for a special occasion at a villa restaurant in central Tirana.', source: dining, duration: 100, vibe: 'Quiet', interests: ['food', 'romance'], tags: ['Social spots'] },
  { id: 'salt', name: 'SALT Tirana', area: 'Blloku', address: 'Rruga Pjetër Bogdani', kind: 'Sushi & fine dining', summary: 'Choose sushi and contemporary dishes for a sit-down evening in Blloku.', source: ['SALT', 'https://salt.al/'], duration: 85, vibe: 'Social', interests: ['food', 'romance'], tags: ['Social spots'], link: { label: 'Menu', url: 'https://salt.al/' } },
  { id: 'gzona', name: 'Gzona', area: 'Tirana Castle', address: 'Rruga Murat Toptani', kind: 'Albanian restaurant', summary: 'Try contemporary Albanian cooking inside the castle and pair it with a walk along Murat Toptani.', source: ['Gzona restaurant listing', 'https://www.tripadvisor.com/Restaurant_Review-g294446-d19345999-Reviews-Gzona-Tirana_Tirana_County.html'], duration: 75, vibe: 'Social', interests: ['local', 'food', 'culture'], tags: ['Albanian food', 'Social spots'] },
  { id: 'komiteti', name: 'Komiteti Kafe Muzeum', area: 'Near the Pyramid', address: 'Rruga Papa Gjon Pali II', kind: 'Café & rakia bar', summary: 'Pause for coffee or raki among vintage objects from Albania’s recent past.', source: visit('komiteti-bar-in-tirana'), duration: 40, vibe: 'Social', interests: ['local', 'food', 'culture', 'hidden'], tags: ['Culture & history', 'Social spots'] },
  { id: 'terra', name: 'Terra Restaurant', area: 'Air Albania Stadium', address: 'Sheshi Italia', kind: 'Restaurant', summary: 'Choose a sit-down meal at the Marriott beside Air Albania Stadium and Mother Teresa Square.', source: ['Terra Restaurant', 'https://www.terrarestaurant.al/'], duration: 75, vibe: 'Social', interests: ['food', 'romance'], tags: ['Social spots'], link: { label: 'Menu', url: 'https://www.terrarestaurant.al/' } },
  { id: 'sugar', name: 'Sugar Tirana', area: 'Rruga e Elbasanit', address: 'Rruga e Elbasanit', kind: 'Café & bistro', summary: 'Pause for coffee or browse the bistro menu on Rruga e Elbasanit.', source: ['Sugar Tirana', 'https://sugar.themrpro.com/contact'], duration: 35, vibe: 'Quiet', interests: ['food', 'relaxing'], tags: ['Quiet walks'],
    hours: [{ days: [0, 1, 2, 3, 4, 5, 6], opens: 480, closes: 1440, label: 'Daily 08:00–00:00', source: 'https://sugar.themrpro.com/contact' }],
    link: { label: 'Menu', url: 'https://sugar.themrpro.com/menu' } },
]

const nightlife: Entry[] = [
  { id: 'hemingway', name: 'Hemingway Bar', area: 'Central west', address: 'Rruga Kont Urani', kind: 'Jazz & rum bar', summary: 'Choose a rum drink at a small Tirana bar known for jazz. Check the programme for a live set.', source: ['Ultimate Tirana City Guide', 'https://www.ultimatetiranacityguide.com/bars.html'], duration: 55, vibe: 'Social', interests: ['night', 'live'], tags: ['Live music', 'Social spots'] },
  { id: 'duff', name: 'Duff Sports Bar', area: 'Blloku', address: 'Rruga Brigada VIII', kind: 'Sports pub', summary: 'Watch sports over a beer or burger. Ask the bar whether it is screening the fixture you want.', source: beer, duration: 65, vibe: 'Lively', interests: ['sport', 'night'], tags: ['Sports & matches', 'Social spots'], link: instagram('duff_bar') },
  { id: 'hops', name: 'Hops Bar Tirana', area: 'Liceu Artistik', address: 'Rruga e Elbasanit', kind: 'Beer bar', summary: 'Compare Belgian beers and Albanian craft options across from the arts high school.', source: beer, duration: 50, vibe: 'Social', interests: ['night', 'local'], tags: ['Social spots'], link: instagram('hopsbartirana') },
  { id: 'illyrian-saloon', name: 'Illyrian Saloon', area: 'Blloku', address: 'Rruga Perlat Rexhepi', kind: 'Pub', summary: 'Try a local or imported bottled beer near Mother Teresa Square.', source: beer, duration: 50, vibe: 'Social', interests: ['night', 'local'], tags: ['Social spots'], link: instagram('illyriansaloon') },
  { id: 'meduza', name: 'Meduza Irish Pub', area: 'Near the Pyramid', address: 'Rruga Mustafa Matohiti', kind: 'Irish pub', summary: 'Meet for a pint in a wood-lined pub and check whether there is live music on your date.', source: beer, duration: 55, vibe: 'Social', interests: ['night', 'live'], tags: ['Live music', 'Social spots'], link: instagram('meduzairishpub') },
  { id: 'new-irish-pub', name: 'New Irish Pub', area: 'Blloku', address: 'Rruga Pjetër Bogdani 36/1', kind: 'Irish pub', summary: 'Meet friends in the beer garden or check the pub’s football and karaoke listings.', source: beer, duration: 60, vibe: 'Lively', interests: ['night', 'sport', 'live'], tags: ['Sports & matches', 'Social spots'], link: { label: 'Check event', url: 'https://newirishpub.al/' } },
  { id: 'nza', name: 'N’Zá Bar', area: 'Lana River', address: 'Bulevardi Gjergj Fishta', kind: 'Bar & bistro', summary: 'Pick a bistro where cocktail drinkers and beer drinkers can share a table.', source: beer, duration: 50, vibe: 'Social', interests: ['night', 'food'], tags: ['Social spots'], link: instagram('nzabartirana') },
  { id: 'opings', name: 'Oping’s Cocktails & Beer', area: 'Tirana Castle', address: 'Rruga Murat Toptani', kind: 'Cocktail & beer bar', summary: 'Take a drink break inside the castle walls and ask what is currently on tap.', source: beer, duration: 45, vibe: 'Social', interests: ['night', 'food'], tags: ['Social spots'], link: instagram('_opings') },
  { id: 'si-dielli', name: 'Si Dielli', area: 'Pazari i Ri', address: 'Avni Rustemi Square', kind: 'Beer bar', summary: 'Stop opposite the market and ask which beers from the Albanian brewery Birra Puka are available.', source: beer, duration: 45, vibe: 'Social', interests: ['night', 'local', 'hidden'], tags: ['Social spots'], link: instagram('barsidielli') },
  { id: 'pans-taproom', name: 'The Taproom by Pan’s Microbrewery', area: 'Komuna e Parisit', address: 'Rruga Komuna e Parisit 2', kind: 'Craft beer taproom', summary: 'Compare beer styles from one Albanian brewery at the former Dinamo Factory.', source: beer, duration: 55, vibe: 'Social', interests: ['night', 'local', 'hidden'], tags: ['Social spots'], link: instagram('taproombypans') },
  { id: 'birrari-ke-tori', name: 'Birrari Ke Tori', area: 'Blloku', address: 'Rruga Vaso Pasha', kind: 'Beer hall', summary: 'Pair a local beer with qofte or grilled meat in Blloku.', source: beer, duration: 55, vibe: 'Social', interests: ['night', 'local', 'food'], tags: ['Albanian food', 'Social spots'] },
  { id: 'albar', name: 'AlBar Taproom', area: 'Myslym Shyri', address: 'Rruga Myslym Shyri', kind: 'Craft beer taproom', summary: 'Sample beers from several Albanian producers and ask the staff about the current selection.', source: beer, duration: 50, vibe: 'Social', interests: ['night', 'local', 'hidden'], tags: ['Social spots'], link: instagram('albar_taproom') },
]

const groups = { sights, food, nightlife } satisfies Record<TiranaPlace['category'], Entry[]>
const fallback: Record<TiranaPlace['category'], { asset: string; photo: TiranaPlace['photo'] }> = {
  sights: { asset: 'hero', photo: { file: 'Tirana Cityscape.jpg', author: 'BBB2021', license: 'BY-SA 4.0', caption: 'Tirana seen from the Pyramid', contextual: true } },
  food: { asset: 'mullixhiu', photo: { file: 'Albanian Byrek.jpg', author: 'BlerimBalaj', license: 'BY-SA 3.0', caption: 'Albanian byrek', contextual: true } },
  nightlife: { asset: 'city-centre-at-night', photo: { file: 'Tiranë, Albania at night, 2 January 2023 - Wide Street.jpg',
    author: 'Sharon Hahn Darlin', license: 'BY 2.0', caption: 'Central Tirana after dark', contextual: true } },
}
const coffeePhoto = { asset: 'context-coffee', photo: { file: 'Capuccino.jpg', author: 'Alex1011', license: 'BY-SA 3.0', caption: 'A cappuccino', contextual: true } } satisfies typeof fallback.food

export const expandedPlaces = Object.entries(groups).flatMap(([category, entries]) => entries.map((entry): TiranaPlace => {
  const type = category as TiranaPlace['category']
  const [label, url] = entry.source
  const photo = locationMedia[entry.id]?.photo
  const illustration = entry.kind.startsWith('Café') ? coffeePhoto : fallback[type]
  return {
    id: entry.id, category: type, name: entry.name, area: entry.area, address: entry.address,
    description: entry.summary, kind: entry.kind, checkedOn: verifiedOn, coordinates: locationMedia[entry.id]?.coordinates,
    placeId: locationMedia[entry.id]?.placeId,
    photo: photo ?? illustration.photo, photoAsset: photo ? entry.id : illustration.asset,
    venuePhotos: entry.link?.label === 'Venue website' ? entry.link.url : undefined,
    prices: entry.prices ?? [{ label: entry.free ? 'Public outdoor visit' : type === 'sights' ? 'Admission' : type === 'food' ? 'Food and drinks' : 'Entry and drinks',
      unit: 'person', rate: entry.free ? { kind: 'fixed', amount: 0 } : { kind: 'unknown' }, forPlan: true,
      source: url, checkedOn: verifiedOn, confirmUrl: entry.link?.url,
      note: entry.free ? 'Any separately ticketed activity or purchases are extra.' : undefined }],
    hours: entry.hours,
    hoursNote: entry.free ? 'Public outdoor visit. Shops, events and facilities can keep separate hours.' : undefined,
    facts: [['Visit time', 'Allow around ' + entry.duration + ' min (estimate).'], ...(entry.tip ? [['Practical tip', entry.tip, url] as TiranaPlace['facts'][number]] : [])],
    actions: [entry.link ?? { label: 'Visitor info', url }], sources: [{ label, url }],
    activity: { tags: entry.tags, vibe: entry.vibe, duration: entry.duration, exterior: entry.free, walk: entry.walking },
    recommendation: { interests: entry.interests, pace: entry.vibe === 'Lively' ? 'Energetic' : entry.vibe === 'Quiet' ? 'Chill' : 'Balanced',
      highlight: entry.summary },
  }
}))
