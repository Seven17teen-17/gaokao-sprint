import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { addDays, todayISO } from '../lib/time'
import { type ReviewLog, type Subject } from '../types'

const emptyForm = (date: string): ReviewLog => ({
  date,
  blocksCompleted: 0,
  stuckSubject: '',
  stuckTopic: '',
  mistakeCount: 0,
  note: '',
})

export function ReviewPage() {
  const { state, setState } = useStore()
  const today = todayISO()
  const existing = state.reviews.find((item) => item.date === today)
  const [form, setForm] = useState<ReviewLog>(existing ?? emptyForm(today))
  const [picked, setPicked] = useState(today)

  const weekStats = useMemo(() => {
    const start = addDays(today, -6)
    const rows = state.reviews.filter((item) => item.date >= start && item.date <= today)
    const blocks = rows.reduce((sum, item) => sum + item.blocksCompleted, 0)
    const mistakes = rows.reduce((sum, item) => sum + item.mistakeCount, 0)
    return { days: rows.length, blocks, mistakes }
  }, [state.reviews, today])

  const history = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date))
  const pickedLog = history.find((item) => item.date === picked)

  function save() {
    setState((prev) => {
      const others = prev.reviews.filter((item) => item.date !== form.date)
      return { ...prev, reviews: [...others, form] }
    })
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">按日期保存</p>
          <h1>每晚复盘</h1>
          <p className="muted">记下今天完成了几块、哪一科哪个知识点最卡、今天错了几道题。</p>
        </div>
      </section>

      <section className="stats-row">
        <article>
          <span>近 7 天已复盘</span>
          <strong>{weekStats.days} 天</strong>
        </article>
        <article>
          <span>近 7 天完成块数</span>
          <strong>{weekStats.blocks}</strong>
        </article>
        <article>
          <span>近 7 天错题数</span>
          <strong>{weekStats.mistakes}</strong>
        </article>
      </section>

      <section className="panel form-grid">
        <label>
          日期
          <input
            type="date"
            value={form.date}
            onChange={(event) => {
              const date = event.target.value
              const found = state.reviews.find((item) => item.date === date)
              setForm(found ?? emptyForm(date))
            }}
          />
        </label>
        <label>
          今天完成了几块
          <input
            type="number"
            min={0}
            max={4}
            value={form.blocksCompleted}
            onChange={(event) => setForm({ ...form, blocksCompleted: Number(event.target.value) })}
          />
        </label>
        <label>
          最卡的科目
          <select
            value={form.stuckSubject}
            onChange={(event) => setForm({ ...form, stuckSubject: event.target.value as Subject | '' })}
          >
            <option value="">未选</option>
            {state.profile.subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </label>
        <label>
          最卡的知识点
          <input
            value={form.stuckTopic}
            onChange={(event) => setForm({ ...form, stuckTopic: event.target.value })}
            placeholder="例如：离子方程式拆写"
          />
        </label>
        <label>
          今天错题数
          <input
            type="number"
            min={0}
            value={form.mistakeCount}
            onChange={(event) => setForm({ ...form, mistakeCount: Number(event.target.value) })}
          />
        </label>
        <label className="full">
          补充说明
          <textarea
            value={form.note}
            onChange={(event) => setForm({ ...form, note: event.target.value })}
            placeholder="今天哪里顺、明天先补什么"
          />
        </label>
        <button className="primary" onClick={save}>
          保存今晚复盘
        </button>
      </section>

      <section className="panel">
        <h2>历史记录</h2>
        <div className="history-list">
          {history.length === 0 && <p className="muted">还没有复盘记录。</p>}
          {history.map((item) => (
            <button
              key={item.date}
              className={picked === item.date ? 'history-item active' : 'history-item'}
              onClick={() => setPicked(item.date)}
            >
              <strong>{item.date}</strong>
              <span>
                {item.blocksCompleted} 块 · 错题 {item.mistakeCount}
                {item.stuckSubject ? ` · ${item.stuckSubject}` : ''}
              </span>
            </button>
          ))}
        </div>
        {pickedLog && (
          <div className="picked-log">
            <p>
              {pickedLog.date} 完成 {pickedLog.blocksCompleted} 块，错题 {pickedLog.mistakeCount} 道。
            </p>
            <p>
              最卡：{pickedLog.stuckSubject || '未填'} {pickedLog.stuckTopic}
            </p>
            {pickedLog.note && <p>{pickedLog.note}</p>}
          </div>
        )}
      </section>
    </div>
  )
}
