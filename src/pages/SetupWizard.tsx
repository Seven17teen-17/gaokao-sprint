import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import {
  ALL_SUBJECTS,
  FIRST_CHOICE,
  REQUIRED_SUBJECTS,
  SECOND_CHOICE,
  type ScoreMap,
  type SetupInput,
  type Subject,
} from '../types'
import { defaultMaxScore, sortSubjects, sumScores, trackLabel } from '../lib/subjects'
import { emptySetupInput } from '../lib/plan'

const STEPS = ['选科组合', '满分和当前分', '保底和冲刺', '考试日期', '学习时间']

function numberValue(value: string): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function SetupWizard() {
  const { completeSetup } = useStore()
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState<'312' | '33'>('312')
  const [first, setFirst] = useState<Subject>('物理')
  const [seconds, setSeconds] = useState<Subject[]>(['化学', '地理'])
  const [freeSubjects, setFreeSubjects] = useState<Subject[]>(['语文', '数学', '英语', '物理', '化学', '地理'])
  const [form, setForm] = useState<SetupInput>(emptySetupInput())
  const [error, setError] = useState('')

  const subjects = useMemo(() => {
    if (mode === '312') return sortSubjects([...REQUIRED_SUBJECTS, first, ...seconds])
    return sortSubjects(freeSubjects)
  }, [mode, first, seconds, freeSubjects])

  function syncSubjects(nextSubjects: Subject[]) {
    setForm((prev) => ({
      ...prev,
      subjects: nextSubjects,
      maxScores: Object.fromEntries(
        nextSubjects.map((subject) => [subject, prev.maxScores[subject] ?? defaultMaxScore(subject)]),
      ) as ScoreMap,
      current: Object.fromEntries(nextSubjects.map((subject) => [subject, prev.current[subject] ?? 0])) as ScoreMap,
      floor: Object.fromEntries(nextSubjects.map((subject) => [subject, prev.floor[subject] ?? 0])) as ScoreMap,
      sprint: Object.fromEntries(nextSubjects.map((subject) => [subject, prev.sprint[subject] ?? 0])) as ScoreMap,
    }))
  }

  function toggleSecond(subject: Subject) {
    setSeconds((prev) => {
      if (prev.includes(subject)) return prev.filter((item) => item !== subject)
      if (prev.length >= 2) return [...prev.slice(1), subject]
      return [...prev, subject]
    })
  }

  function toggleFree(subject: Subject) {
    if (REQUIRED_SUBJECTS.includes(subject)) return
    setFreeSubjects((prev) =>
      prev.includes(subject) ? prev.filter((item) => item !== subject) : [...prev, subject],
    )
  }

  function patchScore(group: 'maxScores' | 'current' | 'floor' | 'sprint', subject: Subject, value: number) {
    setForm((prev) => ({ ...prev, [group]: { ...prev[group], [subject]: value } }))
  }

  function validate(): string {
    if (subjects.length < 3) return '请至少选择语文、数学、英语。'
    if (mode === '312' && seconds.length !== 2) return '3+1+2 需要选择两门再选科目。'
    if (step === 1) {
      for (const subject of subjects) {
        const max = form.maxScores[subject] ?? 0
        const current = form.current[subject] ?? 0
        if (max <= 0) return `${subject}满分需要大于 0。`
        if (current < 0 || current > max) return `${subject}当前分数应在 0 到满分之间。`
      }
    }
    if (step === 2) {
      for (const subject of subjects) {
        const max = form.maxScores[subject] ?? 0
        const floor = form.floor[subject] ?? 0
        const sprint = form.sprint[subject] ?? 0
        if (floor < 0 || floor > max || sprint < 0 || sprint > max) return `${subject}目标分应在 0 到满分之间。`
        if (sprint < floor) return `${subject}冲刺目标不应低于保底目标。`
      }
    }
    if (step === 3) {
      if (!form.mockExamStart || !form.mockExamEnd || !form.gaokaoStart || !form.gaokaoEnd) return '请填写模拟考和高考日期。'
      if (form.mockExamEnd < form.mockExamStart) return '模拟考结束日期不能早于开始日期。'
      if (form.gaokaoEnd < form.gaokaoStart) return '高考结束日期不能早于开始日期。'
      if (form.gaokaoStart <= form.mockExamEnd) return '高考日期应晚于模拟考。'
    }
    if (step === 4 && !form.dailyStart) return '请填写每天开始学习的时间。'
    return ''
  }

  function next() {
    const message = validate()
    if (message) {
      setError(message)
      return
    }
    setError('')
    if (step === 0) {
      syncSubjects(subjects)
    }
    if (step < STEPS.length - 1) {
      setStep((value) => value + 1)
      return
    }
    completeSetup({ ...form, subjects })
  }

  return (
    <div className="wizard-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">第一次使用</p>
          <h1>设置你的冲刺计划</h1>
          <p className="muted">填完后会自动生成每日时间表和阶段计划，之后可在设置里修改。</p>
        </div>
      </section>

      <ol className="wizard-steps">
        {STEPS.map((label, index) => (
          <li key={label} className={index === step ? 'active' : index < step ? 'done' : ''}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      <section className="panel form-grid">
        {step === 0 && (
          <>
            <h2 className="full">选科组合</h2>
            <label className="full">
              模式
              <select value={mode} onChange={(event) => setMode(event.target.value as '312' | '33')}>
                <option value="312">3+1+2</option>
                <option value="33">3+3 或其他组合</option>
              </select>
            </label>
            {mode === '312' ? (
              <>
                <p className="full muted">必考：语文、数学、英语</p>
                <label>
                  首选科目
                  <select value={first} onChange={(event) => setFirst(event.target.value as Subject)}>
                    {FIRST_CHOICE.map((subject) => (
                      <option key={subject}>{subject}</option>
                    ))}
                  </select>
                </label>
                <div className="full chip-row">
                  {SECOND_CHOICE.map((subject) => (
                    <button
                      key={subject}
                      type="button"
                      className={seconds.includes(subject) ? 'chip active' : 'chip'}
                      onClick={() => toggleSecond(subject)}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="full chip-row">
                {ALL_SUBJECTS.map((subject) => (
                  <button
                    key={subject}
                    type="button"
                    className={freeSubjects.includes(subject) ? 'chip active' : 'chip'}
                    onClick={() => toggleFree(subject)}
                    disabled={REQUIRED_SUBJECTS.includes(subject)}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            )}
            <p className="full muted">当前组合：{trackLabel(subjects)}</p>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="full">各科满分和当前分数</h2>
            {subjects.map((subject) => (
              <div key={subject} className="score-pair">
                <strong>{subject}</strong>
                <label>
                  满分
                  <input
                    type="number"
                    value={form.maxScores[subject] ?? defaultMaxScore(subject)}
                    onChange={(event) => patchScore('maxScores', subject, numberValue(event.target.value))}
                  />
                </label>
                <label>
                  当前分数
                  <input
                    type="number"
                    value={form.current[subject] ?? 0}
                    onChange={(event) => patchScore('current', subject, numberValue(event.target.value))}
                  />
                </label>
              </div>
            ))}
            <p className="full muted">当前总分：{sumScores(form.current, subjects)}</p>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="full">保底和冲刺目标分</h2>
            {subjects.map((subject) => (
              <div key={subject} className="score-pair">
                <strong>{subject}</strong>
                <label>
                  保底
                  <input
                    type="number"
                    value={form.floor[subject] ?? 0}
                    onChange={(event) => patchScore('floor', subject, numberValue(event.target.value))}
                  />
                </label>
                <label>
                  冲刺
                  <input
                    type="number"
                    value={form.sprint[subject] ?? 0}
                    onChange={(event) => patchScore('sprint', subject, numberValue(event.target.value))}
                  />
                </label>
              </div>
            ))}
            <p className="full muted">
              保底总分 {sumScores(form.floor, subjects)} · 冲刺总分 {sumScores(form.sprint, subjects)}
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="full">模拟考和高考日期</h2>
            <label>
              模拟考开始
              <input
                type="date"
                value={form.mockExamStart}
                onChange={(event) => setForm({ ...form, mockExamStart: event.target.value })}
              />
            </label>
            <label>
              模拟考结束
              <input
                type="date"
                value={form.mockExamEnd}
                onChange={(event) => setForm({ ...form, mockExamEnd: event.target.value })}
              />
            </label>
            <label>
              高考开始
              <input
                type="date"
                value={form.gaokaoStart}
                onChange={(event) => setForm({ ...form, gaokaoStart: event.target.value })}
              />
            </label>
            <label>
              高考结束
              <input
                type="date"
                value={form.gaokaoEnd}
                onChange={(event) => setForm({ ...form, gaokaoEnd: event.target.value })}
              />
            </label>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="full">每天开始学习的时间</h2>
            <label>
              开始时间
              <input
                type="time"
                value={form.dailyStart}
                onChange={(event) => setForm({ ...form, dailyStart: event.target.value })}
              />
            </label>
            <p className="full muted">
              将按这个时间生成四个学习块、午休和晚间休息。生成后仍可在设置里改作息。
            </p>
            <p className="full muted">组合：{trackLabel(subjects)}</p>
          </>
        )}

        {error && <p className="error full">{error}</p>}
        <div className="toolbar full">
          {step > 0 && (
            <button type="button" onClick={() => { setError(''); setStep((value) => value - 1) }}>
              上一步
            </button>
          )}
          <button type="button" className="primary" onClick={next}>
            {step === STEPS.length - 1 ? '生成计划' : '下一步'}
          </button>
        </div>
      </section>

      <p className="privacy-note">数据只保存在你自己的设备上</p>
    </div>
  )
}
