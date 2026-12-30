import { useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import { StoreProvider, useStore } from './context/Store'
import { CalendarPage } from './pages/CalendarPage'
import { MistakesPage } from './pages/MistakesPage'
import { ReviewPage } from './pages/ReviewPage'
import { ScoresPage } from './pages/ScoresPage'
import { SettingsPage } from './pages/SettingsPage'
import { SetupWizard } from './pages/SetupWizard'
import { StagesPage } from './pages/StagesPage'
import { TimerPage } from './pages/TimerPage'
import { TodayPage } from './pages/TodayPage'
import { WeeklyPage } from './pages/WeeklyPage'
import type { PageId } from './types'

const PAGES: PageId[] = [
  'today',
  'timer',
  'calendar',
  'stages',
  'weekly',
  'review',
  'mistakes',
  'scores',
  'settings',
]

function readPage(): PageId {
  const hash = window.location.hash.replace('#/', '') as PageId
  return PAGES.includes(hash) ? hash : 'today'
}

function AppShell() {
  const { state } = useStore()
  const [page, setPage] = useState<PageId>(readPage)

  useEffect(() => {
    const onHash = () => setPage(readPage())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function navigate(next: PageId) {
    window.location.hash = `#/${next}`
    setPage(next)
  }

  if (!state.profile.setupComplete) {
    return <SetupWizard />
  }

  return (
    <Layout page={page} onNavigate={navigate}>
      {page === 'today' && <TodayPage onOpenTimer={() => navigate('timer')} />}
      {page === 'timer' && <TimerPage />}
      {page === 'calendar' && <CalendarPage />}
      {page === 'stages' && <StagesPage />}
      {page === 'weekly' && <WeeklyPage />}
      {page === 'review' && <ReviewPage />}
      {page === 'mistakes' && <MistakesPage />}
      {page === 'scores' && <ScoresPage />}
      {page === 'settings' && <SettingsPage />}
    </Layout>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  )
}
