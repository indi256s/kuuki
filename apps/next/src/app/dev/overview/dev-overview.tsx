'use client'

import { useEffect, useLayoutEffect } from 'react'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import type { OverviewPrefs } from '@kuuki/shared/overview/prefs'
import type { Locale } from '../../../lib/format'
import { setTheme } from '../../../client/appearance'
import { OverviewPage } from '../../../client/overview/page/overview-page'

const saveLocally = async (prefs: OverviewPrefs) => prefs

function showLocale(lang: string, locale: string | undefined) {
  const root = document.documentElement
  root.lang = lang
  if (locale === undefined) delete root.dataset.locale
  else root.dataset.locale = locale
  window.dispatchEvent(new Event('kuuki:appearance'))
}

export function DevOverview({
  payload,
  prefs,
  theme,
  locale,
  pinLocale = false,
}: {
  payload: OverviewPayload
  prefs: OverviewPrefs
  theme: 'light' | 'dark'
  locale: Locale
  pinLocale?: boolean
}) {
  useEffect(() => {
    setTheme(theme)
  }, [theme])
  useLayoutEffect(() => {
    if (!pinLocale) return
    const root = document.documentElement
    const lang = root.lang,
      shown = root.dataset.locale
    showLocale(locale, locale)
    return () => showLocale(lang, shown)
  }, [locale, pinLocale])
  return (
    <main id="main">
      <OverviewPage
        payload={payload}
        prefs={prefs}
        ownerKey="dev"
        name=""
        locale={locale}
        saver={saveLocally}
        live={false}
      />
    </main>
  )
}
