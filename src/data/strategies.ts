import type { StageId, StrategyCard } from '../types/game'

export const STRATEGY_SLOT_LIMITS: Record<StageId, number> = {
  elementary: 2,
  middle: 3,
  high: 4
}

export const STRATEGY_CARDS: StrategyCard[] = [
  {
    id: 'mistake_book',
    name: '错题本复盘',
    archetype: 'solid',
    minStage: 'elementary',
    tagline: '好记性不如烂笔头',
    effectSummary: '真实效率 +8%；未复习学科遗忘速度 -40%',
    highlight: 'core'
  },
  {
    id: 'morning_read',
    name: '早读晚练',
    archetype: 'solid',
    minStage: 'elementary',
    tagline: '晨读是校园的节奏器',
    effectSummary: '语/英效率 +12%；每次学习体力多耗 2',
    highlight: undefined
  },
  {
    id: 'regular_sleep',
    name: '规律作息',
    archetype: 'solid',
    minStage: 'elementary',
    tagline: '十一点前必须合眼',
    effectSummary: '回合回 +10 体力、降 4 压力（互斥熬夜）',
    conflictsWith: ['night_owl'],
    highlight: 'core'
  },
  {
    id: 'pomodoro',
    name: '番茄钟自习',
    archetype: 'digital',
    minStage: 'middle',
    tagline: '25 分钟专注，5 分钟远眺',
    effectSummary: '自律 ≥ 45 时效率 +10%，学习心情 +2'
  },
  {
    id: 'bilibili_course',
    name: 'B站名师网课',
    archetype: 'digital',
    minStage: 'middle',
    tagline: '弹幕里全都是同路人',
    effectSummary: '弱科（<60）收益 +16%，信息素养 +1'
  },
  {
    id: 'tablet_notes',
    name: '平板笔记',
    archetype: 'digital',
    minStage: 'middle',
    tagline: '图层分层，一键导出复习卡',
    effectSummary: '全科效率 +10%，降低跨回合遗忘 -25%',
    requiresFlag: 'gear_tablet_pen'
  },
  {
    id: 'ai_deep_dive',
    name: 'AI 深度拆题',
    archetype: 'ai',
    minStage: 'middle',
    tagline: '把大模型当私教，别被忽悠',
    effectSummary: '自律≥55且信息≥45：效率 +18% 智力 +1；否则水分 +4.5',
    highlight: 'ai'
  },
  {
    id: 'photo_search',
    name: '拍照搜题',
    archetype: 'ai',
    minStage: 'middle',
    tagline: '作业全对、心里发虚',
    effectSummary: '省体力压力，但真实收益 -35% 且水分 +7',
    highlight: 'warning'
  },
  {
    id: 'night_owl',
    name: '熬夜狂人',
    archetype: 'sprint',
    minStage: 'middle',
    tagline: '凌晨一点的台灯最懂我',
    effectSummary: '效率 +16%，但学习压力 +7、体魄 -4（互斥早睡）',
    conflictsWith: ['regular_sleep'],
    highlight: 'warning'
  },
  {
    id: 'sea_of_problems',
    name: '题海战术',
    archetype: 'sprint',
    minStage: 'high',
    tagline: '五三、必刷题轮番上阵',
    effectSummary: '数/物/化效率 +15%，学习压力 +5'
  },
  {
    id: 'olympiad_camp',
    name: '学科竞赛班',
    archetype: 'sprint',
    minStage: 'middle',
    tagline: '压轴题与强基的入场券',
    effectSummary: '理科学习获竞赛积分与智力 +2',
    highlight: 'core'
  },
  {
    id: 'study_buddy',
    name: '搭子互助',
    archetype: 'social',
    minStage: 'elementary',
    tagline: '互相抽背比拼错题本',
    effectSummary: '效率 +10%，压力 -3，最高好感同伴 +1',
    requiresAnyAffinity: 35
  }
]

export const STRATEGY_MAP: Record<string, StrategyCard> = Object.fromEntries(
  STRATEGY_CARDS.map((c) => [c.id, c])
)
