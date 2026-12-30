import { ChartLegend, ScoreCompareChart } from '../components/Charts'
import { useStore } from '../context/Store'
import { SUBJECTS } from '../types'

export function StagesPage() {
  const { state } = useStore()
  const { profile, stages } = state

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">{profile.track}</p>
          <h1>阶段总览</h1>
          <p className="muted">
            现在约 {profile.currentTotal} 分，保底 {profile.floorTotal}，冲刺 {profile.sprintTotal}。化学、地理按赋分记录。
          </p>
        </div>
      </section>

      <section className="panel">
        <h2>现在分数 vs 保底 / 冲刺</h2>
        <ChartLegend />
        <ScoreCompareChart current={profile.current} floor={profile.floor} sprint={profile.sprint} />
        <div className="score-table-wrap">
          <table className="score-table fit">
            <thead>
              <tr>
                <th>科目</th>
                <th>现在</th>
                <th>保底</th>
                <th>冲刺</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS.map((subject) => (
                <tr key={subject}>
                  <td>{subject}</td>
                  <td>{profile.current[subject]}</td>
                  <td>{profile.floor[subject]}</td>
                  <td>{profile.sprint[subject]}</td>
                </tr>
              ))}
              <tr>
                <td>总分</td>
                <td>{profile.currentTotal}</td>
                <td>{profile.floorTotal}</td>
                <td>{profile.sprintTotal}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="stage-list">
        {stages.map((stage) => (
          <article key={stage.id} className="panel">
            <div className="stage-head">
              <div>
                <p className="eyebrow">
                  {stage.start} 至 {stage.end}
                </p>
                <h2>{stage.name}</h2>
              </div>
              <strong>目标 {stage.targetScore} 分</strong>
            </div>
            <p>{stage.note}</p>
            <p className="muted">每天学习 {stage.dailyMinutes} 分钟，复盘 {stage.reviewMinutes} 分钟。</p>
            <div className="minute-grid">
              {SUBJECTS.map((subject) => (
                <span key={subject}>
                  {subject} {stage.subjectMinutes[subject]} 分钟
                </span>
              ))}
            </div>
            <ul className="focus-list">
              {SUBJECTS.map((subject) => (
                <li key={subject}>
                  <b>{subject}</b>
                  {stage.focus[subject]}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
