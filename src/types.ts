export type Subject =
  | '语文'
  | '数学'
  | '英语'
  | '物理'
  | '历史'
  | '化学'
  | '生物'
  | '政治'
  | '地理'

export const ALL_SUBJECTS: Subject[] = [
  '语文',
  '数学',
  '英语',
  '物理',
  '历史',
  '化学',
  '生物',
  '政治',
  '地理',
]

export const REQUIRED_SUBJECTS: Subject[] = ['语文', '数学', '英语']
export const FIRST_CHOICE: Subject[] = ['物理', '历史']
export const SECOND_CHOICE: Subject[] = ['化学', '生物', '政治', '地理']

export type ScoreMap = Partial<Record<Subject, number>>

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

export interface Profile {
  setupComplete: boolean
  studentLabel: string
  track: string
  subjects: Subject[]
  maxScores: ScoreMap
  dailyStart: string
  mockExamStart: string
  mockExamEnd: string
  gaokaoStart: string
  gaokaoEnd: string
  planStart: string
  planEnd: string
  current: ScoreMap
  floor: ScoreMap
  sprint: ScoreMap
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
  subjectMinutes: ScoreMap
  intraBreakMinutes: number
  reviewMinutes: number
  focus: Partial<Record<Subject, string>>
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
  topics: Partial<Record<Subject, string>>
  checks: Partial<Record<Subject, boolean>>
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
  scores: ScoreMap
}

export interface TimerState {
  date: string
  segmentId: string
  startedAt: number
  endsAt: number
  running: boolean
  pausedRemainingMs?: number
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

export interface SetupInput {
  subjects: Subject[]
  maxScores: ScoreMap
  current: ScoreMap
  floor: ScoreMap
  sprint: ScoreMap
  mockExamStart: string
  mockExamEnd: string
  gaokaoStart: string
  gaokaoEnd: string
  dailyStart: string
}
