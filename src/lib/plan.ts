import type {
  AppState,
  DaySkeleton,
  ScoreMap,
  Segment,
  SetupInput,
  Stage,
  Subject,
  WeekPlan,
} from '../types'
import { addDays, addMinutes, diffDays, mondayOf, todayISO } from './time'
import { defaultMaxScore, emptyScores, sumScores, trackLabel, weeklySubjects } from './subjects'

const GENERIC_FOCUS: Record<Subject, string> = {
  语文: '稳住阅读步骤和作文框架，每天保持语感。',
  数学: '先把选择填空做稳，再补大题步骤。',
  英语: '高频词不断档，每天一篇限时阅读。',
  物理: '公式条件和方向要能闭卷说出，计算写清对象。',
  历史: '时间线和因果链要能复述，材料题先抓设问。',
  化学: '反应事实、方程式条件和用语要规范。',
  生物: '概念对比清楚，实验题按变量和结论写。',
  政治: '原理对应材料，答题按是什么、为什么、怎么做。',
  地理: '读图步骤和因果链完整，术语准确。',
}

const WEEK_HINTS: Record<Subject, string[]> = {
  语文: ['基础阅读和作文框架', '文言实词与阅读步骤', '限时阅读和作文成篇'],
  数学: ['基础概念和选择填空', '专题限时训练', '套卷节奏和错题回做'],
  英语: ['高频词和一篇阅读', '阅读定位和错题回顾', '整卷阅读和写作保温'],
  物理: ['公式条件和基础计算', '专题限时和错题回做', '整卷节奏和实验读数'],
  历史: ['时间线和基础史实', '材料题因果链', '综合题术语和限时'],
  化学: ['反应事实和方程式', '实验与计算分步练', '用语规范和综合题'],
  生物: ['核心概念对比', '实验变量和结论', '综合题图表分析'],
  政治: ['基本原理回顾', '材料题对应原理', '答题结构限时练'],
  地理: ['读图步骤和基础过程', '区位与因果链', '综合材料题术语'],
}

function special(
  id: string,
  start: string,
  end: string,
  kind: Segment['kind'],
  title: string,
  detail: string,
  countable = false,
): Segment {
  return { id, start, end, kind, title, detail, countable }
}

export function buildSkeletons(dailyStart: string): AppState['skeletons'] {
  const block = 120
  const brk = 30
  const b1 = dailyStart
  const b2 = addMinutes(b1, block + brk)
  const lunchStart = addMinutes(b2, block + brk)
  const napStart = addMinutes(lunchStart, 40)
  const b3 = addMinutes(napStart, 40)
  const b4 = addMinutes(b3, block + brk)
  const dinnerStart = addMinutes(b4, block + brk)
  const eveningStart = addMinutes(dinnerStart, 40)
  const proposedSleep = addMinutes(eveningStart, 180)
  const sleepAt = proposedSleep < '22:30' ? '22:30' : proposedSleep
  const eveningEnd = addMinutes(sleepAt, -30)

  const weekday: DaySkeleton = {
    id: 'weekday',
    name: '周一至周六标准一天',
    blockStarts: [b1, b2, b3, b4],
    blockMinutes: block,
    breakAfterBlock: brk,
    lunchStart,
    lunchMinutes: 40,
    napStart,
    napMinutes: 40,
    dinnerStart,
    dinnerMinutes: 40,
    eveningStart,
    eveningEnd,
    sleepAt,
  }

  const sunday: DaySkeleton = {
    ...weekday,
    id: 'sunday',
    name: '周日安排',
    blockStarts: [b1, b2, addMinutes(b3, 10), addMinutes(b4, 30)],
    lunchMinutes: 50,
    napStart: addMinutes(lunchStart, 50),
    dinnerStart: addMinutes(dinnerStart, -10),
    eveningStart: addMinutes(eveningStart, -10),
  }

  const preB2 = addMinutes(b1, 105 + brk)
  const preLunch = addMinutes(preB2, 105 + 30)
  const preNap = addMinutes(preLunch, 40)
  const preB3 = addMinutes(preNap, 40)
  const preB4 = addMinutes(preB3, 105 + 30)
  const preDinner = addMinutes(preB4, 105 + 20)

  const preExamWeekday: DaySkeleton = {
    id: 'preExamWeekday',
    name: '考前工作日（约 7 小时）',
    blockStarts: [b1, preB2, preB3, preB4],
    blockMinutes: 105,
    breakAfterBlock: 30,
    lunchStart: preLunch,
    lunchMinutes: 40,
    napStart: preNap,
    napMinutes: 40,
    dinnerStart: preDinner,
    dinnerMinutes: 40,
    eveningStart: addMinutes(preDinner, 40),
    eveningEnd,
    sleepAt,
  }

  const preExamSunday: DaySkeleton = {
    ...preExamWeekday,
    id: 'preExamSunday',
    name: '考前周日',
    blockStarts: [b1, preB2, addMinutes(preB3, 10), addMinutes(preB4, 45)],
    lunchMinutes: 50,
    napStart: addMinutes(preLunch, 50),
  }

  return { weekday, sunday, preExamWeekday, preExamSunday }
}

