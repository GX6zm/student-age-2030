import type {
  ElectiveChoice,
  PrimaryChoice,
  SchoolTier,
  StageId,
  SubjectId,
  SubjectMeta,
  SubjectSelection,
  TurnInfo
} from '../types/game'

export const TOTAL_TURNS = 78

export const STAGE_LABELS: Record<StageId, string> = {
  elementary: '小学时代',
  middle: '初中时代',
  high: '高中时代'
}

export const SCHOOL_TIER_LABELS: Record<SchoolTier, Record<StageId, string>> = {
  top: {
    elementary: '滨河实验小学（重点片区）',
    middle: '滨河一中 · 奥赛实验班',
    high: '滨河一中 · 强基实验班'
  },
  key: {
    elementary: '滨河中心小学',
    middle: '滨河一中 · 重点班',
    high: '滨河一中 · 重点班'
  },
  normal: {
    elementary: '滨河小学',
    middle: '滨河一中 · 平行班',
    high: '滨河一中 · 平行班'
  },
  underdog: {
    elementary: '河西社区小学',
    middle: '滨河二中',
    high: '滨河三中'
  }
}

export const SUBJECT_META: Record<SubjectId, SubjectMeta> = {
  chinese: {
    id: 'chinese',
    name: '语文',
    shortName: '语',
    color: '#e05d44',
    fullScoreElementary: 100,
    fullScoreMiddle: 120,
    fullScoreHigh: 150,
    isScaledElective: false,
    competitionDifficulty: 1.0
  },
  math: {
    id: 'math',
    name: '数学',
    shortName: '数',
    color: '#2563eb',
    fullScoreElementary: 100,
    fullScoreMiddle: 120,
    fullScoreHigh: 150,
    isScaledElective: false,
    competitionDifficulty: 1.0
  },
  english: {
    id: 'english',
    name: '英语',
    shortName: '英',
    color: '#7c3aed',
    fullScoreElementary: 100,
    fullScoreMiddle: 120,
    fullScoreHigh: 150,
    isScaledElective: false,
    competitionDifficulty: 1.0
  },
  general: {
    id: 'general',
    name: '科学综合',
    shortName: '综',
    color: '#0d9488',
    fullScoreElementary: 100,
    fullScoreMiddle: 100,
    fullScoreHigh: 100,
    isScaledElective: false,
    competitionDifficulty: 1.0
  },
  physics: {
    id: 'physics',
    name: '物理',
    shortName: '物',
    color: '#0284c7',
    fullScoreElementary: 100,
    fullScoreMiddle: 100,
    fullScoreHigh: 100,
    isScaledElective: false,
    competitionDifficulty: 1.15
  },
  chemistry: {
    id: 'chemistry',
    name: '化学',
    shortName: '化',
    color: '#059669',
    fullScoreElementary: 100,
    fullScoreMiddle: 80,
    fullScoreHigh: 100,
    isScaledElective: true,
    competitionDifficulty: 1.18
  },
  biology: {
    id: 'biology',
    name: '生物',
    shortName: '生',
    color: '#16a34a',
    fullScoreElementary: 100,
    fullScoreMiddle: 60,
    fullScoreHigh: 100,
    isScaledElective: true,
    competitionDifficulty: 1.04
  },
  politics: {
    id: 'politics',
    name: '道德与法治/政治',
    shortName: '政',
    color: '#dc2626',
    fullScoreElementary: 100,
    fullScoreMiddle: 75,
    fullScoreHigh: 100,
    isScaledElective: true,
    competitionDifficulty: 0.96
  },
  history: {
    id: 'history',
    name: '历史',
    shortName: '史',
    color: '#b45309',
    fullScoreElementary: 100,
    fullScoreMiddle: 75,
    fullScoreHigh: 100,
    isScaledElective: false,
    competitionDifficulty: 0.98
  },
  geography: {
    id: 'geography',
    name: '地理',
    shortName: '地',
    color: '#0891b2',
    fullScoreElementary: 100,
    fullScoreMiddle: 60,
    fullScoreHigh: 100,
    isScaledElective: true,
    competitionDifficulty: 1.02
  },
  pe: {
    id: 'pe',
    name: '体育与健康',
    shortName: '体',
    color: '#ea580c',
    fullScoreElementary: 100,
    fullScoreMiddle: 60,
    fullScoreHigh: 100,
    isScaledElective: false,
    competitionDifficulty: 1.0
  }
}

