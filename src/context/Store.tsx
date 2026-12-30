import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createDefaultState } from '../data/seed'
import { loadState, saveState } from '../lib/storage'
import type { AppState, SetupInput } from '../types'
import { createPlanState } from '../lib/plan'

interface StoreValue {
  state: AppState
  setState: (updater: (prev: AppState) => AppState) => void
  resetAll: () => void
  completeSetup: (input: SetupInput) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setRaw] = useState<AppState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      setState: (updater) => setRaw((prev) => updater(prev)),
      resetAll: () => setRaw(createDefaultState()),
      completeSetup: (input) => setRaw(createPlanState(input)),
    }),
    [state],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('StoreProvider missing')
  return ctx
}
