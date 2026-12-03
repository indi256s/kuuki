'use client'

import { KuukiChart, type ChartPoint } from '../../charts/kuuki-chart'
import { StageRows, cutName } from '../../charts/stage-rows'
import type { StageProps } from '../../charts/stage-scale'
import './ranking-bars.css'

type RankingBarsProps<T> = Omit<StageProps<T>, 'preview'> & {
  name: (point: ChartPoint<T>) => string
  mono?: boolean
}

const ROW = 72,
  NAME = 40

const tallName = (row: SVGGElement) => {
  const name = row.querySelector('.ov3-ranking-name')
  return !!name && name.scrollHeight > NAME
}

export function RankingBars<T>(props: RankingBarsProps<T>) {
  if (props.span === 'sheet') return <StageRows {...props} preview={cutName} />
  const { points, value, selectedKey, appliedKeys, name } = props
  const max = Math.max(0, ...points.map(value))
  return (
    <KuukiChart
      points={points}
      height={points.length * ROW}
      ariaLabel={props.ariaLabel}
      ariaDescription={props.ariaDescription}
      inView={props.inView}
      onPick={props.onPick}
      actions={props.actions}
      tip={props.tip}
      preview={tallName}
      selected={(point) => point.key === selectedKey}
      applied={(point) => !!appliedKeys?.includes(point.key)}
      tapPicks
    >
      {(mark, { width }) => (
        <g className="ov3-ranking-bars">
          {points.map((point, index) => {
            const amount = value(point)
            const y = index * ROW
            const room = Math.max(0, width - 36)
            const length = max > 0 ? (amount / max) * room : 0
            return (
              <g key={point.key} {...mark(point)}>
                <rect
                  className="ov3-ranking-hit"
                  x={0}
                  y={y}
                  width={width}
                  height={ROW}
                  rx={6}
                  fill="transparent"
                />
                <text className="ov3-ranking-place" x={0} y={y + 18}>
                  {points.findIndex((row) => value(row) === amount) + 1}
                </text>
                <foreignObject x={32} y={y} width={Math.max(0, width - 112)} height={NAME}>
                  <div className="ov3-ranking-name">
                    {appliedKeys?.includes(point.key) ? '✓ ' : ''}
                    {name(point)}
                  </div>
                </foreignObject>
                <text className="ov3-ranking-count" x={width} y={y + 18} textAnchor="end">
                  {props.format?.(point) ?? amount}
                </text>
                <rect
                  className="ov3-ranking-bar"
                  x={32}
                  y={y + 44}
                  width={length}
                  height={16}
                  rx={3}
                />
              </g>
            )
          })}
        </g>
      )}
    </KuukiChart>
  )
}
