import { expect, it } from 'vitest'
import {
  flightSky,
  landPath,
  nightPath,
  progressAt,
  railOffset,
  skyEvents,
  skyRoute,
  skyStory,
  sunAt,
  sunBearing,
  sunSide,
  type SkyRoute,
  type SkyView,
} from './flight-sky'
import { prepareLand } from './route-map-geometry'

const LHR = { lat: 51.47, lon: -0.4543 }
const TBS = { lat: 41.6692, lon: 44.9547 }
const SIN = { lat: 1.3644, lon: 103.9915 }
const LIS = { lat: 38.7742, lon: -9.1342 }
const FCO = { lat: 41.8003, lon: 12.2389 }
const EWR = { lat: 40.6925, lon: -74.1687 }

const DEGREES = 180 / Math.PI

function fly(from: typeof LHR, to: typeof LHR, depart: string, minutes: number) {
  const route = skyRoute(from, to) as SkyRoute
  const departMs = Date.parse(depart)
  const arriveMs = departMs + minutes * 60000
  const events = skyEvents(route, departMs, arriveMs).map((event) => {
    const bearing = sunBearing(route, event.t, departMs + event.t * (arriveMs - departMs))
    return { ...event, bearing: bearing * DEGREES, side: sunSide(bearing) }
  })
  return { route, departMs, arriveMs, events }
}

it('finds the sunset over the right shoulder on London to Tbilisi', () => {
  const { events } = fly(LHR, TBS, '2026-11-29T09:25:00Z', 305)
  expect(events).toHaveLength(1)
  expect(events[0].kind).toBe('sunset')
  expect(Math.abs(events[0].t - 0.858)).toBeLessThan(0.01)
  expect(Math.abs(events[0].bearing - 121)).toBeLessThan(3)
  expect(events[0].side).toBe('right')
})

it('finds sunset behind and sunrise on the left on London to Singapore', () => {
  const { events } = fly(LHR, SIN, '2026-10-02T10:25:00Z', 760)
  expect(events.map((event) => event.kind)).toEqual(['sunset', 'sunrise'])
  expect(Math.abs(events[0].t - 0.321)).toBeLessThan(0.01)
  expect(events[0].side).toBe('behind')
  expect(Math.abs(events[0].bearing - 151)).toBeLessThan(3)
  expect(Math.abs(events[1].t - 0.988)).toBeLessThan(0.01)
  expect(events[1].side).toBe('left')
  expect(Math.abs(events[1].bearing + 49)).toBeLessThan(3)
})

it('finds the sunset behind on Lisbon to Rome', () => {
  const { events } = fly(LIS, FCO, '2026-12-05T15:40:00Z', 175)
  expect(events).toHaveLength(1)
  expect(events[0].kind).toBe('sunset')
  expect(Math.abs(events[0].t - 0.354)).toBeLessThan(0.01)
  expect(events[0].side).toBe('behind')
  expect(Math.abs(events[0].bearing - 164)).toBeLessThan(3)
})

it('has no route for identical endpoints and maps rail offsets back to progress', () => {
  expect(skyRoute(LHR, LHR)).toBeNull()
  const route = skyRoute(LHR, SIN) as SkyRoute
  for (const t of [0, 0.25, 0.5, 0.9, 1])
    expect(progressAt(route, railOffset(route, t))).toBeCloseTo(t, 9)
})

it('draws no night when the sun sits over the route and some at arrival', () => {
  const { route, arriveMs } = fly(LHR, TBS, '2026-11-29T09:25:00Z', 305)
  const view: SkyView = { x: 104, y: 187, scale: 451, width: 390, height: 392 }
  expect(nightPath(route, view, route.centre, 6)).toBe('')
  const night = nightPath(route, view, sunAt(arriveMs), 0)
  expect(night.startsWith('M')).toBe(true)
})

it('keeps land that can be seen and drops land on the far side of the globe', () => {
  const route = skyRoute(LHR, TBS) as SkyRoute
  const view: SkyView = { x: 104, y: 187, scale: 451, width: 390, height: 392 }
  const square = (lon: number, lat: number, size: number) => ({
    features: [
      {
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [lon - size, lat - size],
              [lon + size, lat - size],
              [lon + size, lat + size],
              [lon - size, lat + size],
              [lon - size, lat - size],
            ],
          ],
        },
      },
    ],
  })
  const near = landPath(prepareLand(square(22, 47, 6)), route, view)
  expect(near.land.length).toBeGreaterThan(0)
  expect(near.land.endsWith('Z')).toBe(true)
  expect(landPath(prepareLand(square(-158, -47, 6)), route, view).land).toBe('')
})

it('tells each flight by its sun: a named side only when the sun is abeam', () => {
  const story = (from: typeof LHR, to: typeof LHR, depart: string, minutes: number) => {
    const sky = flightSky(
      from,
      to,
      depart,
      new Date(Date.parse(depart) + minutes * 60000).toISOString(),
    )
    return sky?.span ? skyStory(sky.route, sky.span) : null
  }
  const tbilisi = story(LHR, TBS, '2026-11-29T09:25:00Z', 305)
  expect(tbilisi).toMatchObject({ kind: 'sunset', side: 'right' })
  expect(tbilisi && 'before' in tbilisi && Math.round(tbilisi.before)).toBe(44)
  const singapore = story(LHR, SIN, '2026-10-02T10:25:00Z', 760)
  expect(singapore).toMatchObject({ kind: 'night', side: 'left' })
  expect(singapore && 'dark' in singapore && Math.round(singapore.dark / 10)).toBe(51)
  expect(story(LIS, FCO, '2026-12-05T15:40:00Z', 175)).toMatchObject({ kind: 'sunset', side: null })
  expect(story(LHR, TBS, '2026-06-20T08:00:00Z', 305)).toEqual({ kind: 'lit' })
  expect(story(EWR, SIN, '2026-01-01T22:30:00Z', 1100)).toBeNull()
  expect(flightSky(LHR, TBS, '2026-11-29T09:25:00Z', null)?.span).toBeNull()
  expect(flightSky(LHR, undefined, null, null)).toBeNull()
})
