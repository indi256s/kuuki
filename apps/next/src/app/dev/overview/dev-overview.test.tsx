// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import type { Locale } from '../../../lib/format'
import { useLocale } from '../../../client/preferences'
import { DevOverview } from './dev-overview'
import DevOverviewPage from './page'

vi.mock('../../../server/locale', () => ({ getRequestLocale: () => Promise.resolve('ru') }))
vi.mock('../../../client/appearance', () => ({ setTheme: vi.fn() }))
vi.mock('../../../client/overview/page/overview-page', () => ({
  OverviewPage: ({ locale }: { locale: Locale }) => (
    <output aria-label="Shown locale">{useLocale(locale)}</output>
  ),
}))

const root = document.documentElement
const show = (locale: Locale, pinLocale: boolean) => (
  <DevOverview
    payload={{} as OverviewPayload}
    prefs={DEFAULT_PREFS}
    theme="light"
    locale={locale}
    pinLocale={pinLocale}
  />
)

beforeEach(() => {
  root.lang = 'en'
  root.dataset.locale = 'en'
})
afterEach(() => {
  document.cookie = 'kuuki_locale=; Max-Age=0; Path=/'
})

it('reads the locale parameter and falls back to the request locale', async () => {
  const props = async (locale?: string) =>
    (await DevOverviewPage({ searchParams: Promise.resolve({ locale }) })).props
  expect(await props('en')).toMatchObject({ locale: 'en', pinLocale: true })
  expect(await props('ru')).toMatchObject({ locale: 'ru', pinLocale: true })
  expect(await props()).toMatchObject({ locale: 'ru', pinLocale: false })
  expect(await props('de')).toMatchObject({ locale: 'ru', pinLocale: false })
})

it('shows a requested locale without saving it, and restores the document on leaving', () => {
  const view = render(show('ru', true))
  expect(root.lang).toBe('ru')
  expect(root.dataset.locale).toBe('ru')
  expect(screen.getByLabelText('Shown locale')).toHaveTextContent('ru')
  expect(document.cookie).not.toContain('kuuki_locale')
  view.unmount()
  expect(root.lang).toBe('en')
  expect(root.dataset.locale).toBe('en')
})

it('leaves the saved locale in charge when no locale is requested', () => {
  root.lang = 'ru'
  root.dataset.locale = 'ru'
  render(show('en', false))
  expect(root.lang).toBe('ru')
  expect(screen.getByLabelText('Shown locale')).toHaveTextContent('ru')
})
