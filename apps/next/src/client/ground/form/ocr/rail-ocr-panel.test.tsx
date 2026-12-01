// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionGlobalConfig } from 'motion/react'
import { useState } from 'react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@kuuki/client/apiClient'
import type { RailOcrResult, RailTicketCandidate } from '@kuuki/shared/railTicketOcr'
import { emptyLeg, type LegDraft } from '../model'
import { RailEditor } from '../rail-editor'

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true
})
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false
})

vi.mock('../../api', () => ({ readRailTicket: vi.fn(), searchPlaces: vi.fn(async () => []) }))
vi.mock('../../../activity', () => ({ trackPrivateOperation: () => () => {} }))
const { readRailTicket } = await import('../../api')
const { RailOcrPanel } = await import('./rail-ocr-panel')

const place = (name: string) => ({
  source: 'geonames' as const,
  id: name,
  name,
  nameRu: null,
  nameEn: name,
  countryCode: 'GB',
  region: 'England',
  lat: 51.5,
  lon: -0.12,
  timezone: 'Europe/London',
  catalogVersion: 'v1',
})

const candidate = (patch: Partial<RailTicketCandidate> = {}): RailTicketCandidate => ({
  fromStation: 'London Paddington',
  toStation: 'Oxford',
  fromCity: 'London',
  toCity: 'Oxford',
  departureDate: '2026-11-21',
  arrivalDate: null,
  departureTime: '09:22',
  arrivalTime: null,
  trainNumber: 'GWR 1',
  operator: 'GWR',
  uncertain: [],
  cancelled: null,
  otherPassenger: null,
  fromPlace: place('London'),
  toPlace: place('Oxford'),
  ...patch,
})
const result = (...candidates: RailTicketCandidate[]): RailOcrResult => ({
  candidates,
  warnings: [],
})

function deferred() {
  let resolve!: (value: RailOcrResult) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<RailOcrResult>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function Harness({ initial = [emptyLeg()] }: { initial?: LegDraft[] }) {
  const [legs, setLegs] = useState<LegDraft[]>(initial)
  return (
    <>
      <RailOcrPanel
        locale="en"
        api={{
          legs,
          disabled: false,
          updateLegs: (updater) => setLegs((current) => updater(current)),
        }}
      />
      <ul aria-label="form legs">
        {legs.map((leg) => (
          <li key={leg.id}>
            {`${leg.from?.name ?? '-'}→${leg.to?.name ?? '-'}|${leg.trainNumber || '-'}|${leg.departureDate || 'no date'} ${leg.departureTime || ''}`.trim()}
          </li>
        ))}
      </ul>
    </>
  )
}

const pdf = (name: string) => new File(['%PDF-'], name, { type: 'application/pdf' })
const choose = (...files: File[]) =>
  fireEvent.change(document.querySelector<HTMLInputElement>('input[type=file]')!, {
    target: { files },
  })
const formLegs = () =>
  within(screen.getByRole('list', { name: 'form legs', hidden: true }))
    .queryAllByRole('listitem', { hidden: true })
    .map((li) => li.textContent)

beforeEach(() => {
  vi.mocked(readRailTicket).mockReset()
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  })
})

