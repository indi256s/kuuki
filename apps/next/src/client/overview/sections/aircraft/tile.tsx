'use client'
import { isEmptyFilter } from '@kuuki/shared/overview/filter'
import { hangars } from '../../iso/hangars'
import { IsoFigure } from '../../iso/iso-figure'
import { useFigure } from '../../iso/use-figure'
import { useOverview } from '../../store/overview-context'
import { copy } from '../rankings/display'
import { makerName } from '../manufacturers/section'
import { labelOf } from './figure'
import { makerBase, makerRows, planSheds, shareText } from './model'
import '../cookie.css'
import '../../iso/hangars.css'

export function Tile() {
  const { scope, locale } = useOverview()
  const data = scope?.makers.status === 'ready' ? scope.makers.value : null
  const made = data ? makerRows(data) : null
  const rows = made?.rows ?? []
  const plan = planSheds(rows, (key) => makerName(key, locale), locale)
  const top = rows.find((row) => row.key !== 'unknown')
  const lit = top && !plan.blank ? plan.shedOf(top.key) : null
  const figure = useFigure(
    'full',
    `${lit}|${plan.sheds.map((shed) => `${shed.key}:${shed.name}:${shed.share}`).join(',')}`,
    (k) => hangars(k, { sheds: plan.sheds, lit, shareLabel: labelOf(plan) }),
  )
  if (!scope || !top || plan.blank) return <p>—</p>
  const others = rows
    .filter((row) => row.key !== top.key && row.key !== 'unknown')
    .slice(0, 2)
    .map((row) => `${makerName(row.key, locale)} ${shareText(row.share)}`)
    .join(', ')
  const base = made ? makerBase(locale, made.rows, made.total, !isEmptyFilter(scope.filter)) : null
  return (
    <div className="ov3-cookie">
      <div className="ov3-cookie-figure">
        <IsoFigure figure={figure} className="iso-hangars" />
      </div>
      <div className="ov3-cookie-text">
        <strong className="ov3-cookie-value">
          {shareText(top.share)} {makerName(top.key, locale)}
        </strong>
        <p className="ov3-cookie-label ov3-cookie-full">
          {copy(locale, 'Most flown maker', 'Самый частый производитель')}
        </p>
        {others ? <p className="ov3-cookie-detail">{others}</p> : null}
        {base ? <p className="ov3-sample">{base}</p> : null}
      </div>
    </div>
  )
}