export const ALL_SUBJECT_IDS: SubjectId[] = Object.keys(SUBJECT_META) as SubjectId[]

export function buildCalendar(birthYear: 2011 | 2012): TurnInfo[] {
  const startYear = birthYear === 2012 ? 2018 : 2017
  const list: TurnInfo[] = []
  let turn = 1

  // 1. 小学 1-6 年级 (12 回合)
  const elemGrades = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级']
  for (let g = 0; g < 6; g++) {
    const autumnYear = startYear + g
    const springYear = autumnYear + 1
    list.push({
      turn: turn++,
      stage: 'elementary',
      year: autumnYear,
      gradeLabel: `小学${elemGrades[g]}`,
      periodLabel: '上学期',
      isHoliday: false,
      maxAp: 3
    })
    const isGrade3End = g === 2
    const isGrade6End = g === 5
    list.push({
      turn: turn++,
      stage: 'elementary',
      year: springYear,
      gradeLabel: `小学${elemGrades[g]}`,
      periodLabel: isGrade6End ? '毕业季' : '下学期',
      isHoliday: false,
      maxAp: 3,
      examId: isGrade3End ? 'elem_g3' : isGrade6End ? 'elem_placement' : undefined,
      examTitle: isGrade3End
        ? '三年级质量抽测'
        : isGrade6End
          ? '小升初分班考'
          : undefined,
      examType: isGrade3End ? 'regular' : isGrade6End ? 'placement' : undefined
    })
  }

  // 2. 初中 初一至初三 (24 回合: 每年8回合)
  const midGrades = ['初一', '初二', '初三']
  const midPeriods: Array<{
    label: string
    holiday: boolean
    ap: number
    yearOffset: number
    exam?: { title: string; type: TurnInfo['examType'] }
  }> = [
    { label: '9月开学适应', holiday: false, ap: 4, yearOffset: 0 },
    {
      label: '11月期中阶段',
      holiday: false,
      ap: 4,
      yearOffset: 0,
      exam: { title: '期中联考', type: 'regular' }
    },
    {
      label: '1月期末冲刺',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '上学期期末统考', type: 'regular' }
    },
    { label: '2月寒假调整', holiday: true, ap: 3, yearOffset: 1 },
    { label: '3月春学启程', holiday: false, ap: 4, yearOffset: 1 },
    {
      label: '5月期中阶段',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '下学期期中检测', type: 'regular' }
    },
    {
      label: '6月期末考核',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '下学期期末统考', type: 'regular' }
    },
    { label: '8月暑假蓄力', holiday: true, ap: 3, yearOffset: 1 }
  ]

  for (let g = 0; g < 3; g++) {
    const baseYear = startYear + 6 + g
    for (let p = 0; p < midPeriods.length; p++) {
      const spec = midPeriods[p]
      const currentTurn = turn++
      let examTitle = spec.exam ? `${midGrades[g]}${spec.exam.title}` : undefined
      let examType = spec.exam?.type
      let examId = spec.exam ? `mid_${g + 1}_${p + 1}` : undefined

      // 初二下6月为地生小中考
      if (g === 1 && p === 6) {
        examTitle = '初二地生小中考'
        examType = 'bioGeo'
        examId = 'mid_biogeo'
      }
      // 初三特殊节点
      if (g === 2 && p === 5) {
        examTitle = '初三体育中考暨一模'
        examType = 'mock'
        examId = 'mid_mock1'
      }
      if (g === 2 && p === 6) {
        examTitle = '初三中考二模'
        examType = 'mock'
        examId = 'mid_mock2'
      }
      if (g === 2 && p === 7) {
        examTitle = `${baseYear + 1}年统一中考`
        examType = 'zhongkao'
        examId = 'zhongkao'
      }

      list.push({
        turn: currentTurn,
        stage: 'middle',
        year: baseYear + spec.yearOffset,
        gradeLabel: midGrades[g],
        periodLabel: g === 2 && p === 7 ? '6月中考决战' : spec.label,
        isHoliday: g === 2 && p === 7 ? false : spec.holiday,
        maxAp: g === 2 && p === 7 ? 4 : spec.ap,
        examId,
        examTitle,
        examType
      })
    }
  }

  // 3. 高中 高一至高三 (42 回合: 每年14回合)
  const highGrades = ['高一', '高二', '高三']
  const highPeriods: Array<{
    label: string
    holiday: boolean
    ap: number
    yearOffset: number
    exam?: { title: string; type: TurnInfo['examType'] }
  }> = [
    { label: '9月新学期', holiday: false, ap: 4, yearOffset: 0 },
    { label: '10月月度推进', holiday: false, ap: 4, yearOffset: 0 },
    { label: '11月期中备考', holiday: false, ap: 4, yearOffset: 0 },
    {
      label: '11月期中联考',
      holiday: false,
      ap: 4,
      yearOffset: 0,
      exam: { title: '上学期期中联考', type: 'regular' }
    },
    { label: '12月专题突破', holiday: false, ap: 4, yearOffset: 0 },
    { label: '1月期末复习', holiday: false, ap: 4, yearOffset: 1 },
    {
      label: '1月期末统考',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '上学期期末统考', type: 'regular' }
    },
    { label: '2月寒假自习', holiday: true, ap: 3, yearOffset: 1 },
    { label: '3月春季返校', holiday: false, ap: 4, yearOffset: 1 },
    { label: '4月期中推进', holiday: false, ap: 4, yearOffset: 1 },
    {
      label: '4月期中联考',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '下学期期中联考', type: 'regular' }
    },
    { label: '5月强化刷题', holiday: false, ap: 4, yearOffset: 1 },
    {
      label: '6月期末检测',
      holiday: false,
      ap: 4,
      yearOffset: 1,
      exam: { title: '下学期期末联考', type: 'regular' }
    },
    { label: '7-8月暑期集训', holiday: true, ap: 3, yearOffset: 1 }
  ]

  for (let g = 0; g < 3; g++) {
    const baseYear = startYear + 9 + g
    for (let p = 0; p < highPeriods.length; p++) {
      const spec = highPeriods[p]
      const currentTurn = turn++
      let periodLabel = spec.label
      let isHoliday = spec.holiday
      let maxAp = spec.ap
      let examId = spec.exam ? `high_${g + 1}_${p + 1}` : undefined
      let examTitle = spec.exam ? `${highGrades[g]}${spec.exam.title}` : undefined
      let examType = spec.exam?.type
      let triggersSubjectSelect = false

      if (g === 0 && p === 0) {
        periodLabel = '9月军训与入学'
      }
      if (g === 0 && p === 6) {
        triggersSubjectSelect = true
        examTitle = '高一选科分班考'
      }

      if (g === 2) {
        // 高三冲刺节奏调整
        if (p === 3) {
          examTitle = '高三一模前诊断考'
          examType = 'mock'
        } else if (p === 6) {
          examTitle = '高三全市一模'
          examType = 'mock'
          examId = 'high_mock1'
        } else if (p === 8) {
          periodLabel = '3月百日誓师'
        } else if (p === 10) {
          examTitle = '高三全市二模'
          examType = 'mock'
          examId = 'high_mock2'
        } else if (p === 12) {
          examTitle = '高三考前押题三模'
          examType = 'mock'
          examId = 'high_mock3'
        } else if (p === 13) {
          periodLabel = '6月高考决胜'
          isHoliday = false
          maxAp = 4
          examId = 'gaokao'
          examTitle = `${baseYear + 1}年全国高考`
          examType = 'gaokao'
        }
      }

      list.push({
        turn: currentTurn,
        stage: 'high',
        year: baseYear + spec.yearOffset,
        gradeLabel: highGrades[g],
        periodLabel,
        isHoliday,
        maxAp,
        examId,
        examTitle,
        examType,
        triggersSubjectSelect
      })
    }
  }

  return list
}