describe('RailOcrPanel', () => {
  it('reads two files at a time, inserts legs directly in time order, and supports single-tap Undo', async () => {
    const [a, b, c] = [deferred(), deferred(), deferred()]
    vi.mocked(readRailTicket)
      .mockReturnValueOnce(a.promise)
      .mockReturnValueOnce(b.promise)
      .mockReturnValueOnce(c.promise)
    render(<Harness />)
    choose(pdf('late.pdf'), pdf('early.pdf'), pdf('empty.pdf'))
    expect(await screen.findByText('Reading 1 of 3…')).toBeTruthy()
    expect(readRailTicket).toHaveBeenCalledTimes(2)

    await act(async () =>
      a.resolve(
        result(
          candidate({
            fromStation: 'Newcastle',
            toStation: 'Edinburgh',
            fromPlace: place('Newcastle'),
            toPlace: place('Edinburgh'),
            trainNumber: 'LNER 3',
            departureDate: '2026-11-24',
            departureTime: '11:15',
          }),
        ),
      ),
    )
    expect(formLegs()).toEqual(['Newcastle→Edinburgh|LNER 3|2026-11-24 11:15'])
    await waitFor(() => expect(readRailTicket).toHaveBeenCalledTimes(3))

    await act(async () =>
      b.resolve(
        result(
          candidate({
            trainNumber: 'GWR 1',
            departureDate: '2026-11-21',
            departureTime: '09:22',
          }),
          candidate({
            fromStation: 'Oxford',
            toStation: 'Manchester',
            fromPlace: place('Oxford'),
            toPlace: place('Manchester'),
            trainNumber: 'XC 2',
            departureDate: '2026-11-21',
            departureTime: '17:39',
          }),
        ),
      ),
    )
    expect(formLegs()).toEqual([
      'London→Oxford|GWR 1|2026-11-21 09:22',
      'Oxford→Manchester|XC 2|2026-11-21 17:39',
      'Newcastle→Edinburgh|LNER 3|2026-11-24 11:15',
    ])

    await act(async () => c.resolve(result()))
    expect(await screen.findByText('Added 3 legs')).toBeTruthy()
    expect(screen.getByText(/No trains found/)).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(formLegs()).toEqual(['-→-|-|no date'])
    await waitFor(() => expect(screen.queryByText('Added 3 legs')).toBeNull())
  })

  it('refuses a too-large or unsupported file without a request and lists only problems', async () => {
    render(<Harness />)
    const big = pdf('big.pdf')
    Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 })
    choose(big, new File(['x'], 'pic.gif', { type: 'image/gif' }))
    expect(await screen.findByText(/Too large/)).toBeTruthy()
    expect(screen.getByText(/Unsupported type/)).toBeTruthy()
    expect(readRailTicket).not.toHaveBeenCalled()
  })

  it('stop starts nothing new, ignores late answers and keeps already added legs', async () => {
    const [a, b, c] = [deferred(), deferred(), deferred()]
    vi.mocked(readRailTicket)
      .mockReturnValueOnce(a.promise)
      .mockReturnValueOnce(b.promise)
      .mockReturnValueOnce(c.promise)
    render(<Harness />)
    choose(pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf'))
    await screen.findByText('Reading 1 of 3…')
    await act(async () => a.resolve(result(candidate({ trainNumber: 'EC 171' }))))
    await waitFor(() => expect(readRailTicket).toHaveBeenCalledTimes(3))
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(screen.getAllByText(/Stopped/).length).toBeGreaterThan(0)
    await act(async () => b.resolve(result(candidate({ trainNumber: 'LATE 2' }))))
    await act(async () => c.resolve(result(candidate({ trainNumber: 'LATE 1' }))))
    expect(formLegs()).toEqual(['London→Oxford|EC 171|2026-11-21 09:22'])
    expect(readRailTicket).toHaveBeenCalledTimes(3)
  })

  it('retries a rate-limited file and removes its problem row once added', async () => {
    vi.mocked(readRailTicket)
      .mockRejectedValueOnce(new ApiError(429, 'slow down', 'RATE_LIMITED'))
      .mockResolvedValueOnce(result(candidate()))
    render(<Harness />)
    choose(pdf('a.pdf'))
    expect(await screen.findByText(/Rate limited/)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Added 1 leg')).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Tickets that need attention' })).toBeNull()
    expect(readRailTicket).toHaveBeenCalledTimes(2)
  })

  it('skips duplicates and cancelled tickets and reports them in the summary bar', async () => {
    vi.mocked(readRailTicket).mockResolvedValue(
      result(candidate(), candidate(), candidate({ trainNumber: 'EC 9', cancelled: true })),
    )
    render(<Harness />)
    choose(pdf('a.pdf'))
    expect(
      await screen.findByText('Added 1 leg · 1 duplicate skipped · 1 cancelled skipped'),
    ).toBeTruthy()
    expect(formLegs()).toHaveLength(1)
  })

  it('moves focus to a neighbouring Remove after dismissing a problem row', async () => {
    vi.mocked(readRailTicket).mockRejectedValue(new Error('network'))
    render(<Harness />)
    choose(pdf('a.pdf'), pdf('b.pdf'))
    await screen.findByRole('button', { name: 'Remove a.pdf' })
    await screen.findByRole('button', { name: 'Remove b.pdf' })
    await userEvent.click(screen.getByRole('button', { name: 'Remove a.pdf' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove b.pdf' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove b.pdf' }))
    expect(document.activeElement?.textContent).toContain('Drop or choose tickets')
  })

  it('keeps a per-file capacity refusal and skip counts even when another file fits', async () => {
    const almostFull = Array.from({ length: 99 }, (_, i) => ({
      ...emptyLeg(),
      trainNumber: `T${i}`,
    }))
    vi.mocked(readRailTicket)
      .mockResolvedValueOnce(
        result(
          candidate({ trainNumber: 'OVER 1' }),
          candidate({ trainNumber: 'OVER 2' }),
          candidate({ trainNumber: 'CAN 1', cancelled: true }),
        ),
      )
      .mockResolvedValueOnce(result(candidate({ trainNumber: 'FITS 1' })))
    render(<Harness initial={almostFull} />)
    choose(pdf('big.pdf'), pdf('fit.pdf'))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'big.pdf · The route would pass 100 legs',
    )
    expect(await screen.findByText('Added 1 leg · 1 cancelled skipped')).toBeTruthy()
    expect(formLegs()).toHaveLength(100)
  })

  it('opens a missing-year leg directly in RailEditor and resolves the full date once a year is typed', async () => {
    vi.mocked(readRailTicket).mockResolvedValue(
      result(
        candidate({
          departureDate: { month: 11, day: 23 },
          uncertain: ['operator'],
        }),
      ),
    )
    function EditorHarness() {
      const [legs, setLegs] = useState<LegDraft[]>([emptyLeg()])
      return (
        <RailEditor
          ownerId="u1"
          legs={legs}
          onChange={setLegs}
          onUpdate={(updater) => setLegs((current) => updater(current))}
          locale="en"
          errors={{}}
          disabled={false}
          ocrSlot={(api) => <RailOcrPanel api={api} locale="en" />}
        />
      )
    }
    render(<EditorHarness />)
    choose(pdf('a.pdf'))
    const yearInput = await screen.findByRole('textbox', { name: /Departure date: November 23/ })
    expect(screen.getByText(/The ticket has no year/)).toBeTruthy()
    await userEvent.type(yearInput, '2026')
    expect(await screen.findByText('London → Oxford')).toBeTruthy()
    expect(screen.getByText('Check')).toBeTruthy()
  })
})
