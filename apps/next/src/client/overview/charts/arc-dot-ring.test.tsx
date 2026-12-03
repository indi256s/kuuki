// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import {
  ArcDotRing,
  dotRingSize,
  planDotRing,
  type DotRingSegment,
  type DotRingSpan,
} from './arc-dot-ring'

const CODES = ['TK', 'JL', 'QR', 'LH', 'AF', 'BA', 'ZZ']
const segmentsOf = (counts: number[]): DotRingSegment<number>[] =>
  counts.map((count, index) => ({
    point: { key: `s${index}`, datum: count, label: `s${index}` },
    count,
    kind: index === counts.length - 1 ? 'unknown' : 'marked',
    color: 'var(--cmp-1)',
    marker: 'circle',
    code: CODES[index],
  }))
function ring(counts: number[], span: DotRingSpan, labelled: boolean) {
  const plan = planDotRing(counts, span)
  const { container } = render(
    <svg>
      <ArcDotRing segments={segmentsOf(counts)} plan={plan} mark={() => ({})} labelled={labelled} />
    </svg>,
  )
  const wedges = [...container.querySelectorAll('svg > g > g')]
  return {
    plan,
    codes: [...container.querySelectorAll('.dot-ring-code')].map((node) => node.textContent),
    origin: container.querySelector('svg > g')!.getAttribute('transform'),
    dots: wedges.map((wedge) => wedge.querySelectorAll('[data-dot]').length),
  }
}
const fits = [92, 38, 21, 11, 7, 11, 4],
  overflows = [400, 120, 1, 1, 1, 90, 2]
afterEach(cleanup)

it('labels each marked wedge with its code, in order, on the padded desktop ring', () => {
  const { codes, origin } = ring(fits, 'full', true)
  expect(codes).toEqual(['TK', 'JL', 'QR', 'LH', 'AF', 'BA'])
  expect(dotRingSize('full', true)).toBe(280)
  expect(origin).toBe('translate(140,140)')
})

it('does not label a wedge too narrow for its code and still draws its dots', () => {
  const { codes, dots, plan } = ring(overflows, 'full', true)
  expect(codes).toEqual(['TK', 'JL', 'BA'])
  expect(dots).toEqual(plan.dots)
  expect(dots.slice(2, 5).every((count) => count >= 1)).toBe(true)
})

it('the sheet ring has no wedge labels and no padding', () => {
  const { codes, origin } = ring(fits, 'sheet', true)
  expect(codes).toEqual([])
  expect(dotRingSize('sheet', true)).toBe(168)
  expect(origin).toBe('translate(84,84)')
})

it('a ring with a single wedge has no label', () => {
  expect(ring([40, 0], 'full', true).codes).toEqual([])
})

it('codes alone change nothing until the ring is asked to label them', () => {
  const { codes, origin, dots, plan } = ring(fits, 'full', false)
  expect(codes).toEqual([])
  expect(dotRingSize('full')).toBe(240)
  expect(origin).toBe('translate(120,120)')
  expect(dots).toEqual(plan.dots)
})
