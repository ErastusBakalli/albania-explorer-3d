import { venueAlbum, type VenuePreview } from './tiranaVenuePhotos'

const beerGuide = 'https://lovealbania.al/best-beer-bars-tirana/'
const beerImages = 'https://lovealbania.al/wp-content/uploads/'
const castleImages = 'https://kalajaetiranes.al/wp-content/uploads/2024/10/'
const castlePhotoPage = 'https://kalajaetiranes.al/'
const sofPhotos = 'https://sofraeariut.com/wp-content/uploads/2024/05/'

export const supplementalVenuePhotos: Partial<Record<string, VenuePreview[]>> = {
  komiteti: venueAlbum('komiteti', 'Go Tirana', 'https://gotirana.al/sq/places/komiteti/', [
    ['front', 'https://gotirana.al/assets/img/vendet/komiteti/1-full.webp', 'The Komiteti café entrance'],
    ['collectibles', 'https://gotirana.al/assets/img/vendet/komiteti/2-full.webp', 'Vintage collections and lighting inside Komiteti'],
    ['seating', 'https://gotirana.al/assets/img/vendet/komiteti/3-full.webp', 'Colourful café tables and chairs at Komiteti'],
  ]),
  nouvelle: venueAlbum('nouvelle', 'The World’s 50 Best', 'https://www.the50.com/bars/best-in-europe/the-list/nouvelle-vague.html', [
    ['brick-bar', 'https://www.the50.com/bars/best-in-europe/filestore/jpg/Nouvelle-interior_E50BB26_site.jpg', 'The bar counter and colourful seating'],
    ['team', 'https://www.the50.com/bars/best-in-europe/filestore/jpg/Nouvelle-team_E50BB26_site.jpg', 'The Nouvelle Vague team behind the bar'],
  ]),
  puls: venueAlbum('puls', 'Sphere', 'https://sphere.al/en/places/puls-house-club-tirana', [
    ['pink-lighting', 'https://cdn.sweetspot.al/f/7e4de2f6-c170-44ef-837d-03da174e0a17/sphere-content/dc1f3927-d7e2-4f55-826c-420e21a4b27c/3ccf64b5-d589-4538-ac00-9b4376489a96/3ccf64b5-d589-4538-ac00-9b4376489a96-c9d3ca.webp',
      'Guests under pink lighting on a night at PULS'],
  ]),
  radio: venueAlbum('radio', 'Go Tirana', 'https://gotirana.al/en/places/radio-bar/', [
    ['entrance', 'https://gotirana.al/assets/img/vendet/radio-bar/1-full.webp', 'The red entrance and patio at Radio Bar'],
  ]),
  hemingway: venueAlbum('hemingway', 'Go Tirana', 'https://gotirana.al/en/places/hemingway-bar/', [
    ['backbar', 'https://gotirana.al/assets/img/vendet/hemingway-bar/1-full.webp', 'The illuminated Hemingway Bar counter'],
  ]),
  duff: venueAlbum('duff', 'Travel S Helper', 'https://travelshelper.com/albania/listing/duff-bar-tirana/', [
    ['booths', 'https://travel-albania.b-cdn.net/wp-media-folder-albania-travel-guide/wp-content/uploads/2022/07/Duff-Bar-Tirana-14.jpg',
      'Booth seating at Duff Sports Bar'],
  ]),
  hops: venueAlbum('hops', 'Tirana Directory', 'https://www.tiranadirectory.com/nightlife/bars/hops-bar', [
    ['terrace-seating', 'https://res.cloudinary.com/dz11ztynf/image/upload/f_auto,q_auto/v1788370026/directory/tirana/hops-bar-tirana-7.jpg',
      'Tables and bar seating on the covered Hops terrace'],
    ['garden-entry', 'https://res.cloudinary.com/dz11ztynf/image/upload/f_auto,q_auto/v1788370031/directory/tirana/hops-bar-tirana-10.jpg',
      'The planted entrance to Hops Bar Tirana'],
  ]),
  'illyrian-saloon': venueAlbum('illyrian-saloon', 'Magic Towns', 'https://magictowns.al/top-tiranas-must-visit-bars-2/', [
    ['entrance', 'https://ml4ds5noqxtv.i.optimole.com/cb%3Anu7s.344e2/w%3A1024/h%3A771/q%3Amauto/g%3Asm/f%3Abest/id%3A6bfb61ab64ba601bbd622546e0f9b38a/https%3A/magictowns.al/ilirian.jpg',
      'The steps and planted entrance at Illyrian Saloon'],
  ]),
  nza: venueAlbum('nza', 'Love Albania', 'https://lovealbania.al/nza-bar-tirana/', [
    ['decor', beerImages + '2025/12/WhatsApp-Image-2025-12-12-at-09.59.07.jpeg', 'Ceiling and wall details inside N’Zá Bar'],
  ]),
  opings: venueAlbum('opings', 'Kalaja e Tiranës', castlePhotoPage + 'opings/', [
    ['covered-seating', castleImages + 'opings-img-01.jpg', 'Covered terrace seating at Oping’s'],
    ['castle-walk', castleImages + 'opings-img-04.jpg', 'Tables beside the pedestrian lane at Tirana Castle'],
  ]),
  'si-dielli': venueAlbum('si-dielli', 'Love Albania', beerGuide, [
    ['sharing-plate', beerImages + '2026/11/si-dielli-beer-appetizers-pazari-i-ri-tirana.webp', 'A sharing plate served at Si Dielli'],
  ]),
  albar: venueAlbum('albar', 'Love Albania', beerGuide, [
    ['pub-food', beerImages + '2025/11/albar-taproom-tirana-burger-and-potato-wedges.webp', 'A burger and wedges served at AlBar Taproom'],
  ]),
  mullixhiu: venueAlbum('mullixhiu', 'The 50 Discovery', 'https://www.the50.com/discovery/Establishments/Albania/Tirana/Mullixhiu.html', [
    ['seasonal-plate', 'https://www.the50.com/discovery/filestore/jpg/Mullixhiu-Tirana-Albania-02.jpg', 'A plated dish at Mullixhiu'],
    ['dough', 'https://www.the50.com/discovery/filestore/jpg/Mullixhiu-Tirana-Albania-03.jpg', 'Dough being worked by hand at Mullixhiu'],
  ]),
  'mrizi-tirana': venueAlbum('mrizi-tirana', 'Mrizi i Zanave Tirana', 'https://mrizizanave.site/', [
    ['menu-setting', 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,fit=crop/m6LbgBWnEZIg7Wg7/whatsapp-image-2025-08-25-at-09.51.11-AR01p3MeJpiyKeVK.jpeg',
      'The menu and a table setting at Mrizi i Zanave Tirana'],
    ['preparation', 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=656,fit=crop/m6LbgBWnEZIg7Wg7/whatsapp-image-2025-08-22-at-15.09.47-1-mp8J1O401bTD6vBn.jpeg',
      'Food being prepared in the restaurant’s gallery'],
  ], true),
  tymi: venueAlbum('tymi', 'Shiko.menu', 'https://shiko.menu/restorante/tirane/restorant-tymi', [
    ['night-facade', 'https://shiko.menu/uploads/guide/p1413-cf89543393.webp', 'The Tymi facade lit up after dark'],
  ]),
  'zgara-tirones': venueAlbum('zgara-tirones', 'Foodini', 'https://www.foodini.al/res/zgara_e_tirones_2', [
    ['yogurt-side', 'https://foodini.al/webassets/cache/fdnimg/250x250q88/dish_image/626881d9d9a3c1650972953.jpg.webp', 'Xaxiq from the published menu'],
    ['grilled-wings', 'https://foodini.al/webassets/cache/fdnimg/250x250q88/dish_image/6268818d8b6bb1650972877.jpg.webp', 'Grilled chicken wings on the restaurant’s menu'],
  ]),
  'sofra-ariut': venueAlbum('sofra-ariut', 'Sofra e Ariut', 'https://sofraeariut.com/our-place/', [
    ['group-room', sofPhotos + 'Group-97-2-min.png', 'A long table arranged in one of the dining rooms'],
    ['window-seats', sofPhotos + 'Rectangle-47-5-1.png', 'A set table beside the windows at Sofra e Ariut'],
    ['private-dining', sofPhotos + 'miqesia-1-min.png', 'Another Sofra e Ariut dining room set for guests'],
  ], true),
  oda: venueAlbum('oda', 'Oda Garden', 'https://odagardenrestaurant.eu/en/', [
    ['traditional-table', 'https://odagardenrestaurant.eu/wp-content/uploads/2024/07/4.jpg', 'A meal served at an Oda Garden table'],
    ['garden-view', 'https://odagardenrestaurant.eu/wp-content/uploads/2024/07/photo_2024-07-23_11-32-19.jpg', 'Another view from the Oda Garden gallery'],
  ], true),
  'ceren-castle': venueAlbum('ceren-castle', 'Kalaja e Tiranës', castlePhotoPage + 'ceren-ismet-shehu/', [
    ['castle-side', castleImages + 'ceren-img-01.jpg', 'The Ceren restaurant building at Tirana Castle'],
    ['traditional-details', 'https://kalajaetiranes.al/wp-content/uploads/2021/11/Cereni-2.jpg', 'Rustic details and ingredients from the Ceren gallery'],
  ]),
  'artigiano-vila': venueAlbum('artigiano-vila', 'Artigiano Vila', 'https://artigiano.al/locations/artigiano-at-vila/', [
    ['indoor-tables', 'https://artigiano.al/wp-content/uploads/elementor/thumbs/artigiano-vila-inside-rcae7muepblcbfnqt5qqy2kzws4gvpdl3nn9ubpcuw.jpg',
      'Indoor tables beside the windows at Artigiano Vila'],
  ], true),
  padam: venueAlbum('padam', 'Padam', 'https://padam.al/', [
    ['villa-steps', 'https://padam.al/wp-content/uploads/2026/06/922f97fd-8b49-4a63-9215-28f86217e026-2026-05-28.png', 'The villa and entrance steps at Padam'],
  ], true),
  salt: venueAlbum('salt', 'SALT Tirana', 'https://salt.al/tirana/', [
    ['table-setting', 'https://salt.al/assets/media/v_tirana.jpg', 'The dining room and table setting at SALT Tirana'],
  ], true),
  gzona: venueAlbum('gzona', 'Kalaja e Tiranës', castlePhotoPage + 'gzona-restaurant/', [
    ['outdoor-tables', castleImages + 'gzona-img-04.jpg', 'Shaded outdoor seating at Gzona inside Tirana Castle'],
  ]),
  terra: venueAlbum('terra', 'Terra Restaurant', 'https://www.terrarestaurant.al/', [
    ['terrace-doors', 'https://mds-assets.marriott.com/cdn-cgi/image/f=auto/cms-platform-for-marriott/tiamc-terra/site-images/migrated-images/terra-terrace.jpg?width=750&height=750',
      'The entrance to the terrace at Terra Restaurant'],
    ['dishes', 'https://mds-assets.marriott.com/cdn-cgi/image/f=auto/cms-platform-for-marriott/tiamc-terra/site-images/migrated-images/terra-header-2-auth.jpg?cropW=1800&cropH=808&width=1200&height=630',
      'A table of dishes from Terra’s published gallery'],
  ], true),
  sugar: venueAlbum('sugar', 'Sugar Tirana', 'https://sugar.themrpro.com/', [
    ['pizza', 'https://sugar.themrpro.com/assets/photo11.jpg', 'A pizza from the Sugar Tirana menu gallery'],
    ['plated-fish', 'https://sugar.themrpro.com/assets/photo15.jpg', 'A plated dish from the Sugar Tirana menu gallery'],
  ], true),
}
