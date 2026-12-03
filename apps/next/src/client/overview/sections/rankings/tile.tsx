'use client'
import { IsoFigure } from '../../iso/iso-figure'
import { gateSign } from '../../iso/gate-sign'
import { useFigure } from '../../iso/use-figure'
import type { TileSpan } from '../../mobile/tiles'
import { useOverview } from '../../store/overview-context'
import { referenceLabels } from '../../labels'
import { joinParts } from '../../layout/separators'
import { copy, flights, number } from './display'
import '../cookie.css'
import '../../iso/gate-sign.css'
export function Tile({ span }: { span: TileSpan }) {
  const { scope, payload, locale } = useOverview()
  const top = scope?.rankings.airlines[0]
  const code = top?.key ?? ''
  const note = top ? `#1 ×${number(locale, top.count)}` : ''
  const figure = useFigure(span, `${code}|${note}`, (k) => gateSign(k, { code, note }))
  if (!scope) return null
  const name = top ? referenceLabels(locale, payload?.refs).airline(top.key) : null
  const count = top ? flights(locale, top.count) : null
  const label = copy(locale, 'Most flown airline', 'Самая частая авиакомпания')
  return (
    <div className="ov3-cookie">
      <div className="ov3-cookie-figure" data-blank={top ? undefined : ''}>
        <IsoFigure figure={figure} className="iso-gate" />
      </div>
      <div className="ov3-cookie-text">
        <strong className="ov3-cookie-value ov3-cookie-name">{name ?? '—'}</strong>
        <p className="ov3-cookie-label ov3-cookie-full">{label}</p>
        <p className="ov3-cookie-label ov3-cookie-half">
          {count ? joinParts(copy(locale, 'Most flown', 'Чаще всего'), count) : label}
        </p>
        {count && <p className="ov3-cookie-detail">{count}</p>}
      </div>
    </div>
  )
}
