import { expect, it } from 'vitest'
import { holdSeparators, joinParts } from './separators'

it('binds each " · " to the part before it, so a line can end with the dot but never start with it', () => {
  expect(joinParts('Самый длинный', 'DOH → AKL')).toBe('Самый длинный\u00a0· DOH → AKL')
  expect(joinParts('Busiest month', 'all years', '11 flights')).toBe(
    'Busiest month\u00a0· all years\u00a0· 11 flights',
  )
  expect(joinParts('Most flown airline')).toBe('Most flown airline')
})

it('holds the separators already inside a caption and leaves other spaces breakable', () => {
  expect(holdSeparators('Flights by month · all years')).toBe('Flights by month\u00a0· all years')
  expect(holdSeparators('Top airlines')).toBe('Top airlines')
})
