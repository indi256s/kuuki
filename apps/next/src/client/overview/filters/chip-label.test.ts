import { expect, it } from 'vitest'
import type { OverviewLabels } from '../labels'
import { chipLabel, facetName } from './chip-label'

it('labels the month facet with its localized name and standalone month names', () => {
  const labels = {} as OverviewLabels
  expect(chipLabel('months', [3, 12], labels, 'en')).toEqual({
    name: 'Month',
    values: 'March, December',
    more: 0,
  })
  expect(chipLabel('months', [3, 5, 12], labels, 'ru')).toEqual({
    name: 'Месяц',
    values: 'март, май',
    more: 1,
  })
})

it('names the departure band by time of day, apart from the departure hour', () => {
  const labels = {} as OverviewLabels
  expect(chipLabel('departureBands', ['morning'], labels, 'en')).toEqual({
    name: 'Time of day',
    values: 'Morning',
    more: 0,
  })
  expect(chipLabel('departureBands', ['morning'], labels, 'ru')).toEqual({
    name: 'Время суток',
    values: 'Утро',
    more: 0,
  })
  expect(facetName('depHours', 'en')).toBe('Departure hour')
})

it('writes a route as two airports joined by a both-ways arrow', () => {
  expect(chipLabel('routes', ['DOH-TBS'], {} as OverviewLabels, 'en')).toEqual({
    name: 'Route',
    values: 'DOH ↔ TBS',
    more: 0,
  })
})

it('names the aircraft facet as a type, apart from its group', () => {
  expect(facetName('aircraft', 'en')).toBe('Aircraft type')
  expect(facetName('aircraft', 'ru')).toBe('Тип самолёта')
})
