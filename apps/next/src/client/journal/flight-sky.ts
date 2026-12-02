import type { LatLon } from '@kuuki/shared/geo'
import type { Land } from './route-map-geometry'

export type Vec = readonly [number, number, number]
export type SkyRoute = {
  centre: Vec
  dir: Vec
  east: Vec
  north: Vec
  omega: number
  turn: number
  chord: number
}
export type SkyView = { x: number; y: number; scale: number; width: number; height: number }
export type SkyEvent = { t: number; kind: 'sunrise' | 'sunset' }
export type SunSide = 'ahead' | 'behind' | 'right' | 'left'
export type SkyLight = 'day' | 'low' | 'twilight' | 'night'
export type SkySpan = { departMs: number; arriveMs: number; events: SkyEvent[] }
export type Sky = { route: SkyRoute; span: SkySpan | null }
export type SkyStory =
  | { kind: 'sunset'; side: 'left' | 'right' | null; before: number }
  | { kind: 'sunrise'; side: 'left' | 'right' | null; after: number }
  | { kind: 'night'; side: 'left' | 'right' | null; dark: number; before: number }
  | { kind: 'day' | 'lit' | 'dark' }

export const HORIZON = -0.833

const SAME_PLACE = 1 - 1e-9
const RAD = Math.PI / 180
const DAY_MS = 86400000
const MINUTE_MS = 60000
const EVENT_STEPS = 240
const REFINE_STEPS = 20
const SHADE_STEPS = 180
const ARC_STEPS = 48
const CONE = 35 * RAD
const MIN_STEP = 2
const SPILL = 40
const LONGEST_MS = DAY_MS
const CIVIL_DUSK = -6

const unit = (lat: number, lon: number): Vec => {
  const level = Math.cos(lat * RAD)
  return [level * Math.cos(lon * RAD), level * Math.sin(lon * RAD), Math.sin(lat * RAD)]
}
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normal = (v: Vec): Vec | null => {
  const length = Math.hypot(v[0], v[1], v[2])
  return length < 1e-9 ? null : [v[0] / length, v[1] / length, v[2] / length]
}
const mix = (a: Vec, b: Vec, ka: number, kb: number): Vec => [
  ka * a[0] + kb * b[0],
  ka * a[1] + kb * b[1],
  ka * a[2] + kb * b[2],
]
const angle = (a: Vec, b: Vec) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))))
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const tenth = (value: number) => Math.round(value * 10) / 10

export function skyRoute(from: LatLon, to: LatLon): SkyRoute | null {
  const a = unit(from.lat, from.lon)
  const b = unit(to.lat, to.lon)
  if (dot(a, b) > SAME_PLACE) return null
  const centre: Vec = normal([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) ??
    normal(cross(a, [0, 0, 1])) ?? [1, 0, 0]
  const dir = normal([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
  if (!dir) return null
  const east = normal(cross([0, 0, 1], centre)) ?? [1, 0, 0]
  const north = cross(centre, east)
  const ax = dot(a, east)
  const ay = -dot(a, north)
  const bx = dot(b, east)
  const by = -dot(b, north)
  return {
    centre,
    dir,
    east,
    north,
    omega: angle(a, b),
    turn: Math.atan2(bx - ax, by - ay),
    chord: Math.hypot(bx - ax, by - ay),
  }
}

export function sunAt(utcMs: number): Vec {
  const year = new Date(utcMs).getUTCFullYear()
  const start = Date.UTC(year, 0, 1)
  const f = (utcMs - start) / DAY_MS
  const hours = (f - Math.floor(f)) * 24
  const g = ((2 * Math.PI * DAY_MS) / (Date.UTC(year + 1, 0, 1) - start)) * (f - 0.5)
  const declination =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g)
  const equation =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g))
  return unit(declination / RAD, -15 * (hours - 12 + equation / 60))
}

export function routePoint(route: SkyRoute, t: number): Vec {
  const along = (t - 0.5) * route.omega
  return mix(route.centre, route.dir, Math.cos(along), Math.sin(along))
}

export function railOffset(route: SkyRoute, t: number) {
  return Math.sin((t - 0.5) * route.omega)
}

export function progressAt(route: SkyRoute, offset: number) {
  const half = Math.sin(route.omega / 2)
  return clamp((Math.asin(clamp(offset, -half, half)) + route.omega / 2) / route.omega, 0, 1)
}

