import { venueAlbum, type VenuePreview } from './tiranaVenuePhotos'

export const researchPhotos: Partial<Record<string, VenuePreview[]>> = {
  "latitude-tirana": venueAlbum("latitude-tirana", "Latitude Tirana on Tripadvisor", "https://www.tripadvisor.com/Search?q=Latitude%20Tirana", [
    ["arena", "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2a/c3/cf/9b/caption.jpg?h=1200&s=1&w=1200", "Trampoline arena at Latitude Tirana"],
    ["dodgeball", "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2a/c3/cf/97/caption.jpg?h=1200&s=1&w=1200", "Indoor dodgeball area at Latitude Tirana"]
  ]),
  "albania-padel": venueAlbum("albania-padel", "Albania Padel Group", "https://albaniapadel.com/en/", [
    ["club", "https://albaniapadel.com/wp-content/uploads/2022/02/500x482.png", "A club photo published by Albania Padel Group"]
  ], true),
  "bo-bowling": venueAlbum("bo-bowling", "Vorë 360", "https://vora360.city/entertainment.html", [
    ["lanes", "https://vora360.city/assets/ent.photos/entphotos5.webp", "The Bo Bowling lanes at QTU"]
  ]),
  "cineplexx-teg": venueAlbum("cineplexx-teg", "Municipality of Tirana", "https://tirana.al/pika-interesi/cineplexx-albania", [
    ["cinema", "https://tirana.al/uploads/images/points-of-interes/20200107151344_cineplexx.jpeg", "Cineplexx cinema in the Tirana municipal guide"]
  ], true),
  "farka-lake": venueAlbum("farka-lake", "Albinfo on Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Liqeni_i_Fark%C3%ABs_%E2%80%93_panorama.jpg", [
    ["panorama", "https://upload.wikimedia.org/wikipedia/commons/2/26/Liqeni_i_Fark%C3%ABs_%E2%80%93_panorama.jpg", "The shore and hills around Farkë Lake"]
  ]),
  "shengjergj-waterfall": venueAlbum("shengjergj-waterfall", "Visit Tirana", "https://www.visit-tirana.com/locations/shengjergji-waterfall-in-tirana/", [
    ["fall", "https://www.visit-tirana.com/wp-content/uploads/2024/01/243_shengjergji_waterfall_in_tirana_albania_natural_monument_in_tirana-1.jpg", "The rock walls around Shëngjergj Waterfall"]
  ]),
  "preza-castle": venueAlbum("preza-castle", "Visit Tirana", "https://www.visit-tirana.com/locations/preza-castle/", [
    ["castle", "https://www.visit-tirana.com/wp-content/uploads/2024/01/25_visit_tiranaPreza_Castle-1.jpg", "Prezë Castle on the hill"],
    ["view", "https://www.visit-tirana.com/wp-content/uploads/2024/01/25_Preza_Castle_visit_tirana-768x576-1.jpg", "A view from Prezë Castle"],
    ["walk", "https://www.visit-tirana.com/wp-content/uploads/2024/01/25_Preza_Castle_tirana_albania-768x576-1.jpg", "The castle grounds in Prezë"],
    ["towers", "https://www.visit-tirana.com/wp-content/uploads/2024/01/25_Preza_Castle_tirana-768x576-1.jpg", "Another angle at Prezë Castle"]
  ]),
  "ndroq-fortress": venueAlbum("ndroq-fortress", "Visit Tirana", "https://www.visit-tirana.com/locations/ndroqi-castle/", [
    ["ruins", "https://www.visit-tirana.com/wp-content/uploads/2024/01/165_ndroqi_castle4-1.jpg", "The hillside ruins of Ndroq Castle"]
  ]),
  "dorez-fortress": venueAlbum("dorez-fortress", "Visit Tirana", "https://www.visit-tirana.com/locations/dorezi-castle-ruins/", [
    ["ridge", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Kalaja-e-Dorezit-24-scaled.jpg", "The ridge at Dorëz Castle"],
    ["wall", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Kalaja-e-Dorezit-97-1-768x432.jpg", "The remains of Dorëz Castle"],
    ["terrain", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Kalaja-e-Dorezit-129-768x432.jpg", "Terrain around the Dorëz castle site"]
  ]),
  "dajti-castle-ruins": venueAlbum("dajti-castle-ruins", "Visit Tirana", "https://www.visit-tirana.com/locations/dajti-castle-ruins-tirana/", [
    ["ruins", "https://www.visit-tirana.com/wp-content/uploads/2024/01/41_Dajti_Castle_Ruins_tirana-1.jpg", "The ruins of Dajti Castle"]
  ]),
  "kadare-agolli-house": venueAlbum("kadare-agolli-house", "Municipality of Tirana", "https://tirana.al/en/points-of-interest/museums/house-studio-kadare-8040", [
    ["studio", "https://tirana.al/en/uploads/images/points-of-interes/20230629114853_slide-1.png", "A view of the Kadare and Agolli studio museum"]
  ], true),
  "tirana-art-gallery": venueAlbum("tirana-art-gallery", "National Tourism Agency", "https://akt.gov.al/en/attractions/Tirana-Art-Gallery-Gat/", [
    ["gallery", "https://akt.gov.al/wp-content/uploads/2025/09/Galeria-e-Artit-Tirane-GAT.png", "Tirana Art Gallery"]
  ], true),
  "zeta-gallery": venueAlbum("zeta-gallery", "Municipality of Tirana", "https://tirana.al/pika-interesi/qender-arti-galeri-zeta", [
    ["building", "https://tirana.al/uploads/images/points-of-interes/20180413094228_qender-arti-galeri-zeta-foto.jpg", "The building housing ZETA Gallery in Blloku"]
  ], true),
  "cod-tirana": venueAlbum("cod-tirana", "Center for Openness and Dialogue", "https://www.cod.al/", [
    ["exhibition", "https://cod.al/wp-content/uploads/2026/01/Roads-%C2%A9zenialia-3-scaled.jpg", "An exhibition hosted at the Center for Openness and Dialogue"],
    ["library", "https://cod.al/wp-content/uploads/2018/06/BIBLIOTEKA.jpg", "The Center for Openness and Dialogue library"]
  ], true),
  "kapllan-pasha": venueAlbum("kapllan-pasha", "Visit Tirana", "https://www.visit-tirana.com/locations/kapllan-pashas-tomb/", [
    ["monument", "https://www.visit-tirana.com/wp-content/uploads/2024/01/52_Kapllan_Pasha_Tomb_tirana_albania-1.jpg", "Kapllan Pasha’s stone tomb"],
    ["columns", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Kapllan-Pashas-Tomb-9-768x512.jpg", "Another view of the columned Ottoman monument"]
  ]),
  "sali-shijaku-villa": venueAlbum("sali-shijaku-villa", "Visit Tirana", "https://www.visit-tirana.com/locations/sali-shijakus-old-villa/", [
    ["villa", "https://www.visit-tirana.com/wp-content/uploads/2024/01/338_Vila-Sali-Shijaku2-1.jpg", "Sali Shijaku’s historic villa"],
    ["house", "https://www.visit-tirana.com/wp-content/uploads/2024/01/Shtepia-e-Sali-shijakut-1-762x1024-1.jpg", "Traditional details at the Sali Shijaku house"],
    ["gallery", "https://www.visit-tirana.com/wp-content/uploads/2024/01/TR_CUL_SALI-SHIJAKU_20-768x432.jpg", "Another view from the villa gallery"]
  ]),
  "postbllok-memorial": venueAlbum("postbllok-memorial", "Visit Tirana", "https://www.visit-tirana.com/locations/postbllok-checkpoint-tirana/", [
    ["memorial", "https://www.visit-tirana.com/wp-content/uploads/2024/01/48_Checkpoint_tirana-1.jpg", "The Postbllok memorial in Tirana"]
  ]),
  "fustanella-farm": venueAlbum("fustanella-farm", "Municipality of Tirana", "https://tirana.al/pika-interesi/fustanella-farm", [
    ["terrace", "https://tirana.al/uploads/images/points-of-interes/20230426124921_the-terrace-with-the.jpg", "The terrace at Fustanella Farm"]
  ], true),
  "blerina-farm": venueAlbum("blerina-farm", "Blerina’s Agritourism", "https://www.blerinaagritourism.com/", [
    ["farm", "https://static.wixstatic.com/media/ed8173_ebe72c5c694d49dc8aaa71598c630442%7Emv2.jpg/v1/fit/w_2500,h_1330,al_c/ed8173_ebe72c5c694d49dc8aaa71598c630442%7Emv2.jpg", "Blerina’s Agritourism setting"],
    ["venue", "https://static.wixstatic.com/media/ed8173_a626275e84c142d39164bdfa50face59~mv2.jpg/v1/fit/w_1365,h_650,q_90,enc_avif,quality_auto/ed8173_a626275e84c142d39164bdfa50face59~mv2.jpg", "A view from Blerina’s Agritourism"],
    ["setting", "https://static.wixstatic.com/media/ed8173_b8f9be00800945c09abbfbc1060f8930~mv2.jpg/v1/fit/w_897,h_598,q_90,enc_avif,quality_auto/ed8173_b8f9be00800945c09abbfbc1060f8930~mv2.jpg", "Another view from the farm gallery"],
    ["visit", "https://static.wixstatic.com/media/ed8173_0f73a9a5876b490388ae4c8e838e4e9f~mv2.jpg/v1/fit/w_1920,h_861,q_90,enc_avif,quality_auto/ed8173_0f73a9a5876b490388ae4c8e838e4e9f~mv2.jpg", "A photo from Blerina’s Agritourism"]
  ], true),
  "crown-rooftop": [
    ...venueAlbum("crown-rooftop", "Best Rooftop", "https://www.bestrooftop.com/restaurant/the-crown-rooftop-dining/profile", [
      ["terrace", "https://www.bestrooftop.com/storage/public/restaurants/6222-the-crown-rooftop-dining/profile/gallery/368010734_309976044921931_5707450419469075669_n.jpg", "The dining terrace at The Crown Rooftop"]
    ]),
    ...venueAlbum("crown-rooftop", "The Crown Tirana", "https://thecrowntirana.com/?page_id=109", [
      ["brunch", "https://thecrowntirana.com/wp-content/uploads/2025/07/image00001-3.webp", "Brunch at The Crown Rooftop"],
      ["kitchen", "https://thecrowntirana.com/wp-content/uploads/2025/07/IMG_0560.webp", "A dish from The Crown’s restaurant"]
    ], true)
  ],
  "mondial-terrace": venueAlbum("mondial-terrace", "Mondial Hotel on Tripadvisor", "https://www.tripadvisor.com/Search?q=Mondial%20Hotel%20Tirana", [
    ["terrace", "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/12/57/66/27/mondial-terrace.jpg?h=-1&s=1&w=700", "Mondial Terrace and rooftop pool"]
  ]),
  "xheko-rooftop": venueAlbum("xheko-rooftop", "Xheko Imperial", "https://xheko-imperial.com/dining/xheko-rooftop-restaurant/", [
    ["evening", "https://xheko-imperial.com/wp-content/uploads/2026/11/xheko-rooftop-restaurant-glass-roof-evening.webp", "Xheko Rooftop under its glass roof at night"],
    ["arches", "https://xheko-imperial.com/wp-content/uploads/2026/11/xheko-rooftop-restaurant-arches-flowers.webp", "Tables beneath the rooftop arches"],
    ["table", "https://xheko-imperial.com/wp-content/uploads/2026/11/xheko-rooftop-restaurant-table-setting.webp", "A long table set for dinner"],
    ["lounge", "https://xheko-imperial.com/wp-content/uploads/2026/11/xheko-rooftop-lounge-bar.webp", "The rooftop lounge bar"]
  ], true),
  "tirana-east-gate": venueAlbum("tirana-east-gate", "Live the World", "https://www.livetheworld.com/activities/albania/tirana-east-gate", [
    ["outside", "https://itinari-images.s3.eu-west-1.amazonaws.com/activity/images/original/6e37b889-7307-4acd-aaee-406c055c322a-teg.jpg", "The entrance to Tirana East Gate"]
  ]),
  "qtu-shopping": venueAlbum("qtu-shopping", "Municipality of Tirana", "https://vora360.city/entertainment.html", [
    ["outside", "https://tirana.al/uploads/images/points-of-interes/20180413125009_qtu.jpg", "The exterior of QTU Shopping Centre"]
  ], true),
  "kantina-enol": venueAlbum("kantina-enol", "Kantina Enol", "https://kantinaenol.com/degustim/?lang=en", [
    ["cellar", "https://kantinaenol.com/wp-content/themes/kantina-enol/assets/images/curated/cellar-room-1080.webp", "The tasting room at Kantina Enol"],
    ["vineyard", "https://kantinaenol.com/wp-content/themes/kantina-enol/assets/images/selected/vineyard-1536.webp", "Vineyard at Kantina Enol"],
    ["tasting", "https://kantinaenol.com/wp-content/themes/kantina-enol/assets/images/curated/tasting-wines-1080.webp", "Wines for tasting at Kantina Enol"]
  ], true),
  "kantina-shehi": venueAlbum("kantina-shehi", "Kantina Familjare Shehi", "https://kantinafamiljareshehi.al/en/wine-tasting/", [
    ["visit", "https://kantinafamiljareshehi.al/wp-content/uploads/2025/04/Vizitore-ne-kantine-Ardi-Asllani-Lorena-Shele-dhe-Brian-Bega-me-dt-12.03.2025.jpg", "Visitors at the Shehi family winery"],
    ["wine", "https://kantinafamiljareshehi.al/wp-content/uploads/2025/04/Varieteti-autokton-Shesh-i-Zi-prodhimi-2023.jpg", "The winery’s Shesh i Zi"]
  ], true),
  "villa-ferdinand": venueAlbum("villa-ferdinand", "Ferdinand Hotel Rooms", "https://www.ferdinandhotelrooms.com/", [
    ["entrance", "https://www.ferdinandhotelrooms.com/sites/ferdinandhotelrooms/files/1.jpg", "The entrance and covered garden seating at Vila Ferdinand"]
  ], true),
  "millennium-garden": venueAlbum("millennium-garden", "Millennium Garden on HappyCow", "https://www.happycow.net/reviews/millennium-garden-tirana-324776", [
    ["terrace", "https://images.happycow.net/venues/1024/32/47/hcmp324776_3588792.jpeg", "Millennium Garden’s outdoor seating in the evening"]
  ]),
  "aqua-blue-magic": venueAlbum("aqua-blue-magic", "Vorë 360", "https://vora360.city/entertainment.html", [
    ["park", "https://vora360.city/assets/ent.photos/entphotos25.webp", "Blue Magic Water Aquapark"],
    ["slides", "https://vora360.city/assets/ent.photos/entphotos26.webp", "A waterslide at Blue Magic Water Aquapark"]
  ]),
}
