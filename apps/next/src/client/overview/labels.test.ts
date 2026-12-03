import { expect, it } from 'vitest'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import board from '../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { referenceLabels } from './labels'

it('names every airline on the board instead of printing its code', () => {
  const codes = [
    ...new Set(
      (board as OverviewPayload).rows.flatMap((row) => (row.airline ? [row.airline] : [])),
    ),
  ]
  const labels = referenceLabels('en', undefined)
  expect(codes.length).toBeGreaterThan(0)
  expect(codes.filter((code) => labels.airline(code) === code)).toEqual([])
})
