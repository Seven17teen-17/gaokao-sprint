import { useEffect, useMemo, useRef, useState } from 'react'
import { GlassTab, GlassTabBar } from 'glassy-liquid/react'
import type { PageId } from '../types'

const MAIN_TABS: Array<{ id: PageId; label: string }> = [
  { id: 'today', label: '今天' },
  { id: 'timer', label: '计时' },
  { id: 'calendar', label: '日历' },
  { id: 'mistakes', label: '错题' },
]

const MORE_TABS: Array<{ id: PageId; label: string }> = [
  { id: 'stages', label: '阶段总览' },
  { id: 'weekly', label: '每周进度' },
  { id: 'review', label: '每晚复盘' },
  { id: 'scores', label: '成绩记录' },
  { id: 'settings', label: '设置' },
]

function isMainPage(page: PageId): boolean {
  return MAIN_TABS.some((item) => item.id === page)
}

function FrostTabBar({
  page,
  moreOpen,
  onNavigate,
  onToggleMore,
}: {
  page: PageId
  moreOpen: boolean
  onNavigate: (page: PageId) => void
  onToggleMore: () => void
}) {
  const moreActive = moreOpen || !isMainPage(page)
  return (
    <nav className="frost-tabbar" aria-label="主导航">
      {MAIN_TABS.map((item) => (
        <button
          key={item.id}
          className={page === item.id ? 'active' : ''}
          onClick={() => onNavigate(item.id)}
        >
          {item.label}
        </button>
      ))}
      <button className={moreActive ? 'active' : ''} onClick={onToggleMore}>
        更多
      </button>
    </nav>
  )
}

function useGlassFallback(): boolean {
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-transparency: reduce)')
    if (reduce.matches) {
      setFallback(true)
      return
    }

    let frames = 0
    let slow = 0
    let last = performance.now()
    let raf = 0
    const started = last
    let interacting = false

    const onPointer = () => {
      interacting = true
    }
    window.addEventListener('pointerdown', onPointer, { passive: true })

    const tick = (now: number) => {
      const delta = now - last
      last = now
      frames += 1
      if (delta > 32) slow += 1
      const elapsed = now - started
      if (elapsed < 2200 || (interacting && elapsed < 4200)) {
        raf = requestAnimationFrame(tick)
        return
      }
      if (frames >= 24 && slow / frames >= 0.22) setFallback(true)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  return fallback
}

export function MobileTabBar({
  page,
  onNavigate,
}: {
  page: PageId
  onNavigate: (page: PageId) => void
}) {
  const fallback = useGlassFallback()
  const [moreOpen, setMoreOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const tabValue = isMainPage(page) ? page : 'more'
  const moreActive = moreOpen || !isMainPage(page)

  const morePages = useMemo(() => MORE_TABS, [])

  useEffect(() => {
    setMoreOpen(false)
  }, [page])

  useEffect(() => {
    if (!moreOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setMoreOpen(false)
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  }, [moreOpen])

  function go(next: PageId) {
    setMoreOpen(false)
    onNavigate(next)
  }

  function onTabChange(value: string) {
    if (value === 'more') {
      setMoreOpen(true)
      return
    }
    go(value as PageId)
  }

  return (
    <div className="glass-tabbar-wrap" ref={wrapRef}>
      {moreOpen && (
        <div className="more-menu glass-more-menu">
          {morePages.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? 'active' : ''}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      {fallback ? (
        <FrostTabBar
          page={page}
          moreOpen={moreOpen}
          onNavigate={go}
          onToggleMore={() => setMoreOpen((open) => !open)}
        />
      ) : (
        <GlassTabBar
          className={moreActive ? 'app-glass-tabbar more-active' : 'app-glass-tabbar'}
          value={tabValue}
          onValueChange={onTabChange}
          aria-label="主导航"
        >
          {MAIN_TABS.map((item) => (
            <GlassTab key={item.id} value={item.id}>
              {item.label}
            </GlassTab>
          ))}
          <GlassTab
            value="more"
            onClick={() => {
              if (tabValue === 'more') setMoreOpen((open) => !open)
            }}
          >
            更多
          </GlassTab>
        </GlassTabBar>
      )}
    </div>
  )
}
