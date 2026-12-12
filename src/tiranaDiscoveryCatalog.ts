import type { PlacePrice, TiranaPlace } from './tiranaCatalog.ts'
import { cityResearchEntries } from './tiranaCityResearch.ts'

export type Discovery = Pick<TiranaPlace, 'id' | 'name' | 'area' | 'address' | 'kind' | 'description' | 'activity' | 'hours' | 'hoursNote' |
  'experience' | 'searchTerms' | 'coordinates' | 'arrivalQuery' | 'seasonMonths' | 'groupSize' | 'gallery' | 'photoAsset'> & {
  activity: NonNullable<TiranaPlace['activity']>
  photo?: TiranaPlace['photo']
  interests: NonNullable<TiranaPlace['recommendation']>['interests']
  source: [label: string, url: string]
  tip: string
  action?: TiranaPlace['actions'][number]
  category?: TiranaPlace['category']
  publishedDuration?: boolean
  prices?: PlacePrice[]
}

const checkedOn = '2026-12-11'
const tourism = (path: string): Discovery['source'] => ['Visit Tirana', 'https://www.visit-tirana.com/locations/' + path + '/']
const agency = (path: string): Discovery['source'] => ['National Tourism Agency', 'https://akt.gov.al/en/' + path + '/']
const quote = (url: string): TiranaPlace['actions'][number] => ({ label: 'Book', url })
const programme = (url: string): TiranaPlace['actions'][number] => ({ label: 'Check event', url })
const daily = (opens: number, closes: number, label: string, source: string) => [{ days: [0, 1, 2, 3, 4, 5, 6], opens, closes, label, source }]
const zipline = 'https://www.zipline.al/zipline'
const karting = 'https://arenakartingalbania.com/contact-us/'
const escape = 'https://tiranaescaperoom.com/'
const escapePrices = escape + 'pricing'
const cooking = 'https://tiranacookingclass.com/tour/tirana-cooking-class/'
const toptani = 'https://toptani.com.al/en/'
const dajtiHours = 'https://dajtiekspres.com/rates-and-opening-hours/'

