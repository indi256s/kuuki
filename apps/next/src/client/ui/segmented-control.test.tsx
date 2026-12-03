// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SegmentedControl } from './segmented-control'

const options = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const

function Harness({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState<'light' | 'dark' | 'system'>('light')
  return (
    <SegmentedControl
      label="Theme"
      value={value}
      options={options}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

describe('SegmentedControl', () => {
  it('exposes radio-group semantics and moves selection with arrow keys', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    expect(screen.getByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Light' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('dark')
    expect(screen.getByRole('radio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Dark' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith('system')
  })

  it('gives each option its label once and hands the same text to the weight sizer', () => {
    render(<SegmentedControl label="Theme" value="dark" options={options} onChange={vi.fn()} />)
    const radios = screen.getAllByRole('radio')
    expect(radios.map((radio) => radio.textContent)).toEqual(['Light', 'Dark', 'System'])
    for (const { label } of options) {
      const radio = screen.getByRole('radio', { name: label })
      expect(radio.querySelector('.ui-segment-label')).toHaveAttribute('data-text', label)
    }
  })

  it('leaves the sizer empty for a label that is not plain text and keeps an icon outside it', () => {
    render(
      <SegmentedControl
        label="View"
        value="map"
        onChange={vi.fn()}
        options={[
          {
            value: 'map',
            label: <em>Map</em>,
            icon: <svg data-testid="icon" aria-hidden="true" />,
          },
        ]}
      />,
    )
    const radio = screen.getByRole('radio', { name: 'Map' })
    const sizer = radio.querySelector('.ui-segment-label')
    expect(sizer).not.toHaveAttribute('data-text')
    expect(sizer).not.toContainElement(screen.getByTestId('icon'))
    expect(radio).toContainElement(screen.getByTestId('icon'))
  })

  it('starts undecided with no checked option and the first one reachable', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <SegmentedControl label="Decision" value={null} options={options} onChange={onChange} />,
    )
    for (const radio of screen.getAllByRole('radio'))
      expect(radio).toHaveAttribute('aria-checked', 'false')
    expect(container.querySelector('.ui-segmented-thumb')).toBeNull()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Light' })).toHaveFocus()
    await user.click(screen.getByRole('radio', { name: 'System' }))
    expect(onChange).toHaveBeenLastCalledWith('system')
  })

  it('keeps radio semantics and keyboard selection when dense', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <SegmentedControl
        dense
        label="Chapter"
        value="light"
        options={options}
        onChange={onChange}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Chapter' })).toHaveAttribute(
      'data-dense',
      'true',
    )
    await user.tab()
    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith('system')
  })

  it('places the thumb of equal segments by index alone, with no thumb while undecided', () => {
    const observe = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe
        disconnect() {}
      },
    )
    const props = { label: 'Decision', options, onChange: vi.fn(), equal: true } as const
    const { container, rerender } = render(<SegmentedControl {...props} value={null} />)
    const group = screen.getByRole('radiogroup', { name: 'Decision' })
    expect(container.querySelector('.ui-segmented-thumb')).toBeNull()
    rerender(<SegmentedControl {...props} value="dark" />)
    expect(container.querySelector('.ui-segmented-thumb')).not.toBeNull()
    expect(group.style.getPropertyValue('--i')).toBe('1')
    expect(group).toHaveAttribute('data-equal', 'true')
    expect(observe).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
