import { createDefaultState } from '../data/seed'
import type { AppState } from '../types'

const KEY = 'gaokao-sprint-v1'

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw) as AppState
    if (!parsed || parsed.version !== 1 || !parsed.profile || !parsed.stages) {
      return createDefaultState()
    }
    return {
      ...createDefaultState(),
      ...parsed,
      skeletons: { ...createDefaultState().skeletons, ...parsed.skeletons },
      specialDays: { ...createDefaultState().specialDays, ...parsed.specialDays },
    }
  } catch {
    return createDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function exportState(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `高考冲刺备份-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function parseImportedState(text: string): AppState {
  const parsed = JSON.parse(text) as AppState
  if (!parsed || parsed.version !== 1 || !parsed.profile || !Array.isArray(parsed.stages)) {
    throw new Error('备份文件格式不正确')
  }
  return {
    ...createDefaultState(),
    ...parsed,
  }
}
