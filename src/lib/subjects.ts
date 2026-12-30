import {
  ALL_SUBJECTS,
  REQUIRED_SUBJECTS,
  type ScoreMap,
  type Subject,
} from '../types'

export function defaultMaxScore(subject: Subject): number {
  return REQUIRED_SUBJECTS.includes(subject) ? 150 : 100
}

export function emptyScores(subjects: Subject[], fill = 0): ScoreMap {
  return Object.fromEntries(subjects.map((subject) => [subject, fill])) as ScoreMap
}

export function defaultMaxScores(subjects: Subject[]): ScoreMap {
  return Object.fromEntries(subjects.map((subject) => [subject, defaultMaxScore(subject)])) as ScoreMap
}

export function sumScores(scores: ScoreMap, subjects?: Subject[]): number {
  const keys = subjects ?? (Object.keys(scores) as Subject[])
  return keys.reduce((sum, subject) => sum + (Number(scores[subject]) || 0), 0)
}

export function trackLabel(subjects: Subject[]): string {
  const electives = subjects.filter((subject) => !REQUIRED_SUBJECTS.includes(subject))
  if (electives.length === 0) return '语文 + 数学 + 英语'
  return `语文 + 数学 + 英语 + ${electives.join(' + ')}`
}

export function weeklySubjects(subjects: Subject[]): Subject[] {
  const preferred = subjects.filter((subject) => subject !== '语文' && subject !== '英语')
  return preferred.length > 0 ? preferred : subjects
}

export function sortSubjects(subjects: Subject[]): Subject[] {
  return ALL_SUBJECTS.filter((subject) => subjects.includes(subject))
}

export function scoreOf(scores: ScoreMap, subject: Subject): number {
  return Number(scores[subject]) || 0
}
