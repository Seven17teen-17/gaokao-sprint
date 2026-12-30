import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import {
  buildDaySchedule,
  completionRate,
  currentSegment,
  findStage,
} from '../lib/schedule'
import { diffDays, formatCNDate, hmToMin, nowMinutes, todayISO } from '../lib/time'
import type { Segment } from '../types'

export function TodayPage({ onOpenTimer }: { onOpenTimer: () => void }) {
  const { state, setState } = useStore()
  const today = todayISO()
  const [editing, setEditing] = useState(false)
  const segments = useMemo(() => buildDaySchedule(today, state), [today, state])
  const stage = findStage(state.stages, today)
  const rate = completionRate(today, segments, state.completions)
  const current = currentSegment(segments, nowMinutes())
  const mockPending = Boolean(state.profile.mockExamStart) && today <= state.profile.mockExamEnd
  const targetDate = mockPending ? state.profile.mockExamStart : state.profile.gaokaoStart
  const daysLeft = targetDate ? diffDays(today, targetDate) : 0
  const countdownLabel = mockPending ? '距离模拟考' : '距离高考'

  function toggle(segment: Segment) {
    if (!segment.countable) return
    setState((prev) => {
      const day = { ...(prev.completions[today] ?? {}) }
      day[segment.id] = !day[segment.id]
      return { ...prev, completions: { ...prev.completions, [today]: day } }
    })
  }

  function updateSegment(id: string, patch: Partial<Segment>) {
    setState((prev) => {
      const source = prev.dayOverrides[today] ?? segments
      const next = source.map((item) => (item.id === id ? { ...item, ...patch } : item))
      return { ...prev, dayOverrides: { ...prev.dayOverrides, [today]: next } }
    })
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">{formatCNDate(today)}</p>
          <h1>今天</h1>
          <p className="muted">
            {stage ? `${stage.name} · 阶段目标 ${stage.targetScore} 分` : '当前不在计划日期内'}
          </p>
        </div>
        <div className="countdown">
          <span>{countdownLabel}</span>
          <strong>{Math.max(daysLeft, 0)}</strong>
          <em>天</em>
        </div>
      </section>

      <section className="stats-row">
        <article>
          <span>今日完成率</span>
          <strong>{rate.percent}%</strong>
          <small>
            {rate.done}/{rate.total} 段
          </small>
        </article>
        <article>
          <span>当前这一段</span>
          <strong>{current ? current.title : '空档'}</strong>
          <small>{current ? `${current.start}–${current.end}` : '按时间轴继续即可'}</small>
        </article>
        <article>
          <span>保底 / 冲刺</span>
          <strong>
            {state.profile.floorTotal} / {state.profile.sprintTotal}
          </strong>
          <small>现在约 {state.profile.currentTotal} 分</small>
        </article>
      </section>

      <div className="toolbar">
        <button className="primary" onClick={onOpenTimer}>
          打开计时器
        </button>
        <button onClick={() => setEditing((value) => !value)}>{editing ? '完成编辑' : '编辑今日安排'}</button>
        {state.dayOverrides[today] && (
          <button
            onClick={() =>
              setState((prev) => {
                const next = { ...prev.dayOverrides }
                delete next[today]
                return { ...prev, dayOverrides: next }
              })
            }
          >
            恢复今日默认安排
          </button>
        )}
      </div>

      <ol className="timeline">
        {segments.map((segment) => {
          const done = Boolean(state.completions[today]?.[segment.id])
          const active = current?.id === segment.id
          const passed = nowMinutes() >= hmToMin(segment.end)
          return (
            <li
              key={segment.id}
              className={[
                'timeline-item',
                segment.kind,
                active ? 'active' : '',
                done ? 'done' : '',
                passed && !active ? 'passed' : '',
              ].join(' ')}
            >
              <div className="time-col">
                <b>{segment.start}</b>
                <span>{segment.end}</span>
              </div>
              <div className="timeline-body">
                <div className="timeline-head">
                  <strong>{segment.title}</strong>
                  {segment.block && <em>第{segment.block}块</em>}
                </div>
                {editing ? (
                  <div className="edit-grid">
                    <input
                      value={segment.start}
                      onChange={(event) => updateSegment(segment.id, { start: event.target.value })}
                    />
                    <input
                      value={segment.end}
                      onChange={(event) => updateSegment(segment.id, { end: event.target.value })}
                    />
                    <input
                      value={segment.title}
                      onChange={(event) => updateSegment(segment.id, { title: event.target.value })}
                    />
                    <textarea
                      value={segment.detail}
                      onChange={(event) => updateSegment(segment.id, { detail: event.target.value })}
                    />
                  </div>
                ) : (
                  <p>{segment.detail}</p>
                )}
              </div>
              {segment.countable && (
                <label className="check">
                  <input type="checkbox" checked={done} onChange={() => toggle(segment)} />
                  完成
                </label>
              )}
            </li>
          )
        })}
      </ol>
      <p className="privacy-note">数据只保存在你自己的设备上</p>
    </div>
  )
}
