// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { airportChoices } from '../capture/reference-choices'
import { Combobox, revealOption, searchChoices } from './combobox'
import { Dialog } from './dialog'

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  })
})

describe('searchChoices', () => {
  it('ranks an international airport above a regional one with the same prefix', () => {
    const codes = searchChoices(airportChoices('en'), 'Cape').matches.map((row) => row.code)
    expect(codes.indexOf('CPT')).toBeLessThan(codes.indexOf('CGI'))
    expect(searchChoices(airportChoices('en'), 'cgi').matches[0]?.code).toBe('CGI')
  })
})

describe('Combobox in a dialog', () => {
  it('closes only its list on the first Escape and the dialog on the second', () => {
    const onOpenChange = vi.fn()
    function Harness() {
      const [value, setValue] = useState('')
      return (
        <Dialog open onOpenChange={onOpenChange} title="Add">
          <Combobox
            label="Airline"
            value={value}
            onChange={setValue}
            choices={[{ code: 'KL', label: 'KLM' }]}
            locale="en"
          />
        </Dialog>
      )
    }
    render(<Harness />)
    const input = screen.getByRole('combobox', { name: 'Airline' })
    fireEvent.focus(input)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

describe('revealOption', () => {
  const box = (node: Element, top: number, bottom: number) =>
    vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect)

  function list({ pinned }: { pinned: boolean }) {
    const scroller = document.createElement('div')
    scroller.style.overflowY = 'auto'
    const field = document.createElement('div')
    if (pinned) field.style.position = 'sticky'
    const listbox = document.createElement('ul')
    const option = document.createElement('li')
    option.style.scrollMarginTop = '8px'
    option.scrollIntoView = vi.fn()
    listbox.appendChild(option)
    for (const child of [field, document.createElement('p'), listbox]) scroller.appendChild(child)
    document.body.appendChild(scroller)
    onTestFinished(() => {
      scroller.remove()
    })
    let top = 300
    Object.defineProperty(scroller, 'scrollTop', {
      get: () => top,
      set: (value: number) => {
        top = value
      },
    })
    return { scroller, field, option }
  }

  it('lifts an option out from under the pinned search field, keeping its margin clear', () => {
    const { scroller, field, option } = list({ pinned: true })
    box(field, 0, 70)
    box(option, 40, 107)
    revealOption(option)
    expect(option.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
    expect(scroller.scrollTop).toBe(262)
  })

  it('leaves an option that already clears the pinned field', () => {
    const { scroller, field, option } = list({ pinned: true })
    box(field, 0, 70)
    box(option, 78, 145)
    revealOption(option)
    expect(scroller.scrollTop).toBe(300)
  })

  it('leaves the scrolling to the browser when no field is pinned above the list', () => {
    const { scroller, field, option } = list({ pinned: false })
    box(field, 0, 70)
    box(option, 40, 107)
    revealOption(option)
    expect(option.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
    expect(scroller.scrollTop).toBe(300)
  })
})
