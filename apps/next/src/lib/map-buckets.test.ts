import { expect, it } from 'vitest'
import { bucketIsWeak, visitBucket } from './map-buckets'

it('keeps the fixed visit buckets 0 / 1 / 2–3 / 4–9 / 10+', () => {
  expect([0, 1, 2, 3, 4, 9, 10, 250].map(visitBucket)).toEqual([0, 1, 2, 2, 3, 3, 4, 4])
})

it('marks buckets 1 to 3 as needing the contour, and neither unvisited land nor the top bucket', () => {
  expect([0, 1, 2, 3, 4].map(bucketIsWeak)).toEqual([false, true, true, true, false])
})
