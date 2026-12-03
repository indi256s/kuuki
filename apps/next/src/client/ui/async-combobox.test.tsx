// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { AsyncCombobox } from './combobox'

type Item = { key: string; label: string }
const toOption = (item: Item) => ({ key: item.key, label: item.label, detail: 'Region · Country' })

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

beforeEach(() => {
  vi.useFakeTimers()
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  })
})
afterEach(() => vi.useRealTimers())

function setup(search: (query: string) => Promise<Item[]>) {
  const onSelect = vi.fn()
  render(
    <>
      <AsyncCombobox<Item>
        label="City"
        locale="en"
        selected={null}
        search={(query) => search(query)}
        toOption={toOption}
        onSelect={onSelect}
        minChars={2}
      />
      <button type="button">elsewhere</button>
    </>,
  )
  return { onSelect, input: screen.getByRole('combobox', { name: 'City' }) }
}

const type = async (input: HTMLElement, value: string) => {
  fireEvent.change(input, { target: { value } })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(300)
  })
}

describe('AsyncCombobox', () => {
  it('drops a late response for an older query', async () => {
    const first = deferred<Item[]>()
    const second = deferred<Item[]>()
    const search = vi.fn((query: string) => (query === 'tbi' ? first.promise : second.promise))
    const { input } = setup(search)
    await type(input, 'tbi')
    await type(input, 'tbil')
    await act(async () => first.resolve([{ key: 'old', label: 'Old result' }]))
    expect(screen.queryByText('Old result')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('Searching…')
    await act(async () => second.resolve([{ key: 'new', label: 'Tbilisi' }]))
    expect(screen.getByRole('option', { name: /Tbilisi/ })).toBeTruthy()
    expect(screen.queryByText('Old result')).toBeNull()
  })

  it('does not commit the only match when focus leaves the field', async () => {
    const { input, onSelect } = setup(async () => [{ key: 'one', label: 'Kars' }])
    input.focus()
    await type(input, 'kars')
    expect(screen.getByRole('option', { name: /Kars/ })).toBeTruthy()
    fireEvent.blur(input, { relatedTarget: screen.getByText('elsewhere') })
    expect(onSelect).not.toHaveBeenCalled()
    expect(screen.queryByRole('option')).toBeNull()
  })

  it('chooses with Enter only on a highlighted option, and reports a failed search with retry', async () => {
    let fail = true
    const { input, onSelect } = setup(async () => {
      if (fail) throw new Error('down')
      return [{ key: 'one', label: 'Kars' }]
    })
    await type(input, 'kars')
    expect(screen.getByRole('status').textContent).toBe('Search failed.')
    fail = false
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300)
    })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith({ key: 'one', label: 'Kars' })
  })
  it('keeps the typed text as an unresolved query after Escape or blur, without choosing', async () => {
    const { input, onSelect } = setup(async () => [{ key: 'one', label: 'Kars' }])
    input.focus()
    await type(input, 'kar')
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('option')).toBeNull()
    expect((input as HTMLInputElement).value).toBe('kar')
    fireEvent.blur(input, { relatedTarget: screen.getByText('elsewhere') })
    expect((input as HTMLInputElement).value).toBe('kar')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('keeps focus on Retry until the click lands', async () => {
    const { input } = setup(async () => {
      throw new Error('down')
    })
    await type(input, 'kars')
    expect(fireEvent.mouseDown(screen.getByRole('button', { name: 'Retry' }))).toBe(false)
  })

  it('scrolls each option the arrow keys reach into view', async () => {
    const reveal = vi.fn()
    Element.prototype.scrollIntoView = reveal
    onTestFinished(() => {
      delete (Element.prototype as Partial<Element>).scrollIntoView
    })
    const { input } = setup(async () => [
      { key: 'one', label: 'Kars' },
      { key: 'two', label: 'Karsiyaka' },
      { key: 'three', label: 'Karshi' },
    ])
    input.focus()
    await type(input, 'kars')
    reveal.mockClear()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(reveal.mock.contexts).toEqual([
      screen.getByRole('option', { name: /Karsiyaka/ }),
      screen.getByRole('option', { name: /Karshi/ }),
    ])
    expect(reveal).toHaveBeenLastCalledWith({ block: 'nearest' })
  })

  it('lifts the active option out from under the pinned search field in the sheet', async () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    })
    Element.prototype.scrollIntoView = vi.fn()
    onTestFinished(() => {
      delete (Element.prototype as Partial<Element>).scrollIntoView
    })
    setup(async () => [
      { key: 'one', label: 'Kars' },
      { key: 'two', label: 'Karsiyaka' },
    ])
    fireEvent.click(screen.getByRole('combobox', { name: 'City', expanded: false }))
    const sheet = screen.getByRole('dialog')
    const search = within(sheet).getByRole('combobox', { name: 'City' })
    await type(search, 'kars')
    const field = sheet.querySelector<HTMLElement>('.flight-search-input')!
    field.style.position = 'sticky'
    const scroller = field.parentElement!
    scroller.style.overflowY = 'auto'
    let top = 300
    Object.defineProperty(scroller, 'scrollTop', {
      configurable: true,
      get: () => top,
      set: (value: number) => {
        top = value
      },
    })
    const option = screen.getByRole('option', { name: /Karsiyaka/ })
    option.style.scrollMarginTop = '8px'
    vi.spyOn(field, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 70 } as DOMRect)
    vi.spyOn(option, 'getBoundingClientRect').mockReturnValue({ top: 40, bottom: 107 } as DOMRect)
    fireEvent.keyDown(search, { key: 'ArrowDown' })
    expect(option).toHaveAttribute('aria-selected', 'true')
    expect(option.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
    expect(scroller.scrollTop).toBe(262)
  })

  it('keeps the previous results on screen while a new query loads, but never lets one be chosen', async () => {
    const next = deferred<Item[]>()
    const { input, onSelect } = setup(async (query) =>
      query === 'kars' ? [{ key: 'one', label: 'Kars' }] : next.promise,
    )
    input.focus()
    await type(input, 'kars')
    await type(input, 'karsx')
    const stale = screen.getByRole('option', { name: /Kars/ })
    expect(stale).toHaveAttribute('aria-disabled', 'true')
    expect(stale).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('status').textContent).toBe('Searching…')
    fireEvent.click(stale)
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).not.toHaveBeenCalled()
    await act(async () => next.resolve([{ key: 'two', label: 'Karsx' }]))
    expect(screen.queryByRole('option', { name: /^Kars\b(?!x)/ })).toBeNull()
    expect(screen.getByRole('option', { name: /Karsx/ })).not.toHaveAttribute('aria-disabled')
  })
})
