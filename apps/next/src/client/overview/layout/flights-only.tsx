'use client'

import { Button } from '../../ui/button'
import { useOverview } from '../store/overview-context'
import { S, t } from '../copy'

export function FlightsOnly({ onShowAll }: { onShowAll?: () => void }) {
  const { payload, scope, locale } = useOverview()
  if (scope?.figures.scope === 'ground')
    return (
      <div className="ov3-flights-only" data-scope="ground">
        <p>{t(S.groundChapters, locale)}</p>
        {onShowAll ? <Button onClick={onShowAll}>{t(S.showAllTravel, locale)}</Button> : null}
      </div>
    )
  if (!payload || payload.ground.length === 0 || scope?.figures.scope !== 'all') return null
  return <p className="ov3-flights-only">{t(S.flightsOnly, locale)}</p>
}
