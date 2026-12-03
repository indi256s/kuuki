import { expect, it } from 'vitest'
import { HEAT_MISSING, heatBucket, monthlyLevels, openingYear } from './helpers'

it('buckets a month by share of the base: 0, then quarter edges inclusive on the upper side', () => {
  const at = (value: number) => heatBucket(value, 100)
  expect([0, 0.01, 25, 25.01, 50, 50.01, 75, 75.01, 100, 130].map(at)).toEqual([
    0, 1, 1, 2, 2, 3, 3, 4, 4, 4,
  ])
})

it('keeps known zeros at 0 against a zero base and never turns invalid input into a zero', () => {
  expect(heatBucket(0, 0)).toBe(0)
  expect(heatBucket(0, Number.NaN)).toBe(0)
  for (const [value, max] of [
    [5, 0],
    [Number.NaN, 10],
    [Number.POSITIVE_INFINITY, 10],
    [-1, 10],
    [5, Number.NaN],
    [5, -3],
  ])
    expect(heatBucket(value, max)).toBe(HEAT_MISSING)
})

it('splits the flights scale into whole-number ranges that land in their own heat level', () => {
  expect(monthlyLevels('flights', 9)).toEqual([
    { level: 1, from: 1, to: 2 },
    { level: 2, from: 3, to: 4 },
    { level: 3, from: 5, to: 6 },
    { level: 4, from: 7, to: 9 },
  ])
  expect(monthlyLevels('flights', 3)).toEqual([
    { level: 2, from: 1, to: 1 },
    { level: 3, from: 2, to: 2 },
    { level: 4, from: 3, to: 3 },
  ])
  expect(monthlyLevels('flights', 1)).toEqual([{ level: 4, from: 1, to: 1 }])
  expect(monthlyLevels('flights', 0)).toEqual([])
  for (const max of [1, 2, 3, 4, 5, 7, 9, 40, 160])
    for (const entry of monthlyLevels('flights', max)) {
      if (!('from' in entry)) throw new Error('flights levels are ranges')
      expect(heatBucket(entry.from, max)).toBe(entry.level)
      expect(heatBucket(entry.to, max)).toBe(entry.level)
    }
})

it('gives distance and hours the upper bound of each quarter of the base', () => {
  expect(monthlyLevels('distanceKm', 10000)).toEqual([
    { level: 1, upTo: 2500 },
    { level: 2, upTo: 5000 },
    { level: 3, upTo: 7500 },
    { level: 4, upTo: 10000 },
  ])
  expect(monthlyLevels('durationMinutes', 0)).toEqual([])
  expect(monthlyLevels('durationMinutes', Number.NaN)).toEqual([])
})

it('opens the calendar on a picked year, else on the latest year inside the selection', () => {
  const journal = [2026, 2025, 2024, 2023]
  expect(openingYear(journal, journal, null)).toBe(2026)
  expect(openingYear(journal, [2025], null)).toBe(2025)
  expect(openingYear(journal, [2025, 2024], 2023)).toBe(2023)
  expect(openingYear(journal, [2025], 2031)).toBe(2025)
  expect(openingYear(journal, [], null)).toBe(2026)
})
