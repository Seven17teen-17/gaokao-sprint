import type {
  AppState,
  DaySkeleton,
  Phase,
  Segment,
  Stage,
  Subject,
  WeekPlan,
} from '../types'
import { addMinutes, hmToMin, inRange, isSunday, minToHm } from './time'
import { weeklySubjects } from './subjects'

function subjectOrder(subjects: Subject[]): Subject[] {
  const preferred: Subject[] = [
    '数学',
    ...subjects.filter((subject) => subject !== '数学' && subject !== '英语' && subject !== '语文'),
    '英语',
    '语文',
  ]
  return preferred.filter((subject) => subjects.includes(subject))
}

export function findStage(stages: Stage[], date: string): Stage | undefined {
  return stages.find((stage) => inRange(date, stage.start, stage.end))
}

export function findWeek(weeks: WeekPlan[], date: string): WeekPlan | undefined {
  return weeks.find((week) => inRange(date, week.start, week.end))
}

function phaseLabel(phase: Phase): string {
  switch (phase) {
    case 'recall':
      return '合上书回忆'
    case 'concept':
      return '看概念和例题'
    case 'practice':
      return '独立做题'
    case 'correct':
      return '订正'
    case 'review':
      return '复盘和整理错题'
    default:
      return '学习'
  }
}

function topicOf(week: WeekPlan | undefined, subject: Subject, stage: Stage): string {
  return week?.topics[subject] ?? stage.focus[subject] ?? subject
}

function taskDetail(subject: Subject, phase: Phase, topic: string, stageId: string): string {
  const sprint = stageId === 'sprint-mock'
  const paper = stageId === 'round-3' || stageId === 'final'
  if (subject === '数学') {
    if (phase === 'recall') return `数学：合上书默写「${topic}」的定义、公式和适用条件`
    if (phase === 'concept') return `数学：看「${topic}」概念和例题，只记步骤依据`
    if (phase === 'practice') {
      return paper
        ? '数学：套卷选择填空限时训练，控制在规定时间内'
        : '数学：选择填空限时 10 题，先独立完成再对答案'
    }
    if (phase === 'correct') return '数学：订正错题，每题写清错因和下次注意点'
  }
  if (subject === '物理') {
    if (phase === 'recall') return `物理：合上书回忆「${topic}」的公式、方向和单位`
    if (phase === 'concept') return `物理：看「${topic}」概念和例题，画出必要示意图`
    if (phase === 'practice') return '物理：独立完成基础计算和选择题，写清研究对象'
    if (phase === 'correct') return '物理：订正并核对公式条件是否用对'
  }
  if (subject === '化学') {
    if (phase === 'recall') return `化学：合上书默写「${topic}」相关方程式和条件`
    if (phase === 'concept') return `化学：看「${topic}」概念和例题，标出反应事实`
    if (phase === 'practice') {
      return sprint ? '化学：离子方程式基础练习' : '化学：独立完成方程式、实验或计算基础题'
    }
    if (phase === 'correct') return '化学：订正用语、条件和配平错误'
  }
  if (subject === '地理') {
    if (phase === 'recall') return `地理：合上书复述「${topic}」的因果链`
    if (phase === 'concept') return `地理：读图并看「${topic}」概念，写出图中已知信息`
    if (phase === 'practice') return '地理：独立完成读图题或材料题，先写关键词'
    if (phase === 'correct') return '地理：订正术语和因果链是否完整'
  }
  if (subject === '英语') {
    if (phase === 'recall') return '英语：合上书回忆昨天高频词和错词'
    if (phase === 'concept') return '英语：背 40 个高频词 + 看 1 组例句'
    if (phase === 'practice') return '英语：限时完成 1 篇阅读，标定位句和生词'
    if (phase === 'correct') return '英语：订正阅读错题，回到原文找依据'
  }
  if (subject === '语文') {
    if (phase === 'recall') return '语文：合上书默写古诗文名句和文言高频实词'
    if (phase === 'concept') return '语文：看阅读题步骤或作文结构，记可迁移的方法'
    if (phase === 'practice') return '语文：限时完成文言或现代文一篇，并写提纲'
    if (phase === 'correct') return '语文：订正并整理 3 个实词、句式或答题术语'
  }
  if (subject === '历史') {
    if (phase === 'recall') return `历史：合上书复述「${topic}」的时间线和因果`
    if (phase === 'concept') return `历史：看「${topic}」材料和概念，标出设问关键词`
    if (phase === 'practice') return '历史：独立完成材料题，先写史实再写解释'
    if (phase === 'correct') return '历史：订正术语和因果是否完整'
  }
  if (subject === '生物') {
    if (phase === 'recall') return `生物：合上书回忆「${topic}」的概念和过程`
    if (phase === 'concept') return `生物：看「${topic}」概念和例题，对比易混点`
    if (phase === 'practice') return '生物：独立完成选择或实验题，写清变量和结论'
    if (phase === 'correct') return '生物：订正概念混淆和表述不完整的地方'
  }
  if (subject === '政治') {
    if (phase === 'recall') return `政治：合上书复述「${topic}」的原理要点`
    if (phase === 'concept') return `政治：看「${topic}」原理，记下对应材料的角度`
    if (phase === 'practice') return '政治：独立完成材料题，按是什么、为什么、怎么做作答'
    if (phase === 'correct') return '政治：订正原理是否对上材料'
  }
  return `${subject}：${phaseLabel(phase)} · ${topic}`
}