function allocateMinutes(subjects: Subject[], current: ScoreMap, floor: ScoreMap, dailyMinutes: number): ScoreMap {
  const weights = subjects.map((subject) => {
    const gap = Math.max(4, (floor[subject] ?? 0) - (current[subject] ?? 0))
    const max = defaultMaxScore(subject)
    return { subject, weight: gap / max + 0.35 }
  })
  const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0)
  const minutes: ScoreMap = {}
  let used = 0
  weights.forEach((item, index) => {
    const value =
      index === weights.length - 1
        ? Math.max(20, dailyMinutes - used)
        : Math.max(20, Math.round((dailyMinutes * item.weight) / totalWeight))
    minutes[item.subject] = value
    used += value
  })
  return minutes
}

function stageTarget(currentTotal: number, floorTotal: number, sprintTotal: number, ratio: number): number {
  if (ratio >= 1) return floorTotal
  return Math.round(currentTotal + (floorTotal - currentTotal) * ratio + (sprintTotal - floorTotal) * Math.max(0, ratio - 0.75))
}

export function buildStages(input: SetupInput, planStart: string, planEnd: string): Stage[] {
  const currentTotal = sumScores(input.current, input.subjects)
  const floorTotal = sumScores(input.floor, input.subjects)
  const sprintTotal = sumScores(input.sprint, input.subjects)
  const dailyMinutes = 480
  const focus = Object.fromEntries(input.subjects.map((subject) => [subject, GENERIC_FOCUS[subject]])) as Stage['focus']

  const ranges: Array<{ id: string; name: string; start: string; end: string; ratio: number; note: string; minutes: number }> = []
  const mockUpcoming = input.mockExamStart >= planStart && input.mockExamStart <= planEnd

  if (mockUpcoming) {
    const mockEnd = addDays(input.mockExamEnd, 1) > planEnd ? planEnd : addDays(input.mockExamEnd, 1)
    ranges.push({
      id: 'sprint-mock',
      name: '模拟考冲刺',
      start: planStart,
      end: mockEnd,
      ratio: 0.25,
      note: '先按模拟考范围查漏补缺，考试后订正并整理错题。',
      minutes: dailyMinutes,
    })
  }

  const afterMock = mockUpcoming ? addDays(input.mockExamEnd, 2) : planStart
  const remainStart = afterMock > planEnd ? planEnd : afterMock
  const remainDays = Math.max(1, diffDays(remainStart, planEnd) + 1)
  const finalDays = Math.min(14, Math.max(7, Math.round(remainDays * 0.12)))
  const finalStart = addDays(planEnd, 1 - finalDays)
  const studyEnd = addDays(finalStart, -1)
  const studyDays = Math.max(1, diffDays(remainStart, studyEnd) + 1)
  const round1End = addDays(remainStart, Math.max(0, Math.round(studyDays * 0.4) - 1))
  const round2End = addDays(round1End, Math.max(1, Math.round(studyDays * 0.3)))
  const round3End = studyEnd

  if (remainStart <= round1End) {
    ranges.push({
      id: 'round-1',
      name: '一轮基础',
      start: remainStart,
      end: round1End > studyEnd ? studyEnd : round1End,
      ratio: 0.45,
      note: '按科目补基础，每天保持限时训练。',
      minutes: dailyMinutes,
    })
  }
  if (addDays(round1End, 1) <= round2End && addDays(round1End, 1) <= studyEnd) {
    ranges.push({
      id: 'round-2',
      name: '二轮专题',
      start: addDays(round1End, 1),
      end: round2End > studyEnd ? studyEnd : round2End,
      ratio: 0.65,
      note: '按专题限时，不再平均铺新内容。',
      minutes: dailyMinutes,
    })
  }
  if (addDays(round2End, 1) <= round3End) {
    ranges.push({
      id: 'round-3',
      name: '三轮套卷',
      start: addDays(round2End, 1),
      end: round3End,
      ratio: 0.85,
      note: '以套卷、订正和错题回炉为主。',
      minutes: dailyMinutes,
    })
  }
  ranges.push({
    id: 'final',
    name: '考前调整',
    start: finalStart < planStart ? planStart : finalStart,
    end: planEnd,
    ratio: 1,
    note: '轻量回顾公式、错题和答题步骤，保证睡眠。',
    minutes: 420,
  })

  return ranges
    .filter((item) => item.start <= item.end)
    .map((item) => ({
      id: item.id,
      name: item.name,
      start: item.start,
      end: item.end,
      targetScore: stageTarget(currentTotal, floorTotal, sprintTotal, item.ratio),
      dailyMinutes: item.minutes,
      subjectMinutes: allocateMinutes(input.subjects, input.current, input.floor, item.minutes),
      intraBreakMinutes: item.id === 'final' ? 32 : 40,
      reviewMinutes: 25,
      focus,
      note: item.note,
    }))
}

