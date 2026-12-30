import type { ReactNode } from 'react'
import { useStore } from '../context/Store'
import type { PageId } from '../types'

const NAV: Array<{ id: PageId; label: string; short: string }> = [
  { id: 'today', label: '今天', short: '今天' },
  { id: 'timer', label: '计时器', short: '计时' },
  { id: 'calendar', label: '冲刺日历', short: '日历' },
  { id: 'stages', label: '阶段总览', short: '阶段' },
  { id: 'weekly', label: '每周进度', short: '每周' },
  { id: 'review', label: '每晚复盘', short: '复盘' },
  { id: 'mistakes', label: '错题本', short: '错题' },
  { id: 'scores', label: '成绩记录', short: '成绩' },
  { id: 'settings', label: '设置', short: '设置' },
]

const MOBILE_MAIN: PageId[] = ['today', 'timer', 'calendar', 'mistakes']

export function Layout({
  page,
  onNavigate,
  children,
}: {
  page: PageId
  onNavigate: (page: PageId) => void
  children: ReactNode
}) {
  const { state } = useStore()
  const moreActive = !MOBILE_MAIN.includes(page)

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <strong>高考冲刺</strong>
          <span>{state.profile.track || '自定义冲刺计划'}</span>
        </div>
        <nav>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="main-wrap">
        <header className="topbar">
          <div>
            <strong>高考冲刺学习计划</strong>
            <span>数据只保存在你自己的设备上</span>
          </div>
        </header>
        <main className="page">{children}</main>
      </div>
      <nav className="bottom-nav">
        {NAV.filter((item) => MOBILE_MAIN.includes(item.id)).map((item) => (
          <button
            key={item.id}
            className={page === item.id ? 'active' : ''}
            onClick={() => onNavigate(item.id)}
          >
            {item.short}
          </button>
        ))}
        <details className={moreActive ? 'more active' : 'more'}>
          <summary>更多</summary>
          <div className="more-menu">
            {NAV.filter((item) => !MOBILE_MAIN.includes(item.id)).map((item) => (
              <button
                key={item.id}
                className={page === item.id ? 'active' : ''}
                onClick={(event) => {
                  onNavigate(item.id)
                  const details = event.currentTarget.closest('details')
                  details?.removeAttribute('open')
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </details>
      </nav>
    </div>
  )
}
