import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { beep, ensureNotifyPermission, notify } from '../lib/notify'
import { buildDaySchedule, currentSegment, nextSegment } from '../lib/schedule'
import { hmToMin, nowMinutes, todayISO } from '../lib/time'

function formatRemain(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minute = Math.floor(total / 60)
  const second = total % 60
  return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
}

export function TimerPage() {
  const { state, setState } = useStore()
  const today = todayISO()
  const segments = useMemo(() => buildDaySchedule(today, state), [today, state])
  const live = currentSegment(segments, nowMinutes())
  const timer = state.timer
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!timer || timer.running || timer.pausedRemainingMs != null) return
    setState((prev) => {
      if (!prev.timer || prev.timer.running || prev.timer.pausedRemainingMs != null) return prev
      return {
        ...prev,
        timer: {
          ...prev.timer,
          pausedRemainingMs: Math.max(0, prev.timer.endsAt - Date.now()),
        },
      }
    })
  }, [timer, setState])

  useEffect(() => {
    if (!timer?.running) return
    if (now < timer.endsAt) return
    const current = segments.find((segment) => segment.id === timer.segmentId)
    const upcoming = nextSegment(segments, current)
    beep()
    notify('这一段结束了', upcoming ? `下一段：${upcoming.title}（${upcoming.start}）` : '今天的安排已经走完。')
    setState((prev) => ({
      ...prev,
      timer: prev.timer ? { ...prev.timer, running: false, pausedRemainingMs: 0 } : null,
    }))
  }, [now, timer, segments, setState])

  const remain = timer
    ? timer.running
      ? timer.endsAt - now
      : (timer.pausedRemainingMs ?? Math.max(0, timer.endsAt - now))
    : 0
  const paused = Boolean(timer && !timer.running && (timer.pausedRemainingMs ?? 0) > 0)
  const activeSegment = segments.find((segment) => segment.id === timer?.segmentId) ?? live
  const upcoming = nextSegment(segments, activeSegment)

  async function startCurrent() {
    if (paused && timer) {
      const remaining = timer.pausedRemainingMs ?? 0
      setState((prev) => ({
        ...prev,
        timer: prev.timer
          ? {
              ...prev.timer,
              startedAt: Date.now(),
              endsAt: Date.now() + remaining,
              running: true,
              pausedRemainingMs: undefined,
            }
          : null,
      }))
      void ensureNotifyPermission()
      return
    }

    const target = live ?? segments.find((segment) => hmToMin(segment.start) >= nowMinutes()) ?? segments[0]
    if (!target) return
    void ensureNotifyPermission()
    const endToday = new Date()
    const [hour, minute] = target.end.split(':').map(Number)
    endToday.setHours(hour, minute, 0, 0)
    const endsAt = Math.max(Date.now() + 60_000, endToday.getTime())
    setState((prev) => ({
      ...prev,
      timer: {
        date: today,
        segmentId: target.id,
        startedAt: Date.now(),
        endsAt,
        running: true,
      },
    }))
  }

  function pauseTimer() {
    setState((prev) => {
      if (!prev.timer?.running) return prev
      return {
        ...prev,
        timer: {
          ...prev.timer,
          running: false,
          pausedRemainingMs: Math.max(0, prev.timer.endsAt - Date.now()),
        },
      }
    })
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">按当前这一段倒计时</p>
          <h1>计时器</h1>
          <p className="muted">开始后按这一段的结束时间倒数，到点提醒进入下一段或休息。</p>
        </div>
      </section>

      <section className="timer-panel">
        <p className="muted">{activeSegment ? `${activeSegment.start}–${activeSegment.end}` : '今天暂无安排'}</p>
        <h2>{activeSegment?.title ?? '没有可计时的段落'}</h2>
        <p>{activeSegment?.detail}</p>
        <div className="timer-clock">{formatRemain(Math.max(0, remain))}</div>
        <div className="toolbar">
          <button className="primary" onClick={() => void startCurrent()}>
            {paused ? '继续' : '开始当前这一段'}
          </button>
          <button onClick={pauseTimer} disabled={!timer?.running}>
            暂停
          </button>
          <button onClick={() => setState((prev) => ({ ...prev, timer: null }))}>清除</button>
        </div>
        {upcoming && (
          <p className="muted">
            下一段：{upcoming.start} {upcoming.title}
          </p>
        )}
      </section>
    </div>
  )
}
