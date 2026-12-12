import type { Discovery } from './tiranaDiscoveryCatalog.ts'

const checkedOn = '2026-12-11'
const city = (path: string): Discovery['source'] => ['Municipality of Tirana', 'https://tirana.al/' + path]
const visit = (path: string): Discovery['source'] => ['Visit Tirana', 'https://www.visit-tirana.com/locations/' + path + '/']
const tourism = (path: string): Discovery['source'] => ['National Tourism Agency', 'https://akt.gov.al/en/' + path + '/']
const ruins = ['Culture & history', 'Nature', 'Photography'] satisfies Discovery['activity']['tags']
const art = ['Culture & history', 'Photography'] satisfies Discovery['activity']['tags']
const play = ['Sports & matches', 'Social spots'] satisfies Discovery['activity']['tags']
const food = ['Albanian food', 'Nature', 'Quiet walks'] satisfies Discovery['activity']['tags']
const drinks = ['Social spots', 'Photography'] satisfies Discovery['activity']['tags']
const kadare = city('en/points-of-interest/museums/house-studio-kadare-8040')
const qtu = 'https://www.qtu.al/'
const xheko = 'https://xheko-imperial.com/dining/xheko-rooftop-restaurant/'
const crown = 'https://thecrowntirana.com/?page_id=109'
const latitude = 'https://www.latitudeair.net/al/info/locations/tirana/index.html'
const padel = 'https://albaniapadel.com/en/'
const teg = 'https://www.teg.al/'