export function sunElevation(route: SkyRoute, t: number, utcMs: number) {
  return Math.asin(clamp(dot(routePoint(route, t), sunAt(utcMs)), -1, 1)) / RAD
}

export function sunBearing(route: SkyRoute, t: number, utcMs: number) {
  const along = (t - 0.5) * route.omega
  const here = routePoint(route, t)
  const sun = sunAt(utcMs)
  const forward = mix(route.centre, route.dir, -Math.sin(along), Math.cos(along))
  const level = mix(sun, here, 1, -dot(sun, here))
  return Math.atan2(dot(level, cross(forward, here)), dot(level, forward))
}

export function sunSide(bearing: number): SunSide {
  const size = Math.abs(bearing)
  if (size < CONE) return 'ahead'
  if (size > Math.PI - CONE) return 'behind'
  return bearing > 0 ? 'right' : 'left'
}

export function skyLight(elevation: number): SkyLight {
  if (elevation > 6) return 'day'
  if (elevation > HORIZON) return 'low'
  return elevation > -12 ? 'twilight' : 'night'
}

export function skyEvents(route: SkyRoute, departMs: number, arriveMs: number): SkyEvent[] {
  if (arriveMs <= departMs) return []
  const lit = (t: number) => sunElevation(route, t, departMs + t * (arriveMs - departMs)) > HORIZON
  const events: SkyEvent[] = []
  let before = lit(0)
  for (let i = 1; i <= EVENT_STEPS; i++) {
    const now = lit(i / EVENT_STEPS)
    if (now !== before) {
      let low = (i - 1) / EVENT_STEPS
      let high = i / EVENT_STEPS
      for (let step = 0; step < REFINE_STEPS; step++) {
        const middle = (low + high) / 2
        if (lit(middle) === before) low = middle
        else high = middle
      }
      events.push({ t: (low + high) / 2, kind: now ? 'sunrise' : 'sunset' })
    }
    before = now
  }
  return events
}

export function flightSky(
  from: LatLon | undefined,
  to: LatLon | undefined,
  departUtc: string | null,
  arriveUtc: string | null,
): Sky | null {
  const route = from && to ? skyRoute(from, to) : null
  if (!route) return null
  const departMs = departUtc ? Date.parse(departUtc) : Number.NaN
  const arriveMs = arriveUtc ? Date.parse(arriveUtc) : Number.NaN
  const length = arriveMs - departMs
  if (!(length > 0 && length <= LONGEST_MS)) return { route, span: null }
  const events = skyEvents(route, departMs, arriveMs).filter(
    (event) => Math.min(event.t, 1 - event.t) * length >= MINUTE_MS,
  )
  return { route, span: { departMs, arriveMs, events } }
}

export function skyStory(route: SkyRoute, span: SkySpan): SkyStory | null {
  const { departMs, arriveMs } = span
  const minutes = (arriveMs - departMs) / 60000
  const at = (t: number) => departMs + t * (arriveMs - departMs)
  const side = (t: number) => {
    const seen = sunSide(sunBearing(route, t, at(t)))
    return seen === 'left' || seen === 'right' ? seen : null
  }
  const { events } = span
  const [first, second] = events
  if (!first) {
    const heights = Array.from({ length: EVENT_STEPS + 1 }, (_, i) =>
      sunElevation(route, i / EVENT_STEPS, at(i / EVENT_STEPS)),
    )
    if (heights.every((height) => height > HORIZON)) return { kind: 'lit' }
    return heights.every((height) => height <= CIVIL_DUSK) ? { kind: 'dark' } : null
  }
  if (!second)
    return first.kind === 'sunset'
      ? { kind: 'sunset', side: side(first.t), before: (1 - first.t) * minutes }
      : { kind: 'sunrise', side: side(first.t), after: first.t * minutes }
  if (events.length > 2) return null
  if (first.kind === 'sunrise') return { kind: 'day' }
  return {
    kind: 'night',
    side: side(second.t),
    dark: (second.t - first.t) * minutes,
    before: (1 - second.t) * minutes,
  }
}

const place = (route: SkyRoute, view: SkyView, x: number, y: number): [number, number] => {
  const cos = Math.cos(route.turn)
  const sin = Math.sin(route.turn)
  return [view.x + (x * cos - y * sin) * view.scale, view.y + (x * sin + y * cos) * view.scale]
}
const flat = (route: SkyRoute, point: Vec): [number, number] => [
  dot(point, route.east),
  -dot(point, route.north),
]
const joinPoints = (points: readonly (readonly [number, number])[]) =>
  `M${points.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z`

