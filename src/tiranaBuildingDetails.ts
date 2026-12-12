import { atlasFootprints, type Coordinates } from './tiranaAtlasData'

export const buildingDetails = {
  'toptani-shopping': { bearing: -112, pitch: 58, zoom: 17.55, vectorIds: [1771866122] },
  'emerald-mall': { bearing: 46, pitch: 60, zoom: 17.38, vectorIds: [147780360] },
  'tirana-east-gate': { bearing: -63, pitch: 60, zoom: 16.55, vectorIds: [2938981972] },
  'qtu-shopping': { bearing: -30, pitch: 59, zoom: 16.68, vectorIds: [2680221920, 710026130, 5310178920, 4770392510] },
  pyramid: { bearing: 80, pitch: 56, zoom: 17.55, vectorIds: [67861760] },
  'house-of-leaves': { bearing: -65, pitch: 53, zoom: 18.05, vectorIds: [150264070] },
  'namazgah-mosque': { bearing: -110, pitch: 58, zoom: 17.8, vectorIds: [67861760] },
  'tirana-opera': { bearing: 55, pitch: 55, zoom: 17.45, vectorIds: [23473380, 15722162780, 15722162660, 15722162722, 15722162750, 218085180, 15722162692, 68323640] },
  arena: { bearing: 65, pitch: 59, zoom: 16.95, vectorIds: [103110023] },
}
export type BuildingId = keyof typeof buildingDetails

export function hasBuildingDetail(id: string): id is BuildingId {
  return Object.hasOwn(buildingDetails, id)
}

export function buildingFootprint(id: BuildingId) {
  return atlasFootprints.features.find((feature) => feature.id === id)!
}

export function buildingCenter(id: BuildingId): Coordinates {
  const ring = buildingFootprint(id).geometry.coordinates[0].slice(0, -1)
  return ring.reduce<Coordinates>(([x, y], [lng, lat]) => [x + lng / ring.length, y + lat / ring.length], [0, 0])
}
