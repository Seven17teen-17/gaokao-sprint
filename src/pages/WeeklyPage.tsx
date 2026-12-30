import { useStore } from '../context/Store'
import { weeklySubjects } from '../lib/subjects'
import { todayISO } from '../lib/time'

export function WeeklyPage() {
  const { state, setState } = useStore()
  const today = todayISO()
  const subjects = weeklySubjects(state.profile.subjects)

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">
            {state.profile.planStart} 至 {state.profile.planEnd}
          </p>
          <h1>每周进度</h1>
          <p className="muted">每周核对自己选考科目学到哪儿，学完就打勾。</p>
        </div>
      </section>
      <div className="week-list">
        {state.weeks.map((week) => {
          const current = today >= week.start && today <= week.end
          return (
            <article key={week.id} className={current ? 'panel current-week' : 'panel'}>
              <div className="stage-head">
                <h2>
                  {week.label} · {week.start} 至 {week.end}
                </h2>
                {current && <strong>本周</strong>}
              </div>
              <div className="week-checks">
                {subjects.map((subject) => (
                  <label key={subject} className="week-check">
                    <input
                      type="checkbox"
                      checked={Boolean(week.checks[subject])}
                      onChange={() =>
                        setState((prev) => ({
                          ...prev,
                          weeks: prev.weeks.map((item) =>
                            item.id === week.id
                              ? {
                                  ...item,
                                  checks: { ...item.checks, [subject]: !item.checks[subject] },
                                }
                              : item,
                          ),
                        }))
                      }
                    />
                    <span>
                      <b>{subject}</b>
                      {week.topics[subject]}
                    </span>
                  </label>
                ))}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
