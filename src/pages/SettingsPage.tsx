import { useState } from 'react'
import { useStore } from '../context/Store'
import { buildSkeletons, buildSpecialDays, buildStages, buildWeeks } from '../lib/plan'
import { exportState, parseImportedState } from '../lib/storage'
import { scoreOf, sumScores, trackLabel, weeklySubjects } from '../lib/subjects'
import { addDays } from '../lib/time'
import type { DaySkeleton, ScoreMap, SetupInput, Stage, Subject } from '../types'

export function SettingsPage() {
  const { state, setState, resetAll } = useStore()
  const [message, setMessage] = useState('')
  const [stageId, setStageId] = useState(state.stages[0]?.id ?? '')
  const stage = state.stages.find((item) => item.id === stageId) ?? state.stages[0]
  const subjects = state.profile.subjects
  const weekSubjects = weeklySubjects(subjects)

  function patchProfile<K extends keyof typeof state.profile>(key: K, value: (typeof state.profile)[K]) {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, [key]: value } }))
  }

  function patchScore(group: 'current' | 'floor' | 'sprint' | 'maxScores', subject: Subject, value: number) {
    setState((prev) => {
      const nextGroup: ScoreMap = { ...prev.profile[group], [subject]: value }
      if (group === 'maxScores') {
        return { ...prev, profile: { ...prev.profile, maxScores: nextGroup } }
      }
      const totalKey = group === 'current' ? 'currentTotal' : group === 'floor' ? 'floorTotal' : 'sprintTotal'
      return {
        ...prev,
        profile: {
          ...prev.profile,
          [group]: nextGroup,
          [totalKey]: sumScores(nextGroup, prev.profile.subjects),
        },
      }
    })
  }

  function patchStage(patch: Partial<Stage>) {
    if (!stage) return
    setState((prev) => ({
      ...prev,
      stages: prev.stages.map((item) => (item.id === stage.id ? { ...item, ...patch } : item)),
    }))
  }

  function patchSkeleton(key: keyof typeof state.skeletons, patch: Partial<DaySkeleton>) {
    setState((prev) => ({
      ...prev,
      skeletons: {
        ...prev.skeletons,
        [key]: { ...prev.skeletons[key], ...patch },
      },
    }))
  }

  function currentInput(): SetupInput {
    return {
      subjects: state.profile.subjects,
      maxScores: state.profile.maxScores,
      current: state.profile.current,
      floor: state.profile.floor,
      sprint: state.profile.sprint,
      mockExamStart: state.profile.mockExamStart,
      mockExamEnd: state.profile.mockExamEnd,
      gaokaoStart: state.profile.gaokaoStart,
      gaokaoEnd: state.profile.gaokaoEnd,
      dailyStart: state.profile.dailyStart,
    }
  }

  function regeneratePlan() {
    const input = currentInput()
    const planStart = state.profile.planStart
    const planEnd = addDays(input.gaokaoStart, -1)
    const stages = buildStages(input, planStart, planEnd < planStart ? planStart : planEnd)
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        track: trackLabel(prev.profile.subjects),
        planEnd: planEnd < planStart ? planStart : planEnd,
        currentTotal: sumScores(prev.profile.current, prev.profile.subjects),
        floorTotal: sumScores(prev.profile.floor, prev.profile.subjects),
        sprintTotal: sumScores(prev.profile.sprint, prev.profile.subjects),
      },
      stages,
      weeks: buildWeeks(prev.profile.subjects, planStart, planEnd < planStart ? planStart : planEnd, stages),
      specialDays: buildSpecialDays(input),
      skeletons: buildSkeletons(input.dailyStart),
      dayOverrides: {},
    }))
    setStageId(stages[0]?.id ?? '')
    setMessage('已按当前设置重新生成时间表和阶段计划。打卡、错题和成绩仍保留。')
  }

  async function onImport(file: File | undefined) {
    if (!file) return
    try {
      const text = await file.text()
      const next = parseImportedState(text)
      setState(() => next)
      setMessage('备份已导入。')
    } catch {
      setMessage('导入失败，请确认是本应用导出的 JSON 文件。')
    }
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">计划都可以改</p>
          <h1>设置</h1>
          <p className="muted">目标分、日期、阶段、作息和每周进度都能在这里编辑，也可以导出备份。</p>
        </div>
      </section>

      <section className="panel form-grid">
        <h2 className="full">基本信息与目标分</h2>
        <label>
          称呼
          <input
            value={state.profile.studentLabel}
            onChange={(event) => patchProfile('studentLabel', event.target.value)}
          />
        </label>
        <label>
          选科
          <input value={state.profile.track} onChange={(event) => patchProfile('track', event.target.value)} />
        </label>
        <label>
          每天开始学习
          <input
            type="time"
            value={state.profile.dailyStart}
            onChange={(event) => patchProfile('dailyStart', event.target.value)}
          />
        </label>
        <label>
          模拟考开始
          <input
            type="date"
            value={state.profile.mockExamStart}
            onChange={(event) => patchProfile('mockExamStart', event.target.value)}
          />
        </label>
        <label>
          模拟考结束
          <input
            type="date"
            value={state.profile.mockExamEnd}
            onChange={(event) => patchProfile('mockExamEnd', event.target.value)}
          />
        </label>
        <label>
          高考开始
          <input
            type="date"
            value={state.profile.gaokaoStart}
            onChange={(event) => patchProfile('gaokaoStart', event.target.value)}
          />
        </label>
        <label>
          高考结束
          <input
            type="date"
            value={state.profile.gaokaoEnd}
            onChange={(event) => patchProfile('gaokaoEnd', event.target.value)}
          />
        </label>
        {(['maxScores', 'current', 'floor', 'sprint'] as const).map((group) => (
          <div key={group} className="full score-edit">
            <strong>
              {group === 'maxScores' ? '各科满分' : group === 'current' ? '现在分数' : group === 'floor' ? '保底目标' : '冲刺目标'}
            </strong>
            <div className="minute-grid">
              {subjects.map((subject) => (
                <label key={subject}>
                  {subject}
                  <input
                    type="number"
                    value={scoreOf(state.profile[group], subject)}
                    onChange={(event) => patchScore(group, subject, Number(event.target.value))}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
        <button className="primary" onClick={regeneratePlan}>
          按当前设置重新生成计划
        </button>
      </section>

      <section className="panel form-grid">
        <h2 className="full">阶段计划</h2>
        <label className="full">
          选择阶段
          <select value={stage?.id} onChange={(event) => setStageId(event.target.value)}>
            {state.stages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {stage && (
          <>
            <label>
              开始日期
              <input type="date" value={stage.start} onChange={(event) => patchStage({ start: event.target.value })} />
            </label>
            <label>
              结束日期
              <input type="date" value={stage.end} onChange={(event) => patchStage({ end: event.target.value })} />
            </label>
            <label>
              目标分数
              <input
                type="number"
                value={stage.targetScore}
                onChange={(event) => patchStage({ targetScore: Number(event.target.value) })}
              />
            </label>
            <label>
              每天学习分钟
              <input
                type="number"
                value={stage.dailyMinutes}
                onChange={(event) => patchStage({ dailyMinutes: Number(event.target.value) })}
              />
            </label>
            <label>
              块内休息合计
              <input
                type="number"
                value={stage.intraBreakMinutes}
                onChange={(event) => patchStage({ intraBreakMinutes: Number(event.target.value) })}
              />
            </label>
            <label>
              复盘分钟
              <input
                type="number"
                value={stage.reviewMinutes}
                onChange={(event) => patchStage({ reviewMinutes: Number(event.target.value) })}
              />
            </label>
            {subjects.map((subject) => (
              <label key={subject}>
                {subject}分钟
                <input
                  type="number"
                  value={stage.subjectMinutes[subject] ?? 0}
                  onChange={(event) =>
                    patchStage({
                      subjectMinutes: { ...stage.subjectMinutes, [subject]: Number(event.target.value) },
                    })
                  }
                />
              </label>
            ))}
            {subjects.map((subject) => (
              <label key={`${subject}-focus`} className="full">
                {subject}重点
                <input
                  value={stage.focus[subject] ?? ''}
                  onChange={(event) => patchStage({ focus: { ...stage.focus, [subject]: event.target.value } })}
                />
              </label>
            ))}
            <label className="full">
              阶段说明
              <textarea value={stage.note} onChange={(event) => patchStage({ note: event.target.value })} />
            </label>
          </>
        )}
      </section>

      {(Object.keys(state.skeletons) as Array<keyof typeof state.skeletons>).map((key) => {
        const skeleton = state.skeletons[key]
        return (
          <section key={key} className="panel form-grid">
            <h2 className="full">{skeleton.name}</h2>
            {skeleton.blockStarts.map((start, index) => (
              <label key={`${key}-${index}`}>
                第{index + 1}块开始
                <input
                  value={start}
                  onChange={(event) => {
                    const next = [...skeleton.blockStarts] as DaySkeleton['blockStarts']
                    next[index] = event.target.value
                    patchSkeleton(key, { blockStarts: next })
                  }}
                />
              </label>
            ))}
            <label>
              每块分钟
              <input
                type="number"
                value={skeleton.blockMinutes}
                onChange={(event) => patchSkeleton(key, { blockMinutes: Number(event.target.value) })}
              />
            </label>
            <label>
              块间休息
              <input
                type="number"
                value={skeleton.breakAfterBlock}
                onChange={(event) => patchSkeleton(key, { breakAfterBlock: Number(event.target.value) })}
              />
            </label>
            <label>
              午饭开始
              <input
                value={skeleton.lunchStart}
                onChange={(event) => patchSkeleton(key, { lunchStart: event.target.value })}
              />
            </label>
            <label>
              午休开始
              <input value={skeleton.napStart} onChange={(event) => patchSkeleton(key, { napStart: event.target.value })} />
            </label>
            <label>
              晚饭开始
              <input
                value={skeleton.dinnerStart}
                onChange={(event) => patchSkeleton(key, { dinnerStart: event.target.value })}
              />
            </label>
            <label>
              睡觉时间
              <input value={skeleton.sleepAt} onChange={(event) => patchSkeleton(key, { sleepAt: event.target.value })} />
            </label>
          </section>
        )
      })}

      <section className="panel">
        <h2>每周进度内容</h2>
        <div className="week-edit-list">
          {state.weeks.map((week) => (
            <article key={week.id} className="week-edit">
              <strong>
                {week.label} {week.start} 至 {week.end}
              </strong>
              {weekSubjects.map((subject) => (
                <label key={subject}>
                  {subject}
                  <input
                    value={week.topics[subject] ?? ''}
                    onChange={(event) =>
                      setState((prev) => ({
                        ...prev,
                        weeks: prev.weeks.map((item) =>
                          item.id === week.id
                            ? { ...item, topics: { ...item.topics, [subject]: event.target.value } }
                            : item,
                        ),
                      }))
                    }
                  />
                </label>
              ))}
            </article>
          ))}
        </div>
      </section>

      <section className="panel form-grid">
        <h2 className="full">备份</h2>
        <button className="primary" onClick={() => exportState(state)}>
          导出 JSON 备份
        </button>
        <label>
          导入 JSON 备份
          <input type="file" accept="application/json" onChange={(event) => void onImport(event.target.files?.[0])} />
        </label>
        <button
          onClick={() => {
            if (window.confirm('确定清空本机数据并重新设置吗？打卡、错题和成绩都会清空。')) {
              resetAll()
              setMessage('已清空，请重新完成设置。')
            }
          }}
        >
          清空并重新设置
        </button>
        {message && <p className="muted">{message}</p>}
      </section>
    </div>
  )
}
