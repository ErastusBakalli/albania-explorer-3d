import type { FilterSpecification, LayerSpecification, RasterDEMSourceSpecification, StyleSpecification } from 'maplibre-gl'

import type { RasterSourceSpecification, SymbolLayerSpecification } from 'maplibre-gl'
import { orthophotoProtocol } from './orthophoto'

export const basemapUrl = 'https://tiles.openfreemap.org/styles/liberty'
export const terrainId = 'albania-elevation'
export const terrainSource: RasterDEMSourceSpecification = {
  type: 'raster-dem',
  url: 'https://tiles.mapterhorn.com/tilejson.json',
  tileSize: 512,
  encoding: 'terrarium',
}

const vectorSource = 'openmaptiles'
export const satelliteId = 'sentinel-2'
export const aerialId = 'asig-orthophoto'
const regionalAerialId = 'asig-orthophoto-overview'
const coastalAerialId = 'asig-saranda-2007'
export const grunasImageryId = 'asig-grunas-satellite-2026'
const aerialTiles = (workspace: string, layer: string) =>
  `${orthophotoProtocol}://https://geoportal.asig.gov.al/service/${workspace}/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=${workspace}:${layer}&STYLES=&SRS=EPSG:3857&FORMAT=image/png&TRANSPARENT=TRUE&WIDTH=512&HEIGHT=512&BBOX={bbox-epsg-3857}`

export const aerialSource: RasterSourceSpecification = {
  type: 'raster',
  tiles: [aerialTiles('orthophoto_2015', 'OrthoImagery_20cm')],
  bounds: [18.77, 39.53, 21.18, 42.76],
  tileSize: 512,
}

export const satelliteSource: RasterSourceSpecification = {
  type: 'raster',
  tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg'],
  tileSize: 256,
  maxzoom: 14,
}

export const buildingLayerId = 'destination-buildings'
const cityBuildings: LayerSpecification = {
  id: buildingLayerId,
  type: 'fill-extrusion',
  source: vectorSource,
  'source-layer': 'building',
  minzoom: 15,
  layout: { visibility: 'none' },
  filter: [
    'all',
    ['!', ['has', 'hide_3d']],
    ['>', ['number', ['get', 'render_height'], 0], 0],
  ],
  paint: {
    'fill-extrusion-height': ['number', ['get', 'render_height'], 0],
    'fill-extrusion-base': ['number', ['get', 'render_min_height'], 0],
    'fill-extrusion-color': [
      'interpolate', ['linear'], ['number', ['get', 'render_height'], 0],
      0, '#938c7e', 15, '#b8ab92', 45, '#d4c6aa', 100, '#e5dfd1',
    ],
    'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.65, 0.88],
  },
}

const roadFilter = (classes: string[]): FilterSpecification => [
  'all',
  ['==', ['geometry-type'], 'LineString'],
  ['match', ['get', 'class'], classes, true, false],
  ['!=', ['get', 'brunnel'], 'tunnel'],
]

const roads: { id: string; classes: string[]; zoom: number; width: number; color: string }[] = [
  { id: 'local', classes: ['minor', 'service', 'track', 'path'], zoom: 13, width: 2.1, color: '#edf1e5' },
  { id: 'regional', classes: ['secondary', 'tertiary'], zoom: 9.5, width: 2.6, color: '#f4edcd' },
  { id: 'main', classes: ['motorway', 'trunk', 'primary'], zoom: 5.5, width: 3.1, color: '#f4cf83' },
]

