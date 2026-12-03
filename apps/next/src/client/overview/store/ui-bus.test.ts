import { expect, it, vi } from 'vitest'
import { createUIBus } from './ui-bus'

it('carries the Rankings view: Airlines first, one notice per change, none for a reset to the same view', () => {
  const bus = createUIBus(),
    notify = vi.fn()
  bus.subscribe(notify)
  expect(bus.getSnapshot().rankingsView).toBe('airlines')
  bus.setRankingsView('airlines')
  expect(notify).not.toHaveBeenCalled()
  bus.setRankingsView('airports')
  expect(bus.getSnapshot().rankingsView).toBe('airports')
  expect(bus.getServerSnapshot().rankingsView).toBe('airlines')
  expect(notify).toHaveBeenCalledTimes(1)
  bus.setRankingsView('airlines')
  bus.setRankingsView('airlines')
  expect(bus.getSnapshot().rankingsView).toBe('airlines')
  expect(notify).toHaveBeenCalledTimes(2)
})