function splitPhases(total: number): Array<{ phase: Phase; minutes: number }> {
  if (total <= 0) return []
  if (total < 28) return [{ phase: 'practice', minutes: total }]
  const recall = Math.min(12, Math.max(8, Math.round(total * 0.12)))
  const correct = Math.min(12, Math.max(8, Math.round(total * 0.14)))
  const remain = total - recall - correct
  const concept = Math.max(8, Math.round(remain * 0.42))
  const practice = Math.max(8, remain - concept)
  const used = recall + concept + practice + correct
  return [
    { phase: 'recall', minutes: recall },
    { phase: 'concept', minutes: concept },
    { phase: 'practice', minutes: practice + (total - used) },
    { phase: 'correct', minutes: correct },
  ]
}

interface Chunk {
  subject: Subject
  minutes: number
}

function packSubjects(stage: Stage, capacities: number[], order: Subject[]): Chunk[][] {
  const remain: Partial<Record<Subject, number>> = { ...stage.subjectMinutes }
  return capacities.map((capacity) => {
    const chunks: Chunk[] = []
    let left = capacity
    const tryTake = (subject: Subject, minKeep: number) => {
      const remainMinutes = remain[subject] ?? 0
      if (left <= 0 || remainMinutes <= 0) return
      if (remainMinutes <= left) {
        chunks.push({ subject, minutes: remainMinutes })
        left -= remainMinutes
        remain[subject] = 0
        return
      }
      if (left >= minKeep) {
        chunks.push({ subject, minutes: left })
        remain[subject] = remainMinutes - left
        left = 0
      }
    }
    for (const subject of order) tryTake(subject, 35)
    for (const subject of order) tryTake(subject, 1)
    return mergeChunks(chunks)
  })
}

function mergeChunks(chunks: Chunk[]): Chunk[] {
  const merged: Chunk[] = []
  for (const chunk of chunks) {
    const last = merged[merged.length - 1]
    if (last && last.subject === chunk.subject) last.minutes += chunk.minutes
    else merged.push({ ...chunk })
  }
  return merged
}

function life(
  date: string,
  id: string,
  start: string,
  end: string,
  kind: Segment['kind'],
  title: string,
  detail: string,
): Segment {
  return {
    id: `${date}-${id}`,
    start,
    end,
    kind,
    title,
    detail,
    countable: false,
  }
}

function emitParts(
  date: string,
  block: 1 | 2 | 3 | 4,
  startMin: number,
  subject: Subject,
  parts: Array<{ phase: Phase; minutes: number }>,
  week: WeekPlan | undefined,
  stage: Stage,
  seqStart: number,
): { segments: Segment[]; endMin: number; nextSeq: number } {
  const topic = topicOf(week, subject, stage)
  const segments: Segment[] = []
  let cursor = startMin
  let seq = seqStart
  for (const part of parts) {
    if (part.minutes <= 0) continue
    segments.push({
      id: `${date}-b${block}-${subject}-${part.phase}-${seq}`,
      start: minToHm(cursor),
      end: minToHm(cursor + part.minutes),
      kind: 'study',
      subject,
      phase: part.phase,
      title: `${subject} · ${phaseLabel(part.phase)}`,
      detail: taskDetail(subject, part.phase, topic, stage.id),
      block,
      countable: true,
    })
    cursor += part.minutes
    seq += 1
  }
  return { segments, endMin: cursor, nextSeq: seq }
}

