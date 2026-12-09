import { CLASSMATE_MAP, CLASSMATES } from '../data/characters'
import { BOOK_THEME_BONUSES, BOOKS } from '../data/booksAndKeepsakes'
import {
  ACH_INCENTIVES,
  ACH_TITLES,
  ATTR_THRESHOLDS,
  EXP_THRESHOLDS,
  LOVER_CAPACITY_COST,
  RELATION_TIERS,
  SOCIAL_COST_TABLE,
  STUDY_MOTIVATION_COST,
  type RelationTierDef
} from '../data/studentAgeRules'
import type {
  CoreAttrId,
  GameState,
  RelationMode,
  StageId
} from '../types/game'
import { getMetaProfile } from './saveManager'

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10
}

/** 0..11 级三维判定（1:1 对齐 AchIncreaseCfg） */
export function getAttrLevel(val: number): number {
  let lv = 0
  for (const th of ATTR_THRESHOLDS) {
    if (val >= th) lv += 1
    else break
  }
  return lv
}

export function getNextAttrThreshold(val: number): number | null {
  for (const th of ATTR_THRESHOLDS) {
    if (val < th) return th
  }
  return null
}

/** 0..10 级阅历判定（1:1 对齐 PersonalityLevelCfg） */
export function getExpLevel(val: number): number {
  let lv = 0
  for (const th of EXP_THRESHOLDS) {
    if (val >= th) lv += 1
    else break
  }
  return lv
}

/** 0..10 阶成就称号（1:1 对齐 AchRankCfg） */
export function getAchRankIndex(val: number): number {
  let rank = 0
  for (const item of ACH_TITLES) {
    if (val >= item.threshold) rank += 1
    else break
  }
  return rank
}

export function getAchTitleLabel(val: number): string {
  const idx = getAchRankIndex(val)
  if (idx <= 0) return '新生萌芽'
  return ACH_TITLES[idx - 1].title
}

/** 关系阶梯判定（熟人0 / 朋友30 / 好友80 / 密友150 / 挚友250 / 至交400 + 恋人） */
export function getRelationTier(
  favor: number,
  mode?: RelationMode
): RelationTierDef {
  if (mode === 'romance') {
    return {
      id: 'lover',
      label: '恋人',
      minFavor: 150,
      capacityCost: LOVER_CAPACITY_COST,
      passivePerk: '占用 5 容量 · 开启亲密度与专属约会'
    }
  }
  let matched = RELATION_TIERS[0]
  for (const tier of RELATION_TIERS) {
    if (favor >= tier.minFavor) {
      matched = tier
    } else {
      break
    }
  }
  return matched
}

/** 社交容量 = 5 + max(0, 情商Lv-5)*5 + 额外 - Sum(关系占用) */
export function getSocialCapacity(state: GameState): {
  total: number
  used: number
  remaining: number
} {
  const eqLv = getAttrLevel(state.stats.eq)
  let total = 5 + Math.max(0, eqLv - 5) * 5
  if (state.worldview === 'companion') total += 5
  if (state.explorePerks.includes('exp_social_master')) total += 8

  let used = 0
  for (const cm of CLASSMATES) {
    const cs = state.classmates[cm.id]
    if (!cs || !cs.met) continue
    used += getRelationTier(cs.affinity, cs.relationMode).capacityCost
  }
  return { total, used, remaining: total - used }
}

export function getMaxFollowedCount(state: Pick<GameState, 'worldview'>): number {
  return state.worldview === 'companion' ? 5 : 4
}

export function getFollowedCount(state: GameState): number {
  return Object.values(state.classmates).filter((c) => c.met && c.followed).length
}

/** 同回合连续找同一同学互动的热情消耗 */
export function getSocialEnthusiasmCost(countThisTurn: number): number {
  const idx = Math.max(0, Math.min(SOCIAL_COST_TABLE.length - 1, countThisTurn))
  return SOCIAL_COST_TABLE[idx]
}

/** 主动学习按学段与本回合学习次数的递增动力消耗 */
export function getStudyMotivationCost(stage: StageId, studyCountThisTurn: number): number {
  const arr = STUDY_MOTIVATION_COST[stage]
  const idx = Math.max(0, Math.min(arr.length - 1, studyCountThisTurn))
  return arr[idx]
}

