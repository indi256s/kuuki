'use client'

import { useLocale } from './preferences'

import { NavigationLink as Link } from './navigation-link'
import { QueueMenuItem } from './queue-summary'
import { FileImport, Pencil, Railcar, RoadCar } from './ui/terminal-signs'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { copy as groundCopy } from './ground/copy'
import { GROUND_PATH, parseGroundUrl, withReturn } from './ground/url'
import { MenuGroup, MenuItem } from './ui/menu'

type Action = {
  id: 'upload' | 'manual' | 'rail' | 'road'
  href: string
  en: string
  ru: string
  icon: ReactNode
}

export const ADD_GROUPS: readonly (readonly Action[])[] = [
  [
    {
      id: 'upload',
      href: '/import',
      en: 'Flights from files',
      ru: 'Перелёты из файлов',
      icon: <FileImport size={20} />,
    },
    {
      id: 'manual',
      href: '/add',
      en: 'Flight by hand',
      ru: 'Перелёт вручную',
      icon: <Pencil size={20} />,
    },
  ],
  [
    {
      id: 'rail',
      href: `${GROUND_PATH}/new?mode=rail`,
      en: groundCopy.en.addTrain,
      ru: groundCopy.ru.addTrain,
      icon: <Railcar size={20} />,
    },
    {
      id: 'road',
      href: `${GROUND_PATH}/new?mode=road`,
      en: groundCopy.en.addRoad,
      ru: groundCopy.ru.addRoad,
      icon: <RoadCar size={20} />,
    },
  ],
]

function Label({ action }: { action: Action }) {
  return (
    <>
      <span className="locale-en">{action.en}</span>
      <span className="locale-ru" lang="ru">
        {action.ru}
      </span>
    </>
  )
}

export function AddActions({ locale: initialLocale = 'en' }: { locale?: 'en' | 'ru' }) {
  const locale = useLocale(initialLocale)
  const pathname = usePathname()
  const href = (action: Action) =>
    (action.id === 'rail' || action.id === 'road') && pathname === GROUND_PATH
      ? withReturn(action.href, parseGroundUrl(window.location.search))
      : action.href
  return (
    <>
      {ADD_GROUPS.map((group) => (
        <MenuGroup key={group[0]!.id}>
          {group.map((action) => (
            <MenuItem key={action.id} asChild>
              <Link href={href(action)} data-add-action={action.id}>
                {action.icon}
                <Label action={action} />
              </Link>
            </MenuItem>
          ))}
        </MenuGroup>
      ))}
      <QueueMenuItem locale={locale} showUnavailable={false} />
    </>
  )
}