export function styleBasemap(style: StyleSpecification): StyleSpecification {
  const fallbackLayers = style.layers.filter((layer) => {
    if (layer.type === 'fill-extrusion') return false
    if (!('source-layer' in layer)) return layer.type !== 'symbol'
    return !['transportation', 'transportation_name', 'boundary', 'place'].includes(layer['source-layer'] ?? '')
      && layer.type !== 'symbol'
  })

  const borders: LayerSpecification[] = style.layers.flatMap((layer) => {
    if (layer.type !== 'line' || !['boundary_2', 'boundary_disputed'].includes(layer.id)) return []
    return [{ ...layer, paint: {
      ...layer.paint,
      'line-color': '#f0ebd7',
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.68, 10, 0.32, 13, 0.15],
      'line-width': 1.05,
    } }]
  })

  const roadLayers: LayerSpecification[] = roads.flatMap(({ id, classes, zoom, width, color }) => {
    const shared = {
      type: 'line' as const,
      source: vectorSource,
      'source-layer': 'transportation',
      minzoom: zoom,
      filter: roadFilter(classes),
      layout: { 'line-cap': 'round' as const, 'line-join': 'round' as const },
    }
    return [
      { ...shared, id: `roads-${id}-casing`, paint: {
        'line-color': '#1a2118',
        'line-width': ['interpolate', ['linear'], ['zoom'], zoom, 1.35, 16, width + 1.25, 19, width + 2.2],
        'line-opacity': 0.75,
      } },
      { ...shared, id: `roads-${id}`, paint: {
        'line-color': color,
        'line-width': ['interpolate', ['linear'], ['zoom'], zoom, 0.65, 16, width, 19, width + 1],
        'line-opacity': id === 'local' ? 0.69 : 0.89,
      } },
    ]
  })

  const labels: LayerSpecification[] = style.layers.flatMap((layer) => {
    if (layer.type !== 'symbol') return []
    const place = layer['source-layer'] === 'place'
    if (!place && !['highway-name-major', 'highway-name-minor'].includes(layer.id)) return []
    if (layer.id === 'label_state') return []
    const layout: SymbolLayerSpecification['layout'] = {
      ...layer.layout,
      'text-field': ['coalesce', ['get', 'name_en'], ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']],
    }
    delete layout['icon-image']
    if (!place) layout['symbol-spacing'] = 245
    return [{ ...layer, layout, paint: {
      'text-color': place ? '#fbf8e9' : '#fff2ce',
      'text-halo-color': '#19221c',
      'text-halo-width': 1.35,
      'text-halo-blur': 0.22,
    } }]
  })

  return {
    ...style,
    sources: {
      ...style.sources,
      [satelliteId]: satelliteSource,
      [aerialId]: {
        ...aerialSource,
        minzoom: 13,
        maxzoom: 18,
      },
      [regionalAerialId]: { ...aerialSource, minzoom: 9, maxzoom: 12 },
      [coastalAerialId]: {
        type: 'raster',
        tiles: [aerialTiles('orthophoto_2007', 'OrthoImagery')],
        bounds: [19.90, 39.79, 20.10, 39.95],
        tileSize: 512,
        minzoom: 13,
        maxzoom: 17,
      },
      [grunasImageryId]: {
        type: 'raster',
        tiles: ['https://di-albania-satellite1.img.arcgis.com/arcgis/rest/services/rgb/Albania2026RGBwgs84/MapServer/tile/{z}/{y}/{x}?blankTile=false'],
        bounds: [19.778, 42.366, 19.813, 42.386],
        tileSize: 256,
        minzoom: 15,
        maxzoom: 18,
      },
    },
    layers: [
      ...fallbackLayers,
      { id: satelliteId, type: 'raster', source: satelliteId, paint: {
        'raster-fade-duration': 350,
        'raster-saturation': -0.18,
      } },
      { id: regionalAerialId, type: 'raster', source: regionalAerialId, minzoom: 9, paint: {
        'raster-fade-duration': 350,
        'raster-saturation': 0.06,
        'raster-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 11, 1],
      } },
      { id: coastalAerialId, type: 'raster', source: coastalAerialId, minzoom: 13, paint: {
        'raster-fade-duration': 450,
        'raster-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.1, 1],
      } },
      { id: aerialId, type: 'raster', source: aerialId, minzoom: 13, paint: {
        'raster-fade-duration': 450,
        'raster-saturation': 0.06,
      } },
      { id: grunasImageryId, type: 'raster', source: grunasImageryId, minzoom: 15.2,
        layout: { visibility: 'none' },
        paint: { 'raster-fade-duration': 450 },
      },
      ...borders,
      ...roadLayers,
      cityBuildings,
      ...labels,
    ],
  }
}
