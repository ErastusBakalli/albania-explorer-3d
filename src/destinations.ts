import { thethStops, type PointOfInterest } from './thethCatalog'

export type { PointOfInterest } from './thethCatalog'

export type MapTarget = {
  id: string
  name: string
  coordinates: [longitude: number, latitude: number]
  zoom: number
  bearing: number
  pitch: number
}

export type Destination = MapTarget & {
  category: string
  description: string
  experience: string
  food: string
  urban?: true
  pointsOfInterest?: PointOfInterest[]
  photoCredit: string
  photoSource: string
  photoLicense: string
}

export const destinations: Destination[] = [
  {
    id: 'tirana',
    name: 'Tirana',
    coordinates: [19.8187, 41.3275],
    category: 'Capital city',
    urban: true,
    description: 'Albania’s capital brings together painted façades, lively markets and the wide, walkable Skanderbeg Square.',
    experience: 'Visit Bunk’Art 2, a Cold War bunker turned museum, near Skanderbeg Square.',
    food: 'Fërgesë Tirane, a baked dish of peppers, tomatoes and fresh curd cheese.',
    zoom: 15.7,
    bearing: -16,
    pitch: 56,
    photoCredit: 'Predrag Bubalo',
    photoSource: 'Skanderbeg_Square_Tirana.jpg',
    photoLicense: 'BY-SA 2.0',
  },
  {
    id: 'berat',
    name: 'Berat',
    coordinates: [19.9499, 40.7058],
    category: 'UNESCO old town',
    urban: true,
    description: 'White Ottoman houses climb the hills above the Osum River in the city known for its thousand windows.',
    experience: 'Walk through the inhabited lanes of Berat Castle and visit the Onufri Iconographic Museum.',
    food: 'Tavë kosi, lamb baked in a tangy yogurt and egg custard.',
    zoom: 15.55,
    bearing: 68,
    pitch: 57,
    photoCredit: 'Christoph Strässler',
    photoSource: 'Mangalem_district_(Town_of_a_Thousand_Windows)_in_Berat,_Albania.jpg',
    photoLicense: 'BY-SA 4.0',
  },
  {
    id: 'gjirokaster',
    name: 'Gjirokastër',
    coordinates: [20.1389, 40.0758],
    category: 'Stone city',
    urban: true,
    description: 'Slate roofs and steep cobbled lanes give this UNESCO-listed hillside city its distinctive character.',
    experience: 'Explore the Old Bazaar and tour a traditional Ottoman tower house such as Zekate House.',
    food: 'Qifqi, rice and egg balls seasoned with mint and fried in a special pan.',
    zoom: 15.55,
    bearing: -28,
    pitch: 59,
    photoCredit: 'Joonas Lyytinen',
    photoSource: 'Gjirokaster_roofs.jpg',
    photoLicense: 'BY 2.0',
  },
  {
    id: 'theth',
    name: 'Theth',
    coordinates: [19.7812, 42.3893],
    category: 'Albanian Alps',
    description: 'Stone houses and a small village church sit in a deep valley beneath the limestone peaks of the Albanian Alps.',
    experience: 'Visit the stone church and the historic lock-in tower to learn about village life and local customs.',
    food: 'Flija, layers of thin batter baked slowly beneath a heated metal lid.',
    zoom: 14.45,
    bearing: -12,
    pitch: 64,
    pointsOfInterest: thethStops,
    photoCredit: 'peter_h',
    photoSource: 'Theth_Church_Albania.jpg',
    photoLicense: 'CC0 1.0',
  },
  {
    id: 'saranda',
    name: 'Sarandë',
    coordinates: [20.0059, 39.8737],
    category: 'Ionian coast',
    urban: true,
    description: 'A palm-lined promenade curves around a bright Ionian bay on Albania’s southern coast.',
    experience: 'Explore the ancient theatre, basilica and city walls at nearby Butrint.',
    food: 'Grilled Ionian sea bass with lemon and olive oil.',
    zoom: 15.45,
    bearing: 18,
    pitch: 56,
    photoCredit: 'ZNZ',
    photoSource: 'Ag.Saranda_-_Panorama_View.jpg',
    photoLicense: 'BY-SA 3.0',
  },
]