const entries: Discovery[] = [
  {
    id: 'dajti-adventure', name: 'Dajti Adventure Park', area: 'Mount Dajti', address: 'Upper Dajti Ekspres station, Mount Dajti',
    kind: 'High ropes & zip lines', experience: true, coordinates: [19.91023, 41.36513], arrivalQuery: 'Dajti Adventure Park, Upper Dajti Ekspres station, Tirana',
    description: 'Cross suspended bridges and rope obstacles among the trees on Mount Dajti, then step out for a view across Tirana.',
    source: ['Dajti Ekspres', 'https://dajtiekspres.com/adventure-park/'], activity: { duration: 90, tags: ['Nature', 'Kids’ activities', 'Photography'], vibe: 'Lively' },
    interests: ['hiking', 'mountain', 'family', 'photo'], searchTerms: ['rope course', 'tree climbing', 'zipline'],
    seasonMonths: [5, 6, 7, 8, 9, 10],
    tip: 'Courses are available for ages 5 and up. Check which course suits your group and confirm the last cable car for the ride back.',
    hoursNote: 'The operator currently lists the park as closed. Visit Tirana describes a May–October season. Check reopening dates and ticket inclusions before travelling.',
    action: { label: 'Visitor info', url: dajtiHours },
  },
  {
    id: 'paintball-zone-mezez', name: 'Paintball Zone Mëzez', area: 'Mëzez', address: 'Rruga 7 Nëntori, next to Top Channel',
    kind: 'Outdoor team game', experience: true, coordinates: [19.76353, 41.3408],
    description: 'Get friends together for a paintball session at a venue with two outdoor fields west of Tirana.',
    source: ['Paintball Zone Mëzez', 'https://paintballzonemezez.com/'], action: quote('https://paintballzonemezez.com/?page_id=258'),
    activity: { duration: 90, tags: ['Sports & matches', 'Social spots'], vibe: 'Lively' }, interests: ['sport', 'local'], searchTerms: ['paint ball', 'team building', 'group activity'],
    tip: 'The venue lists masks, clothing and free parking. Book as a group and confirm what is included and what supervision rules apply to children.',
    hoursNote: 'Confirm your session, group size and package directly with the venue.',
  },
  {
    id: 'petrela-zipline', name: 'Zipline Albania', area: 'Petrelë', address: 'Zipline Albania launch, Rruga e Petrelës',
    kind: 'Valley zip line', experience: true, coordinates: [19.85885, 41.25812], description: 'Glide over the Erzen valley near Petrelë for an open view of the hills and river.',
    source: ['Zipline Albania', zipline], action: quote('https://www.zipline.al/book'),
    activity: { duration: 55, tags: ['Nature', 'Photography', 'Social spots'], vibe: 'Lively' }, interests: ['hiking', 'mountain', 'photo'],
    searchTerms: ['zip line', 'ziplining', 'outdoor adventure'],
    tip: 'Confirm the current rider limits, weather conditions and how you get back to your vehicle. The visit estimate includes time on site.',
    hours: daily(570, 990, 'Daily 09:30–16:30 · weather dependent', zipline),
  },
  {
    id: 'petrela-quads', name: 'Petrelë Quad Tours', area: 'Petrelë', address: 'Zipline Albania, Petrelë',
    kind: 'Guided quad ride', experience: true, description: 'Take a guided quad ride on the tracks around Petrelë and through the Erzen valley.',
    source: ['Zipline Albania Quads', 'https://www.zipline.al/quads'], action: quote('https://www.zipline.al/book'),
    activity: { duration: 90, tags: ['Nature', 'Social spots'], vibe: 'Lively' }, interests: ['hiking', 'mountain', 'local'],
    searchTerms: ['atv', 'off road', 'quad bike'], tip: 'Choose a tour length and confirm the meeting point, licence requirements and passenger rules when booking.',
  },
  {
    id: 'arena-karting', name: 'Arena Karting Albania', area: 'Pjezë · west of Tirana', address: 'Tiranë–Plepa road, km 20, Pjezë',
    coordinates: [19.5553, 41.3117], arrivalQuery: 'Arena Karting Albania, 8H64+H2F Pjezë, Albania',
    kind: 'Two-level go-kart track', experience: true, description: 'Race electric karts with friends on an indoor, two-level circuit in Pjezë.',
    source: ['Arena Karting Albania', karting], action: quote(karting), searchTerms: ['go kart', 'gokart', 'racing'],
    activity: { duration: 60, tags: ['Sports & matches', 'Social spots'], vibe: 'Lively' }, interests: ['sport', 'local'],
    tip: 'Ask about available kart classes, rider age or height rules, and group rates. Allow time for the drive out of town.',
    hours: daily(540, 1440, 'Daily 09:00–00:00 · check track availability', karting),
  },
  {
    id: 'tirana-escape-room', name: 'Tirana Escape Room', area: 'Dervish Hatixhe', address: 'Rruga Dervish Hatixhe',
    kind: 'Indoor puzzles', experience: true, groupSize: [2, 6], description: 'Solve puzzles together in a one-hour themed room, with a spy thriller and an art-gallery heist among the choices.',
    source: ['Tirana Escape Room', escape], action: quote(escape + 'booking'), publishedDuration: true,
    activity: { duration: 60, tags: ['Social spots', 'Kids’ activities'], vibe: 'Social' }, interests: ['local', 'family', 'hidden'],
    tip: 'The themed rooms take 2–6 players. Choose Albanian or English when booking and ask about age guidance for your room.',
    prices: [{ label: 'English-language escape room', unit: 'group', rate: { kind: 'range', amount: 3000, upper: 8000 },
      checkedOn, source: escapePrices, confirmUrl: escapePrices, forPlan: true, note: 'Total for one group of 2–6. Price varies with game and group size.' }],
  },
  {
    id: 'the-floor-is-lava', name: 'The Floor Is Lava', area: 'Dervish Hatixhe', address: 'Tirana Escape Room, Rruga Dervish Hatixhe',
    kind: 'Interactive arcade game', experience: true, groupSize: [2, 4], arrivalQuery: 'Tirana Escape Room, Rruga Dervish Hatixhe, Tirana',
    description: 'Jump between illuminated tiles in a timed, interactive floor game for small teams.',
    source: ['Tirana Escape Room', escape], action: quote(escape + 'booking'), publishedDuration: true,
    activity: { duration: 35, tags: ['Kids’ activities', 'Social spots', 'Sports & matches'], vibe: 'Lively' }, interests: ['family', 'sport', 'local'],
    tip: 'One session accommodates 2–4 players. Ask the venue about suitable footwear or dividing a larger group into sessions.',
    prices: [{ label: 'Interactive floor game', unit: 'group', rate: { kind: 'range', amount: 2000, upper: 4000 },
      checkedOn, source: escapePrices, confirmUrl: escapePrices, forPlan: true, note: 'Total per group. The published prices depend on the number of players.' }],
  },
  {
    id: 'albaniannight', name: 'Albanian Night', area: 'Rruga e Kavajës', address: 'Millenium Business Center, Rruga e Kavajës',
    kind: 'Folk music, dance & dinner', experience: true, category: 'nightlife',
    description: 'Spend an evening with live Albanian folk music, traditional dance and the option to stay for a regional dinner.',
    source: ['Albanian Night', 'https://albaniannight.com/faq/'], action: programme('https://albaniannight.com/'),
    activity: { duration: 150, tags: ['Culture & history', 'Live music', 'Albanian food'], vibe: 'Lively' }, interests: ['local', 'food', 'live', 'culture'],
    tip: 'Choose show-only or show with dinner and confirm the actual start time through the booking calendar.',
  },
  {
    id: 'tirana-cooking-class', name: 'Tirana Cooking Class', area: 'Tirana', address: 'Use the meeting details in your booking',
    kind: 'Hands-on cooking', experience: true, category: 'food', arrivalQuery: 'Tirana Cooking Class, Tirana',
    description: 'Cook Albanian dishes with a host, learn what goes into them and sit down for the meal you’ve prepared.',
    source: ['Tirana Cooking Class', cooking], action: quote(cooking), publishedDuration: true,
    activity: { duration: 240, tags: ['Albanian food', 'Social spots', 'Culture & history'], vibe: 'Social' }, interests: ['food', 'local', 'culture'],
    tip: 'The operator publishes a four-hour class from €40. Check the selected date, dietary needs and meeting instructions in your booking.',
  },
  {
    id: 'tirana-by-bike', name: 'Tirana by Bike', area: 'Central Tirana', address: 'Rruga Bardhok Biba',
    kind: 'Guided city bike ride', experience: true, description: 'Explore central Tirana on a guided ride, with breaks for landmarks and stories about the city.',
    source: ['Tirana by bike', 'https://www.tiranabybike.com/tours/'], action: quote('https://www.tiranabybike.com/tours/'),
    activity: { duration: 120, tags: ['Culture & history', 'Sports & matches', 'Photography'], vibe: 'Social' },
    interests: ['culture', 'local', 'sport', 'photo'], publishedDuration: true,
    tip: 'The standard city ride takes two hours and includes a bike, helmet and guide. Ask about bike sizing and the e-bike option.',
  },
  {
    id: 'classic-tirana-walk', name: 'Classic Tirana Walking Tour', area: 'City centre', address: 'Ask the operator for the meeting point',
    kind: 'Guided walking tour', experience: true, arrivalQuery: 'Skanderbeg Square, Tirana',
    description: 'Follow a local guide through the capital’s centre for a closer look at its landmarks and recent history.',
    source: tourism('classic-walking-tour-in-tirana'), action: quote(tourism('classic-walking-tour-in-tirana')[1]),
    activity: { duration: 210, tags: ['Culture & history', 'Photography'], vibe: 'Quiet' }, interests: ['culture', 'photo', 'local'],
    tip: 'Visit Tirana lists 3–4 hours for the tour. Confirm the meeting point and tell the guide if your group needs a shorter route or breaks.',
  },
  {
    id: 'bovilla-group-tour', name: 'Bovilla Lake & Gamti Viewpoint', area: 'Bovillë · outside Tirana', address: 'Transport from Tirana by arrangement',
    kind: 'Guided reservoir hike', experience: true, arrivalQuery: 'Bovilla Lake, Albania',
    description: 'Walk above Bovilla’s reservoir for a sweeping view of the water, rock faces and surrounding hills.',
    source: tourism('visit-bovilla-group-tour'), action: quote(tourism('visit-bovilla-group-tour')[1]),
    activity: { duration: 300, tags: ['Nature', 'Photography'], vibe: 'Lively' }, interests: ['hiking', 'mountain', 'photo'],
    tip: 'The operator lists a 1.95 km return hike with around 160 m of elevation gain. Confirm pickup and trail conditions before booking.',
  },
  {
    id: 'pellumbas-cave', name: 'Cave of Pëllumbas', area: 'Pëllumbas · outside Tirana', address: 'Shpella e Pëllumbasit trail, Pëllumbas',
    kind: 'Hike & cave', experience: true, arrivalQuery: 'Pëllumbas village, Tirana County, Albania',
    description: 'Hike from the village to the cave above the Erzen gorge, with rocky stretches and open valley views.',
    source: agency('Cave-of-Pelumbas-tour-in-Tirana'), activity: { duration: 160, tags: ['Nature', 'Photography'], vibe: 'Lively' },
    interests: ['hiking', 'mountain', 'villages', 'photo'], searchTerms: ['cave of pellumbas', 'black cave', 'trail'],
    tip: 'Wear walking shoes with grip and bring a headlamp if entering the cave. Ask about trail conditions, a guide and cave access before you go.',
  },
  {
    id: 'dajti-mini-golf', name: 'Dajti Mini Golf', area: 'Mount Dajti', address: 'Upper Dajti Ekspres station',
    kind: 'Outdoor mini golf', experience: true,
    description: 'Play a round of mini golf in the open air at the top of the Dajti cable car.',
    source: ['Dajti Ekspres', 'https://dajtiekspres.com/mini-golf/'], activity: { duration: 60, tags: ['Kids’ activities', 'Sports & matches', 'Nature'], vibe: 'Social' },
    interests: ['family', 'sport', 'mountain'], searchTerms: ['minigolf', 'miniature golf'],
    tip: 'Ask about a cable-car and mini-golf combination ticket at the lower station. Allow time for the return cable car.',
    hoursNote: 'Tuesday is normally a day off for the cable car. Check the operator’s full opening times before travelling.',
    action: { label: 'Visitor info', url: dajtiHours },
  },
  {
    id: 'reja-cloud', name: 'Reja · The Cloud', area: 'City centre', address: 'Bulevardi Dëshmorët e Kombit, National Gallery forecourt',
    kind: 'Public installation', coordinates: [19.81901, 41.32538], description: 'See the pavilion of white steel frames designed by Sou Fujimoto and photograph it from the boulevard.',
    source: agency('atraksionet/reja-cloud-instalacion'), activity: { duration: 20, tags: ['Photography', 'Culture & history'], vibe: 'Quiet' },
    interests: ['photo', 'culture', 'hidden'], tip: 'Allow a short stop to see the exterior. Check separately for scheduled public events.',
  },
  {
    id: 'national-archaeological-museum', name: 'National Archaeological Museum', area: 'Mother Teresa Square', address: 'Sheshi Nënë Tereza',
    kind: 'Archaeology museum', coordinates: [19.82189, 41.31826],
    description: 'See finds from across Albania, from prehistoric objects to sculpture and material from the Middle Ages.',
    source: agency('muze/National-Museum-of-Archaeology'), activity: { duration: 65, tags: ['Culture & history'], vibe: 'Quiet' },
    interests: ['culture', 'hidden'], tip: 'Confirm opening hours and ticket details before making the museum a fixed stop.',
  },
  {
    id: 'tirana-opera', name: 'National Opera & Ballet Theatre', area: 'Skanderbeg Square', address: 'Palace of Culture, Sheshi Skënderbej',
    kind: 'Opera, ballet & concerts', experience: true, category: 'nightlife',
    description: 'Plan an evening of opera, dance or a concert inside Tirana’s Palace of Culture.',
    coordinates: [19.81933, 41.32842], source: agency('atraksionet/teatri-i-operas-baletit-dhe-ansamblit-popullor-tkobap'),
    action: programme('https://tkob.gov.al/'),
    activity: { duration: 120, tags: ['Culture & history', 'Live music'], vibe: 'Social' }, interests: ['culture', 'live', 'romance'],
    tip: 'Choose a performance from the theatre programme for your date. Ticketing, start time and length depend on the production.',
  },
  {
    id: 'namazgah-mosque', name: 'Namazgah Mosque', area: 'Lana River', address: 'Bulevardi Zhan D’Ark',
    kind: 'Architecture & worship', coordinates: [19.8242, 41.3257], description: 'See the large domed mosque and its four minarets beside the Lana River.',
    source: ['Visit Tirana', 'https://www.visit-tirana.com/things-to-do/monuments-cultural-sites/'],
    activity: { duration: 20, tags: ['Culture & history', 'Photography'], vibe: 'Quiet' }, interests: ['photo', 'culture'],
    tip: 'It is an active place of worship. Ask about visitor hours, prayer times and dress requirements before going inside.',
  },
  {
    id: 'toptani-shopping', name: 'Toptani Shopping Center', area: 'City centre', address: 'Rruga Abdi Toptani',
    kind: 'Shopping & café stop', description: 'Browse shops near Tirana Castle and take a café break before heading back to the centre.',
    coordinates: [19.82226, 41.32718], source: ['Toptani', toptani], activity: { duration: 60, tags: ['Shopping', 'Social spots'], vibe: 'Social' },
    photoAsset: 'toptani-shopping', photo: { file: 'Toptani Shopping Center.jpg', author: 'Ivan Ruggiero (Wikimedia)', license: 'BY-SA 4.0', caption: 'The exterior of Toptani Shopping Center in Tirana' },
    interests: ['shopping', 'local'], tip: 'Check individual shops and restaurants for their own hours.',
  },
  {
    id: 'uka-farm', name: 'Uka Farm', area: 'Laknas', address: 'Uka Farm, Laknas',
    kind: 'Vineyard & farm restaurant', experience: true, category: 'food',
    description: 'Book lunch at a family farm and ask about wines made from local Albanian grapes.',
    source: ['Uka Farm', 'https://ukafarm.com/'], action: quote('https://ukafarm.com/'), activity: { duration: 105, tags: ['Albanian food', 'Nature'], vibe: 'Quiet' },
    interests: ['food', 'farms', 'rural'], tip: 'Ask about seasonal dishes and book ahead if you want a winery visit as part of lunch.',
  },
  {
    id: 'kazerma-cerenit', name: 'Kazerma e Cerenit', area: 'Surrel', address: 'Rruga e Rexhekrit, Surrel', coordinates: [19.89337, 41.32369],
    kind: 'Agritourism restaurant', category: 'food', description: 'Come for an Albanian meal at a former military site converted into a farm restaurant in the hills.',
    source: ['Municipality of Tirana', 'https://tirana.al/pika-interesi/kazerma-e-cerenit'], action: quote('https://kazermacerenit.al/'),
    activity: { duration: 105, tags: ['Albanian food', 'Culture & history', 'Nature'], vibe: 'Social' }, interests: ['food', 'farms', 'culture'],
    tip: 'Reserve a table and ask whether the converted tunnels or wine facilities are open to visitors.',
  },
  {
    id: 'nari-lunder', name: 'Nari Lundër', area: 'Lundër', address: 'Nari Lundër, Lundër', coordinates: [19.86688, 41.2882],
    kind: 'Hillside farm restaurant', category: 'food', description: 'Have a leisurely meal at a family-run farm and restaurant in the hills above Tirana.',
    source: ['Nari Lundër', 'https://narilunder.al/en/'], action: quote('https://narilunder.al/en/'),
    activity: { duration: 85, tags: ['Albanian food', 'Nature', 'Quiet walks'], vibe: 'Quiet' }, interests: ['food', 'farms', 'rural', 'relaxing'],
    tip: 'Call ahead for seating, dietary requests and the current menu.',
  },
  {
    id: 'ballkoni-dajtit', name: 'Ballkoni Dajtit', area: 'Mount Dajti', address: 'Upper Dajti Ekspres station',
    kind: 'Mountain-view restaurant', category: 'food', description: 'Take a table above Tirana at the panoramic restaurant beside the cable-car station.',
    source: ['Dajti Ekspres', 'https://dajtiekspres.com/facilities/restaurant-ballkoni-dajtit/'],
    activity: { duration: 85, tags: ['Albanian food', 'Photography', 'Nature'], vibe: 'Quiet' },
    interests: ['food', 'mountain', 'photo', 'romance'], tip: 'Allow time for the cable car separately and check the last departure before sitting down.',
  },
  {
    id: 'dajti-paradise', name: 'Dajti Paradise Restaurant', area: 'Mount Dajti', address: 'Rruga e Dajtit',
    kind: 'Mountain resort restaurant', category: 'food', description: 'Make a lunch stop at a mountain resort for a slower afternoon in Dajti National Park.',
    source: ['Dajti Paradise', 'https://dajtiparadise.al/restaurants/'], action: quote('https://dajtiparadise.al/restaurants/'),
    activity: { duration: 85, tags: ['Albanian food', 'Nature', 'Quiet walks'], vibe: 'Quiet' }, interests: ['food', 'mountain', 'relaxing'],
    tip: 'Check road access, table availability and whether the terrace is open.',
  },
]

