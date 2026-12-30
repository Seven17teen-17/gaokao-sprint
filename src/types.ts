export type Subject = '语文' | '数学' | '英语' | '物理' | '化学' | '地理'

export const SUBJECTS: Subject[] = ['语文', '数学', '英语', '物理', '化学', '地理']

export const CORE_SUBJECTS: Array<'数学' | '物理' | '化学' | '地理'> = [
  '数学',
  '物理',
  '化学',
  '地理',
]

export type SegmentKind =
  | 'study'
  | 'break'
  | 'meal'
  | 'nap'
  | 'life'
  | 'exam'
  | 'review'
  | 'rest'

export type Phase = 'recall' | 'concept' | 'practice' | 'correct' | 'review' | 'other'

export interface ScoreSet {
  语文: number
  数学: number
  英语: number
  物理: number
  化学: number
  地理: number
}

export interface Profile {
  studentLabel: string
  province: string
  track: string
  mockExamStart: string
  mockExamEnd: string
  gaokaoStart: string
  gaokaoEnd: string
  planStart: string
  planEnd: string
  current: ScoreSet
  floor: ScoreSet
  sprint: ScoreSet
  currentTotal: number
  floorTotal: number
  sprintTotal: number
}

export interface Stage {
  id: string
  name: string
  start: string
  end: string
  targetScore: number
  dailyMinutes: number
  subjectMinutes: Record<Subject, number>
  intraBreakMinutes: number
  reviewMinutes: number
  focus: Record<Subject, string>
  note: string
}

export interface Segment {
  id: string
  start: string
  end: string
  kind: SegmentKind
  subject?: Subject | '复盘' | '周测'
  phase?: Phase
  title: string
  detail: string
  block?: 1 | 2 | 3 | 4
  countable: boolean
}

export interface DaySkeleton {
  id: string
  name: string
  blockStarts: [string, string, string, string]
  blockMinutes: number
  breakAfterBlock: number
  lunchStart: string
  lunchMinutes: number
  napStart: string
  napMinutes: number
  dinnerStart: string
  dinnerMinutes: number
  eveningStart: string
  eveningEnd: string
  sleepAt: string
}

export interface WeekPlan {
  id: string
  start: string
  end: string
  label: string
  topics: Record<'数学' | '物理' | '化学' | '地理', string>
  checks: Record<'数学' | '物理' | '化学' | '地理', boolean>
}

export interface ReviewLog {
  date: string
  blocksCompleted: number
  stuckSubject: Subject | ''
  stuckTopic: string
  mistakeCount: number
  note: string
}

export interface Mistake {
  id: string
  subject: Subject
  topic: string
  question: string
  reason: string
  approach: string
  image?: string
  mastered: boolean
  createdAt: string
}

export interface ExamRecord {
  id: string
  date: string
  name: string
  kind: '模拟考' | '周测'
  scores: ScoreSet
}

export interface TimerState {
  date: string
  segmentId: string
  startedAt: number
  endsAt: number
  running: boolean
}

export interface AppState {
  version: 1
  profile: Profile
  stages: Stage[]
  weeks: WeekPlan[]
  reviews: ReviewLog[]
  mistakes: Mistake[]
  exams: ExamRecord[]
  completions: Record<string, Record<string, boolean>>
  dayOverrides: Record<string, Segment[]>
  specialDays: Record<string, Segment[]>
  skeletons: {
    weekday: DaySkeleton
    sunday: DaySkeleton
    preExamWeekday: DaySkeleton
    preExamSunday: DaySkeleton
  }
  timer: TimerState | null
}

export type PageId =
  | 'today'
  | 'timer'
  | 'calendar'
  | 'stages'
  | 'weekly'
  | 'review'
  | 'mistakes'
  | 'scores'
  | 'settings'