function beforeBreakParts(total: number): Array<{ phase: Phase; minutes: number }> {
  if (total < 16) return [{ phase: 'recall', minutes: total }]
  const recall = Math.min(12, Math.max(8, Math.round(total * 0.28)))
  return [
    { phase: 'recall', minutes: recall },
    { phase: 'concept', minutes: total - recall },
  ]
}

function afterBreakParts(total: number): Array<{ phase: Phase; minutes: number }> {
  if (total < 16) return [{ phase: 'practice', minutes: total }]
  const correct = Math.min(12, Math.max(8, Math.round(total * 0.22)))
  return [
    { phase: 'practice', minutes: total - correct },
    { phase: 'correct', minutes: correct },
  ]
}

function takeFromChunks(chunks: Chunk[], amount: number): { taken: Chunk[]; rest: Chunk[] } {
  const taken: Chunk[] = []
  const rest: Chunk[] = []
  let left = amount
  for (const chunk of chunks) {
    if (left <= 0) {
      rest.push({ ...chunk })
      continue
    }
    if (chunk.minutes <= left) {
      taken.push({ ...chunk })
      left -= chunk.minutes
      continue
    }
    taken.push({ subject: chunk.subject, minutes: left })
    rest.push({ subject: chunk.subject, minutes: chunk.minutes - left })
    left = 0
  }
  return { taken: mergeChunks(taken), rest: mergeChunks(rest) }
}

function buildBlock(
  date: string,
  block: 1 | 2 | 3 | 4,
  startHm: string,
  duration: number,
  intraBreak: number,
  reviewTail: number,
  chunks: Chunk[],
  week: WeekPlan | undefined,
  stage: Stage,
): Segment[] {
  const startMin = hmToMin(startHm)
  const inner = duration - reviewTail
  const brk = Math.min(intraBreak, Math.max(0, inner - 40))
  const firstCap = Math.min(50, Math.max(25, inner - brk - 25))
  const { taken, rest } = takeFromChunks(chunks, firstCap)
  const segments: Segment[] = []
  let seq = 0
  let cursor = startMin

  taken.forEach((chunk, index) => {
    const wholeBeforeBreak = rest.every((item) => item.subject !== chunk.subject)
    const parts = wholeBeforeBreak ? splitPhases(chunk.minutes) : beforeBreakParts(chunk.minutes)
    const emitted = emitParts(date, block, cursor, chunk.subject, parts, week, stage, seq)
    segments.push(...emitted.segments)
    cursor = emitted.endMin
    seq = emitted.nextSeq
    if (index === taken.length - 1 && cursor < startMin + firstCap) {
      segments[segments.length - 1].end = minToHm(startMin + firstCap)
      cursor = startMin + firstCap
    }
  })

  if (taken.length === 0) cursor = startMin + firstCap

  if (brk > 0) {
    segments.push(
      life(
        date,
        `b${block}-inner-break`,
        minToHm(startMin + firstCap),
        minToHm(startMin + firstCap + brk),
        'break',
        `第${block}块 · 块内休息`,
        '离开书桌，喝水、远眺，不刷手机。',
      ),
    )
    cursor = startMin + firstCap + brk
  }

  rest.forEach((chunk) => {
    const startedBefore = taken.some((item) => item.subject === chunk.subject)
    const parts = startedBefore ? afterBreakParts(chunk.minutes) : splitPhases(chunk.minutes)
    const emitted = emitParts(date, block, cursor, chunk.subject, parts, week, stage, seq)
    segments.push(...emitted.segments)
    cursor = emitted.endMin
    seq = emitted.nextSeq
  })

  const reviewStart = startMin + inner
  if (reviewTail > 0) {
    if (cursor < reviewStart && segments.length > 0) {
      const lastStudy = [...segments].reverse().find((segment) => segment.kind === 'study')
      if (lastStudy) lastStudy.end = minToHm(reviewStart)
    }
    segments.push({
      id: `${date}-b${block}-review`,
      start: minToHm(reviewStart),
      end: minToHm(reviewStart + reviewTail),
      kind: 'review',
      subject: '复盘',
      phase: 'review',
      title: '复盘和整理错题',
      detail: '回顾今天卡住的知识点，把错题补进错题本，并写下明天优先项。',
      block,
      countable: true,
    })
  }
  return segments
}