export function getActiveSubjectsForTurn(
  turn: number,
  selection: SubjectSelection
): SubjectId[] {
  if (turn <= 12) {
    return ['chinese', 'math', 'english', 'general']
  }
  if (turn <= 20) {
    return [
      'chinese',
      'math',
      'english',
      'politics',
      'history',
      'geography',
      'biology'
    ]
  }
  if (turn <= 28) {
    return [
      'chinese',
      'math',
      'english',
      'physics',
      'politics',
      'history',
      'geography',
      'biology'
    ]
  }
  if (turn <= 36) {
    return [
      'chinese',
      'math',
      'english',
      'physics',
      'chemistry',
      'politics',
      'history',
      'pe'
    ]
  }
  if (turn <= 43) {
    return [
      'chinese',
      'math',
      'english',
      'physics',
      'history',
      'chemistry',
      'biology',
      'politics',
      'geography'
    ]
  }
  const primary: PrimaryChoice = selection.primary ?? 'physics'
  const electives: ElectiveChoice[] =
    selection.electives.length === 2
      ? selection.electives
      : ['chemistry', 'biology']
  return ['chinese', 'math', 'english', primary, ...electives]
}

export interface ComboMeta {
  code: string
  nickname: string
  coveragePct: number
  competitionLevel: string
  advice: string
}