export function nightPath(route: SkyRoute, view: SkyView, sun: Vec, depression: number) {
  const sd = Math.sin(depression * RAD)
  const cd = Math.cos(depression * RAD)
  const u = normal(cross(sun, Math.abs(sun[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])) ?? [1, 0, 0]
  const w = cross(sun, u)
  const points: Vec[] = []
  const seen: boolean[] = []
  for (let i = 0; i < SHADE_STEPS; i++) {
    const around = (i / SHADE_STEPS) * 2 * Math.PI
    const p = mix(mix(u, w, cd * Math.cos(around), cd * Math.sin(around)), sun, 1, -sd)
    points.push(p)
    seen.push(dot(p, route.centre) >= 0)
  }
  let start = -1
  for (let i = 0; i < SHADE_STEPS; i++)
    if (seen[i] && !seen[(i + SHADE_STEPS - 1) % SHADE_STEPS]) start = i
  if (start < 0) {
    const facing = dot(route.centre, sun)
    if (seen[0])
      return facing < 0 ? joinPoints(points.map((p) => place(route, view, ...flat(route, p)))) : ''
    if (facing >= -sd) return ''
    const r = tenth(view.scale)
    return `M${tenth(view.x - r)} ${tenth(view.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  }
  const edge: [number, number][] = []
  for (let i = 0; i < SHADE_STEPS && seen[(start + i) % SHADE_STEPS]; i++)
    edge.push(flat(route, points[(start + i) % SHADE_STEPS]))
  const first = edge[0]
  const last = edge[edge.length - 1]
  const from = Math.atan2(last[1], last[0])
  let sweep = Math.atan2(first[1], first[0]) - from
  if (sweep < 0) sweep += 2 * Math.PI
  const middle = from + sweep / 2
  if (dot(mix(route.east, route.north, Math.cos(middle), -Math.sin(middle)), sun) >= -sd)
    sweep -= 2 * Math.PI
  const out = edge.map(([x, y]) => place(route, view, x, y))
  for (let i = 0; i <= ARC_STEPS; i++) {
    const around = from + (sweep * i) / ARC_STEPS
    out.push(place(route, view, Math.cos(around), Math.sin(around)))
  }
  return joinPoints(out)
}

export function landPath(land: Land, route: SkyRoute, view: SkyView) {
  const reach = Math.max(
    Math.hypot(view.x, view.y),
    Math.hypot(view.width - view.x, view.y),
    Math.hypot(view.x, view.height - view.y),
    Math.hypot(view.width - view.x, view.height - view.y),
  )
  const visible = Math.asin(Math.min(1, reach / view.scale))
  let path = ''
  let seams = ''
  for (const ring of land) {
    if (angle(ring.centre, route.centre) > ring.reach + visible) continue
    const { points, cut } = ring
    let outline = ''
    let kept = 0
    let lastX = 0
    let lastY = 0
    let before: readonly [number, number] | null = null
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let ringSeams = ''
    for (let i = 0; i < points.length; i += 3) {
      const point: Vec = [points[i], points[i + 1], points[i + 2]]
      let [fx, fy] = flat(route, point)
      const facing = dot(point, route.centre) >= 0
      if (!facing) {
        const limb = Math.hypot(fx, fy) || 1
        fx /= limb
        fy /= limb
      }
      const [x, y] = place(route, view, fx, fy)
      const onCut = cut[i / 3] === 1 && facing
      if (onCut && before)
        ringSeams += `M${tenth(before[0])} ${tenth(before[1])}L${tenth(x)} ${tenth(y)}`
      before = onCut ? [x, y] : null
      if (kept && !onCut && Math.hypot(x - lastX, y - lastY) < MIN_STEP) continue
      outline += `${kept ? 'L' : 'M'}${tenth(x)} ${tenth(y)}`
      kept++
      lastX = x
      lastY = y
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    if (kept < 3) continue
    if (maxX < -SPILL || minX > view.width + SPILL || maxY < -SPILL || minY > view.height + SPILL)
      continue
    path += `${outline}Z`
    seams += ringSeams
  }
  return { land: path, seams }
}