function eveningSegments(date: string, skeleton: DaySkeleton, sunday: boolean): Segment[] {
  return [
    life(
      date,
      'dinner',
      skeleton.dinnerStart,
      addMinutes(skeleton.dinnerStart, skeleton.dinnerMinutes),
      'meal',
      '晚饭',
      '正常吃饭，离开试卷和屏幕一会儿。',
    ),
    life(
      date,
      'evening',
      skeleton.eveningStart,
      skeleton.eveningEnd,
      'rest',
      sunday ? '晚上休息' : '晚间休息',
      sunday ? '周日晚上不安排学习块。' : '可轻度翻看错题，不再新开难点。',
    ),
    life(date, 'night', skeleton.eveningEnd, skeleton.sleepAt, 'life', '洗漱，准备睡觉', `${skeleton.sleepAt} 睡觉。`),
  ]
}

function sundayAfternoon(
  date: string,
  skeleton: DaySkeleton,
  week: WeekPlan | undefined,
  stage: Stage,
  subjects: Subject[],
): Segment[] {
  const track = weeklySubjects(subjects)
  const hints = track
    .slice(0, 3)
    .map((subject) => `${subject}「${week?.topics[subject] ?? stage.focus[subject] ?? subject}」`)
    .join('；')
  const testEnd = addMinutes(skeleton.blockStarts[2], skeleton.blockMinutes + 30)
  return [
    life(
      date,
      'lunch',
      skeleton.lunchStart,
      addMinutes(skeleton.lunchStart, skeleton.lunchMinutes),
      'meal',
      '午饭',
      '正常吃饭。',
    ),
    life(date, 'nap', skeleton.napStart, addMinutes(skeleton.napStart, skeleton.napMinutes), 'nap', '午休', '闭目休息，准备下午周测。'),
    {
      id: `${date}-weekly-test`,
      start: skeleton.blockStarts[2],
      end: testEnd,
      kind: 'exam',
      subject: '周测',
      title: '周测',
      detail: `限时完成所选科目小卷。本周重点可参考：${hints}。`,
      block: 3,
      countable: true,
    },
    life(date, 'after-test', testEnd, skeleton.blockStarts[3], 'break', '周测后休息', '对一下时间，先不急着对答案。'),
    {
      id: `${date}-weekly-review`,
      start: skeleton.blockStarts[3],
      end: addMinutes(skeleton.blockStarts[3], Math.max(70, skeleton.blockMinutes - 20)),
      kind: 'review',
      subject: '复盘',
      title: '周复盘',
      detail: `订正周测，勾选本周${track.join('、')}进度，并写下下周最该补的缺口。`,
      block: 4,
      countable: true,
    },
  ]
}

