import type { ScoreMap, Subject } from '../types'
import { scoreOf } from '../lib/subjects'

const COLORS = {
  current: '#8aa0b8',
  floor: '#1d5aa6',
  sprint: '#5aa2f2',
  line: '#1d5aa6',
  grid: '#d5e3f2',
}

export function ScoreCompareChart({
  subjects,
  current,
  floor,
  sprint,
  maxScores,
}: {
  subjects: Subject[]
  current: ScoreMap
  floor: ScoreMap
  sprint: ScoreMap
  maxScores: ScoreMap
}) {
  const width = 640
  const height = 280
  const pad = { top: 24, right: 16, bottom: 42, left: 36 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const max = Math.max(100, ...subjects.map((subject) => scoreOf(maxScores, subject) || 150))
  const groupW = innerW / Math.max(subjects.length, 1)
  const barW = 12
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(max * ratio))

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="各科分数对比">
      {ticks.map((tick) => {
        const y = pad.top + innerH - (tick / max) * innerH
        return (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke={COLORS.grid} />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart-tick">
              {tick}
            </text>
          </g>
        )
      })}
      {subjects.map((subject, index) => {
        const x = pad.left + index * groupW + groupW / 2
        const values = [
          { key: 'current', value: scoreOf(current, subject), color: COLORS.current },
          { key: 'floor', value: scoreOf(floor, subject), color: COLORS.floor },
          { key: 'sprint', value: scoreOf(sprint, subject), color: COLORS.sprint },
        ]
        return (
          <g key={subject}>
            {values.map((item, i) => {
              const h = (item.value / max) * innerH
              const bx = x - 22 + i * (barW + 4)
              const y = pad.top + innerH - h
              return <rect key={item.key} x={bx} y={y} width={barW} height={h} rx="3" fill={item.color} />
            })}
            <text x={x} y={height - 16} textAnchor="middle" className="chart-label">
              {subject}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function TrendChart({
  points,
  floor,
  sprint,
  maxY,
}: {
  points: Array<{ label: string; value: number }>
  floor: number
  sprint: number
  maxY: number
}) {
  const width = 640
  const height = 260
  const pad = { top: 20, right: 16, bottom: 42, left: 40 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const xOf = (index: number) =>
    pad.left + (points.length <= 1 ? innerW / 2 : (index / (points.length - 1)) * innerW)
  const yOf = (value: number) => pad.top + innerH - (value / maxY) * innerH
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xOf(index)} ${yOf(point.value)}`).join(' ')

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="成绩走势">
      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
        const value = Math.round(maxY * ratio)
        const y = yOf(value)
        return (
          <g key={ratio}>
            <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke={COLORS.grid} />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart-tick">
              {value}
            </text>
          </g>
        )
      })}
      <line x1={pad.left} x2={width - pad.right} y1={yOf(floor)} y2={yOf(floor)} stroke={COLORS.floor} strokeDasharray="5 4" />
      <line x1={pad.left} x2={width - pad.right} y1={yOf(sprint)} y2={yOf(sprint)} stroke={COLORS.sprint} strokeDasharray="5 4" />
      {points.length > 0 && <path d={path} fill="none" stroke={COLORS.line} strokeWidth="2.5" />}
      {points.map((point, index) => (
        <g key={`${point.label}-${index}`}>
          <circle cx={xOf(index)} cy={yOf(point.value)} r="4" fill={COLORS.line} />
          <text x={xOf(index)} y={height - 16} textAnchor="middle" className="chart-label">
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function ChartLegend() {
  return (
    <div className="legend">
      <span><i style={{ background: COLORS.current }} />现在</span>
      <span><i style={{ background: COLORS.floor }} />保底</span>
      <span><i style={{ background: COLORS.sprint }} />冲刺</span>
    </div>
  )
}