export function buildWeeks(subjects: Subject[], planStart: string, planEnd: string, stages: Stage[]): WeekPlan[] {
  const track = weeklySubjects(subjects)
  const weeks: WeekPlan[] = []
  let cursor = mondayOf(planStart)
  let index = 0
  while (cursor <= planEnd) {
    const rawEnd = addDays(cursor, 6)
    const start = cursor < planStart ? planStart : cursor
    const end = rawEnd > planEnd ? planEnd : rawEnd
    const stage = stages.find((item) => start >= item.start && start <= item.end) ?? stages[0]
    const hintIndex = stage?.id === 'final' || stage?.id === 'round-3' ? 2 : stage?.id === 'round-2' ? 1 : 0
    const topics: WeekPlan['topics'] = {}
    const checks: WeekPlan['checks'] = {}
    for (const subject of track) {
      topics[subject] = WEEK_HINTS[subject][hintIndex]
      checks[subject] = false
    }
    weeks.push({
      id: `week-${index + 1}`,
      start,
      end,
      label: `第${index + 1}周`,
      topics,
      checks,
    })
    cursor = addDays(cursor, 7)
    index += 1
  }
  return weeks
}

export function buildSpecialDays(input: SetupInput): Record<string, Segment[]> {
  const days: Record<string, Segment[]> = {}
  const subjects = input.subjects
  let cursor = input.mockExamStart
  let dayIndex = 0
  while (cursor <= input.mockExamEnd) {
    const slice = subjects.slice(dayIndex * 3, dayIndex * 3 + 3)
    const examSubjects = slice.length > 0 ? slice : subjects.slice(0, 3)
    const segments: Segment[] = [
      special(`${cursor}-wake`, '07:00', '07:30', 'life', '起床洗漱', '准备考试用品，不看新题。'),
    ]
    examSubjects.forEach((subject, index) => {
      const warmStart = index === 0 ? '07:30' : index === 1 ? '13:30' : '17:10'
      const examStart = index === 0 ? '09:00' : index === 1 ? '15:00' : '17:30'
      const examEnd = index === 0 ? '11:30' : index === 1 ? '17:00' : '18:45'
      segments.push(
        special(`${cursor}-${subject}-warm`, warmStart, addMinutes(warmStart, 40), 'review', `${subject}轻量回顾`, '只看公式、步骤和易错点，不开新内容。', true),
      )
      segments.push(
        special(`${cursor}-${subject}-exam`, examStart, examEnd, 'exam', `模拟考 · ${subject}`, '按正式考试节奏作答。具体开考时间以学校通知为准。', true),
      )
    })
    segments.push(
      special(`${cursor}-lunch`, '11:30', '12:20', 'meal', '午饭', '清淡饮食，不对答案。'),
      special(`${cursor}-nap`, '12:20', '13:30', 'nap', '午休', '闭目休息，保证下午体力。'),
      special(`${cursor}-dinner`, '18:50', '19:30', 'meal', '晚饭', '正常吃饭，避免熬夜。'),
      special(`${cursor}-night`, '19:30', '22:00', 'rest', '晚上休息', '放松即可，订正放到复盘日。'),
      special(`${cursor}-sleep`, '22:00', '22:30', 'life', '洗漱准备睡觉', '按平时作息入睡。'),
    )
    days[cursor] = segments
    cursor = addDays(cursor, 1)
    dayIndex += 1
  }

  const reviewDay = addDays(input.mockExamEnd, 1)
  if (reviewDay < input.gaokaoStart) {
    days[reviewDay] = [
      special('r-b1', input.dailyStart, addMinutes(input.dailyStart, 120), 'review', '第1块 · 订正失分题', '先独立重做失分题，再对照解析，记下错因。', true),
      special('r-rest1', addMinutes(input.dailyStart, 120), addMinutes(input.dailyStart, 150), 'break', '块间休息', '离开书桌，喝水活动。'),
      special('r-b2', addMinutes(input.dailyStart, 150), addMinutes(input.dailyStart, 270), 'review', '第2块 · 按科目归类错题', '标出概念、审题、计算三类原因。', true),
      special('r-lunch', '12:30', '13:10', 'meal', '午饭', '正常吃饭。'),
      special('r-nap', '13:10', '13:50', 'nap', '午休', '闭目休息。'),
      special('r-b3', '13:50', '15:50', 'review', '第3块 · 继续订正', '阅读和材料题回到原文或图表找依据。', true),
      special('r-b4', '16:20', '17:55', 'review', '第4块 · 对照目标找缺口', '对照保底和冲刺目标，列出下一阶段最该补的点。', true),
      special('r-sum', '17:55', '18:20', 'review', '复盘和整理错题', '把今天订正结果写入错题本和每晚复盘。', true),
      special('r-dinner', '18:50', '19:30', 'meal', '晚饭', '正常吃饭。'),
      special('r-night', '19:30', '22:00', 'rest', '晚上休息', '复盘日晚上不再加练。'),
      special('r-sleep', '22:00', '22:30', 'life', '洗漱准备睡觉', '按平时作息入睡。'),
    ]
  }
  return days
}

