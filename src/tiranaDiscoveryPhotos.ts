import { venueAlbum, type VenuePreview } from './tiranaVenuePhotos'

export const discoveryPhotos: Partial<Record<string, VenuePreview[]>> = {
  "dajti-adventure": venueAlbum("dajti-adventure", "Visit Tirana", "https://www.visit-tirana.com/locations/dajti-adventure-park-tirana-2/", [
    ["trees", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Dajti-adventure-Park-In-tirana-albania.jpg", "High ropes among the trees at Dajti Adventure Park"],
    ["course", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Dajti-adventure-park-tirana-albania-1.jpg", "One of the park’s rope-course sections"],
    ["park", "https://www.visit-tirana.com/wp-content/uploads/2024/01/266_dajti_adventure_park_explore_tirana-1.jpg", "Another view of the Dajti course"],
    ["forest", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Adventure-D.png", "Dajti Adventure Park on the mountain"]
  ]),
  "paintball-zone-mezez": venueAlbum("paintball-zone-mezez", "Paintball Zone Mëzez", "https://paintballzonemezez.com/", [
    ["venue", "https://paintballzonemezez.com/wp-content/uploads/2022/10/WhatsApp-Image-2022-10-28-at-13.36.01-e1666957257569.jpeg", "Paintball Zone Mëzez’s outdoor venue"],
    ["field", "https://paintballzonemezez.com/wp-content/uploads/elementor/thumbs/WhatsApp-Image-2021-06-17-at-12.35.44-1-p8sn8eawpf9svou9hm76sidn0o33w7pcq9eryayaoi.jpeg", "A view from the Mëzez venue gallery"],
    ["session", "https://paintballzonemezez.com/wp-content/uploads/2020/11/WhatsApp-Image-2020-01-22-at-14.42.19.jpeg", "A view from inside the paintball field"],
    ["group", "https://paintballzonemezez.com/wp-content/uploads/elementor/thumbs/WhatsApp-Image-2021-06-17-at-12.35.44-2-p8sna1iqnziv74g8vtsonlfofxz8d58fyeid6qihsi.jpeg", "Another view from the Mëzez venue gallery"],
    ["team", "https://paintballzonemezez.com/wp-content/uploads/2023/06/348836710_619632963558662_8936853098066948990_n-e1713876460899.jpg", "A team at Paintball Zone Mëzez"]
  ], true),
  "petrela-zipline": venueAlbum("petrela-zipline", "Zipline Albania", "https://www.zipline.al/zipline", [
    ["ride", "https://www.zipline.al/__l5e/assets-v1/9bbdd9a8-e30a-4a0a-91a6-baecf3d667dc/hero-zipline.jpg", "A rider above the Petrelë valley"],
    ["sky", "https://www.zipline.al/__l5e/assets-v1/098de71c-8969-45ec-83c9-4057c31461ff/zip-sky.jpg", "The zip line above the valley"],
    ["valley", "https://www.zipline.al/__l5e/assets-v1/deec729d-bd43-484d-96a6-bdd164dc5985/zip-valley.jpg", "View of the valley along the line"],
    ["arrival", "https://www.zipline.al/__l5e/assets-v1/092bba68-d1b7-466d-8839-c92adbff23c6/zip-rider-smile.jpg", "A rider at Zipline Albania"],
    ["group", "https://www.zipline.al/__l5e/assets-v1/e8e23643-f326-4c14-b05f-ac7199346c69/zip-group-drone.jpg", "Group view of the zip-line setting"]
  ], true),
  "petrela-quads": venueAlbum("petrela-quads", "Zipline Albania", "https://www.zipline.al/quads", [
    ["river", "https://www.zipline.al/__l5e/assets-v1/078b276a-1f99-4008-8b04-ecb54b7d233c/quad-river-action.jpg", "A quad rider on the river section"],
    ["panorama", "https://www.zipline.al/__l5e/assets-v1/8f4b63f5-cbe4-43ab-a181-d36fedc319e6/quad-panorama.jpg", "Quad bikes overlooking the Petrelë valley"],
    ["splash", "https://www.zipline.al/__l5e/assets-v1/4b2724f1-d39e-46c9-b363-b2f6aa82e695/quad-river-splash.jpg", "A rider splashing through shallow water"],
    ["viewpoint", "https://www.zipline.al/__l5e/assets-v1/c6ef982e-e2ac-46e6-9c76-84cd86e28ef8/quad-viewpoint.jpg", "A rider at a viewpoint in Petrelë"],
    ["track", "https://www.zipline.al/__l5e/assets-v1/650857b1-bfc9-4bf4-9051-45c8df34ed9a/quad-river-tilt.jpg", "A different angle along the quad tour"]
  ], true),
  "arena-karting": [
    ...venueAlbum("arena-karting", "PGK Design", "https://www.pgkart.com/en/works/arena-karting-albania/", [
      ["track", "https://www.pgkart.com/wp-content/uploads/2022/10/307728763_143367888403487_150623427126212173_n-1024x1024.jpg", "A kart on the indoor track at Arena Karting Albania"]
    ]),
    ...venueAlbum("arena-karting", "Arena Karting Albania", "https://arenakartingalbania.com/", [
      ["entrance", "https://arenakartingalbania.com/wp-content/uploads/elementor/thumbs/ssavvd-1-ptb070qaigv1lfs8ouzva95zq91u4wg0gpo9avg0bk.jpg", "The Arena Karting Albania venue in Pjezë"]
    ], true)
  ],
  "tirana-escape-room": venueAlbum("tirana-escape-room", "Tirana Escape Room", "https://tiranaescaperoom.com/rooms", [
    ["themed-room", "https://tiranaescaperoom.com/images/Secret-agent-tirana-escape-room6-1030x686.jpg", "The Secret Agent room at Tirana Escape Room"],
    ["art-room", "https://tiranaescaperoom.com/images/art-gallery/Tirana-Escape-Room-3-1030x1030.webp", "The Art Gallery escape room"],
    ["art-gallery", "https://tiranaescaperoom.com/images/art-gallery/Tirana-Escape-Room-4-1030x1030.webp", "A view from the Art Gallery room"],
    ["sets", "https://tiranaescaperoom.com/images/art-gallery/Tirana-Escape-Room-5-1030x1030.webp", "A detail from the Art Gallery experience"],
    ["venue", "https://tiranaescaperoom.com/images/migrated/WhatsApp_Image_2025-12-16_at_21.14.46.jpeg", "A photo from Tirana Escape Room’s gallery"]
  ], true),
  "the-floor-is-lava": venueAlbum("the-floor-is-lava", "Tirana Escape Room", "https://tiranaescaperoom.com/rooms", [
    ["tiles", "https://tiranaescaperoom.com/images/floorislava.jpeg", "The interactive illuminated floor at Tirana Escape Room"]
  ], true),
  "albaniannight": venueAlbum("albaniannight", "Albanian Night", "https://albaniannight.com/", [
    ["dance", "https://albaniannight.com/wp-content/uploads/2024/09/Admire-Traditional-Albanian-Dances-at-Albanian-Nights-Dinner-Show.jpg", "Folk dancers at Albanian Night"],
    ["music", "https://albaniannight.com/wp-content/uploads/2024/09/One-of-the-Best-Things-to-do-in-Tirana-is-Experience-Our-Albanian-Dance-Music.jpg", "The live music and dance show"],
    ["show", "https://albaniannight.com/wp-content/uploads/2024/10/DSC01473-scaled.jpg", "The venue’s cultural show"],
    ["costume", "https://albaniannight.com/wp-content/uploads/2026/08/Traditional-Albanian-Costume-Rental-and-Photoshoot-in-Tirana.jpg", "Traditional Albanian costume experience"],
    ["venue", "https://albaniannight.com/wp-content/uploads/2025/01/DSC01277_1_11zon-1-1024x683.jpg", "Another view from Albanian Night"]
  ], true),
  "tirana-cooking-class": venueAlbum("tirana-cooking-class", "Tirana Cooking Class", "https://tiranacookingclass.com/about-us/", [
    ["class", "https://tiranacookingclass.com/wp-content/uploads/2025/03/3x2-cooking-class-scaled.jpeg", "Visitors taking part in the Tirana Cooking Class"],
    ["preparation", "https://tiranacookingclass.com/wp-content/uploads/2025/04/1729501590561.jpg", "A photo from the class"],
    ["cooking", "https://tiranacookingclass.com/wp-content/uploads/2025/04/1729509527145.jpg", "An activity in the cooking class"],
    ["experience", "https://tiranacookingclass.com/wp-content/uploads/2025/04/1729509527153.jpg", "Another view of the class"]
  ], true),
  "tirana-by-bike": venueAlbum("tirana-by-bike", "Tirana by bike", "https://www.tiranabybike.com/tours/", [
    ["pyramid", "https://www.tiranabybike.com/_astro/pyramid-group.DRS7UiBS_Z16WN1y.webp", "A cycling group at the Pyramid of Tirana"],
    ["guide", "https://www.tiranabybike.com/_astro/guide-briefing-square.-aK80j5w_Z1ILDiR.webp", "The guide briefing riders in Skanderbeg Square"],
    ["monument", "https://www.tiranabybike.com/_astro/group-men-monument.LyNJ74vT_Z23b3o9.webp", "Riders and their bikes at a Tirana landmark"],
    ["square", "https://www.tiranabybike.com/_astro/rain-square-group.pwyxgbvz_Z2fItQL.webp", "A cycling group in central Tirana"]
  ], true),
  "classic-tirana-walk": venueAlbum("classic-tirana-walk", "Visit Tirana", "https://www.visit-tirana.com/locations/classic-walking-tour-in-tirana/", [
    ["centre", "https://www.visit-tirana.com/wp-content/uploads/2024/01/281_Tirana-Walking-Tour-1.jpg", "Central Tirana on the walking tour"],
    ["group", "https://www.visit-tirana.com/wp-content/uploads/2025/09/WhatsApp-Image-2025-10-06-at-22.10.34-1-768x576.jpeg", "A group on the walking tour"],
    ["tour", "https://www.visit-tirana.com/wp-content/uploads/2025/09/WhatsApp-Image-2025-10-06-at-22.10.33-1-e1759781634767-768x1013.jpeg", "Another view from the walking tour"]
  ]),
  "bovilla-group-tour": venueAlbum("bovilla-group-tour", "Visit Tirana", "https://www.visit-tirana.com/locations/visit-bovilla-group-tour/", [
    ["viewpoint", "https://www.visit-tirana.com/wp-content/uploads/2023/12/Bovilla-11-Telvisa-Hysi-1.webp", "Bovilla reservoir from above"],
    ["lake", "https://www.visit-tirana.com/wp-content/uploads/2024/01/250_bovilla_lake_web.jpg", "Bovilla Lake and the surrounding slopes"],
    ["family", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Bovilla-Lake-family-daytrip-Tirana-1.jpg", "The Bovilla day-trip setting"]
  ]),
  "pellumbas-cave": venueAlbum("pellumbas-cave", "National Tourism Agency", "https://akt.gov.al/en/Cave-of-Pelumbas-tour-in-Tirana/", [
    ["cave", "https://akt.gov.al/wp-content/uploads/2025/08/131_Cave_of_Pellumbas_visit_tirana.jpg", "The Cave of Pëllumbas and its rocky surroundings"]
  ], true),
  "dajti-mini-golf": [
    ...venueAlbum("dajti-mini-golf", "Albánia Tengerparti Nyaralás", "https://www.albaniatengerpartinyaralas.hu/hu/galeriak/dajti-ekspress-dajti-hegy", [
      ["course", "https://www.albaniatengerpartinyaralas.hu/galeria/40121/dajti_ekspres_minigolf_palya_3320_70769_n.jpg", "Mini-golf greens under the trees on Mount Dajti"]
    ]),
    ...venueAlbum("dajti-mini-golf", "Wikimapia", "https://wikimapia.org/39602433/Dajti-Mini-Golf", [
      ["aerial", "https://photos.wikimapia.org/p/00/07/54/75/45_full.jpg", "An aerial view of the mini-golf course"],
      ["plateau", "https://photos.wikimapia.org/p/00/07/54/75/49_big.jpg", "The course beside the upper cable-car complex"]
    ])
  ],
  "reja-cloud": venueAlbum("reja-cloud", "National Tourism Agency", "https://akt.gov.al/en/atraksionet/reja-cloud-instalacion/", [
    ["cloud", "https://akt.gov.al/wp-content/uploads/2025/09/Reja-Cloud-Instalacion.webp", "The Reja pavilion in Tirana"]
  ], true),
  "national-archaeological-museum": venueAlbum("national-archaeological-museum", "National Tourism Agency", "https://akt.gov.al/en/muze/National-Museum-of-Archaeology/", [
    ["museum", "https://akt.gov.al/wp-content/uploads/2025/08/Muzeu-Kombetar-i-Arkeologjise.jpg", "The National Archaeological Museum in Tirana"]
  ], true),
  "tirana-opera": venueAlbum("tirana-opera", "National Tourism Agency", "https://akt.gov.al/en/atraksionet/teatri-i-operas-baletit-dhe-ansamblit-popullor-tkobap/", [
    ["theatre", "https://akt.gov.al/wp-content/uploads/2025/09/tkobap-scaled.jpg", "Tirana’s National Opera and Ballet Theatre"]
  ], true),
  "namazgah-mosque": venueAlbum("namazgah-mosque", "Visit Tirana", "https://www.visit-tirana.com/locations/the-grand-mosque-of-tirana/", [
    ["mosque", "https://www.visit-tirana.com/wp-content/uploads/2024/10/WhatsApp-Image-2024-10-16-at-10.28.13-7.jpeg", "Namazgah Mosque in Tirana"],
    ["architecture", "https://www.visit-tirana.com/wp-content/uploads/2024/10/WhatsApp-Image-2024-10-16-at-10.28.12-1-768x432.jpeg", "The architecture of the Namazgah Mosque"],
    ["visit", "https://www.visit-tirana.com/wp-content/uploads/2024/10/WhatsApp-Image-2024-10-16-at-10.27.37-1-768x432.jpeg", "Another view from the Namazgah Mosque gallery"],
    ["gallery", "https://www.visit-tirana.com/wp-content/uploads/2024/10/WhatsApp-Image-2024-10-16-at-10.27.36-1-768x432.jpeg", "A different view of the mosque"]
  ]),
  "uka-farm": venueAlbum("uka-farm", "Uka Farm", "https://ukafarm.com/", [
    ["welcome", "https://ukafarm.com/wp-content/uploads/2024/03/475032018842620257d921a4623f19a3.png", "Inside the Uka Farm venue"],
    ["dining", "https://ukafarm.com/wp-content/uploads/2024/04/Dine-in-photo.jpg", "The dining setting at Uka Farm"],
    ["farm", "https://ukafarm.com/wp-content/uploads/2024/04/IMG_20190423_095350_942-1.jpg", "A view from Uka Farm"],
    ["winery", "https://ukafarm.com/wp-content/uploads/2024/04/laboratori-1.jpg", "The farm’s wine facilities"]
  ], true),
  "kazerma-cerenit": venueAlbum("kazerma-cerenit", "Municipality of Tirana", "https://tirana.al/pika-interesi/kazerma-e-cerenit", [
    ["venue", "https://tirana.al/uploads/images/points-of-interes/20230427120504_89_big-1.jpg", "The outdoor setting at Kazerma e Cerenit in Surrel"]
  ], true),
  "nari-lunder": venueAlbum("nari-lunder", "Nari Lundër", "https://narilunder.al/en/", [
    ["window", "https://narilunder.al/wp-content/uploads/2026/09/nl-restorant-salla-dritare-1.jpg", "Window-side dining at Nari Lundër"],
    ["wine-room", "https://narilunder.al/wp-content/uploads/2026/09/nl-restorant-salla-vera-1.jpg", "The wine dining room"],
    ["interior", "https://narilunder.al/wp-content/uploads/2026/09/nl-restorant-salla-2.jpg", "Another part of the dining room"],
    ["light", "https://narilunder.al/wp-content/uploads/2026/09/nl-restorant-salla-dritare-3.jpg", "Natural light in the restaurant"],
    ["racks", "https://narilunder.al/wp-content/uploads/2026/09/nl-restorant-rafti-veres.jpg", "A detail from the restaurant’s wine shelves"]
  ], true),
  "ballkoni-dajtit": venueAlbum("ballkoni-dajtit", "Visit Tirana", "https://www.visit-tirana.com/sq/locations/ballkoni-i-dajtit/", [
    ["restaurant", "https://www.visit-tirana.com/wp-content/uploads/2023/05/Ballkoni-Dajt-3-768x577.jpg", "The setting at Ballkoni Dajtit"],
    ["mountain", "https://www.visit-tirana.com/wp-content/uploads/2024/01/dajti3-768x456.jpg", "The mountain restaurant’s surroundings"],
    ["panorama", "https://www.visit-tirana.com/wp-content/uploads/2024/01/dajti2-1.jpg", "Another view from Ballkoni Dajtit"],
    ["dining", "https://www.visit-tirana.com/wp-content/uploads/2023/05/Ballkoni-Dajt2.jpg", "Ballkoni Dajtit’s restaurant gallery"],
    ["setting", "https://www.visit-tirana.com/wp-content/uploads/2023/05/Ballkoni-768x512.jpg", "Another view of the restaurant setting"]
  ]),
  "dajti-paradise": venueAlbum("dajti-paradise", "Dajti Paradise", "https://dajtiparadise.al/restaurants/", [
    ["terrace", "https://dajtiparadise.al/img/3609a419a2a6fef5.webp", "Terrace tables overlooking the mountain landscape"],
    ["covered-seating", "https://dajtiparadise.al/img/448a45b09cc2d4f5.webp", "Covered seating at Dajti Paradise"],
    ["outdoors", "https://dajtiparadise.al/img/f93a7d3e623ceb09.webp", "The outdoor setting at Dajti Paradise"]
  ], true),
}
