import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { blockSummary, buildDaySchedule } from '../lib/schedule'
import { addDays, clampDate, diffDays, formatCNDate, todayISO } from '../lib/time'

function datesBetween(start: string, end: string): string[] {
  const list: string[] = []
  let cursor = start
  while (cursor <= end) {
    list.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return list
}

export function CalendarPage() {
  const { state } = useStore()
  const { profile } = state
  const today = todayISO()
  const planStart = profile.planStart || today
  const planEnd = profile.planEnd || addDays(planStart, 16)
  const start = clampDate(today, planStart, planEnd)
  const mockSoon =
    Boolean(profile.mockExamStart) &&
    diffDays(today, profile.mockExamStart) <= 21 &&
    profile.mockExamEnd >= today
  const rawEnd = mockSoon ? addDays(profile.mockExamEnd, 1) : addDays(start, 16)
  const end = rawEnd > planEnd ? planEnd : rawEnd
  const days = useMemo(() => datesBetween(start, end < start ? start : end), [start, end])
  const [selected, setSelected] = useState(() => clampDate(today, days[0] ?? today, days[days.length - 1] ?? today))
  const safeSelected = days.includes(selected) ? selected : (days[0] ?? today)
  const segments = buildDaySchedule(safeSelected, state)
  const blocks = blockSummary(segments)

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">
            {start} – {days[days.length - 1] ?? end}
          </p>
          <h1>冲刺日历</h1>
          <p className="muted">学习日看四个学习块；模拟考日期按考试安排；考后一天用于订正复盘。</p>
        </div>
      </section>

      <div className="calendar-grid">
        {days.map((date) => {
          const daySegments = buildDaySchedule(date, state)
          const summary = blockSummary(daySegments)
          const exam = Boolean(profile.mockExamStart) && date >= profile.mockExamStart && date <= profile.mockExamEnd
          const review = Boolean(profile.mockExamEnd) && date === addDays(profile.mockExamEnd, 1)
          return (
            <button
              key={date}
              className={safeSelected === date ? 'day-card active' : 'day-card'}
              onClick={() => setSelected(date)}
            >
              <strong>{formatCNDate(date)}</strong>
              <span>{exam ? '考试日' : review ? '复盘日' : '四个学习块'}</span>
              <small>
                {summary
                  .filter((item) => item.titles.length > 0)
                  .map((item) => `块${item.block} ${item.titles.join('/')}`)
                  .join(' · ') || (exam ? '按考试安排进行' : review ? '订正各科并整理错题' : '查看当天安排')}
              </small>
            </button>
          )
        })}
      </div>

      <section className="panel">
        <h2>{formatCNDate(safeSelected)}</h2>
        <div className="block-summary">
          {blocks.map((item) => (
            <article key={item.block}>
              <span>第{item.block}块</span>
              <strong>{item.titles.join('、') || '—'}</strong>
            </article>
          ))}
        </div>
        <ol className="timeline compact">
          {segments.map((segment) => (
            <li key={segment.id} className={`timeline-item ${segment.kind}`}>
              <div className="time-col">
                <b>{segment.start}</b>
                <span>{segment.end}</span>
              </div>
              <div className="timeline-body">
                <div className="timeline-head">
                  <strong>{segment.title}</strong>
                  {segment.block && <em>第{segment.block}块</em>}
                </div>
                <p>{segment.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
