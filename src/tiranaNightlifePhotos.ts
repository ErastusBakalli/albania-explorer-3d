import { venueAlbum, type VenuePreview } from './tiranaVenuePhotos'

function newIrishPubPhoto(asset: string, file: string, page: string, caption: string): VenuePreview {
  const image = 'https://newirishpub.al/wp-content/uploads/2023/12/' + file
  return {
    asset: 'new-irish-pub-' + asset,
    src: image + '.jpg',
    thumbnail: image + '-300x300.jpg',
    page: 'https://newirishpub.al/' + page,
    author: 'New Irish Pub',
    official: true,
    caption,
  }
}

const beerBarsGuide = 'https://lovealbania.al/best-beer-bars-tirana/'
const beerBarsImages = 'https://lovealbania.al/wp-content/uploads/'
const goTiranaImages = 'https://gotirana.al/assets/img/vendet/'

export const nightlifePreviews: Partial<Record<string, VenuePreview[]>> = {
  puls: [
    ...venueAlbum('puls', 'Sphere', 'https://sphere.al/en/places/puls-house-club-tirana', [
      ['dance-floor', 'https://cdn.sweetspot.al/f/7e4de2f6-c170-44ef-837d-03da174e0a17/sphere-content/dc1f3927-d7e2-4f55-826c-420e21a4b27c/975811b5-ff23-4157-8809-9b36ecac9a8d/975811b5-ff23-4157-8809-9b36ecac9a8d-af8105.webp',
        'A crowded PULS dance floor under red lights'],
    ]),
    ...venueAlbum('puls', 'Go Tirana', 'https://gotirana.al/en/places/puls/', [
      ['lasers', goTiranaImages + 'puls/1-full.webp', 'Blue lasers over the dance floor at PULS'],
    ]),
  ],
  radio: venueAlbum('radio', 'Go Tirana', 'https://gotirana.al/en/places/radio-bar/', [
    ['vintage-room', goTiranaImages + 'radio-bar/3-500.webp', 'Warm lighting and vintage decor inside Radio Bar'],
    ['record-display', goTiranaImages + 'radio-bar/2-500.webp', 'The colourful display and clock at Radio Bar'],
  ]),
  nouvelle: venueAlbum('nouvelle', 'Gambero Rosso',
    'https://www.gamberorosso.it/notizie/attualita/overtourism-in-albania-non-possiamo-diventare-vittime-del-nostro-stesso-bene-parla-uno-dei-proprietari-del-migliore-bar-di-tirana/', [
      ['interior', 'https://static.gamberorosso.it/2025/07/Nouvelle-Vague_Interior_009.jpg.webp',
        'The evening interior of Nouvelle Vague in Tirana'],
    ]),
  hemingway: venueAlbum('hemingway', 'Go Tirana', 'https://gotirana.al/en/places/hemingway-bar/', [
    ['lounge', goTiranaImages + 'hemingway-bar/3-500.webp', 'Amber lighting and the intimate seating at Hemingway Bar'],
    ['doors', goTiranaImages + 'hemingway-bar/2-500.webp', 'The entrance to Hemingway Bar and its jazz posters'],
  ]),
  duff: venueAlbum('duff', 'Travel S Helper', 'https://travelshelper.com/albania/listing/duff-bar-tirana/', [
    ['evening-seating', 'https://travel-albania.b-cdn.net/wp-media-folder-albania-travel-guide/wp-content/uploads/2022/07/Duff-Bar-Tirana-15.jpg',
      'Evening lighting and tables at Duff Sports Bar'],
    ['sports-room', 'https://travel-albania.b-cdn.net/wp-media-folder-albania-travel-guide/wp-content/uploads/2022/07/Duff-Bar-Tirana-16.jpg',
      'The counter and sports memorabilia inside Duff Sports Bar'],
  ]),
  hops: venueAlbum('hops', 'Tirana Directory', 'https://www.tiranadirectory.com/nightlife/bars/hops-bar', [
    ['terrace', 'https://res.cloudinary.com/dz11ztynf/image/upload/f_auto,q_auto/v1788370014/directory/tirana/hops-bar-tirana-1.png',
      'Guests at the covered terrace tables at Hops Bar Tirana'],
  ]),
  'illyrian-saloon': venueAlbum('illyrian-saloon', 'Love Albania', beerBarsGuide, [
    ['wooden-tables', beerBarsImages + '2025/11/illyrian-saloon-tirana-wooden-tables-by-the-stairs.webp',
      'Wooden tables beside the stairs at Illyrian Saloon'],
  ]),
  meduza: [
    ...venueAlbum('meduza', 'Love Albania', beerBarsGuide, [
      ['scooter-room', beerBarsImages + '2025/11/meduza-irish-pub-tirana-red-scooter-by-beer-fridges.webp',
        'The red scooter and colourful decor inside Meduza Irish Pub'],
    ]),
    ...venueAlbum('meduza', 'In Your Pocket', 'https://www.inyourpocket.com/albania/tirana/venues/meduza-irish-pub', [
      ['lit-entrance', 'https://s.inyourpocket.com/gallery/135220.jpg', 'The illuminated Meduza Irish Pub entrance'],
    ]),
  ],
  nza: venueAlbum('nza', 'Love Albania', 'https://lovealbania.al/nza-bar-tirana/', [
    ['night-out', beerBarsImages + '2025/12/488625626_17867055234359939_1460351015460199448_n.jpg',
      'Guests at N’Zá Bar under coloured evening lights'],
    ['entrance', beerBarsImages + '2025/12/504858003_17886844056292821_4026640985994951985_n-edited.jpg',
      'The illuminated Beer Garden entrance at N’Zá Bar'],
  ]),
  opings: venueAlbum('opings', 'Kalaja e Tiranës', 'https://kalajaetiranes.al/opings/', [
    ['castle-terrace', 'https://kalajaetiranes.al/wp-content/uploads/2024/10/opings-img-02.jpg',
      'Oping’s terrace tables among plants at Tirana Castle'],
  ]),
  'si-dielli': venueAlbum('si-dielli', 'Love Albania', beerBarsGuide, [
    ['market-bar', beerBarsImages + '2026/11/si-dielli-bar-interior-pazari-i-ri-tirana.webp',
      'The warmly lit seating at Si Dielli near the New Bazaar'],
  ]),
  'pans-taproom': [
    ...venueAlbum('pans-taproom', 'Secret Trips', 'https://secrettrips.com/six-of-the-best/six-of-the-best-bars-in-tirana/', [
      ['lounge', 'https://media.secrettrips.com/2025/12/taproom-mag-5-of-22-1.jpg',
        'The lounge seating and warm lighting at The Taproom by Pan’s Microbrewery'],
    ]),
    ...venueAlbum('pans-taproom', 'Love Albania', beerBarsGuide, [
      ['taproom-counter', beerBarsImages + '2025/11/the-taproom-by-pans-microbrewery-tirana-illuminated-sign-above-beer-taps.webp',
        'The illuminated counter at The Taproom by Pan’s Microbrewery'],
    ]),
  ],
  'birrari-ke-tori': venueAlbum('birrari-ke-tori', 'Love Albania', beerBarsGuide, [
    ['interior', beerBarsImages + '2025/11/birrari-ke-tori-tirana-shelves-of-vintage-objects.webp',
      'Vintage objects and wooden seating inside Birrari Ke Tori'],
    ['entrance', beerBarsImages + '2025/11/birrari-ke-tori-tirana-wooden-entrance-sign.webp',
      'The carved entrance sign and timber facade at Birrari Ke Tori'],
  ]),
  'new-irish-pub': [
    newIrishPubPhoto('interior', 'newirishpub-1', '', 'The main room at New Irish Pub on a busy evening'),
    newIrishPubPhoto('window-seating', 'image00019', 'events/', 'Window-side booth seating and green pendant lights'),
    newIrishPubPhoto('tables', 'DSC02530-1', 'events/', 'Tables and cushioned seating along the wood-panelled wall'),
    newIrishPubPhoto('bar', 'image00016', 'events/', 'The bar counter and seating during an evening event'),
    newIrishPubPhoto('karaoke', 'image00004-1', 'events/', 'Karaoke inside New Irish Pub'),
    newIrishPubPhoto('entrance', 'image00017-1', 'about-2/', 'The New Irish Pub sign at the entrance'),
  ],
}
