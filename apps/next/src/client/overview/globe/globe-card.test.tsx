// @vitest-environment jsdom
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { GlobeCard, type GlobeCardProps } from './globe-card'

const card = (props: Partial<GlobeCardProps> = {}) => (
  <GlobeCard locale="en" legendLabel="Visits per country" {...props}>
    {({ fullscreen, active }) => (
      <div data-testid={fullscreen ? 'full' : 'inline'} data-active={String(active)} />
    )}
  </GlobeCard>
)

it('drops the legend and Fullscreen from a bare card and keeps its map active', () => {
  const view = render(card())
  expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeVisible()
  expect(screen.getByRole('list', { name: 'Visits per country' })).toBeVisible()
  const surface = screen.getByTestId('inline')

  view.rerender(card({ bare: true }))
  expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull()
  expect(screen.queryByRole('list', { name: 'Visits per country' })).toBeNull()
  expect(view.container.querySelector('.globe-top-right')).toBeNull()
  expect(view.container.querySelector('.globe-bottom')).toBeNull()
  expect(screen.getByTestId('inline')).toBe(surface)
  expect(surface).toHaveAttribute('data-active', 'true')
})

it('keeps a caller corner and transport on a bare card', () => {
  const view = render(card({ bare: true, topRight: <b>corner</b>, bottomLeft: <i>transport</i> }))
  expect(view.container.querySelector('.globe-top-right')).toHaveTextContent('corner')
  expect(view.container.querySelector('.globe-bottom-left')).toHaveTextContent('transport')
  expect(view.container.querySelector('.globe-bottom-right')).toBeNull()
})

it('closes Fullscreen when the card becomes bare', async () => {
  const user = userEvent.setup()
  const onFullscreenChange = vi.fn()
  const view = render(card({ onFullscreenChange }))
  await user.click(screen.getByRole('button', { name: 'Fullscreen' }))
  expect(await screen.findByRole('dialog', { name: 'Globe' })).toBeInTheDocument()
  expect(onFullscreenChange).toHaveBeenLastCalledWith(true)
  expect(screen.getByTestId('inline')).toHaveAttribute('data-active', 'false')

  view.rerender(card({ onFullscreenChange, bare: true }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(onFullscreenChange).toHaveBeenLastCalledWith(false)
  expect(onFullscreenChange).toHaveBeenCalledTimes(2)
  expect(screen.getByTestId('inline')).toHaveAttribute('data-active', 'true')
  expect(screen.queryByTestId('full')).toBeNull()

  view.rerender(card({ onFullscreenChange }))
  expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(onFullscreenChange).toHaveBeenCalledTimes(2)
})

it('tells the page nothing when a card is bare from the start or closed by hand before', async () => {
  const user = userEvent.setup()
  const onFullscreenChange = vi.fn()
  const blank = render(card({ onFullscreenChange, bare: true }))
  expect(onFullscreenChange).not.toHaveBeenCalled()
  blank.unmount()

  const view = render(card({ onFullscreenChange }))
  await user.click(screen.getByRole('button', { name: 'Fullscreen' }))
  await user.click(await screen.findByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(onFullscreenChange.mock.calls).toEqual([[true], [false]])
  view.rerender(card({ onFullscreenChange, bare: true }))
  expect(onFullscreenChange).toHaveBeenCalledTimes(2)
})

it.each([
  ['en', 'Fullscreen', 'Globe', 'Close'],
  ['ru', 'На весь экран', 'Глобус', 'Закрыть'],
] as const)(
  'puts the one Close of Fullscreen in the map corner in %s',
  async (locale, open, title, close) => {
    const user = userEvent.setup()
    const onFullscreenChange = vi.fn()
    render(card({ locale, onFullscreenChange }))
    const opener = screen.getByRole('button', { name: open })
    await user.click(opener)
    const dialog = await screen.findByRole('dialog', { name: title })
    const buttons = within(dialog).getAllByRole('button', { name: close })
    expect(buttons).toHaveLength(1)
    expect(buttons[0].closest('.globe-card-fullscreen .globe-top-right')).not.toBeNull()
    expect(buttons[0].closest('.ui-panel-header')).toBeNull()
    expect(buttons[0]).toHaveTextContent(close)
    expect(within(dialog).queryByRole('button', { name: open })).toBeNull()
    expect(within(dialog).getByTestId('full')).toHaveAttribute('data-active', 'true')

    await user.click(buttons[0])
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false)
    expect(opener).toHaveFocus()
  },
)

it('marks the legend swatches of the three weak buckets', () => {
  render(card())
  const swatches = within(screen.getByRole('list', { name: 'Visits per country' }))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('span'))
  expect(swatches).toHaveLength(4)
  expect(swatches.map((swatch) => swatch?.hasAttribute('data-weak'))).toEqual([
    true,
    true,
    true,
    false,
  ])
})
