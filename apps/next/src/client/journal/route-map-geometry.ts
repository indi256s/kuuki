import type { LatLon } from '@kuuki/shared/geo'

export type Vec = readonly [number, number, number]
type Ring = { points: Float64Array; cut: Uint8Array; centre: Vec; reach: number }

export type Land = readonly Ring[]
export type RouteMapShape = {
  land: string
  seams: string
  radius: number
  from: readonly [number, number]
  to: readonly [number, number]
}

export const MAP_BOX = { width: 358, height: 148 } as const
export const MAP_FOCUS = { x: 262, y: 56, width: 120, height: 80 } as const
export const MAP_FADE = { from: 0.22, to: 0.6 } as const

const MAX_SCALE = 1060
const CORNER = Math.hypot(MAP_FOCUS.x, MAP_BOX.height - MAP_FOCUS.y)
export const MIN_STEP = 2
const MIN_SIZE = 2
const PAD = 8
export const SPILL = 40
const ANTIMERIDIAN = 180 - 1e-6
const LEFT = MAP_BOX.width * MAP_FADE.from - PAD
const SAME_PLACE = 1 - 1e-9
export const RAD = Math.PI / 180

export const unit = (lat: number, lon: number): Vec => {
  const level = Math.cos(lat * RAD)
  return [level * Math.cos(lon * RAD), level * Math.sin(lon * RAD), Math.sin(lat * RAD)]
}
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const normal = (v: Vec): Vec | null => {
  const length = Math.hypot(v[0], v[1], v[2])
  return length < 1e-9 ? null : [v[0] / length, v[1] / length, v[2] / length]
}
export const angle = (a: Vec, b: Vec) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))))
export const tenth = (value: number) => Math.round(value * 10) / 10

export function routeFrame(from: LatLon, to: LatLon) {
  const a = unit(from.lat, from.lon)
  const b = unit(to.lat, to.lon)
  if (dot(a, b) > SAME_PLACE) return null
  const centre: Vec = normal([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) ??
    normal(cross(a, [0, 0, 1])) ?? [1, 0, 0]
  const east = normal(cross([0, 0, 1], centre)) ?? [1, 0, 0]
  const north = cross(centre, east)
  return {
    a,
    b,
    centre,
    east,
    north,
    ax: dot(a, east),
    ay: -dot(a, north),
    bx: dot(b, east),
    by: -dot(b, north),
  }
}
const outside = (x: number, y: number) =>
  (x < LEFT ? 1 : x > MAP_BOX.width + PAD ? 2 : 0) |
  (y < -SPILL ? 4 : y > MAP_BOX.height + SPILL ? 8 : 0)

function prepareRing(outline: unknown): Ring | null {
  if (!Array.isArray(outline) || outline.length < 4) return null
  const points = new Float64Array(outline.length * 3)
  const cut = new Uint8Array(outline.length)
  const sum = [0, 0, 0]
  for (let i = 0; i < outline.length; i++) {
    const pair: unknown = outline[i]
    if (!Array.isArray(pair) || !Number.isFinite(pair[0]) || !Number.isFinite(pair[1])) return null
    const point = unit(pair[1], pair[0])
    points.set(point, i * 3)
    cut[i] = Math.abs(pair[0]) >= ANTIMERIDIAN ? 1 : 0
    sum[0] += point[0]
    sum[1] += point[1]
    sum[2] += point[2]
  }
  const centre = normal([sum[0], sum[1], sum[2]]) ?? [points[0], points[1], points[2]]
  let reach = 0
  for (let i = 0; i < points.length; i += 3)
    reach = Math.max(reach, angle(centre, [points[i], points[i + 1], points[i + 2]]))
  return { points, cut, centre, reach }
}

export function prepareLand(geojson: unknown): Land {
  const features = (geojson as { features?: unknown } | null)?.features
  if (!Array.isArray(features)) return []
  const rings: Ring[] = []
  for (const feature of features) {
    const geometry = (feature as { geometry?: { type?: unknown; coordinates?: unknown } } | null)
      ?.geometry
    const polygons =
      geometry?.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry?.type === 'MultiPolygon'
          ? geometry.coordinates
          : null
    if (!Array.isArray(polygons)) continue
    for (const polygon of polygons) {
      const ring = prepareRing(Array.isArray(polygon) ? polygon[0] : null)
      if (ring) rings.push(ring)
    }
  }
  return rings
}

export function routeMap(land: Land, from: LatLon, to: LatLon): RouteMapShape | null {
  const frame = routeFrame(from, to)
  if (!frame) return null
  const { centre, east, north, ax, ay, bx, by } = frame
  const fit = Math.min(MAP_FOCUS.width / Math.abs(bx - ax), MAP_FOCUS.height / Math.abs(by - ay))
  const scale = Math.min(MAX_SCALE, fit)
  const view = Math.asin(Math.min(1, CORNER / scale))

  let path = ''
  let seams = ''
  for (const ring of land) {
    if (angle(ring.centre, centre) > ring.reach + view) continue
    const { points, cut } = ring
    let outline = ''
    let kept = 0
    let front = false
    let before: readonly [number, number, number] | null = null
    let lastX = 0
    let lastY = 0
    let lastSide = 0
    let held: readonly [number, number] | null = null
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    const keep = (x: number, y: number) => {
      outline += `${kept ? 'L' : 'M'}${tenth(x)} ${tenth(y)}`
      kept++
      lastX = x
      lastY = y
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    for (let i = 0; i < points.length; i += 3) {
      const point: Vec = [points[i], points[i + 1], points[i + 2]]
      let x = dot(point, east)
      let y = -dot(point, north)
      const facing = dot(point, centre) >= 0
      if (facing) front = true
      else {
        const limb = Math.hypot(x, y) || 1
        x /= limb
        y /= limb
      }
      x = MAP_FOCUS.x + x * scale
      y = MAP_FOCUS.y + y * scale
      const side = outside(x, y)
      const onCut = cut[i / 3] === 1 && facing
      if (onCut && before && !(before[2] & side))
        seams += `M${tenth(before[0])} ${tenth(before[1])}L${tenth(x)} ${tenth(y)}`
      before = onCut ? [x, y, side] : null
      if (kept && side && side === lastSide) {
        held = [x, y]
        continue
      }
      if (held) keep(held[0], held[1])
      held = null
      lastSide = side
      if (kept && !onCut && Math.hypot(x - lastX, y - lastY) < MIN_STEP) continue
      keep(x, y)
    }
    if (held) keep(held[0], held[1])
    if (!front || kept < 3) continue
    if (maxX < LEFT || minX > MAP_BOX.width || maxY < -SPILL || minY > MAP_BOX.height + SPILL)
      continue
    if (maxX - minX < MIN_SIZE && maxY - minY < MIN_SIZE) continue
    path += `${outline}Z`
  }

  return {
    land: path,
    seams,
    radius: tenth(scale),
    from: [tenth(MAP_FOCUS.x + ax * scale), tenth(MAP_FOCUS.y + ay * scale)],
    to: [tenth(MAP_FOCUS.x + bx * scale), tenth(MAP_FOCUS.y + by * scale)],
  }
}
