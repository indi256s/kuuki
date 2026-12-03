// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { OverviewProvider, useOverview } from '../store/overview-context'
import type { MaplibreGlobeProps } from './maplibre-globe'
import { OverviewGlobe } from './globe'

const maps = vi.hoisted(() => ({
  motion: { reduce: true },
  card: null as MaplibreGlobeProps | null,
  full: null as MaplibreGlobeProps | null,
}))
vi.mock('./maplibre-globe', () => ({
  MaplibreGlobe: (props: MaplibreGlobeProps) => {
    maps[props.fullscreen ? 'full' : 'card'] = props
    return null
  },
}))

beforeEach(() => {
  maps.motion.reduce = true
  maps.card = maps.full = null
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: maps.motion.reduce && query.includes('prefers-reduced-motion'),
    addEventListener() {},
    removeEventListener() {},
  }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) =>
    type === 'webgl2' ? { getExtension: () => null } : null) as never)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const board = fixture as OverviewPayload
function Controls() {
  const { actions } = useOverview()
  return (
    <>
      <button onClick={() => actions.add('routes', 'JFK-LHR')}>Only JFK-LHR</button>
      <button onClick={() => actions.setScope('ground')}>Ground</button>
    </>
  )
}
const page = (globe: ReactNode, payload = board) => (
  <OverviewProvider
    payload={payload}
    prefs={DEFAULT_PREFS}
    ownerKey="owner"
    locale="en"
    live={false}
    saver={async (prefs) => prefs}
  >
    {globe}
    <Controls />
  </OverviewProvider>
)
const card = () => {
  if (!maps.card) throw new Error('The card map has not rendered')
  return maps.card
}

it('renders no transport until the motion preference has been read, then the one that fits it', async () => {
  const html = renderToString(page(<OverviewGlobe />))
  expect(html).toContain('globe-card')
  expect(html).not.toContain('replay-transport')

  maps.motion.reduce = false
  render(page(<OverviewGlobe />))
  expect(await screen.findByRole('button', { name: 'Replay routes month by month' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Show routes month by month' })).toBeNull()
})

it('scrubs months under reduced motion, keeps the month across Fullscreen and starts a new filter fully lit', async () => {
  render(page(<OverviewGlobe />))
  const open = await screen.findByRole('button', { name: 'Show routes month by month' })
  expect(screen.queryByRole('button', { name: /replay/i })).toBeNull()
  await waitFor(() => expect(maps.card).not.toBeNull())
  expect(card().still).toBe(true)
  const flights = card().timeline.length
  expect(flights).toBeGreaterThan(2)

  fireEvent.click(open)
  const range = screen.getByRole('slider', { name: 'Month' })
  expect(range).toHaveFocus()
  expect(range).toHaveValue((range as HTMLInputElement).max)
  expect(card().still).toBe(false)
  expect(card().replay.arcs.size).toBe(flights)
  expect(card().replay.planes).toEqual([])
  expect(screen.queryByRole('button', { name: /replay/i })).toBeNull()

  fireEvent.keyDown(range, { key: 'ArrowLeft' })
  expect(card().replay.arcs.size).toBe(flights - 1)
  expect(card().replay.planes).toEqual([])
  const chosen = range.getAttribute('aria-valuetext')
  expect(chosen).toBe('September 2020')

  fireEvent.click(screen.getByRole('button', { name: 'Fullscreen' }))
  const dialog = await screen.findByRole('dialog', { name: 'Globe' })
  await waitFor(() => expect(maps.full).not.toBeNull())
  expect(within(dialog).getByRole('slider', { name: 'Month' })).toHaveAttribute(
    'aria-valuetext',
    chosen,
  )
  expect(maps.full?.replay.arcs.size).toBe(flights - 1)
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(screen.getByRole('slider', { name: 'Month' })).toHaveAttribute('aria-valuetext', chosen)
  expect(card().replay.arcs.size).toBe(flights - 1)

  fireEvent.click(screen.getByRole('button', { name: 'Only JFK-LHR' }))
  await waitFor(() => expect(card().timeline.length).toBeLessThan(flights))
  const scoped = screen.getByRole('slider', { name: 'Month' })
  expect(Number((scoped as HTMLInputElement).max)).toBeGreaterThan(0)
  expect(scoped).toHaveValue((scoped as HTMLInputElement).max)
  expect(card().still).toBe(false)
  expect(card().replay.arcs.size).toBe(card().timeline.length)
})

it('shows the totals and flies no planes in Ground scope, also when a replay was started before', async () => {
  maps.motion.reduce = false
  const payload: OverviewPayload = {
    ...board,
    ground: [
      {
        id: 'g1',
        mode: 'rail',
        status: 'completed',
        startDate: '2020-06-02',
        endDate: null,
        runs: [
          [
            [44.8, 41.7],
            [41.6, 41.6],
          ],
        ],
        countries: ['GE'],
        distanceKm: null,
      },
    ],
  }
  render(page(<OverviewGlobe />, payload))
  fireEvent.click(await screen.findByRole('button', { name: 'Replay routes month by month' }))
  await waitFor(() => expect(card().replay.planes.length).toBeGreaterThan(0))
  expect(card().still).toBe(false)

  fireEvent.click(screen.getByRole('button', { name: 'Ground' }))
  await waitFor(() => expect(card().travelScope).toBe('ground'))
  expect(screen.queryByRole('button', { name: /replay/i })).toBeNull()
  await new Promise((resolve) => setTimeout(resolve, 80))
  expect(card().still || card().timeline.length === 0).toBe(true)
  expect(card().replay.planes).toEqual([])
})

it('shows a blank globe without legend or Fullscreen and gives both back with the first flight', async () => {
  const view = render(page(<OverviewGlobe blank />))
  await waitFor(() => expect(maps.card).not.toBeNull())
  expect(card().active).toBe(true)
  expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull()
  expect(screen.queryByRole('list')).toBeNull()

  view.rerender(page(<OverviewGlobe />))
  expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeVisible()
  expect(screen.getByRole('list')).toBeVisible()
})
