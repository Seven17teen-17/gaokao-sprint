import type {
  AppState,
  DaySkeleton,
  ExamRecord,
  Profile,
  ScoreSet,
  Segment,
  Stage,
  WeekPlan,
} from '../types'
import { addDays, mondayOf } from '../lib/time'

const current: ScoreSet = {
  语文: 82,
  数学: 72,
  英语: 62,
  物理: 32,
  化学: 54,
  地理: 68,
}

const floor: ScoreSet = {
  语文: 97,
  数学: 97,
  英语: 87,
  物理: 60,
  化学: 70,
  地理: 74,
}

const sprint: ScoreSet = {
  语文: 100,
  数学: 102,
  英语: 92,
  物理: 66,
  化学: 74,
  地理: 76,
}

export const defaultProfile: Profile = {
  studentLabel: '河南高三 · 在家自学',
  province: '河南',
  track: '新高考 3+1+2：物理 + 化学 + 地理',
  mockExamStart: '2027-01-14',
  mockExamEnd: '2027-01-15',
  gaokaoStart: '2027-06-07',
  gaokaoEnd: '2027-06-09',
  planStart: '2026-12-30',
  planEnd: '2027-06-06',
  current,
  floor,
  sprint,
  currentTotal: 370,
  floorTotal: 485,
  sprintTotal: 510,
}

export const defaultStages: Stage[] = [
  {
    id: 'sprint-mock',
    name: '起步与二模冲刺',
    start: '2026-12-30',
    end: '2027-01-16',
    targetScore: 395,
    dailyMinutes: 480,
    subjectMinutes: { 语文: 40, 数学: 90, 英语: 50, 物理: 100, 化学: 95, 地理: 40 },
    intraBreakMinutes: 40,
    reviewMinutes: 25,
    focus: {
      语文: '稳住基础阅读和作文框架，每天保持语感。',
      数学: '函数、对数与不等式限时训练，先把选择填空做稳。',
      物理: '电场、电势与电路基础，公式条件和方向要能闭卷说出。',
      英语: '高频词不断档，每天一篇限时阅读。',
      化学: '物质的量、离子方程式、氧化还原，先补反应事实。',
      地理: '读图步骤和大气、热力环流因果链。',
    },
    note: '二模目标约 395 分。1月13日轻量回顾，1月14–15日考试，1月16日复盘。',
  },
  {
    id: 'round-1',
    name: '一轮基础',
    start: '2027-01-17',
    end: '2027-03-14',
    targetScore: 425,
    dailyMinutes: 480,
    subjectMinutes: { 语文: 45, 数学: 80, 英语: 50, 物理: 95, 化学: 105, 地理: 40 },
    intraBreakMinutes: 40,
    reviewMinutes: 25,
    focus: {
      语文: '文言实词、现代文阅读步骤和作文素材积累。',
      数学: '按章节补函数、三角、数列、向量、立体几何与解析几何基础。',
      物理: '力学、电磁学主干概念和基础计算，先保证公式会用。',
      英语: '词汇语法不断档，阅读定位和完形高频搭配。',
      化学: '元素化合物、反应原理入门、实验基础，每天练方程式。',
      地理: '自然地理过程 + 人文区位，训练读图和术语。',
    },
    note: '一轮目标约 425 分。每天科目时间按基础补齐来分配。',
  },
  {
    id: 'round-2',
    name: '二轮专题',
    start: '2027-03-15',
    end: '2027-04-18',
    targetScore: 450,
    dailyMinutes: 480,
    subjectMinutes: { 语文: 50, 数学: 90, 英语: 55, 物理: 90, 化学: 90, 地理: 40 },
    intraBreakMinutes: 40,
    reviewMinutes: 25,
    focus: {
      语文: '阅读题型专练和作文升格，减少无效摘抄。',
      数学: '函数导数、解析几何、概率统计专题突破。',
      物理: '力学综合、电磁综合、实验与图像专题。',
      英语: '阅读提速、写作常用句和听力易错点。',
      化学: '反应原理、实验探究、工艺流程和有机基础专题。',
      地理: '综合题答题模板：过程、区位、比较、措施。',
    },
    note: '二轮目标约 450 分。按专题限时，不再平均铺新课。',
  },
  {
    id: 'round-3',
    name: '三轮套卷',
    start: '2027-04-19',
    end: '2027-05-23',
    targetScore: 475,
    dailyMinutes: 480,
    subjectMinutes: { 语文: 55, 数学: 85, 英语: 60, 物理: 85, 化学: 80, 地理: 50 },
    intraBreakMinutes: 40,
    reviewMinutes: 25,
    focus: {
      语文: '整卷节奏和作文成篇，控制审题时间。',
      数学: '套卷选择填空正确率，大题步骤完整。',
      物理: '整卷限时，计算题写清对象和公式条件。',
      英语: '整卷阅读和写作，保持词汇手感。',
      化学: '整卷实验、流程和计算，规范化学用语。',
      地理: '整卷选择和综合题，术语与因果链完整。',
    },
    note: '三轮目标约 475 分。以套卷、订正和错题回炉为主。',
  },
  {
    id: 'final',
    name: '考前调整',
    start: '2027-05-24',
    end: '2027-06-06',
    targetScore: 485,
    dailyMinutes: 420,
    subjectMinutes: { 语文: 55, 数学: 70, 英语: 55, 物理: 68, 化学: 65, 地理: 50 },
    intraBreakMinutes: 32,
    reviewMinutes: 25,
    focus: {
      语文: '默写、作文素材和易错字，保持每天动笔。',
      数学: '公式、定义域和易错边界回收，不做偏难怪题。',
      物理: '受力图、公式条件和实验结论轻量回顾。',
      英语: '高频词、作文模板和阅读手感。',
      化学: '方程式、条件、离子与实验现象回收。',
      地理: '地图、过程链和答题术语回收。',
    },
    note: '目标 485 以上，冲 500+。每天约 7 小时，保证睡眠。',
  },
]

