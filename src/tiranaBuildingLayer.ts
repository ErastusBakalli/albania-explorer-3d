import { MercatorCoordinate, type CustomLayerInterface } from 'maplibre-gl'
import {
  BoxGeometry, BufferGeometry, Camera, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, Matrix4, Mesh, MeshStandardMaterial,
  Path, RepeatWrapping, Scene, Shape, SphereGeometry, SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three'
import { buildingCenter, buildingFootprint, type BuildingId } from './tiranaBuildingDetails'

type Point = [east: number, south: number]
type Rings = Point[][]
const material = (color: string) => new MeshStandardMaterial({ color, roughness: 0.8, side: DoubleSide })
const shrink = (rings: Rings, scale: number): Rings => rings.map((ring) => ring.map(([x, z]) => [x * scale, z * scale]))

function facade(colors: [string, string, string], style: 'glass' | 'window' | 'panel' | 'diamond', rows = 3) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const [base, frame, glass] = colors
  const w = canvas.width
  const h = canvas.height
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  if (style === 'diamond') {
    ctx.strokeStyle = frame
    ctx.lineWidth = 4
    for (let x = -w; x <= w * 2; x += 64) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + h / 2, h)
      ctx.moveTo(x, 0)
      ctx.lineTo(x - h / 2, h)
      ctx.stroke()
    }
  } else {
    const columns = style === 'panel' ? 6 : 5
    const cellWidth = w / columns
    const cellHeight = h / rows
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = column * cellWidth
        const y = row * cellHeight
        const inset = style === 'window' ? cellWidth * 0.28 : 2
        const top = style === 'window' ? cellHeight * 0.18 : 2
        const window = ctx.createLinearGradient(x, y, x + cellWidth, y + cellHeight)
        window.addColorStop(0, (column + row) % 3 === 0 ? frame : glass)
        window.addColorStop(1, style === 'panel' ? frame : '#344958')
        ctx.fillStyle = window
        ctx.fillRect(x + inset, y + top, cellWidth - inset * 2, cellHeight - top * 2)
        ctx.fillStyle = '#e0eaff39'
        ctx.fillRect(x + inset + 1, y + top + 2, cellWidth - inset * 2 - 2, 2)
      }
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.anisotropy = 4
  return new MeshStandardMaterial({ map: texture, roughness: style === 'glass' ? 0.4 : 0.79, side: DoubleSide })
}

function slab(group: Group, [outer, ...holes]: Rings, top: number, surface: MeshStandardMaterial, depth = 0.28) {
  const path = (ring: Point[]) => ring.map(([x, z]) => new Vector2(x, -z))
  const outline = new Shape(path(outer))
  outline.holes = holes.map((ring) => new Path(path(ring)))
  const geometry = new ExtrudeGeometry(outline, { depth, bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  const mesh = new Mesh(geometry, surface)
  mesh.position.y = top - depth
  group.add(mesh)
}

function walls(group: Group, rings: Rings, bottom: number, top: number, surface: MeshStandardMaterial, repeat = 26) {
  const positions: number[] = []
  const uvs: number[] = []
  for (const ring of rings) {
    let start = 0
    ring.forEach(([x, z], index) => {
      const [nextX, nextZ] = ring[(index + 1) % ring.length]
      const end = start + Math.hypot(nextX - x, nextZ - z) / repeat
      positions.push(x, bottom, z, nextX, bottom, nextZ, x, top, z, nextX, bottom, nextZ, nextX, top, nextZ, x, top, z)
      uvs.push(start, 0, end, 0, start, 1, end, 0, end, 1, start, 1)
      start = end
    })
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  group.add(new Mesh(geometry, surface))
}

function block(group: Group, x: number, z: number, bottom: number, width: number, depth: number, height: number, surface: MeshStandardMaterial, angle = 0) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), surface)
  mesh.position.set(x, bottom + height / 2, z)
  mesh.rotation.y = angle
  group.add(mesh)
}

function volume(group: Group, rings: Rings, base: number, top: number, facade: MeshStandardMaterial, roof: MeshStandardMaterial) {
  walls(group, rings, base, top, facade)
  slab(group, rings, top, roof)
}

function dome(group: Group, x: number, z: number, y: number, radius: number, surface: MeshStandardMaterial) {
  const mesh = new Mesh(new SphereGeometry(radius, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), surface)
  mesh.position.set(x, y, z)
  mesh.scale.y = 0.67
  group.add(mesh)
}

