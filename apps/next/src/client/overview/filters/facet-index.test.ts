import { expect, it } from 'vitest'
import board from '../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import { referenceLabels } from '../labels'
import { buildFacetIndex, FACET_GROUPS, FACET_ORDER } from './facet-index'

it('lists only flown months in calendar order with localized labels', () => {
  const payload = fixture as unknown as OverviewPayload
  const months = buildFacetIndex(payload, referenceLabels('en', payload.refs), 'en').filter(
    (option) => option.facet === 'months',
  )
  expect(months.map((option) => option.value)).toEqual(
    [...new Set(payload.rows.map((row) => Number(row.date.slice(5, 7))))]
      .sort((a, b) => a - b)
      .map(String),
  )
  expect(months[0]).toMatchObject({ value: '1', label: 'January' })
})

it('puts every facet in exactly one group', () => {
  expect(FACET_GROUPS.flatMap((group) => [...group.facets]).toSorted()).toEqual(
    [...FACET_ORDER].toSorted(),
  )
})

it.each([
  ['en', / · last flight [A-Z][a-z]{2} \d{1,2}, \d{4}$/, /as of flight/],
  ['ru', / · последний перелёт \d{1,2} [а-яё]+\.? \d{4} г\.$/, /на дату рейса/],
] as const)(
  'dates an airline’s alliance by its last flight in words (%s)',
  (locale, worded, auditor) => {
    const payload = board as unknown as OverviewPayload
    const sublabels = buildFacetIndex(payload, referenceLabels(locale, payload.refs), locale)
      .filter((option) => option.facet === 'airlines' && option.sublabel)
      .map((option) => option.sublabel!)
    expect(sublabels.length).toBeGreaterThan(0)
    for (const sublabel of sublabels) {
      expect(sublabel).toMatch(worded)
      expect(sublabel).not.toMatch(auditor)
      expect(sublabel).not.toMatch(/\d{4}-\d{2}-\d{2}/)
    }
  },
)
