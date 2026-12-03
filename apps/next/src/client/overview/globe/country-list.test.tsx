// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import { OverviewProvider } from '../store/overview-context'
import { CountryList } from './country-list'

it('outlines the swatches of the three pale visit buckets and leaves the darkest one bare', () => {
  const board = fixture as OverviewPayload
  const legs: [string, number][] = [
    ['TBS', 1],
    ['IST', 3],
    ['NRT', 9],
    ['JFK', 10],
  ]
  render(
    <OverviewProvider
      payload={{
        ...board,
        rows: legs.flatMap(([airport, count], leg) =>
          Array.from({ length: count }, (_, index) => ({
            ...board.rows[1]!,
            id: leg * 100 + index + 1,
            origin: airport,
            destination: airport,
          })),
        ),
      }}
      prefs={DEFAULT_PREFS}
      ownerKey="owner"
      locale="en"
      live={false}
    >
      <CountryList />
    </OverviewProvider>,
  )
  const swatch = (visits: RegExp) =>
    screen.getByRole('button', { name: visits }).querySelector('.globe-country-swatch')
  expect(swatch(/, 1 visit$/)).toHaveAttribute('data-weak', 'true')
  expect(swatch(/, 3 visits$/)).toHaveAttribute('data-weak', 'true')
  expect(swatch(/, 9 visits$/)).toHaveAttribute('data-weak', 'true')
  expect(swatch(/, 10 visits$/)).not.toBeNull()
  expect(swatch(/, 10 visits$/)).not.toHaveAttribute('data-weak')
})