export const defaultSkeletons: AppState['skeletons'] = {
  weekday: {
    id: 'weekday',
    name: '周一至周六标准一天',
    blockStarts: ['07:30', '10:00', '13:50', '16:20'],
    blockMinutes: 120,
    breakAfterBlock: 30,
    lunchStart: '12:30',
    lunchMinutes: 40,
    napStart: '13:10',
    napMinutes: 40,
    dinnerStart: '18:50',
    dinnerMinutes: 40,
    eveningStart: '19:30',
    eveningEnd: '22:00',
    sleepAt: '22:30',
  },
  sunday: {
    id: 'sunday',
    name: '周日安排',
    blockStarts: ['07:30', '10:00', '14:00', '16:50'],
    blockMinutes: 120,
    breakAfterBlock: 30,
    lunchStart: '12:30',
    lunchMinutes: 50,
    napStart: '13:20',
    napMinutes: 40,
    dinnerStart: '18:40',
    dinnerMinutes: 40,
    eveningStart: '19:20',
    eveningEnd: '22:00',
    sleepAt: '22:30',
  },
  preExamWeekday: {
    id: 'preExamWeekday',
    name: '考前工作日（约 7 小时）',
    blockStarts: ['07:30', '09:45', '13:20', '15:35'],
    blockMinutes: 105,
    breakAfterBlock: 30,
    lunchStart: '12:00',
    lunchMinutes: 40,
    napStart: '12:40',
    napMinutes: 40,
    dinnerStart: '17:50',
    dinnerMinutes: 40,
    eveningStart: '18:30',
    eveningEnd: '22:00',
    sleepAt: '22:30',
  },
  preExamSunday: {
    id: 'preExamSunday',
    name: '考前周日',
    blockStarts: ['07:30', '09:45', '13:30', '16:20'],
    blockMinutes: 105,
    breakAfterBlock: 30,
    lunchStart: '12:00',
    lunchMinutes: 50,
    napStart: '12:50',
    napMinutes: 40,
    dinnerStart: '18:00',
    dinnerMinutes: 40,
    eveningStart: '18:40',
    eveningEnd: '22:00',
    sleepAt: '22:30',
  },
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

export const defaultSpecialDays: Record<string, Segment[]> = {
  '2027-01-14': [
    special('e1-wake', '07:00', '07:30', 'life', '起床洗漱', '准备准考证、文具和饮水，不看新题。'),
    special('e1-cn-warm', '07:30', '08:20', 'review', '语文轻量回顾', '只看作文素材、易错字和阅读步骤，不开新篇。', true),
    special('e1-go', '08:20', '09:00', 'life', '出发候考', '提前到场，核对证件和考试用品。'),
    special('e1-cn', '09:00', '11:30', 'exam', '二模 · 语文', '按正式考试节奏作答。具体开考时间以学校通知为准。', true),
    special('e1-lunch', '11:30', '12:20', 'meal', '午饭', '清淡饮食，不对答案、不争论题目。'),
    special('e1-nap', '12:20', '13:30', 'nap', '午休', '闭目休息，保证下午数学体力。'),
    special('e1-math-warm', '13:30', '14:20', 'review', '数学轻量回顾', '只看公式、定义域和易错边界。', true),
    special('e1-math', '15:00', '17:00', 'exam', '二模 · 数学', '选择填空先稳后快，大题写步骤。', true),
    special('e1-rest', '17:00', '18:30', 'rest', '考后休息', '散步、吃饭，晚上不对整卷。'),
    special('e1-dinner', '18:30', '19:10', 'meal', '晚饭', '正常吃饭，避免熬夜。'),
    special('e1-night', '19:10', '22:00', 'rest', '晚上休息', '可简单写下今天状态，不开始订正。'),
    special('e1-sleep', '22:00', '22:30', 'life', '洗漱准备睡觉', '按平时作息入睡。'),
  ],
  '2027-01-15': [
    special('e2-wake', '07:00', '07:30', 'life', '起床洗漱', '准备考试用品，保持平静。'),
    special('e2-phy-warm', '07:30', '08:10', 'review', '物理轻量回顾', '只看公式条件和单位，不做新题。', true),
    special('e2-phy', '08:30', '09:45', 'exam', '二模 · 物理', '选择先排除，计算写对象和过程。时间以学校通知为准。', true),
    special('e2-chem-warm', '09:50', '10:10', 'review', '化学轻量回顾', '快速回忆方程式条件和离子拆写规则。', true),
    special('e2-chem', '10:15', '11:30', 'exam', '二模 · 化学', '用语规范，实验题按步骤写。时间以学校通知为准。', true),
    special('e2-lunch', '11:30', '12:20', 'meal', '午饭', '正常吃饭，短暂离开试卷。'),
    special('e2-nap', '12:20', '13:30', 'nap', '午休', '保证下午英语和地理体力。'),
    special('e2-eng', '15:00', '17:00', 'exam', '二模 · 英语', '听力集中，阅读先题后文。', true),
    special('e2-geo', '17:30', '18:45', 'exam', '二模 · 地理', '若学校未安排晚间地理，可在设置中改成休息。', true),
    special('e2-dinner', '18:50', '19:30', 'meal', '晚饭', '二模结束，今晚不熬夜对答案。'),
    special('e2-night', '19:30', '22:00', 'rest', '晚上休息', '放松即可，订正放到明天。'),
    special('e2-sleep', '22:00', '22:30', 'life', '洗漱准备睡觉', '按平时作息入睡。'),
  ],
  '2027-01-16': [
    special('r-b1', '07:30', '09:30', 'review', '第1块 · 语文数学订正', '先独立重做失分题，再对照解析，记下错因。', true),
    special('r-rest1', '09:30', '10:00', 'break', '块间休息', '离开书桌，喝水活动。'),
    special('r-b2', '10:00', '12:00', 'review', '第2块 · 物理化学订正', '按知识点归类错题，标出概念、审题、计算三类原因。', true),
    special('r-rest2', '12:00', '12:30', 'break', '块间休息', '准备午饭。'),
    special('r-lunch', '12:30', '13:10', 'meal', '午饭', '正常吃饭。'),
    special('r-nap', '13:10', '13:50', 'nap', '午休', '闭目休息。'),
    special('r-b3', '13:50', '15:50', 'review', '第3块 · 英语地理订正', '阅读错题回到原文定位，地理题补因果链。', true),
    special('r-rest3', '15:50', '16:20', 'break', '块间休息', '活动放松。'),
    special('r-b4', '16:20', '17:55', 'review', '第4块 · 对照目标找缺口', '对照二模目标 395，列出下一阶段最该补的 6 个点。', true),
    special('r-sum', '17:55', '18:20', 'review', '复盘和整理错题', '把今天订正结果写入错题本和每晚复盘。', true),
    special('r-rest4', '18:20', '18:50', 'break', '休息', '离开书桌。'),
    special('r-dinner', '18:50', '19:30', 'meal', '晚饭', '正常吃饭。'),
    special('r-night', '19:30', '22:00', 'rest', '晚上休息', '复盘日晚上不再加练。'),
    special('r-sleep', '22:00', '22:30', 'life', '洗漱准备睡觉', '22:30 睡觉。'),
  ],
}

const WEEK_TOPICS: Array<WeekPlan['topics']> = [
  {
    数学: '函数概念、对数与不等式，核对二模范围',
    物理: '电场、电势差、电势能，方向与公式条件',
    化学: '物质的量、氧化还原、离子方程式入门',
    地理: '读图基础、大气受热与热力环流',
  },
  {
    数学: '函数与对数限时选择填空，补定义域失分',
    物理: '电场与电路基础限时，闭卷重做错题',
    化学: '反应事实、离子拆写和基础计算分步练',
    地理: '天气系统读图，整理过程链和术语',
  },
  {
    数学: '二模轻量回顾、考试与卷面订正',
    物理: '考前公式条件回顾，考后按失分订正',
    化学: '方程式与错题回顾，考后整理易错点',
    地理: '读图步骤回顾，考后补最明显缺口',
  },
  {
    数学: '三角函数图像、诱导公式与恒等变换基础',
    物理: '受力分析与牛顿运动定律',
    化学: '钠、氯及常见反应现象',
    地理: '水循环、河流补给与地貌',
  },
  {
    数学: '数列通项、求和与基本应用',
    物理: '功、功率、动能定理与能量守恒',
    化学: '氮、硫元素基础与方程式',
    地理: '气候成因、天气系统与读图',
  },
  {
    数学: '平面向量坐标运算与数量积',
    物理: '动量、冲量与碰撞基础',
    化学: '溶液浓度与反应量关系',
    地理: '农业区位与自然条件',
  },
  {
    数学: '概率、统计图表与基础计数',
    物理: '电路测量与实验读数',
    化学: '反应速率与影响因素',
    地理: '工业、交通与区位因素',
  },
  {
    数学: '直线与圆的基础解析几何',
    物理: '磁场、安培力与带电粒子入门',
    化学: '化学平衡与平衡移动入门',
    地理: '人口、城市与区域发展',
  },
  {
    数学: '圆锥曲线基础与几何关系',
    物理: '电磁感应与电磁综合入门',
    化学: '水溶液离子平衡基础',
    地理: '区域自然特征与区域定位',
  },
  {
    数学: '导数概念、切线与单调性基础',
    物理: '力学基础综合与运动图像',
    化学: '有机化学入门：结构与反应类型',
    地理: '区域人文特征与区位分析',
  },
  {
    数学: '函数与导数综合基础',
    物理: '静电场、电路和能量联系',
    化学: '官能团识别与简单转化',
    地理: '区位因素综合分析',
  },
  {
    数学: '三角、数列与函数综合回顾',
    物理: '实验、图像与电磁基础回顾',
    化学: '实验基础与常见操作',
    地理: '自然与人文区域综合读图',
  },
  {
    数学: '函数、方程、不等式混合专题',
    物理: '运动、受力与能量综合',
    化学: '物质的量、离子反应与氧化还原综合',
    地理: '大气、水循环与地貌综合',
  },
  {
    数学: '三角函数、数列与向量综合',
    物理: '电路、电场与电势综合',
    化学: '酸碱、离子反应和溶液计算',
    地理: '天气图、气候与过程题',
  },
  {
    数学: '解析几何分步题与概率专题',
    物理: '磁场与电磁感应基础综合',
    化学: '元素化合物与实验综合',
    地理: '农业、工业、交通区位材料题',
  },
  {
    数学: '导数与函数性质综合',
    物理: '实验设计、测量和计算',
    化学: '实验、平衡与有机基础混合',
    地理: '区域比较、图表和材料综合',
  },
  {
    数学: '高频基础题限时轮换',
    物理: '力学与电磁专题限时',
    化学: '反应、实验与计算限时',
    地理: '读图与材料题限时',
  },
  {
    数学: '跨章节小卷与错题回做',
    物理: '力学、电学分块测试',
    化学: '计算、方程式和实验小卷',
    地理: '综合材料题限时',
  },
  {
    数学: '按错因补函数、数列或几何',
    物理: '按错因补力学或电磁',
    化学: '按错因补反应、实验或计算',
    地理: '按错因补自然或人文地理',
  },
  {
    数学: '分科模拟与选择填空节奏',
    物理: '分科模拟与计算题步骤',
    化学: '分科模拟与实验、推断题',
    地理: '分科模拟与综合材料题',
  },
  {
    数学: '公式、定义域与易错边界回收',
    物理: '受力图、公式条件与实验结论回收',
    化学: '方程式、条件、离子与实验回收',
    地理: '地图、过程链与答题术语回收',
  },
  {
    数学: '套卷选择填空保温，大题步骤回收',
    物理: '整卷节奏与计算规范回顾',
    化学: '工艺流程、实验和用语回顾',
    地理: '选择易错图和综合题术语回顾',
  },
  {
    数学: '错题精选与短时回顾，不再开新专题',
    物理: '基础公式和典型题轻量回顾',
    化学: '反应条件与计算步骤轻量回顾',
    地理: '读图步骤与核心过程轻量回顾',
  },
]

export function buildDefaultWeeks(): WeekPlan[] {
  const weeks: WeekPlan[] = []
  let cursor = mondayOf('2026-12-30')
  let index = 0
  while (cursor <= '2027-06-06') {
    const rawEnd = addDays(cursor, 6)
    const start = cursor < '2026-12-30' ? '2026-12-30' : cursor
    const end = rawEnd > '2027-06-06' ? '2027-06-06' : rawEnd
    const topics = WEEK_TOPICS[index] ?? WEEK_TOPICS[WEEK_TOPICS.length - 1]
    weeks.push({
      id: `week-${index + 1}`,
      start,
      end,
      label: `第${index + 1}周`,
      topics,
      checks: { 数学: false, 物理: false, 化学: false, 地理: false },
    })
    cursor = addDays(cursor, 7)
    index += 1
  }
  return weeks
}

export const defaultExam: ExamRecord = {
  id: 'baseline-2026-12-30',
  date: '2026-12-30',
  name: '当前水平（估）',
  kind: '模拟考',
  scores: { ...current },
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    profile: structuredClone(defaultProfile),
    stages: structuredClone(defaultStages),
    weeks: buildDefaultWeeks(),
    reviews: [],
    mistakes: [],
    exams: [structuredClone(defaultExam)],
    completions: {},
    dayOverrides: {},
    specialDays: structuredClone(defaultSpecialDays),
    skeletons: structuredClone(defaultSkeletons),
    timer: null,
  }
}

export type { DaySkeleton }