/** 判断已完成的读书主题加成 */
export function hasCompletedBookTheme(
  state: GameState,
  theme: keyof typeof BOOK_THEME_BONUSES
): boolean {
  const progress = state.bookProgress ?? {}
  const doneCount = BOOKS.filter(
    (b) => b.theme === theme && (progress[b.id] ?? 0) >= b.totalChapters
  ).length
  return doneCount >= BOOK_THEME_BONUSES[theme].needCount
}

export type MultiplierTarget =
  | 'logic'
  | 'eq'
  | 'health'
  | 'favor'
  | 'trust'
  | 'experience'
  | 'motivation'
  | 'achievement'
  | 'money'

/**
 * 全加算属性获取倍率公式（1:1 对齐 Role.GetRealAddValue & GetAttrMulValue）
 */
export function getAttrGainMultiplier(
  state: GameState,
  target: MultiplierTarget,
  isPassive = false
): number {
  let mul = 1.0
  const incs = state.achIncentives ?? []
  const perks = state.explorePerks ?? []
  const ks = state.keepsakes ?? []
  const isSingle = !Object.values(state.classmates).some((c) => c.relationMode === 'romance')
  const tendencyAmp = perks.includes('exp_tendency_amp') ? 0.2 : 0.1

  // 1. 难度加成（剧情模式三维/成就/阅历/动力 +50%）
  if (
    state.difficulty === 'story' &&
    ['logic', 'eq', 'health', 'experience', 'achievement', 'motivation'].includes(target)
  ) {
    mul += 0.5
  }

  // 2. 心情正向收益：每 10 点心情 +1% 三维获取率
  if (target === 'logic' || target === 'eq' || target === 'health') {
    mul += Math.floor(Math.max(0, state.vitals.mood) / 10) * 0.01
  }

  // 3. 六维性格 100 档被动
  if (target === 'trust' && state.tendencies.upright >= 100) mul += tendencyAmp
  if (target === 'experience' && state.tendencies.rebel >= 100) mul += tendencyAmp
  if (target === 'money' && isPassive && state.tendencies.greed >= 100) mul += tendencyAmp
  if (target === 'eq' && state.tendencies.tact >= 100) mul += tendencyAmp
  if (target === 'logic' && state.tendencies.calm >= 100) mul += tendencyAmp
  if (target === 'health' && state.tendencies.brave >= 100) mul += tendencyAmp

  // 4. 人格倾向（强化效果：每 3 级阅历视作可强化一次，保底给予明确方向特性）
  const expLv = getExpLevel(state.experience)
  const axeTier = expLv >= 5 ? 2 : expLv >= 1 ? 1 : 0
  if (axeTier > 0) {
    if (target === 'experience' && state.personalityAxes.mindset === 'open') {
      mul += 0.12 * axeTier
    }
    if (target === 'money' && isPassive && state.personalityAxes.mindset === 'pragmatic') {
      mul += 0.12 * axeTier
    }
    if (target === 'eq' && state.personalityAxes.judgment === 'emotional') {
      mul += 0.08 * axeTier
    }
    if (target === 'logic' && state.personalityAxes.judgment === 'rational') {
      mul += 0.08 * axeTier
    }
  }

  // 5. 心态模式（mood_shift 机制）
  if (state.personalityMechanism === 'mood_shift') {
    if (target === 'logic' && state.activeMoodMode === 'focus') mul += 0.15
    if (target === 'health' && state.activeMoodMode === 'angry') mul += 0.15
  }

  // 6. 成就激励
  if (incs.includes('inc_hardcore') && target === 'logic') mul += 0.12
  if (incs.includes('inc_reader') && target === 'experience') mul += 0.12
  if (incs.includes('inc_icebreaker') && target === 'favor') mul += 0.15
  if (incs.includes('inc_iron') && target === 'health') mul += 0.15
  if (
    incs.includes('inc_solo') &&
    isSingle &&
    (target === 'logic' || target === 'eq' || target === 'health')
  ) {
    mul += 0.12
  }
  if (incs.includes('inc_limit_break') && state.limitBreakStat === target) {
    mul += 0.1
  }

  // 7. 价值观 & 探索点树 & 书籍主题 & 珍视物 & 人生观
  if (target === 'favor' && (state.values ?? []).includes('val_empathy')) mul += 0.08
  if (target === 'trust' && (state.values ?? []).includes('val_sincere')) mul += 0.1
  if (target === 'experience' && (state.values ?? []).includes('val_curious')) mul += 0.1
  if (target === 'favor' && perks.includes('exp_warm')) mul += 0.1
  if (
    isSingle &&
    perks.includes('exp_vow_single') &&
    (target === 'logic' || target === 'health')
  ) {
    mul += 0.2
  }

  if (target === 'logic' && hasCompletedBookTheme(state, 'science')) mul += 0.1
  if (target === 'eq' && hasCompletedBookTheme(state, 'literature')) mul += 0.1
  if (target === 'experience' && hasCompletedBookTheme(state, 'humanities')) mul += 0.1
  if (target === 'health' && hasCompletedBookTheme(state, 'sport')) mul += 0.1

  if (target === 'logic' && ks.includes('ks_letter_2030')) mul += 0.05
  if (target === 'trust' && ks.includes('ks_family_photo')) mul += 0.1

  if (
    state.worldview === 'companion' &&
    target === 'favor'
  ) {
    mul += 0.04 * Math.max(1, state.worldviewLevel)
  }
  if (
    state.worldview === 'free' &&
    state.vitals.mood >= 120 &&
    (target === 'logic' || target === 'eq' || target === 'health')
  ) {
    mul += 0.1 + 0.02 * Math.max(0, state.worldviewLevel - 1)
  }
  if (
    (target === 'logic' || target === 'eq' || target === 'health') &&
    (state.highSchoolStrategies ?? []).includes('hs_all_round')
  ) {
    mul += 0.1
  }

  return Math.max(0.25, mul)
}

