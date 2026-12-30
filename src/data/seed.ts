import type { AppState, DaySkeleton, Profile } from '../types'
import { buildSkeletons } from '../lib/plan'

const emptyProfile: Profile = {
  setupComplete: false,
  studentLabel: '高三冲刺',
  track: '',
  subjects: ['语文', '数学', '英语'],
  maxScores: { 语文: 150, 数学: 150, 英语: 150 },
  dailyStart: '07:30',
  mockExamStart: '',
  mockExamEnd: '',
  gaokaoStart: '',
  gaokaoEnd: '',
  planStart: '',
  planEnd: '',
  current: {},
  floor: {},
  sprint: {},
  currentTotal: 0,
  floorTotal: 0,
  sprintTotal: 0,
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    profile: structuredClone(emptyProfile),
    stages: [],
    weeks: [],
    reviews: [],
    mistakes: [],
    exams: [],
    completions: {},
    dayOverrides: {},
    specialDays: {},
    skeletons: buildSkeletons('07:30'),
    timer: null,
  }
}

export type { DaySkeleton }