export function buildDaySchedule(date: string, state: AppState): Segment[] {
  if (state.dayOverrides[date]) return state.dayOverrides[date]
  if (state.specialDays[date]) return state.specialDays[date]

  const stage = findStage(state.stages, date) ?? state.stages[0]
  if (!stage) return []
  const week = findWeek(state.weeks, date)
  const preExam = stage.id === 'final'
  const sunday = isSunday(date)
  const skeleton = preExam
    ? sunday
      ? state.skeletons.preExamSunday
      : state.skeletons.preExamWeekday
    : sunday
      ? state.skeletons.sunday
      : state.skeletons.weekday

  const intraEach = Math.max(6, Math.round(stage.intraBreakMinutes / 4))
  const lastReview = stage.reviewMinutes
  const blockMinutes = skeleton.blockMinutes
  const capacities = sunday
    ? [blockMinutes - intraEach, blockMinutes - intraEach]
    : [
        blockMinutes - intraEach,
        blockMinutes - intraEach,
        blockMinutes - intraEach,
        blockMinutes - intraEach - lastReview,
      ]
  const packed = packSubjects(stage, capacities, subjectOrder(state.profile.subjects))
  const segments: Segment[] = []
  const morningBlocks = sunday ? 2 : 4

  for (let i = 0; i < morningBlocks; i += 1) {
    const block = (i + 1) as 1 | 2 | 3 | 4
    const reviewTail = !sunday && block === 4 ? lastReview : 0
    const blockSegments = buildBlock(
      date,
      block,
      skeleton.blockStarts[i],
      blockMinutes,
      intraEach,
      reviewTail,
      packed[i] ?? [],
      week,
      stage,
    )
    const blockEnd = addMinutes(skeleton.blockStarts[i], blockMinutes)
    const lastStudy = [...blockSegments].reverse().find((segment) => segment.kind === 'study' || segment.kind === 'review')
    if (lastStudy && hmToMin(lastStudy.end) < hmToMin(blockEnd) && reviewTail === 0) {
      lastStudy.end = blockEnd
    }
    segments.push(...blockSegments)
    if (sunday && block === 1) {
      segments.push(
        life(
          date,
          'break-1',
          blockEnd,
          addMinutes(blockEnd, skeleton.breakAfterBlock),
          'break',
          '第1块后休息',
          '休息 30 分钟，离开书桌。',
        ),
      )
    }
    if (sunday && block === 2) {
      segments.push(
        life(
          date,
          'break-2',
          blockEnd,
          addMinutes(blockEnd, skeleton.breakAfterBlock),
          'break',
          '第2块后休息',
          '休息 30 分钟，准备午饭。',
        ),
      )
      segments.push(...sundayAfternoon(date, skeleton, week, stage, state.profile.subjects))
      break
    }
    if (!sunday && block < 4) {
      segments.push(
        life(
          date,
          `break-${block}`,
          blockEnd,
          addMinutes(blockEnd, skeleton.breakAfterBlock),
          'break',
          `第${block}块后休息`,
          '休息 30 分钟，离开书桌。',
        ),
      )
      if (block === 2) {
        segments.push(
          life(
            date,
            'lunch',
            skeleton.lunchStart,
            addMinutes(skeleton.lunchStart, skeleton.lunchMinutes),
            'meal',
            '午饭',
            '正常吃饭，短暂离开学习。',
          ),
        )
        segments.push(
          life(
            date,
            'nap',
            skeleton.napStart,
            addMinutes(skeleton.napStart, skeleton.napMinutes),
            'nap',
            '午休',
            '闭目休息，保证下午两块的精力。',
          ),
        )
      }
    }
    if (!sunday && block === 4) {
      segments.push(
        life(
          date,
          'break-4',
          blockEnd,
          addMinutes(blockEnd, skeleton.breakAfterBlock),
          'break',
          '第4块后休息',
          '休息 30 分钟。',
        ),
      )
    }
  }

  segments.push(...eveningSegments(date, skeleton, sunday))
  return segments.sort((a, b) => hmToMin(a.start) - hmToMin(b.start) || a.end.localeCompare(b.end))
}

export function countableSegments(segments: Segment[]): Segment[] {
  return segments.filter((segment) => segment.countable)
}

export function completionRate(
  date: string,
  segments: Segment[],
  completions: AppState['completions'],
): { done: number; total: number; percent: number } {
  const items = countableSegments(segments)
  const done = items.filter((segment) => completions[date]?.[segment.id]).length
  const total = items.length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function currentSegment(segments: Segment[], minutesNow: number): Segment | undefined {
  return segments.find((segment) => minutesNow >= hmToMin(segment.start) && minutesNow < hmToMin(segment.end))
}

export function nextSegment(segments: Segment[], current: Segment | undefined): Segment | undefined {
  if (!current) return segments[0]
  const index = segments.findIndex((segment) => segment.id === current.id)
  return index >= 0 ? segments[index + 1] : undefined
}

export function blockSummary(segments: Segment[]): Array<{ block: number; titles: string[] }> {
  return [1, 2, 3, 4].map((block) => {
    const titles = [
      ...new Set(
        segments
          .filter(
            (segment) =>
              segment.block === block &&
              (segment.kind === 'study' || segment.kind === 'review' || segment.kind === 'exam'),
          )
          .map((segment) => segment.subject ?? segment.title),
      ),
    ]
    return { block, titles }
  })
}

export function allSubjectsMinutes(stage: Stage): number {
  return Object.values(stage.subjectMinutes).reduce((sum, minutes) => sum + (minutes ?? 0), 0)
}