export function getSubjectComboMeta(
  primary: PrimaryChoice,
  electives: ElectiveChoice[]
): ComboMeta {
  const sorted = [...electives].sort()
  const key = `${primary}:${sorted.join(',')}`
  const map: Record<string, ComboMeta> = {
    'physics:biology,chemistry': {
      code: '物化生',
      nickname: '传统纯理王牌',
      coveragePct: 96.5,
      competitionLevel: '极高（学霸扎堆）',
      advice: '几乎覆盖全部理工农医专业，但化学与物理压轴竞争烈度最高。'
    },
    'physics:chemistry,politics': {
      code: '物化政',
      nickname: '硬核全能组合',
      coveragePct: 96.0,
      competitionLevel: '高',
      advice: '兼顾理工与军警/法学/强基需求，思维跨度大，非常考验时间管理。'
    },
    'physics:chemistry,geography': {
      code: '物化地',
      nickname: '理科实用首选',
      coveragePct: 95.8,
      competitionLevel: '较高',
      advice: '保有物化全覆盖门槛，地理相对好上手，性价比极高。'
    },
    'physics:biology,geography': {
      code: '物生地',
      nickname: '轻负理科向',
      coveragePct: 58.2,
      competitionLevel: '中等',
      advice: '避开化学赋分内卷，但2024+新要求下多数热门工科/医学限“物化必选”。'
    },
    'physics:biology,politics': {
      code: '物生政',
      nickname: '偏背诵理科向',
      coveragePct: 57.5,
      competitionLevel: '中等',
      advice: '能兼顾部分管理/政法方向，但无法报考需物化捆绑的硬核工科。'
    },
    'physics:geography,politics': {
      code: '物政地',
      nickname: '跨界奇兵',
      coveragePct: 56.8,
      competitionLevel: '中偏低',
      advice: '适合物理不错但不想碰化生的同学，经管社科选择余地较大。'
    },
    'history:geography,politics': {
      code: '史政地',
      nickname: '传统纯文经典',
      coveragePct: 52.4,
      competitionLevel: '中等',
      advice: '记忆与逻辑体系高度统一，法学、汉语言、新闻、公管与师范最稳路径。'
    },
    'history:biology,politics': {
      code: '史政生',
      nickname: '文理微混',
      coveragePct: 51.8,
      competitionLevel: '中等',
      advice: '以文科为主辅以生物背诵拿赋分，适合对记忆敏感的同学。'
    },
    'history:biology,geography': {
      code: '史地生',
      nickname: '人文自然组合',
      coveragePct: 50.6,
      competitionLevel: '中偏低',
      advice: '地理生物同属自然科学偏记忆模块，赋分较友好，专业偏人文与地理科学。'
    },
    'history:chemistry,politics': {
      code: '史化政',
      nickname: '冷门混搭',
      coveragePct: 51.2,
      competitionLevel: '偏低',
      advice: '仅少数中西医/化工管理等专业看重，化学竞争需警惕。'
    },
    'history:chemistry,geography': {
      code: '史化地',
      nickname: '冷门偏理文',
      coveragePct: 50.9,
      competitionLevel: '偏低',
      advice: '学习路径割裂，适合化学单科优势明显的历史类考生。'
    },
    'history:biology,chemistry': {
      code: '史化生',
      nickname: '非典型组合',
      coveragePct: 51.0,
      competitionLevel: '偏低',
      advice: '没选物理仍受限于理工门槛，仅少数偏生物医药或文科专业可选。'
    }
  }
  return (
    map[key] ?? {
      code: '自定义组合',
      nickname: '个性选科',
      coveragePct: 60.0,
      competitionLevel: '中等',
      advice: '根据个人优势学科灵活应对赋分。'
    }
  )
}

export function getStageOrder(stage: StageId): number {
  return stage === 'elementary' ? 0 : stage === 'middle' ? 1 : 2
}
