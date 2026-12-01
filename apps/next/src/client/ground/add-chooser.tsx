'use client'

import { NavigationLink as Link } from '../navigation-link'
import type { Locale } from '../../lib/format'
import { Railcar, RoadCar } from '../ui/terminal-signs'
import { copy } from './copy'
import { withReturn, type GroundView } from './url'

export function AddChooser({ locale, view }: { locale: Locale; view: GroundView }) {
  const t = copy[locale]
  return (
    <div className="gt-empty-actions">
      <Link
        className="ui-button"
        data-variant="primary"
        href={withReturn('/ground-travel/new?mode=rail', view)}
        data-ground-add="rail"
      >
        <span>
          <Railcar size={18} />
          {t.addTrain}
        </span>
      </Link>
      <Link
        className="ui-button"
        href={withReturn('/ground-travel/new?mode=road', view)}
        data-ground-add="road"
      >
        <span>
          <RoadCar size={18} />
          {t.addRoad}
        </span>
      </Link>
    </div>
  )
}
