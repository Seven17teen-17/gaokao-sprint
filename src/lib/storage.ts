import { createDefaultState } from '../data/seed'
import { ALL_SUBJECTS, type AppState, type ScoreMap, type Subject } from '../types'
import { storageKey } from './site'
import { defaultMaxScores, sortSubjects, sumScores, trackLabel } from './subjects'

function inferSubjects(raw: AppState): Subject[] {
  if (raw.profile.subjects?.length) return sortSubjects(raw.profile.subjects)
  const keys = new Set<string>([
    ...Object.keys(raw.profile.current ?? {}),
    ...Object.keys(raw.profile.floor ?? {}),
    ...Object.keys(raw.profile.sprint ?? {}),
  ])
  const inferred = ALL_SUBJECTS.filter((subject) => keys.has(subject))
  return inferred.length > 0 ? inferred : ['语文', '数学', '英语']
}

function fillScores(scores: ScoreMap | undefined, subjects: Subject[]): ScoreMap {
  const next: ScoreMap = { ...(scores ?? {}) }
  for (const subject of subjects) {
    if (next[subject] == null) next[subject] = 0
  }
  return next
}

export function migrateState(raw: AppState): AppState {
  const base = createDefaultState()
  const merged: AppState = {
    ...base,
    ...raw,
    profile: { ...base.profile, ...raw.profile },
    skeletons: { ...base.skeletons, ...raw.skeletons },
    specialDays: { ...base.specialDays, ...raw.specialDays },
  }
  const subjects = inferSubjects(raw)
  const current = fillScores(merged.profile.current, subjects)
  const floor = fillScores(merged.profile.floor, subjects)
  const sprint = fillScores(merged.profile.sprint, subjects)
  const hasPlan = Array.isArray(merged.stages) && merged.stages.length > 0
  return {
    ...merged,
    profile: {
      ...merged.profile,
      setupComplete: raw.profile.setupComplete ?? hasPlan,
      subjects,
      maxScores: merged.profile.maxScores ?? defaultMaxScores(subjects),
      dailyStart: merged.profile.dailyStart || merged.skeletons.weekday.blockStarts[0] || '07:30',
      track: merged.profile.track || trackLabel(subjects),
      current,
      floor,
      sprint,
      currentTotal: merged.profile.currentTotal || sumScores(current, subjects),
      floorTotal: merged.profile.floorTotal || sumScores(floor, subjects),
      sprintTotal: merged.profile.sprintTotal || sumScores(sprint, subjects),
    },
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(storageKey())
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw) as AppState
    if (!parsed || parsed.version !== 1 || !parsed.profile) {
      return createDefaultState()
    }
    return migrateState(parsed)
  } catch {
    return createDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(storageKey(), JSON.stringify(state))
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
  return migrateState(parsed)
}
