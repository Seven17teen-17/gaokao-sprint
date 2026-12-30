import { useMemo, useState } from 'react'
import { TrendChart } from '../components/Charts'
import { useStore } from '../context/Store'
import { formatCNShort, sumScores, todayISO, uid } from '../lib/time'
import { SUBJECTS, type ExamRecord, type ScoreSet, type Subject } from '../types'

const emptyScores = (): ScoreSet => ({
  语文: 0,
  数学: 0,
  英语: 0,
  物理: 0,
  化学: 0,
  地理: 0,
})

export function ScoresPage() {
  const { state, setState } = useStore()
  const [name, setName] = useState('周测')
  const [kind, setKind] = useState<ExamRecord['kind']>('周测')
  const [date, setDate] = useState(todayISO())
  const [scores, setScores] = useState<ScoreSet>(emptyScores())
  const [subject, setSubject] = useState<Subject | '总分'>('总分')

  const records = useMemo(
    () => [...state.exams].sort((a, b) => a.date.localeCompare(b.date)),
    [state.exams],
  )

  const points = records.map((record) => ({
    label: formatCNShort(record.date),
    value: subject === '总分' ? sumScores(record.scores) : record.scores[subject],
  }))

  const floor = subject === '总分' ? state.profile.floorTotal : state.profile.floor[subject]
  const sprint = subject === '总分' ? state.profile.sprintTotal : state.profile.sprint[subject]
  const maxY = subject === '总分' ? 750 : 150

  function save() {
    const record: ExamRecord = {
      id: uid('exam'),
      date,
      name,
      kind,
      scores,
    }
    setState((prev) => ({ ...prev, exams: [...prev.exams, record] }))
    setScores(emptyScores())
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">模拟考和周测</p>
          <h1>成绩记录</h1>
          <p className="muted">录入各科分数后，可对照保底线和冲刺线看走势。化学、地理请填赋分。</p>
        </div>
      </section>

      <section className="panel form-grid">
        <label>
          名称
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          类型
          <select value={kind} onChange={(event) => setKind(event.target.value as ExamRecord['kind'])}>
            <option>模拟考</option>
            <option>周测</option>
          </select>
        </label>
        <label>
          日期
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        {SUBJECTS.map((item) => (
          <label key={item}>
            {item}
            <input
              type="number"
              value={scores[item]}
              onChange={(event) => setScores({ ...scores, [item]: Number(event.target.value) })}
            />
          </label>
        ))}
        <p className="muted">总分预览：{sumScores(scores)}</p>
        <button className="primary" onClick={save}>
          保存成绩
        </button>
      </section>

      <section className="panel">
        <div className="toolbar">
          <h2>走势</h2>
          <select value={subject} onChange={(event) => setSubject(event.target.value as Subject | '总分')}>
            <option>总分</option>
            {SUBJECTS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <p className="muted">
          虚线：保底 {floor} / 冲刺 {sprint}
        </p>
        {points.length > 0 ? (
          <TrendChart points={points} floor={floor} sprint={sprint} maxY={maxY} />
        ) : (
          <p className="muted">还没有成绩。</p>
        )}
      </section>

      <section className="panel">
        <h2>历史成绩</h2>
        <div className="score-table-wrap">
          <table className="score-table">
            <thead>
              <tr>
                <th>日期</th>
                <th>名称</th>
                {SUBJECTS.map((item) => (
                  <th key={item}>{item}</th>
                ))}
                <th>总分</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{record.date}</td>
                  <td>
                    {record.name}
                    <small> {record.kind}</small>
                  </td>
                  {SUBJECTS.map((item) => (
                    <td key={item}>{record.scores[item]}</td>
                  ))}
                  <td>{sumScores(record.scores)}</td>
                  <td>
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          exams: prev.exams.filter((row) => row.id !== record.id),
                        }))
                      }
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
