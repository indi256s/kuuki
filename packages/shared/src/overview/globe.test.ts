import { expect, it } from 'vitest'
import { globe } from './globe'
import type { OverviewGroundJourney, OverviewPayload, OverviewRow } from './model'

const row = (id: number, origin: string, destination: string) =>
  ({
    id,
    weight: 1,
    date: '2025-03-10',
    state: 'logged',
    origin,
    destination,
    airline: null,
    aircraft: null,
    flightNumber: null,
    depMinute: null,
    arrMinute: null,
    distanceKm: null,
    durationMinutes: null,
    zonesOverflown: null,
    durationSource: null,
    originTz: null,
    destTz: null,
    departureUtc: null,
    suppressed: 0,
  }) satisfies OverviewRow

const place = (lat: number, lon: number) => ({ lat, lon, country: null, city: null, name: '' })
const refs: OverviewPayload['refs'] = {
  airports: { AAA: place(0, 0), BBB: place(0, 90), CCC: place(0, 180) },
  aircraft: {},
  regions: {},
}

it('centres flights on the direction of the visit-weighted mean of their airports', () => {
  const rows = [row(1, 'AAA', 'BBB')]
  const centre = globe(rows, rows, { ground: [], refs }, {}, 'all').centroid
  expect(centre?.lat).toBeCloseTo(0)
  expect(centre?.lon).toBeCloseTo(45)

  const weighted = [...rows, row(2, 'BBB', 'BBB')]
  const pulled = globe(weighted, weighted, { ground: [], refs }, {}, 'all').centroid
  expect(pulled?.lat).toBeCloseTo(0)
  expect(pulled?.lon).toBeGreaterThan(45)
  expect(pulled?.lon).toBeLessThan(90)
})

it('has no centre for airports that cancel out or for nothing at all', () => {
  const rows = [row(1, 'AAA', 'CCC')]
  expect(globe(rows, rows, { ground: [], refs }, {}, 'all').centroid).toBeNull()
  expect(globe([], [], { ground: [], refs }, {}, 'all').centroid).toBeNull()
})

it('centres the ground scope on every point of its runs', () => {
  const journey: OverviewGroundJourney = {
    id: 'g1',
    mode: 'rail',
    status: 'completed',
    startDate: '2025-06-02',
    endDate: null,
    runs: [
      [
        [0, 0],
        [90, 0],
      ],
    ],
    countries: [],
    distanceKm: null,
  }
  const centre = globe([], [], { ground: [journey], refs }, {}, 'ground').centroid
  expect(centre?.lat).toBeCloseTo(0)
  expect(centre?.lon).toBeCloseTo(45)
})
