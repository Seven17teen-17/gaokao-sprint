import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { blockSummary, buildDaySchedule } from '../lib/schedule'
import { addDays, formatCNDate } from '../lib/time'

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
  const days = useMemo(() => datesBetween('2026-12-31', '2027-01-16'), [])
  const [selected, setSelected] = useState(days[0])
  const segments = buildDaySchedule(selected, state)
  const blocks = blockSummary(segments)

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">12月31日 – 1月16日</p>
          <h1>二模冲刺日历</h1>
          <p className="muted">12/31–1/13 看四个学习块；1/14–15 是考试日；1/16 是复盘日。</p>
        </div>
      </section>

      <div className="calendar-grid">
        {days.map((date) => {
          const daySegments = buildDaySchedule(date, state)
          const summary = blockSummary(daySegments)
          const exam = date === '2027-01-14' || date === '2027-01-15'
          const review = date === '2027-01-16'
          return (
            <button
              key={date}
              className={selected === date ? 'day-card active' : 'day-card'}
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
        <h2>{formatCNDate(selected)}</h2>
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
