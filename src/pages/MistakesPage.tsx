import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { compressImage } from '../lib/image'
import { todayISO, uid } from '../lib/time'
import { type Mistake, type Subject } from '../types'

const blank = (subject: Subject): Omit<Mistake, 'id' | 'createdAt' | 'mastered'> => ({
  subject,
  topic: '',
  question: '',
  reason: '',
  approach: '',
})

export function MistakesPage() {
  const { state, setState } = useStore()
  const defaultSubject = state.profile.subjects.includes('数学') ? '数学' : state.profile.subjects[0]
  const [filter, setFilter] = useState<Subject | '全部'>('全部')
  const [showMastered, setShowMastered] = useState(true)
  const [form, setForm] = useState(blank(defaultSubject))
  const [image, setImage] = useState<string | undefined>()
  const [error, setError] = useState('')

  const list = useMemo(() => {
    return state.mistakes.filter((item) => {
      if (filter !== '全部' && item.subject !== filter) return false
      if (!showMastered && item.mastered) return false
      return true
    })
  }, [state.mistakes, filter, showMastered])

  async function onFile(file: File | undefined) {
    if (!file) return
    try {
      setImage(await compressImage(file))
      setError('')
    } catch {
      setError('图片处理失败，请换一张再试。')
    }
  }

  function addMistake() {
    if (!form.topic.trim() || !form.question.trim()) {
      setError('请至少填写知识点和题目。')
      return
    }
    const item: Mistake = {
      ...form,
      id: uid('mistake'),
      image,
      mastered: false,
      createdAt: todayISO(),
    }
    setState((prev) => ({ ...prev, mistakes: [item, ...prev.mistakes] }))
    setForm(blank(defaultSubject))
    setImage(undefined)
    setError('')
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">按科目和知识点整理</p>
          <h1>错题本</h1>
          <p className="muted">记下题目、错因和正确思路，掌握后可以标记。</p>
        </div>
      </section>

      <section className="panel form-grid">
        <label>
          科目
          <select
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value as Subject })}
          >
            {state.profile.subjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </label>
        <label>
          知识点
          <input value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })} />
        </label>
        <label className="full">
          题目
          <textarea value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} />
        </label>
        <label className="full">
          错因
          <textarea value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
        </label>
        <label className="full">
          正确思路
          <textarea value={form.approach} onChange={(event) => setForm({ ...form, approach: event.target.value })} />
        </label>
        <label className="full">
          附图（可选）
          <input type="file" accept="image/*" onChange={(event) => void onFile(event.target.files?.[0])} />
        </label>
        {image && <img className="preview" src={image} alt="错题附图预览" />}
        {error && <p className="error">{error}</p>}
        <button className="primary" onClick={addMistake}>
          加入错题本
        </button>
      </section>

      <div className="toolbar">
        <select value={filter} onChange={(event) => setFilter(event.target.value as Subject | '全部')}>
          <option>全部</option>
          {state.profile.subjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
        <label className="inline-check">
          <input type="checkbox" checked={showMastered} onChange={() => setShowMastered((value) => !value)} />
          显示已掌握
        </label>
      </div>

      <div className="mistake-list">
        {list.length === 0 && <p className="muted">这一栏还没有错题。</p>}
        {list.map((item) => (
          <article key={item.id} className={item.mastered ? 'panel mastered' : 'panel'}>
            <div className="stage-head">
              <h2>
                {item.subject} · {item.topic}
              </h2>
              <span>{item.createdAt}</span>
            </div>
            <p>
              <b>题目：</b>
              {item.question}
            </p>
            <p>
              <b>错因：</b>
              {item.reason || '未填'}
            </p>
            <p>
              <b>正确思路：</b>
              {item.approach || '未填'}
            </p>
            {item.image && <img className="preview" src={item.image} alt={`${item.topic} 附图`} />}
            <div className="toolbar">
              <button
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    mistakes: prev.mistakes.map((row) =>
                      row.id === item.id ? { ...row, mastered: !row.mastered } : row,
                    ),
                  }))
                }
              >
                {item.mastered ? '标为未掌握' : '标记已掌握'}
              </button>
              <button
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    mistakes: prev.mistakes.filter((row) => row.id !== item.id),
                  }))
                }
              >
                删除
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
