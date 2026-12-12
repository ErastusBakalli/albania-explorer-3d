import type { TiranaPlace } from './tiranaCatalog.ts'

type LocationMedia = Pick<TiranaPlace, 'coordinates' | 'placeId'> & { photo?: TiranaPlace['photo'] }

export const locationMedia: Partial<Record<string, LocationMedia>> = {
  "skanderbeg-square": {
    "coordinates": [
      19.81833333,
      41.32833333
    ],
    "photo": {
      "file": "Skanderbeg square from the Municipality building rooftop.jpeg",
      "author": "Leeturtle",
      "license": "BY-SA 3.0",
      "caption": "Skanderbeg Square"
    }
  },
  "grand-park": {
    "coordinates": [
      19.82222222,
      41.31277778
    ],
    "photo": {
      "file": "Tirana from South.jpg",
      "author": "Albinfo",
      "license": "BY-SA 3.0",
      "caption": "Grand Park of Tirana"
    }
  },
  "ethem-bey": {
    "coordinates": [
      19.81916667,
      41.32777778
    ],
    "photo": {
      "file": "Tirana, Xhamia e Et'hem Beut, 2024-10 CN-04.jpg",
      "author": "Steffen Schmitz",
      "license": "BY-SA 4.0",
      "caption": "Et'hem Bey Mosque"
    }
  },
  "clock-tower": {
    "photo": {
      "file": "Torre del Reloj, Tirana, Albania, 2014-04-17, DD 08.JPG",
      "author": "Diego Delso",
      "license": "BY-SA 3.0",
      "caption": "Tirana Clock Tower"
    },
    "coordinates": [
      19.81968,
      41.32774
    ]
  },
  "house-of-leaves": {
    "coordinates": [
      19.81647,
      41.32667
    ],
    "photo": {
      "file": "House of Leaves Museum Tirana - Interior Staircase - 2026.jpg",
      "author": "Senada Kusi",
      "license": "BY-SA 4.0",
      "caption": "Staircase inside the House of Leaves"
    }
  },
  "tirana-castle": {
    "coordinates": [
      19.82194444,
      41.32638889
    ],
    "photo": {
      "file": "Kalaja e Tiranës.jpg",
      "author": "Ardit Ajdini",
      "license": "BY-SA 4.0",
      "caption": "Tirana Castle"
    }
  },
  "tirana-zoo": {
    "coordinates": [
      19.809389,
      41.307806
    ],
    "photo": {
      "file": "Tirana Zoo 2023.jpg",
      "author": "BBB2021",
      "license": "BY-SA 4.0",
      "caption": "Tirana Zoo"
    }
  },
  "rinia-park": {
    "coordinates": [
      19.81805556,
      41.32472222
    ],
    "photo": {
      "file": "Tirana's Rinia Park (Aug '15).jpeg",
      "author": "Kj1595",
      "license": "BY-SA 4.0",
      "caption": "Rinia Park"
    }
  },
  "orthodox-cathedral": {
    "coordinates": [
      19.8175,
      41.32638889
    ],
    "photo": {
      "file": "Orthodox Church Tirana 2016 albania.jpg",
      "author": "Photo: Daniel Flickr: https://www.flickr.com/photos/da-ni-el/",
      "license": "BY-SA 2.0",
      "caption": "Resurrection Cathedral, Tirana"
    }
  },
  "bektashi-center": {
    "coordinates": [
      19.8494,
      41.3313
    ],
    "photo": {
      "file": "World headquarters of the Bektashis building.jpg",
      "author": "Fjoralba Ismaili",
      "license": "BY-SA 4.0",
      "caption": "World Headquarters of the Bektashi"
    }
  },
  "tirana-mosaic": {
    "coordinates": [
      19.80416667,
      41.33
    ],
    "photo": {
      "file": "Tirana, Albania 2017-04 Tirana Mosaic 03.jpg",
      "author": "Pasztilla aka Attila Terbócs",
      "license": "BY-SA 4.0",
      "caption": "Tirana Mosaic"
    }
  },
  "tanners-bridge": {
    "coordinates": [
      19.8260496,
      41.3264243
    ],
    "photo": {
      "file": "Tanners' Bridge, Tirana, Albania 01.jpg",
      "author": "Pasztilla aka Attila Terbócs",
      "license": "BY-SA 4.0",
      "caption": "Tanners’ Bridge"
    }
  },
  "petrela-castle": {
    "coordinates": [
      19.854,
      41.255
    ],
    "photo": {
      "file": "Castillo de Petrela, Petrela, Albania, 2014-04-17, DD 07.JPG",
      "author": "Diego Delso",
      "license": "BY-SA 3.0",
      "caption": "Petrelë Castle"
    }
  },
  "bunkart1": {
    "coordinates": [
      19.8612073,
      41.3531404
    ],
    "photo": {
      "file": "Bunk'Art 1 Entrance.jpg",
      "author": "BBB2021",
      "license": "BY-SA 4.0",
      "caption": "Entrance to Bunk’Art 1"
    }
  },
  "birrari-ke-tori": {
    "coordinates": [
      19.8154923,
      41.3225263
    ]
  },
  "si-dielli": {
    "coordinates": [
      19.8244512,
      41.3300077
    ]
  },
  "illyrian-saloon": {
    "coordinates": [
      19.8181847,
      41.318171
    ]
  },
  "opings": {
    "coordinates": [
      19.822149,
      41.3263151
    ]
  },
  "meduza": {
    "coordinates": [
      19.8242337,
      41.3224722
    ]
  },
  "hops": {
    "coordinates": [
      19.8252367,
      41.3223679
    ]
  },
  "new-irish-pub": {
    "coordinates": [
      19.8169014,
      41.3215668
    ]
  },
  "sofra-ariut": {
    "coordinates": [
      19.8338546,
      41.3142209
    ]
  },
  "komiteti": {
    "coordinates": [
      19.82267,
      41.32352
    ],
    "photo": {
      "file": "Christmas Eve - Komiteti Cafe Museum, Tirana, Albania.jpg",
      "author": "Klejdi Shtrepi",
      "license": "BY-SA 4.0",
      "caption": "Christmas Eve at Komiteti Kafe Muzeum"
    }
  },
  "ceren-castle": {
    "placeId": "ChIJwQVt2ssxUBMRVGlAWC4YuI0"
  },
  "mrizi-tirana": {
    "coordinates": [
      19.82614,
      41.32683
    ],
    "placeId": "ChIJH7numosxUBMRP8QaYIRYAnY"
  },
  "tymi": {
    "placeId": "ChIJT77tAwYxUBMRGR4x27BUtNg",
    "coordinates": [
      19.81248,
      41.32856
    ]
  },
  "zgara-tirones": {
    "placeId": "ChIJq6q6MAYxUBMRmuw7rve8vac",
    "coordinates": [
      19.81056,
      41.32814
    ]
  },
  "artigiano-vila": {
    "coordinates": [
      19.82292,
      41.32241
    ]
  },
  "padam": {
    "coordinates": [
      19.82313,
      41.32208
    ]
  }
}
