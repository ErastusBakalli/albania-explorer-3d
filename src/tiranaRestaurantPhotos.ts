import { venueAlbum, type VenuePreview } from './tiranaVenuePhotos'

export const restaurantPreviews: Partial<Record<string, VenuePreview[]>> = {
  era: venueAlbum('era', 'Era Vila', 'https://era.al/en/era-villa/', [
    ['garden-table', 'https://era.al/wp-content/uploads/2023/04/DSCF3798-scaled-2.jpg',
      'A spread of small plates set among the greenery at Era Vila'],
    ['platter', 'https://era.al/wp-content/uploads/2023/04/DSCF3847-scaled-2.jpg',
      'A shared platter from the Era Vila gallery'],
  ], true),
  mullixhiu: venueAlbum('mullixhiu', 'Go Tirana', 'https://gotirana.al/en/places/mullixhiu/', [
    ['dining-room', 'https://gotirana.al/assets/img/vendet/mullixhiu/1-full.webp', 'The timber-lined dining room and tables at Mullixhiu'],
  ], false),
  'mrizi-tirana': venueAlbum('mrizi-tirana', 'Mrizi i Zanave Tirana', 'https://mrizizanave.site/', [
    ['table', 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=553,fit=crop/m6LbgBWnEZIg7Wg7/whatsapp-image-2025-08-20-at-16.49.45-1-AE0rBbVPaWtLwXP5.jpeg',
      'Guests sharing a dish at Mrizi i Zanave in Tirana'],
    ['stuffed-leaves', 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=583,fit=crop/m6LbgBWnEZIg7Wg7/whatsapp-image-2025-08-22-at-15.09.47-2-YrDJxk4PqPcB1xlQ.jpeg',
      'Stuffed leaves served with a creamy accompaniment'],
  ], true),
  tymi: venueAlbum('tymi', 'Shiko.menu', 'https://shiko.menu/restorante/tirane/restorant-tymi', [
    ['facade', 'https://shiko.menu/uploads/guide/og/p1413-63bd8263d4.jpg', 'The colourful Tymi storefront and its vintage cars'],
  ], false),
  'zgara-tirones': venueAlbum('zgara-tirones', 'Foodini', 'https://www.foodini.al/res/zgara_e_tirones_2', [
    ['grill', 'https://cdn.foodini.al/restaurant/816251726133949.jpg', 'The grill menu preview published for Zgara e Tironës 2'],
    ['qofte', 'https://foodini.al/webassets/cache/fdnimg/250x250q88/dish_image/62688261b3eff1650973089.jpg.webp', 'Qofte from the restaurant’s published menu'],
  ], false),
  'sofra-ariut': venueAlbum('sofra-ariut', 'Sofra e Ariut', 'https://sofraeariut.com/our-place/', [
    ['dining-hall', 'https://sofraeariut.com/wp-content/uploads/2024/05/Group-97-3-1-min.png',
      'The candle-style chandeliers and long tables at Sofra e Ariut'],
    ['lounge', 'https://sofraeariut.com/wp-content/uploads/2024/05/Rectangle-57-1.png',
      'Upholstered seating and woven cushions at Sofra e Ariut'],
  ], true),
  oda: venueAlbum('oda', 'Oda Garden', 'https://odagardenrestaurant.eu/en/', [
    ['courtyard-table', 'https://odagardenrestaurant.eu/wp-content/uploads/2024/07/photo_2024-07-23_11-32-22.jpg',
      'A meal laid out on a wooden table in the Oda Garden courtyard'],
    ['courtyard', 'https://odagardenrestaurant.eu/wp-content/uploads/2024/07/photo_2024-07-23_11-32-24.jpg',
      'Courtyard seating shaded by trees and woven canopies'],
  ], true),
  'ceren-castle': venueAlbum('ceren-castle', 'Kalaja e Tiranës', 'https://kalajaetiranes.al/ceren-ismet-shehu/', [
    ['entrance', 'https://kalajaetiranes.al/wp-content/uploads/2024/10/ceren-img-03.jpg',
      'The lantern-lit entrance to Ceren Ismet Shehu at Tirana Castle'],
  ], false),
  'artigiano-vila': venueAlbum('artigiano-vila', 'Artigiano Vila', 'https://artigiano.al/locations/artigiano-at-vila/', [
    ['terrace', 'https://artigiano.al/wp-content/uploads/2025/09/artigiano-vila-2.jpg', 'Outdoor dining under the trees at Artigiano Vila'],
    ['villa', 'https://artigiano.al/wp-content/uploads/2025/11/artigiano-vila-restaurant-1-1024x683.webp', 'The entrance to Artigiano Vila'],
  ], true),
  padam: venueAlbum('padam', 'Padam', 'https://padam.al/', [
    ['lounge', 'https://padam.al/wp-content/uploads/2026/07/DSC07183-1-1-1-scaled.jpg', 'The lounge at Padam Boutique Hotel & Restaurant'],
  ], true),
  salt: venueAlbum('salt', 'SALT Tirana', 'https://salt.al/tirana/', [
    ['venue', 'https://salt.al/assets/img/og-tirana.jpg', 'SALT’s Tirana location'],
  ], true),
  gzona: venueAlbum('gzona', 'Kalaja e Tiranës', 'https://kalajaetiranes.al/gzona-restaurant/', [
    ['dining-room', 'https://kalajaetiranes.al/wp-content/uploads/2021/11/Gzona-3.jpg',
      'The light-filled dining room and woven chairs at Gzona'],
    ['terrace', 'https://kalajaetiranes.al/wp-content/uploads/2024/10/gzona-img-01.jpg', 'The Gzona facade and terrace within Tirana Castle'],
  ], false),
  terra: venueAlbum('terra', 'Terra Restaurant', 'https://www.terrarestaurant.al/', [
    ['dining-room', 'https://mds-assets.marriott.com/cdn-cgi/image/f=auto/cms-platform-for-marriott/tiamc-terra/site-images/migrated-images/terra-1-auth.jpg?cropW=1800&cropH=808&width=1800&height=808',
      'The open dining room at Terra Restaurant in Tirana'],
  ], true),
  sugar: venueAlbum('sugar', 'Sugar Tirana', 'https://sugar.themrpro.com/', [
    ['dessert', 'https://sugar.themrpro.com/assets/photo7.jpg', 'A plated dessert at Sugar Tirana'],
    ['room', 'https://sugar.themrpro.com/assets/photo1.jpg', 'The warm lighting in the Sugar Tirana dining room'],
  ], true),
}