export const cityResearchEntries: Discovery[] = [
  {
    id: 'latitude-tirana', name: 'Latitude Tirana', area: 'New Ring Road', address: 'Mbikalimi i Unazës së Re',
    kind: 'Indoor trampoline & climbing park', experience: true,
    description: 'Bounce across the indoor trampoline arena, climb or try the obstacle zone. Younger children have a separate area.',
    source: ['Latitude Tirana', latitude], action: { label: 'Book', url: latitude },
    activity: { duration: 75, tags: [...play, 'Kids’ activities'], vibe: 'Lively' }, interests: ['family', 'sport', 'local'],
    tip: 'Sessions begin hourly. Arrive ahead of your timeslot, bring suitable trainers for climbing and confirm any age or height rules.',
  },
  {
    id: 'albania-padel', name: 'Albania Padel Group', area: 'Stërmas', address: 'Drrugë Rurale 1, Stërmas',
    kind: 'Padel courts', experience: true, description: 'Reserve a court for doubles padel in the hills south of Tirana.',
    source: ['Albania Padel Group', padel], action: { label: 'Book', url: 'https://albaniapadel.com/contact-us/' },
    activity: { duration: 75, tags: play, vibe: 'Social' }, interests: ['sport', 'local'],
    tip: 'Ask about visitor bookings, racket hire and court availability. The operator describes hourly court rental.',
  },
  {
    id: 'bo-bowling', name: 'Bo Bowling', area: 'QTU · Kashar', address: 'QTU, Tiranë–Durrës Highway km 6', coordinates: [19.74917, 41.3541],
    kind: 'Indoor bowling', experience: true, description: 'Play a game of ten-pin bowling with friends or family inside the QTU shopping centre.',
    source: ['QTU venue directory', qtu], action: { label: 'Visitor info', url: qtu },
    activity: { duration: 65, tags: [...play, 'Kids’ activities'], vibe: 'Lively' }, interests: ['family', 'sport', 'local'],
    tip: 'Ask about lane reservations, group fees and shoe sizes before travelling. The centre publishes the operator’s regular hours.',
    hours: [{ days: [0, 1, 2, 3, 4, 5, 6], opens: 600, closes: 1440, label: 'Daily 10:00–00:00', source: qtu }],
  },
  {
    id: 'cineplexx-teg', name: 'Cineplexx TEG', area: 'Lundër', address: 'Tirana East Gate, Tiranë–Elbasan highway',
    kind: 'Indoor cinema', experience: true, coordinates: [19.85803, 41.2835],
    description: 'Catch a film at the Tirana East Gate multiplex for a rainy afternoon or an evening indoors.',
    source: city('pika-interesi/cineplexx-albania'), action: { label: 'Check event', url: 'https://www.cineplexx.al/' },
    activity: { duration: 125, tags: ['Kids’ activities', 'Social spots'], vibe: 'Quiet' }, interests: ['family', 'local', 'relaxing'],
    tip: 'Check the programme for your date, the film’s runtime, original audio, subtitles and age rating.',
  },
  {
    id: 'farka-lake', name: 'Farkë Lake', area: 'Farkë', address: 'Liqeni i Farkës, Tirana',
    kind: 'Lakeside walking & cycling', experience: true, description: 'Walk or ride along the lakeshore southeast of the centre, with open views towards the surrounding hills.',
    source: tourism('itineraries/2-day-tour-in-Tirana-2'), activity: { duration: 60, tags: ['Nature', 'Quiet walks', 'Photography'], vibe: 'Quiet', walk: 40, exterior: true },
    interests: ['relaxing', 'photo', 'family'], tip: 'Choose a short out-and-back section. Check your entrance and path conditions after rain.',
  },
  {
    id: 'shengjergj-waterfall', name: 'Shëngjergj Waterfall', area: 'Shëngjergj', address: 'Signed waterfall trail near Shëngjin village',
    kind: 'Waterfall walk', experience: true, description: 'Follow the marked mountain path to a waterfall that runs through reddish rock above the Erzen valley.',
    source: visit('shengjergji-waterfall-in-tirana'), activity: { duration: 75, tags: ruins, vibe: 'Quiet', walk: 45 },
    interests: ['hiking', 'photo', 'mountain'], tip: 'Visit Tirana recommends spring and autumn. Ask locally about rainfall, trail condition and the best place to leave your vehicle.',
  },
  {
    id: 'preza-castle', name: 'Prezë Castle', area: 'Prezë', address: 'Kalaja e Prezës, Prezë',
    kind: 'Hilltop fortress', description: 'Look across the Tirana plain from the hilltop castle and its stone towers.',
    source: visit('preza-castle'), activity: { duration: 45, tags: ruins, vibe: 'Quiet', walk: 20 },
    interests: ['culture', 'photo', 'villages'], tip: 'Confirm access to the walking areas and any facilities before driving up.',
  },
  {
    id: 'ndroq-fortress', name: 'Ndroq Castle Ruins', area: 'Ndroq', address: 'Kalaja e Ndroqit, Ndroq',
    kind: 'Hill walk & ruins', experience: true, description: 'Climb above the Erzen valley to the remains of a hilltop defensive site west of Tirana.',
    source: visit('ndroqi-castle'), activity: { duration: 90, tags: ruins, vibe: 'Quiet', walk: 65 },
    interests: ['hiking', 'culture', 'photo'], tip: 'Allow time for the uphill approach and ask locally about trail access.',
  },
  {
    id: 'dorez-fortress', name: 'Dorëz Castle Ruins', area: 'Dorëz · Pezë hills', address: 'Dorëz village, southwest of Tirana',
    kind: 'Archaeological ridge hike', experience: true, description: 'Seek out remnants of an ancient fort on a rocky ridge overlooking the valleys of the Erzen and Pezë rivers.',
    source: visit('dorezi-castle-ruins'), activity: { duration: 135, tags: ruins, vibe: 'Quiet', walk: 100 },
    interests: ['hiking', 'culture', 'hidden'], tip: 'Arrange local guidance and confirm the access route. The visit estimate includes the ridge walk.',
  },
  {
    id: 'dajti-castle-ruins', name: 'Dajti Castle Ruins', area: 'Mount Dajti', address: 'Dajti National Park',
    kind: 'Mountain ruins & hike', experience: true, description: 'Explore the remains of a late-antique fort on the Dajti slopes, with views on a clear day.',
    source: visit('dajti-castle-ruins-tirana'), activity: { duration: 165, tags: ruins, vibe: 'Quiet', walk: 120 },
    interests: ['hiking', 'mountain', 'culture'], tip: 'Confirm the trailhead, difficulty, daylight and return transport before heading onto the mountain.',
  },
  {
    id: 'kadare-agolli-house', name: 'Studio Kadare & Agolli House', area: 'Rruga e Dibrës', address: 'Rruga e Dibrës, Pll. 85, entrance 1, floor 3',
    kind: 'Literary house museum', experience: true,
    description: 'Visit the former apartments of writers Ismail Kadare and Dritëro Agolli and see where their books took shape.',
    source: kadare, activity: { duration: 55, tags: art, vibe: 'Quiet', walk: 10 }, interests: ['culture', 'hidden', 'local'],
    tip: 'The rooms are on the third and fourth floors. Ask about lift access and whether you qualify for a reduced ticket.',
    hoursNote: 'Closed Monday. Published hours vary by season. Check the official source for your date.',
    prices: [{ label: 'Individual admission', unit: 'person', rate: { kind: 'fixed', amount: 500 }, source: kadare[1], checkedOn, forPlan: true }],
  },
  {
    id: 'tirana-art-gallery', name: 'Tirana Art Gallery (GAT)', area: 'City centre', address: 'Tirana Art Gallery, Tirana',
    kind: 'Contemporary art gallery', description: 'See changing exhibitions in a municipal gallery that supports young artists and new art forms.',
    source: tourism('attractions/Tirana-Art-Gallery-Gat'), activity: { duration: 45, tags: art, vibe: 'Quiet' },
    interests: ['culture', 'photo'], tip: 'Check which exhibition is installed and confirm entry before setting out.',
  },
  {
    id: 'zeta-gallery', name: 'ZETA Gallery', area: 'Blloku', address: 'Hekla Center, Rruga Abdyl Frashëri',
    kind: 'Independent art gallery', description: 'See installations, photography or other contemporary work in a gallery in Blloku.',
    source: city('pika-interesi/qender-arti-galeri-zeta'), activity: { duration: 35, tags: art, vibe: 'Quiet' },
    interests: ['culture', 'hidden', 'photo'], tip: 'Check the current exhibition calendar before visiting.',
  },
  {
    id: 'cod-tirana', name: 'Center for Openness and Dialogue', area: 'Central boulevard', address: 'Prime Minister’s Office, Bulevardi Dëshmorët e Kombit',
    kind: 'Exhibitions & cultural talks', description: 'Look for exhibitions, talks and public programmes at the cultural centre on Tirana’s main boulevard.',
    source: ['Center for Openness and Dialogue', 'https://cod.al/'], action: { label: 'Check event', url: 'https://cod.al/' },
    activity: { duration: 45, tags: art, vibe: 'Quiet' }, interests: ['culture', 'hidden', 'local'],
    tip: 'Check the programme and building entry arrangements for your selected date.',
  },
  {
    id: 'kapllan-pasha', name: 'Kapllan Pasha’s Tomb', area: 'City centre', address: 'Rruga 28 Nëntori', coordinates: [19.82165, 41.32784],
    kind: 'Ottoman monument', description: 'See the eight-column stone tomb that survives from the cemetery of Tirana’s first mosque.',
    source: visit('kapllan-pashas-tomb'), activity: { duration: 15, tags: art, vibe: 'Quiet', exterior: true, walk: 5 },
    interests: ['culture', 'photo', 'hidden'], tip: 'This is a short exterior stop within walking distance of Skanderbeg Square.',
  },
  {
    id: 'sali-shijaku-villa', name: 'Sali Shijaku’s Villa', area: 'Selvia', address: 'Rruga Vildan Luarasi',
    kind: 'Historic house & artist studio', description: 'See a traditional Tirana house associated with painter Sali Shijaku, with a courtyard and a main hall.',
    source: visit('sali-shijakus-old-villa'), activity: { duration: 40, tags: art, vibe: 'Quiet' },
    interests: ['culture', 'local', 'hidden'], tip: 'Confirm whether the courtyard and main hall are open to visitors.',
  },
  {
    id: 'postbllok-memorial', name: 'Postbllok Memorial', area: 'Blloku', address: 'Bulevardi Dëshmorët e Kombit', coordinates: [19.8201, 41.32095],
    kind: 'Outdoor history memorial', description: 'See how a bunker, remains from the Spaç labour camp and a piece of the Berlin Wall tell the story of isolation.',
    source: visit('postbllok-checkpoint-tirana'), activity: { duration: 20, tags: art, vibe: 'Quiet', exterior: true, walk: 5 },
    interests: ['culture', 'photo'], tip: 'Allow a short visit on the boulevard. The display is outdoors.',
  },
  {
    id: 'fustanella-farm', name: 'Fustanella Farm', area: 'Zaranikë · Petrelë', address: 'Zaranikë, Petrelë',
    kind: 'Farm-to-table restaurant', category: 'food', experience: true,
    description: 'Try a seasonal lunch among the hills below Petrelë Castle, with vegetables from the farm and Balkan dishes.',
    source: ['Agritourism Albania', 'https://agrotourism.gov.al/fustanella-farm/'],
    action: { label: 'Book', url: 'tel:+355694484000' },
    activity: { duration: 90, tags: food, vibe: 'Quiet' }, interests: ['food', 'farms', 'villages'],
    tip: 'Call for a table, the seasonal menu and any dietary needs. The municipality publishes the reservation number.',
  },
  {
    id: 'blerina-farm', name: 'Blerina’s Agritourism', area: 'Laknas', address: 'Rruga Muharrem Bajraktari, Laknas',
    kind: 'Farm restaurant & guesthouse', category: 'food', experience: true,
    description: 'Take the family for a homemade meal at an agritourism farm with a children’s menu and an outdoor setting.',
    source: ['Blerina’s Agritourism', 'https://www.blerinaagritourism.com/'],
    action: { label: 'Book', url: 'mailto:reservation@blerinaagritourism.com' },
    activity: { duration: 85, tags: [...food, 'Kids’ activities'], vibe: 'Quiet' }, interests: ['food', 'family', 'farms'],
    tip: 'Ask about meal availability and which farm areas are open to visitors on your date.',
  },
  {
    id: 'crown-rooftop', name: 'The Crown Rooftop', area: 'Central Tirana', address: '17 Rruga George W. Bush',
    kind: 'Rooftop restaurant & bar', category: 'nightlife', description: 'Reserve a table for a rooftop evening with a bar, sushi and views over central Tirana.',
    source: ['The Crown Tirana', crown], action: { label: 'Book', url: crown },
    activity: { duration: 100, tags: drinks, vibe: 'Social' }, interests: ['romance', 'night', 'food', 'luxury'],
    tip: 'Check the official menu, terrace seating and table availability for your date.',
  },
  {
    id: 'mondial-terrace', name: 'Mondial Terrace', area: 'Rruga e Kavajës', address: 'Hotel Mondial, Rruga Muhamet Gjollesha 90',
    coordinates: [19.80265, 41.32672],
    kind: 'Rooftop lounge', category: 'nightlife', description: 'Choose the sixth-floor terrace for drinks with a wide view over Tirana.',
    source: ['Hotel Mondial', 'https://www.hotelmondial.al/bar_spirit.html'], activity: { duration: 60, tags: drinks, vibe: 'Quiet' },
    interests: ['romance', 'night', 'photo'], tip: 'Confirm terrace hours and visitor access. The pool and lounge can have different conditions.',
  },
  {
    id: 'xheko-rooftop', name: 'Xheko Rooftop Restaurant', area: 'Blloku', address: 'Xheko Imperial, Rruga Ibrahim Rugova', coordinates: [19.81864, 41.3181],
    kind: 'Rooftop sushi restaurant', category: 'food', description: 'Book dinner beneath the rooftop’s glass ceiling, with sushi and tables under the arches.',
    source: ['Xheko Imperial', xheko], action: { label: 'Book', url: xheko },
    activity: { duration: 90, tags: drinks, vibe: 'Social' }, interests: ['food', 'romance', 'luxury'],
    tip: 'Confirm the current menu and which seating areas are open.',
  },
  {
    id: 'tirana-east-gate', name: 'Tirana East Gate', area: 'Lundër', address: 'Tiranë–Elbasan highway', coordinates: [19.8582392, 41.2834096],
    kind: 'Shopping, cafés & cinema', description: 'Browse shops or stop for a meal at this large complex south of central Tirana.',
    source: ['Tirana East Gate', teg], activity: { duration: 75, tags: ['Shopping', 'Social spots', 'Kids’ activities'], vibe: 'Social' },
    interests: ['shopping', 'family'], tip: 'Check cinema times and individual shops separately, and allow time for traffic from central Tirana.',
  },
  {
    id: 'emerald-mall', name: 'Emerald Mall & Residence', area: 'Medrese', address: 'Rruga 5 Maji', coordinates: [19.82638, 41.34191],
    kind: 'Shopping mall', description: 'Explore shops and cafés in the shopping complex on Rruga 5 Maji.',
    source: ['GoTech Emerald Center', 'https://gotech.al/dyqanet-tona/emerald-center/'],
    action: { label: 'Venue website', url: 'https://emerald.ederstudio.com/' },
    activity: { duration: 70, tags: ['Shopping', 'Social spots'], vibe: 'Social' }, interests: ['shopping', 'local'],
    tip: 'Check individual shop hours and parking details before you go.',
    photoAsset: 'emerald-mall', photo: { file: 'Emerald Mall and Residence, Tirana, 2025.jpg', author: 'Bdx', license: 'CC0 1.0', caption: 'Emerald Mall & Residence on Rruga 5 Maji' },
  },
  {
    id: 'qtu-shopping', name: 'QTU Shopping Centre', area: 'Kashar', address: 'Tiranë–Durrës highway, km 6', coordinates: [19.74917, 41.3541],
    kind: 'Shopping & food court', description: 'Browse the mall’s stores and choose a meal or café stop on the west side of Tirana.',
    source: ['QTU', qtu], activity: { duration: 65, tags: ['Shopping', 'Social spots'], vibe: 'Social' },
    interests: ['shopping', 'family'], tip: 'The centre lists retail hours of 09:00–21:00. Bowling and films run on separate schedules.',
  },
  {
    id: 'kantina-enol', name: 'Kantina Enol', area: 'Prezë', address: 'Kantina Enol, Prezë',
    kind: 'Guided wine tasting', category: 'food', experience: true,
    description: 'Book a tasting at a family winery near Prezë. The premium visit includes a vineyard walk and a meal.',
    source: ['Kantina Enol', 'https://kantinaenol.com/degustim/?lang=en'],
    action: { label: 'Book', url: 'https://kantinaenol.com/degustim/?lang=en' },
    activity: { duration: 100, tags: food, vibe: 'Quiet' }, interests: ['food', 'farms', 'rural', 'local'],
    tip: 'The winery publishes packages at €20, €25 and €40 per person. Reserve in advance and confirm the menu and duration for your package.',
  },
  {
    id: 'kantina-shehi', name: 'Kantina Familjare Shehi', area: 'Farkë', address: 'Kantina Familjare Shehi, Farkë',
    kind: 'Family winery tasting', category: 'food', experience: true,
    description: 'Visit a family-run winery in the Farkë hills for a guided tasting.',
    source: ['Kantina Familjare Shehi', 'https://kantinafamiljareshehi.al/en/wine-tasting/'],
    action: { label: 'Book', url: 'https://kantinafamiljareshehi.al/en/wine-tasting/' },
    activity: { duration: 85, tags: food, vibe: 'Quiet' }, interests: ['food', 'farms', 'local'],
    tip: 'Check the tasting times, package price, food pairing and exact arrival instructions with the winery.',
  },
  {
    id: 'villa-ferdinand', name: 'Vila Ferdinand', area: 'Central Tirana', address: 'Vila Ferdinand, Tirana',
    kind: 'Albanian restaurant & garden', category: 'food',
    description: 'Try traditional Albanian dishes in a villa with a shaded garden terrace.',
    source: ['Vila Ferdinand', 'https://vilaferdinand.al/'], action: { label: 'Book', url: 'https://vilaferdinand.al/' },
    activity: { duration: 80, tags: ['Albanian food', 'Quiet walks'], vibe: 'Quiet' }, interests: ['food', 'local', 'romance'],
    tip: 'Ask about outdoor seating and consult the current menu for dietary requirements.',
  },
  {
    id: 'millennium-garden', name: 'Millennium Garden', area: 'Murat Toptani', address: 'Shëtitorja Murat Toptani, beside Millennium Cinema',
    kind: 'Garden terrace & café', category: 'food',
    description: 'Take a long café break or have brunch on the planted terrace beside the cinema.',
    source: ['In Your Pocket', 'https://www.inyourpocket.com/albania/tirana/venues/millennium-garden'],
    activity: { duration: 65, tags: ['Social spots', 'Quiet walks'], vibe: 'Social' }, interests: ['food', 'romance', 'relaxing'],
    tip: 'Confirm terrace seating and opening hours with the venue. The music and pace can vary through the day.',
  },
  {
    id: 'aqua-blue-magic', name: 'Blue Magic Water Aquapark', area: 'Citypark · Kashar', address: 'Next to Citypark, Tiranë–Durrës highway',
    coordinates: [19.6856441, 41.3664182],
    kind: 'Outdoor water park', experience: true,
    description: 'Plan a warm-weather day with water slides and pool areas beside Citypark.',
    source: ['Vorë 360', 'https://vora360.city/entertainment.html'],
    activity: { duration: 180, tags: ['Kids’ activities', 'Sports & matches'], vibe: 'Lively' }, interests: ['family', 'beach', 'sport'],
    tip: 'Confirm the seasonal opening, slide and pool rules, ticket price and entrance before travelling.',
    hoursNote: 'Summer activity. The current season dates and daily hours need confirmation.',
  },
]