export function getRealAddValue(
  state: GameState,
  target: MultiplierTarget,
  baseDelta: number,
  isPassive = false
): number {
  if (baseDelta <= 0) return baseDelta
  const mul = getAttrGainMultiplier(state, target, isPassive)
  return round1(baseDelta * mul)
}

/** 限制三维上限（常规 1300 / 突破极限 1600 + 突破后另两维受突破维当前值封顶） */
export function clamp3DStat(
  state: GameState,
  attr: CoreAttrId,
  newValue: number
): number {
  const lb = state.limitBreakStat
  let maxCap = lb === attr ? 1600 : 1300
  if (lb && lb !== attr) {
    const lbVal =
      lb === 'logic'
        ? state.stats.logic
        : lb === 'eq'
          ? state.stats.eq
          : state.vitals.health
    if (lbVal >= 1300) {
      maxCap = Math.min(1300, Math.floor(lbVal))
    }
  }
  return round1(clamp(newValue, 0, maxCap))
}

/** 精力上限与回复（1:1 对齐体魄 Lv6+ 每级 +20 回复上限） */
export function getEnergyRecoveryCap(state: Pick<GameState, 'vitals' | 'keepsakes'>): number {
  const healthLv = getAttrLevel(state.vitals.health)
  const ks = state.keepsakes ?? []
  let cap = 100 + Math.max(0, healthLv - 5) * 20
  if (ks.includes('ks_old_watch')) cap += 10
  if (ks.includes('ks_wristband_ran')) cap += 8
  return cap
}

export function getEnergyCarryCap(
  state: Pick<GameState, 'achIncentives'>
): number {
  const meta = getMetaProfile()
  let carry = 10
  if ((state.achIncentives ?? []).includes('inc_earlybird')) carry += 12
  if (meta.unlockedShopIds.includes('shop_carry_energy')) carry += 10
  return carry
}

