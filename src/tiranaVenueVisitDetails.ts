type VisitDetail = { label: string; description: string; source: string }

function details(source: string, rows: [label: string, description: string][]): VisitDetail[] {
  return rows.map(([label, description]) => ({ label, description, source }))
}

export const venueVisitDetails: Partial<Record<string, VisitDetail[]>> = {
  'new-irish-pub': details('https://newirishpub.al/', [
    ['Seating', 'There is indoor seating and an outdoor area. Ask which section is available when booking.'],
    ['Programme', 'The pub advertises karaoke, comedy and live music. Check the programme for your date.'],
    ['Menu', 'The venue lists vegan burgers, grilled vegetables and salads alongside its pub menu.'],
  ]),
  salt: details('https://salt.al/tirana/', [
    ['Setting', 'The Tirana branch has an open kitchen, sushi bar, indoor dining, a terrace and a separate lounge.'],
    ['Service style', 'The restaurant describes its Mediterranean dishes and sushi as plates to share. It accepts online reservations.'],
    ['Music', 'The venue lists regular late DJ sets on Thursday, Friday and Saturday. Confirm the programme for your date.'],
  ]),
  'sofra-ariut': details('https://sofraeariut.com/our-place/', [
    ['Seating', 'The venue shows several dining rooms with different layouts, along with outdoor space. Ask for the room you prefer when booking.'],
    ['Groups', 'The venue publishes a separate reservations page for arranging a table.'],
  ]),
  'artigiano-vila': details('https://artigiano.al/locations/artigiano-at-vila/', [
    ['Seating', 'The Vila branch has dining rooms in a historic villa and a terrace among trees.'],
    ['Reservations', 'The restaurant provides contact and booking information for this branch on its website.'],
  ]),
  oda: details('https://odagardenrestaurant.eu/', [
    ['Setting', 'Courtyard tables sit among trees and woven shade. Ask about outdoor seating when booking.'],
    ['Service style', 'The venue specialises in a sit-down traditional Albanian meal and publishes its own menu.'],
  ]),
  mullixhiu: details('https://www.mullixhiu.al/menu', [
    ['Service style', 'The menu lists both individual dishes and a tasting menu. Ask what is available for the service you book.'],
  ]),
  'mrizi-tirana': details('https://mrizizanave.site/', [
    ['Setting', 'The Tirana branch shows traditional dishes served at shared tables. The menu can vary with the season.'],
  ]),
  puls: details('https://sphere.al/en/places/puls-house-club-tirana', [
    ['Setting', 'PULS has an indoor dance floor and DJ-led nights. The video shows a past set in the club.'],
    ['Entry and tables', 'Check the programme for the date you want and contact the venue for entry or table arrangements.'],
  ]),
  radio: details('https://radiobar.al/', [
    ['Setting', 'Vintage radios and posters decorate the bar. The venue lists live bands and DJ nights.'],
  ]),
  nouvelle: details('https://nouvellevaguetirana.com/', [
    ['Seating', 'The venue presents different spaces, including an outdoor terrace. Check the current programme before going.'],
  ]),
  opings: details('https://kalajaetiranes.al/opings/', [
    ['Seating', 'The venue shows outdoor tables inside Tirana Castle, under covered areas and beside plants.'],
  ]),
  'bektashi-center': details('https://www.visit-tirana.com/things-to-do/attractions/', [
    ['Visit setting', 'The complex includes a tekke and other buildings. Ask which areas are open when you visit.'],
  ]),
  bunkart1: details('https://bunkart.al/1/slider/new-opening-hours-of-bunkart-1-museum', [
    ['Getting there', 'The museum lists the Center–Porcelan bus from near the Clock Tower. Confirm the current timetable locally.'],
    ['Tours', 'The museum directs visitors to its official channels for ticket and guided-tour details.'],
  ]),
  bazaar: details('https://www.visit-tirana.com/news/why-the-new-bazaar-should-be-your-next-stop-in-tirana/', [
    ['Setting', 'The market pavilion and the restaurants around Avni Rustemi Square offer different stops for browsing or sitting down.'],
  ]),
}
