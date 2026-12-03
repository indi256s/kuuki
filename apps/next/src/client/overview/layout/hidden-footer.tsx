'use client'

import type { SectionId } from '@kuuki/shared/overview/prefs'
import { formatCount, formatDateOnly, noBreak } from '../../../lib/format'
import { Button } from '../../ui/button'
import { Menu, MenuItem } from '../../ui/menu'
import { SECTIONS } from '../sections/registry'
import { useOverview } from '../store/overview-context'
import { S, fill, forms, t } from '../copy'
import './layout.css'

const SECOND_DAY = /^\d{4}-\d{2}-02$/

export function HiddenFooter({
  hidden,
  onShow,
  flights,
  since,
}: {
  hidden: SectionId[]
  onShow: (id: SectionId | 'all') => void
  flights?: number
  since?: string | null
}) {
  const { locale } = useOverview()
  const ending = flights
    ? [
        formatCount(locale, flights, forms.flights),
        t(S.inJournal, locale),
        since
          ? noBreak(
              fill(t(SECOND_DAY.test(since) ? S.sinceSecond : S.since, locale), {
                date: formatDateOnly(locale, since, 'long'),
              }),
            )
          : '',
      ]
        .filter(Boolean)
        .join(' ')
    : null
  return (
    <footer className="ov3-hidden" data-region="hidden">
      {ending ? <p className="ov3-ending">{ending}</p> : null}
      {hidden.length ? (
        <>
          <span>
            {formatCount(locale, hidden.length, {
              en: { one: '{count} hidden section', other: '{count} hidden sections' },
              ru: {
                one: '{count} скрытый раздел',
                few: '{count} скрытых раздела',
                many: '{count} скрытых разделов',
                other: '{count} скрытого раздела',
              },
            })}{' '}
            ·{' '}
          </span>
          <Menu
            trigger={
              <Button variant="ghost" data-section-show>
                {t({ en: 'Show', ru: 'Показать' }, locale)}
              </Button>
            }
          >
            {hidden.map((id) => (
              <MenuItem key={id} onSelect={() => onShow(id)}>
                {t(SECTIONS[id].title, locale)}
              </MenuItem>
            ))}
            <MenuItem onSelect={() => onShow('all')}>
              {t({ en: 'Show all', ru: 'Показать все' }, locale)}
            </MenuItem>
          </Menu>
        </>
      ) : null}
    </footer>
  )
}