export function getTurnEnergyRecoveryStudentAge(
  state: GameState,
  isHoliday: boolean
): number {
  const healthLv = getAttrLevel(state.vitals.health)
  const cap = getEnergyRecoveryCap(state)
  let rec = 54 + (state.talents?.energy_rec ?? 0) * 4 + healthLv * 5
  if (isHoliday) rec += 16
  if (state.equippedStrategies.includes('regular_sleep')) rec += 8
  if ((state.achIncentives ?? []).includes('inc_earlybird')) rec += 8
  rec += (state.negotiationLevels?.sleep ?? 0) * 6
  if ((state.keepsakes ?? []).includes('ks_wristband_ran')) rec += 5
  if ((state.keepsakes ?? []).includes('ks_family_photo')) rec += 5
  return Math.min(cap, Math.round(rec))
}

/** 对数表白成功率公式（硬上限 90%） */
export function getVindicateSuccessRate(
  state: GameState,
  classmateId: string
): number {
  const def = CLASSMATE_MAP[classmateId]
  const cs = state.classmates[classmateId]
  if (!def || !def.canRomance || !cs) return 0
  if (cs.relationMode === 'romance') return 1

  const attrVal =
    def.vindicateAttr === 'logic'
      ? state.stats.logic
      : def.vindicateAttr === 'eq'
        ? state.stats.eq
        : state.vitals.health

  const raw =
    def.vindicateA0 * Math.log2(0.01 * Math.max(0, attrVal) + 1) +
    def.vindicateF0 * Math.log2(0.01 * Math.max(0, cs.affinity) + 1) +
    (cs.vindicateStoryBonus ?? 0)

  return Math.max(0, Math.min(0.9, Math.round(raw * 1000) / 1000))
}

export function getVindicateCost(rate: number): { mood: number; trust: number } {
  return {
    mood: Math.max(0, Math.round(100 * (1 - rate))),
    trust: Math.max(0, Math.round(50 * (1 - rate)))
  }
}

/** 挚友特性生效倍率（0 = 未达标；支持 敏锐 价值观提前激活 & 陪伴人生观亲密加成） */
export function getTraitEffectiveness(
  state: GameState,
  classmateId: string
): number {
  const cs = state.classmates[classmateId]
  if (!cs || !cs.met) return 0
  const hasInsightVal = (state.values ?? []).includes('val_insight')
  const meta = getMetaProfile()
  const shopBoost =
    (classmateId === 'lin_zhixia' && meta.unlockedShopIds.includes('shop_lin_trait')) ||
    (classmateId === 'su_wanqing' && meta.unlockedShopIds.includes('shop_su_trait'))

  let base = 0
  if (cs.affinity >= 400) base = 1.2
  else if (cs.affinity >= 250 || cs.relationMode === 'bestie' || cs.relationMode === 'romance') base = 1.0
  else if (cs.affinity >= 150 && (hasInsightVal || shopBoost)) base = 0.7
  else if (cs.affinity >= 80 && shopBoost) base = 0.45

  if (base === 0) return 0
  if (cs.relationMode === 'romance') {
    const intimacy = cs.intimacy ?? 40
    base += 0.25 + (state.worldview === 'companion' ? intimacy * 0.002 : intimacy * 0.001)
  }
  return round1(base)
}

/** 回合学习压力（初二起逐步显现，高三冲刺显著消耗心情） */
export function getStudyPressureForTurn(
  state: Pick<GameState, 'difficulty' | 'worldview' | 'explorePerks' | 'highSchoolStrategies' | 'ownedGear'>,
  turn: number
): number {
  let raw = 0
  if (turn <= 20) {
    raw = 0
  } else if (turn <= 36) {
    raw = 3 + Math.round(((turn - 20) / 16) * 9) // 3..12
  } else {
    raw = 12 + Math.round(((turn - 36) / 42) * 18) // 12..30
  }

  if (state.difficulty === 'story') raw = Math.round(raw * 0.5)
  if (state.difficulty === 'hardcore') raw = Math.round(raw * 1.2)
  if (state.worldview === 'progress') raw = Math.round(raw * 1.15)

  let reduction = 1.0
  if (state.ownedGear.includes('gear_anc_earphone')) reduction -= 0.2
  if ((state.explorePerks ?? []).includes('exp_focus_mind')) reduction -= 0.25
  if ((state.highSchoolStrategies ?? []).includes('hs_mind_shield')) reduction -= 0.15
  if (state.worldview === 'free') reduction -= 0.15

  return Math.max(0, Math.round(raw * Math.max(0.35, reduction)))
}