export const discoveryPlaces = [...entries, ...cityResearchEntries].map(({ source: [label, url], action, tip, publishedDuration, interests, prices, ...entry }): TiranaPlace => {
  const category = entry.category ?? 'sights'
  const { duration, vibe } = entry.activity
  return {
    ...entry, category, checkedOn,
    photoAsset: entry.photoAsset ?? 'hero',
    photo: entry.photo ?? { file: 'Tirana Cityscape.jpg', author: 'BBB2021', license: 'BY-SA 4.0', caption: 'Tirana seen from the Pyramid', contextual: true },
    facts: [['Visit time', publishedDuration ? duration + ' min' : 'Allow around ' + duration + ' min (estimate).', publishedDuration ? url : undefined],
      ['Before you go', tip, url]],
    actions: [action ?? { label: 'Visitor info', url }], sources: [{ label, url }],
    prices: prices ?? [{ label: entry.experience ? 'Activity or ticket' : category === 'food' ? 'Food and drinks' : 'Entry', unit: 'person',
      rate: { kind: 'unknown' }, source: url, checkedOn, forPlan: true, confirmUrl: action?.url }],
    recommendation: { interests, pace: vibe === 'Lively' ? 'Energetic' : vibe === 'Quiet' ? 'Chill' : 'Balanced', highlight: entry.description },
  }
})
