import { useStore } from '../context/Store'
import { CORE_SUBJECTS } from '../types'
import { todayISO } from '../lib/time'

export function WeeklyPage() {
  const { state, setState } = useStore()
  const today = todayISO()

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">2026-12-30 至 2027-06-06</p>
          <h1>每周进度</h1>
          <p className="muted">每周核数学、物理、化学、地理学到哪儿，学完就打勾。</p>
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
                {CORE_SUBJECTS.map((subject) => (
                  <label key={subject} className="week-check">
                    <input
                      type="checkbox"
                      checked={week.checks[subject]}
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