export function createPlanState(input: SetupInput): AppState {
  const planStart = todayISO()
  const planEnd = addDays(input.gaokaoStart, -1)
  const stages = buildStages(input, planStart, planEnd < planStart ? planStart : planEnd)
  const subjects = input.subjects
  return {
    version: 1,
    profile: {
      setupComplete: true,
      studentLabel: '高三冲刺',
      track: trackLabel(subjects),
      subjects,
      maxScores: input.maxScores,
      dailyStart: input.dailyStart,
      mockExamStart: input.mockExamStart,
      mockExamEnd: input.mockExamEnd,
      gaokaoStart: input.gaokaoStart,
      gaokaoEnd: input.gaokaoEnd,
      planStart,
      planEnd: planEnd < planStart ? planStart : planEnd,
      current: input.current,
      floor: input.floor,
      sprint: input.sprint,
      currentTotal: sumScores(input.current, subjects),
      floorTotal: sumScores(input.floor, subjects),
      sprintTotal: sumScores(input.sprint, subjects),
    },
    stages,
    weeks: buildWeeks(subjects, planStart, planEnd < planStart ? planStart : planEnd, stages),
    reviews: [],
    mistakes: [],
    exams: [
      {
        id: `baseline-${planStart}`,
        date: planStart,
        name: '当前水平',
        kind: '模拟考',
        scores: { ...input.current },
      },
    ],
    completions: {},
    dayOverrides: {},
    specialDays: buildSpecialDays(input),
    skeletons: buildSkeletons(input.dailyStart),
    timer: null,
  }
}

export function emptySetupInput(): SetupInput {
  const subjects: Subject[] = ['语文', '数学', '英语']
  return {
    subjects,
    maxScores: Object.fromEntries(subjects.map((subject) => [subject, defaultMaxScore(subject)])) as ScoreMap,
    current: emptyScores(subjects),
    floor: emptyScores(subjects),
    sprint: emptyScores(subjects),
    mockExamStart: '',
    mockExamEnd: '',
    gaokaoStart: '',
    gaokaoEnd: '',
    dailyStart: '07:30',
  }
}
