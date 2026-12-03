// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { ArcWaffle, waffleLegendRow } from './arc-waffle'

const makers = [
  { key: 'airbus', name: 'Airbus', flights: 38 },
  { key: 'unknown', name: 'Unknown', flights: 5 },
]
const points = makers.map((datum) => ({
  key: datum.key,
  datum,
  label: `${datum.name}, ${datum.flights} flights`,
}))
function waffle() {
  const { container } = render(
    <ArcWaffle
      points={points}
      value={(point) => point.datum.flights}
      name={(point) => point.datum.name}
      format={(point) => String(point.datum.flights)}
      fill={() => 'var(--cat-maker-airbus)'}
      outline={(point) => point.key === 'unknown'}
      selectedKey={null}
      appliedKeys={[]}
      inView
      height={238}
      ariaLabel="All flights by maker"
      note="1 cell ≈ 1% of flights"
    />,
  )
  return {
    rows: [...container.querySelectorAll('foreignObject')].map((node) => ({
      y: Number(node.getAttribute('y')),
      height: Number(node.getAttribute('height')),
    })),
    values: [...container.querySelectorAll('.arc-waffle-value')].map((node) =>
      Number(node.getAttribute('y')),
    ),
    names: [...container.querySelectorAll('[data-chart-key]')].map((node) =>
      node.getAttribute('aria-label'),
    ),
  }
}
afterEach(() => {
  cleanup()
  document.documentElement.style.fontSize = ''
})

it('keeps 36px legend rows at the default text size', () => {
  expect(waffle()).toEqual({
    rows: [
      { y: 0, height: 36 },
      { y: 36, height: 36 },
    ],
    values: [22, 58],
    names: ['Airbus, 38 flights', 'Unknown, 5 flights'],
  })
})

it('grows every legend row with the reader’s text size, so no maker name is cut through', () => {
  document.documentElement.style.fontSize = '32px'
  expect(waffleLegendRow(2)).toBe(56)
  const { rows, values } = waffle()
  expect(rows).toEqual([
    { y: 0, height: 56 },
    { y: 56, height: 56 },
  ])
  expect(values).toEqual([32, 88])
})