function terraceWing(ring: Point[], side: number, edge: number): Point[] {
  return ring.flatMap((a, index) => {
    const b = ring[(index + 1) % ring.length]
    const first = side * a[0] - edge
    const second = side * b[0] - edge
    const points: Point[] = first >= 0 ? [a] : []
    if ((first >= 0) !== (second >= 0)) {
      const t = first / (first - second)
      points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    return points
  })
}

function build(id: BuildingId, rings: Rings, height: number) {
  const group = new Group()
  const glass = () => facade(['#364e65', '#476778', '#7190a7'], 'glass', 2)
  if (id === 'toptani-shopping') {
    const paleGlass = facade(['#839197', '#a6b6bb', '#c4d4db'], 'glass', 7)
    const roof = material('#c4c8c5')
    const trim = material('#7c8c95')
    volume(group, rings, 0, 4.6, glass(), trim)
    volume(group, rings, 4.6, height, paleGlass, roof)
    slab(group, shrink(rings, 1.009), height + 0.32, trim, 0.32)
    block(group, -8, -11, height, 22, 12, 2.2, roof)
    block(group, 18, 12, height, 15, 10, 1.8, roof)
    block(group, 18, 12, height + 1.8, 12, 7, 0.22, trim)
  } else if (id === 'emerald-mall') {
    const ivory = facade(['#d8d8cf', '#e8edec', '#8e9da6'], 'window', 2)
    const terrace = material('#849274')
    const rim = material('#e2e1d8')
    volume(group, rings, 0, 4.3, glass(), rim)
    volume(group, rings, 4.3, 9, facade(['#444b50', '#647078', '#a5a9a6'], 'panel', 3), rim)
    const [outer] = shrink(rings, 0.91)
    for (const side of [-1, 1]) {
      const limits = side < 0 ? [2, 9, 15, 23, 30] : [2, 8, 14, 22]
      limits.forEach((edge, i) => {
        const wing = [terraceWing(outer, side, edge)]
        const top = 13.8 + i * 4.8
        volume(group, wing, top - 4.8, top, ivory, i < limits.length - 1 ? terrace : rim)
        walls(group, wing, top, top + 0.3, rim)
      })
    }
  } else if (id === 'tirana-east-gate' || id === 'qtu-shopping') {
    const isTeg = id === 'tirana-east-gate'
    const roof = material(isTeg ? '#c7c8bc' : '#acacae')
    const roofUnit = material('#d8d9d1')
    const edge = material(isTeg ? '#e4e4df' : '#a52738')
    volume(group, rings, 0, 3.2, glass(), roof)
    const facing = isTeg ? facade(['#abb4ba', '#d7dce0', '#98a8b4'], 'panel', 5)
      : facade(['#dc3654', '#772034', '#972035'], 'diamond')
    volume(group, rings, 3.2, height, facing, roof)
    slab(group, shrink(rings, 1.007), height + 0.32, edge, 0.32)
    slab(group, shrink(rings, 0.983), height + 0.41, roof, 0.13)
    const units = isTeg ? [[-48, 70, 40, 29], [-22, 18, 41, 23], [14, -29, 36, 34], [66, -75, 33, 31]]
      : [[5, 37, 34, 60], [-8, -38, 29, 44]]
    for (const [x, z, width, depth] of units) {
      const angle = isTeg ? -0.57 : -0.37
      block(group, x, z, height, width, depth, 2, roofUnit, angle)
      block(group, x, z, height + 2, width * 0.62, depth * 0.22, 0.25, edge, angle)
    }
  } else if (id === 'pyramid') {
    const concrete = material('#d6d4cc')
    const tread = material('#e9e6dd')
    for (let i = 0; i < 19; i++) {
      const y = i * height / 19
      volume(group, shrink(rings, 1 - i * 0.044), y, y + height / 19, concrete, tread)
    }
    block(group, 0, 0, height, 7, 7.5, 0.5, material('#9daeb8'))
  } else if (id === 'house-of-leaves') {
    const plaster = facade(['#c3ba9c', '#ddd6b8', '#79928b'], 'window', 2)
    const tile = material('#8c493e')
    volume(group, rings, 0, height - 2, plaster, tile)
    for (let i = 0; i < 7; i++) slab(group, shrink(rings, 1.04 - i * 0.126), height - 1.65 + i * 0.34, tile, 0.36)
    block(group, -3.4, -1.8, height - 0.3, 1.4, 1.4, 1.44, material('#caa88a'))
  } else if (id === 'namazgah-mosque') {
    const stone = facade(['#d3c9b6', '#e5dbc4', '#81949e'], 'window', 2)
    const lead = material('#6e8395')
    const roof = material('#cbc7bc')
    volume(group, rings, 0, height, stone, roof)
    const [[minX, minZ], [maxX, maxZ]] = rings[0].reduce<[[number, number], [number, number]]>(
      ([[a, b], [c, d]], [x, z]) => [[Math.min(a, x), Math.min(b, z)], [Math.max(c, x), Math.max(d, z)]],
      [[Infinity, Infinity], [-Infinity, -Infinity]],
    )
    const radius = Math.min(maxX - minX, maxZ - minZ) * 0.21
    dome(group, 0, 0, height, radius, lead)
    for (const [x, z] of [[minX * 0.72, minZ * 0.72], [maxX * 0.72, minZ * 0.72], [minX * 0.72, maxZ * 0.72], [maxX * 0.72, maxZ * 0.72]]) {
      dome(group, x * 0.60, z * 0.60, height, radius * 0.35, lead)
      const tower = new Mesh(new CylinderGeometry(0.94, 1.17, height * 1.85, 12), roof)
      tower.position.set(x * 1.14, height * 0.925, z * 1.14)
      group.add(tower)
      const tip = new Mesh(new CylinderGeometry(0.05, 0.99, 4.6, 12), lead)
      tip.position.set(x * 1.14, height * 1.85 + 2.3, z * 1.14)
      group.add(tip)
    }
  } else if (id === 'tirana-opera') {
    const stone = material('#c1b49b')
    volume(group, rings, 0, height, facade(['#c7bdab', '#dcd5c4', '#73808a'], 'window', 3), stone)
    slab(group, shrink(rings, 1.016), height + 0.45, stone, 0.48)
    wallColumns(group, rings[0], height, stone)
  } else {
    const dark = material('#30313b')
    const red = facade(['#322630', '#bc3e46', '#7f2539'], 'panel', 5)
    volume(group, rings, 0, height * 0.26, glass(), dark)
    volume(group, rings, height * 0.26, height, red, dark)
    slab(group, shrink(rings, 1.009), height + 0.48, material('#777780'), 0.48)
    const field = rings[1]
    if (field) slab(group, [field], 0.18, material('#527246'), 0.18)
  }
  return group
}

function wallColumns(group: Group, ring: Point[], height: number, stone: MeshStandardMaterial) {
  const [a, b] = ring.map((a, index) => [a, ring[(index + 1) % ring.length]] as const)
    .reduce((longest, edge) => {
      const length = ([a, b]: typeof edge) => Math.hypot(b[0] - a[0], b[1] - a[1])
      return length(edge) > length(longest) ? edge : longest
    })
  for (let i = 1; i <= 10; i++) {
    const t = i / 11
    const x = a[0] + (b[0] - a[0]) * t
    const z = a[1] + (b[1] - a[1]) * t
    block(group, x * 1.02, z * 1.02, 0, 1.2, 1.2, height * 0.86, stone)
  }
}

export function tiranaBuildingLayer(id: BuildingId): CustomLayerInterface {
  const center = MercatorCoordinate.fromLngLat(buildingCenter(id), 0)
  const scale = center.meterInMercatorCoordinateUnits()
  const footprint = buildingFootprint(id)
  const rings = footprint.geometry.coordinates.map((ring) => ring.slice(0, -1).map(([lng, lat]): Point => {
    const vertex = MercatorCoordinate.fromLngLat([lng, lat])
    return [(vertex.x - center.x) / scale, (vertex.y - center.y) / scale]
  }))
  const scene = new Scene()
  const sun = new DirectionalLight('#fff2dc', 2.1)
  sun.position.set(-70, 140, 100)
  scene.add(new HemisphereLight('#e9f5ff', '#9a8f9e', 1.85), sun, build(id, rings, footprint.properties.height))
  const local = new Matrix4().makeTranslation(center.x, center.y, center.z)
    .multiply(new Matrix4().makeScale(scale, -scale, scale))
    .multiply(new Matrix4().makeRotationX(Math.PI / 2))
  const camera = new Camera()
  let renderer: WebGLRenderer | undefined
  return {
    id: 'atlas-building-detail', type: 'custom', renderingMode: '3d',
    onAdd(map, gl) {
      renderer = new WebGLRenderer({ canvas: map.getCanvas(), context: gl as WebGL2RenderingContext })
      renderer.autoClear = false
    },
    render(_gl, input) {
      if (!renderer) return
      camera.projectionMatrix.fromArray(input.defaultProjectionData.mainMatrix).multiply(local)
      renderer.resetState()
      renderer.render(scene, camera)
    },
    onRemove() {
      const surfaces = new Set<MeshStandardMaterial>()
      scene.traverse((node) => {
        if (!(node instanceof Mesh)) return
        node.geometry.dispose()
        surfaces.add(node.material)
      })
      for (const surface of surfaces) {
        surface.map?.dispose()
        surface.dispose()
      }
      renderer?.dispose()
    },
  }
}
