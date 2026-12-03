// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { BAR_MARGIN, CrossingBars } from './bars'

it('starts the tallest forward shift at the top margin and keeps the back labels clear of the years', () => {
  const rows = [
    { key: '2023', year: 2023, forward: 13, back: 11, flights: 9 },
    { key: '2024', year: 2024, forward: 4, back: 5, flights: 3 },
  ]
  const points = rows.map((datum) => ({ key: datum.key, datum, label: String(datum.year) }))
  const { container } = render(
    <svg>
      <CrossingBars
        points={points}
        ghosts={rows}
        width={400}
        height={220}
        format={String}
        mark={() => ({})}
      />
    </svg>,
  )
  const text = (value: string) =>
    Number(
      Array.from(container.querySelectorAll('text'))
        .find((node) => node.textContent === value)!
        .getAttribute('y'),
    )
  const tallest = container.querySelector('rect[fill="var(--mark-1)"]')!
  expect(Number(tallest.getAttribute('y'))).toBeCloseTo(BAR_MARGIN.top)
  expect(text('+13')).toBeCloseTo(BAR_MARGIN.top - 8)
  expect(text('2023') - text('−11')).toBeGreaterThanOrEqual(16)
})
