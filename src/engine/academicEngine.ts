import {
  ALL_SUBJECT_IDS,
  SUBJECT_META,
  buildCalendar,
  getActiveSubjectsForTurn
} from '../data/phases'
import {
  ACH_TITLES,
  SCORE_FORMULA_PARAMS,
  STUDY_RANK_TIERS,
  type StudyRankTierDef
} from '../data/studentAgeRules'
import type {
  ElectiveChoice,
  ExamRecord,
  ExamStrategyId,
  ExamSubjectScore,
  GameState,
  SchoolTier,
  StageId,
  StatusEffect,
  SubjectId
} from '../types/game'
import {
  clamp,
  getAttrLevel,
  getEnergyCarryCap,
  getEnergyRecoveryCap,
  getRealAddValue,
  getTraitEffectiveness,
  getTurnEnergyRecoveryStudentAge,
  round1
} from './studentAgeEngine'

export { clamp, round1 }

export function getMaxEnergy(
  state: Pick<GameState, 'vitals' | 'keepsakes'>
): number {
  return getEnergyRecoveryCap(state)
}

export function getTurnEnergyRecovery(
  state: GameState,
  isHoliday: boolean
): number {
  return getTurnEnergyRecoveryStudentAge(state, isHoliday)
}

export function getEnergyCarryoverMax(state: Pick<GameState, 'achIncentives'>): number {
  return getEnergyCarryCap(state)
}

export function getTotalInflated(state: GameState): number {
  return round1(
    ALL_SUBJECT_IDS.reduce((acc, id) => acc + state.subjects[id].inflated, 0)
  )
}

/** 回合教学基准 Xt(turn) */
export function getTeachingBenchmarkXt(turn: number): number {
  if (turn <= 12) {
    return round1(6.0 + (turn - 1) * 0.42) // Turn1=6.0, Turn12=10.62
  }
  if (turn <= 36) {
    return round1(10.62 + (turn - 12) * 0.40) // Turn13=11.02, Turn36=20.22
  }
  return round1(20.22 + (turn - 36) * 0.37) // Turn37=20.59, Turn78=35.76
}

export function getFullScoreForStage(
  subjectId: SubjectId,
  stage: StageId,
  examType = 'regular'
): number {
  const meta = SUBJECT_META[subjectId]
  if (stage === 'elementary') return meta.fullScoreElementary
  if (stage === 'middle') {
    if (examType === 'bioGeo' && (subjectId === 'biology' || subjectId === 'geography')) {
      return 50
    }
    return meta.fullScoreMiddle
  }
  return meta.fullScoreHigh
}

/**
 * 1:1 复刻《学生时代》双分支对数平时分公式
 * x = progress + reviewBonus - Xt
 * score = floor(clamp(v0 + v1 * log10(v2*x + v4) / log10(v3 + v5), 0, stageMax)) * (fullScore / stageMax)
 */
export function estimateSubjectScore(
  state: GameState,
  subjectId: SubjectId,
  stageOverride?: StageId,
  examType = 'regular',
  turnOverride?: number
): number {
  const calendar = buildCalendar(state.birthYear)
  const effectiveTurn = turnOverride ?? state.turn
  const stage: StageId = stageOverride ?? calendar[effectiveTurn - 1]?.stage ?? 'elementary'
  const fullScore = getFullScoreForStage(subjectId, stage, examType)
  const stageBaseMax = stage === 'elementary' ? 100 : stage === 'middle' ? 120 : 150

  const sub = state.subjects[subjectId]
  const xt = getTeachingBenchmarkXt(effectiveTurn)
  const x = (sub.progress ?? 0) + (sub.reviewBonus ?? 0) - xt

  const params = SCORE_FORMULA_PARAMS[stage]
  const [v0, v1, v2, v3, v4, v5] = x >= 0 ? params.pos : params.neg
  const inner = Math.max(0.05, v2 * x + v4)
  const denom = Math.log10(Math.max(1.1, v3 + v5))
  const baseScore = v0 + v1 * (Math.log10(inner) / denom)
  const scaledToFull = clamp(baseScore * (fullScore / stageBaseMax), 0, fullScore)
  return Math.floor(scaledToFull)
}

/** 将所有在修/备用学科 mastery(0..100%) 与对数平时分同步 */
export function syncSubjectMasteryFromProgress(state: GameState): void {
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  for (const sid of ALL_SUBJECT_IDS) {
    const full = getFullScoreForStage(sid, stage, 'regular')
    const est = estimateSubjectScore(state, sid, stage, 'regular')
    const sub = state.subjects[sid]
    sub.mastery = round1(clamp((est / Math.max(1, full)) * 100, 0, 100))
    sub.peakMastery = Math.max(sub.peakMastery, sub.mastery)
  }
}

export function getStudyRankTier(state: GameState): StudyRankTierDef {
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  let totalEst = 0
  let totalFull = 0
  for (const sid of active) {
    totalEst += estimateSubjectScore(state, sid, stage, 'regular')
    totalFull += getFullScoreForStage(sid, stage, 'regular')
  }
  const ratio = totalFull > 0 ? totalEst / totalFull : 0.5
  let tier = STUDY_RANK_TIERS[0]
  for (const t of STUDY_RANK_TIERS) {
    if (ratio >= t.minRatio) tier = t
  }
  return tier
}

export function computeStatusEffects(state: GameState): StatusEffect[] {
  const list: StatusEffect[] = []

  if (state.vitals.mood >= 90 && state.vitals.stress <= 38) {
    list.push({
      id: 'flow_state',
      name: '心流专注',
      type: 'buff',
      desc: '高心情且压力可控：学习进度 +10%，考场发挥 +3%',
      effMod: 0.1,
      examMod: 0.03
    })
  }

  if (state.vitals.energy < 20) {
    list.push({
      id: 'sleep_deprived',
      name: '精力透支',
      type: 'debuff',
      desc: '精力低于 20：学习效率 -20%，考场发挥 -4%',
      effMod: -0.2,
      examMod: -0.04
    })
  }

  if (state.vitals.stress >= 72) {
    list.push({
      id: 'exam_anxiety',
      name: '高压紧绷',
      type: 'debuff',
      desc: '压力过高（≥72）：学习效率 -15%，临场发挥 -5%',
      effMod: -0.15,
      examMod: -0.05
    })
  }

  if (state.vitals.mood <= 25) {
    list.push({
      id: 'low_mood',
      name: '情绪低谷',
      type: 'debuff',
      desc: '心情过低（≤25）：学习效率 -15%，且难以应付高中压力扣减',
      effMod: -0.15,
      examMod: -0.02
    })
  }

  const totalInflated = getTotalInflated(state)
  if (totalInflated >= 15) {
    list.push({
      id: 'ai_illusion',
      name: 'AI 虚假自信警示',
      type: 'warn',
      desc: `累计虚高水分 ${totalInflated}：大考遇到变式题会大幅失分，建议“错题挤水分”或“AI 找茬”`,
      effMod: 0,
      examMod: -0.03
    })
  }

  return list
}

export interface MasteryTierInfo {
  level: number
  label: string
}

export function getMasteryTier(mastery: number): MasteryTierInfo {
  if (mastery >= 92) return { level: 5, label: '顶尖' }
  if (mastery >= 80) return { level: 4, label: '拔尖' }
  if (mastery >= 66) return { level: 3, label: '上游' }
  if (mastery >= 48) return { level: 2, label: '中游' }
  return { level: 1, label: '追赶' }
}

export function pickTurnHotSubjects(
  turn: number,
  activeSubjects: SubjectId[]
): SubjectId[] {
  if (activeSubjects.length === 0) return []
  const count = turn <= 12 ? 1 : Math.min(2, activeSubjects.length)
  const firstIdx = (turn * 7 + 1) % activeSubjects.length
  const picked: SubjectId[] = [activeSubjects[firstIdx]]
  if (count > 1) {
    const secondIdx = (firstIdx + 2) % activeSubjects.length
    if (secondIdx !== firstIdx) {
      picked.push(activeSubjects[secondIdx])
    }
  }
  return picked
}

export interface StudyGainResult {
  realDelta: number // progress XP added to subject.progress
  inflatedDelta: number
  stressDelta: number
  energyDelta: number
  moodDelta: number
  techDelta: number
  logicDelta: number // base 3D logic XP before multiplier
  competitionDelta: number
  isCrit: boolean
  triggeredCards: string[]
}

interface ComputedStudyContext {
  mult: number
  inflatedDelta: number
  stressDelta: number
  energyDelta: number
  moodDelta: number
  techDelta: number
  logicDelta: number
  competitionDelta: number
  triggeredCards: string[]
}

function buildStudyContext(
  state: GameState,
  subjectId: SubjectId
): ComputedStudyContext {
  const calendar = buildCalendar(state.birthYear)
  const stage: StageId = calendar[state.turn - 1]?.stage ?? 'elementary'

  const schoolBonusMap: Record<SchoolTier, number> = {
    top: 1.08,
    key: 1.04,
    normal: 1.0,
    underdog: 0.95
  }
  let mult = schoolBonusMap[state.schoolTier]

  // 方法论基础学习效率 (+2 每个 ~ +0.06 倍率)
  mult += (state.methodologies?.length ?? 0) * 0.05

  // 智力等级加成 (+2.5% 每级)
  mult += getAttrLevel(state.stats.logic) * 0.025

  // 动力与自律加成
  mult += ((state.motivation ?? 60) - 50) * 0.0018
  mult += (state.stats.discipline - 40) * 0.0015

  if (state.difficulty === 'story') mult += 0.25

  // 珍视物品加成
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_old_watch') && (subjectId === 'chinese' || subjectId === 'english')) {
    mult += 0.05
  }
  if (ks.includes('ks_red_notebook') && (subjectId === 'math' || subjectId === 'physics')) {
    mult += 0.05
  }
  if (ks.includes('ks_letter_2030')) mult += 0.06
  if (ks.includes('ks_threebody_mark')) mult += 0.04

  for (const st of computeStatusEffects(state)) {
    mult += st.effMod
  }
  if (state.ownedGear.includes('gear_bluebook')) mult += 0.06

  // 探索树 / 成就激励 / 人生观 / 高中策略点加成
  if ((state.explorePerks ?? []).includes('exp_habit')) mult += 0.08
  if ((state.achIncentives ?? []).includes('inc_hardcore')) mult += 0.1
  if (state.worldview === 'progress') mult += 0.12
  if ((state.highSchoolStrategies ?? []).includes('hs_deep_drill')) mult += 0.15

  // 同伴挚友特性（遵循 250+ 挚友阈值与陪伴/敏锐倍率）
  const luTrait = getTraitEffectiveness(state, 'lu_chenzhou')
  if (luTrait > 0 && ['math', 'physics', 'chemistry'].includes(subjectId)) {
    mult += 0.08 * luTrait
  }
  const suTrait = getTraitEffectiveness(state, 'su_wanqing')
  if (suTrait > 0) {
    mult += 0.04 * suTrait
  }

  let inflatedDelta = 0
  let stressDelta = stage === 'elementary' ? 2 : stage === 'middle' ? 4 : 5
  let energyDelta = 0
  let moodDelta = (state.methodologies ?? []).includes('meth_pomodoro') ? 1 : 0
  let techDelta = 0
  let logicDelta = 0
  let competitionDelta = 0
  const triggeredCards: string[] = []
  const equipped = state.equippedStrategies

  if (equipped.includes('mistake_book')) {
    mult += 0.08
    triggeredCards.push('错题本复盘')
  }
  if (
    equipped.includes('morning_read') &&
    (subjectId === 'chinese' || subjectId === 'english')
  ) {
    mult += 0.12
    energyDelta -= 1
    triggeredCards.push('早读晚练')
  }
  if (equipped.includes('pomodoro') && state.stats.discipline >= 45) {
    mult += 0.1
    moodDelta += 1.5
    triggeredCards.push('番茄钟自习')
  }
  if (
    equipped.includes('bilibili_course') &&
    state.subjects[subjectId].mastery < 60
  ) {
    mult += 0.15
    techDelta += 1
    triggeredCards.push('B站名师网课')
  }
  if (equipped.includes('tablet_notes')) {
    mult += 0.1
    triggeredCards.push('平板笔记')
  }
  if (equipped.includes('ai_deep_dive')) {
    triggeredCards.push('AI 深度拆题')
    if (state.stats.discipline >= 55 && state.stats.tech >= 45) {
      mult += 0.16
      logicDelta += 2
    } else {
      mult += 0.08
      inflatedDelta += 4.5
    }
  }
  if (equipped.includes('photo_search')) {
    triggeredCards.push('拍照搜题')
    mult -= 0.35
    energyDelta += 3
    stressDelta -= 3
    inflatedDelta += 7
  }
  if (equipped.includes('night_owl')) {
    triggeredCards.push('熬夜狂人')
    mult += 0.15
    stressDelta += 5
  }
  if (
    equipped.includes('sea_of_problems') &&
    ['math', 'physics', 'chemistry'].includes(subjectId)
  ) {
    triggeredCards.push('题海战术')
    mult += 0.14
    stressDelta += 4
  }
  if (
    equipped.includes('olympiad_camp') &&
    ['math', 'physics', 'chemistry'].includes(subjectId)
  ) {
    triggeredCards.push('学科竞赛班')
    logicDelta += 3
    competitionDelta += 3
  }
  if (equipped.includes('study_buddy')) {
    const anyFriend = Object.values(state.classmates).some(
      (c) => c.met && c.affinity >= 80
    )
    if (anyFriend) {
      triggeredCards.push('搭子互助')
      mult += 0.1
      stressDelta -= 2
    }
  }

  if ((state.methodologies ?? []).includes('meth_mistake') && inflatedDelta > 0) {
    inflatedDelta = round1(inflatedDelta * 0.8)
  }

  // 今日热区学科（灵感 +15%）
  if ((state.turnHotSubjects ?? []).includes(subjectId)) {
    mult += 0.15
    triggeredCards.push('今日灵感')
  }

  // 举一反三（跨科 +8%）
  if (state.lastStudiedSubject && state.lastStudiedSubject !== subjectId) {
    mult += 0.08
    logicDelta += (state.methodologies ?? []).includes('meth_mindmap') ? 2 : 1
    triggeredCards.push('举一反三')
  }

  // 单科连学衰减
  if (state.lastStudiedSubject === subjectId) {
    const streak = state.sameSubjectStreak ?? 0
    if (streak >= 2) {
      mult -= 0.25
      stressDelta += 3
      triggeredCards.push('单科倦怠')
    } else if (streak >= 1) {
      mult -= 0.12
      stressDelta += 2
      triggeredCards.push('单科疲劳')
    }
  }

  // 借阅学霸笔记（探索树）：效率保底 0.75
  if ((state.explorePerks ?? []).includes('exp_notes')) {
    mult = Math.max(0.75, mult)
  }

  const linTrait = getTraitEffectiveness(state, 'lin_zhixia')
  if (linTrait > 0 && ['chinese', 'english'].includes(subjectId)) {
    energyDelta += Math.round(1 * linTrait)
  }
  if (state.ownedGear.includes('gear_lamp')) energyDelta += 2
  if (state.ownedGear.includes('gear_anc_earphone') && stressDelta > 0) {
    stressDelta = Math.max(1, Math.round(stressDelta * 0.8))
  }

  return {
    mult,
    inflatedDelta,
    stressDelta,
    energyDelta,
    moodDelta,
    techDelta,
    logicDelta,
    competitionDelta,
    triggeredCards
  }
}

export function applyEfficiencySoftCap(rawMult: number): number {
  const safe = Math.max(0.3, rawMult)
  if (safe <= 1.35) return safe
  return Math.min(2.0, 1.35 + (safe - 1.35) * 0.5)
}

export function getDisplayStudyEfficiency(
  state: GameState,
  subjectId: SubjectId
): number {
  const ctx = buildStudyContext(state, subjectId)
  return Math.round(applyEfficiencySoftCap(ctx.mult) * 100)
}

export function computeStudyGain(
  state: GameState,
  subjectId: SubjectId,
  baseProgressGain?: number,
  opts: { breakthrough?: boolean } = {}
): StudyGainResult {
  const calendar = buildCalendar(state.birthYear)
  const stage: StageId = calendar[state.turn - 1]?.stage ?? 'elementary'
  const defaultBase = stage === 'elementary' ? 0.38 : stage === 'middle' ? 0.42 : 0.11
  const effectiveBase = baseProgressGain ?? defaultBase
  const ctx = buildStudyContext(state, subjectId)

  const seed =
    state.turn * 11 +
    state.totalStudies * 7 +
    Math.round((state.subjects[subjectId].progress ?? 0) * 10)
  const isCrit =
    state.vitals.energy >= 24 &&
    (seed % 6 === 0 ||
      (state.vitals.mood >= 90 &&
        getAttrLevel(state.stats.logic) >= 4 &&
        state.totalStudies % 4 === 1))

  const critScale = isCrit ? 1.25 : 1.0
  if (isCrit) {
    ctx.logicDelta += 2
    ctx.moodDelta += 3
    ctx.triggeredCards.push('豁然开朗')
  }

  const softMult = applyEfficiencySoftCap(ctx.mult)
  const curMastery = state.subjects[subjectId].mastery
  const zoneScale =
    opts.breakthrough
      ? 3.2
      : curMastery >= 90
        ? 0.32
        : curMastery >= 82
          ? 0.62
          : 1.0
  const realDelta = round1(
    Math.max(0.15, effectiveBase * softMult * critScale * zoneScale)
  )

  return {
    realDelta,
    inflatedDelta: round1(ctx.inflatedDelta),
    stressDelta: ctx.stressDelta,
    energyDelta: ctx.energyDelta,
    moodDelta: ctx.moodDelta,
    techDelta: ctx.techDelta,
    logicDelta: ctx.logicDelta,
    competitionDelta: ctx.competitionDelta,
    isCrit,
    triggeredCards: ctx.triggeredCards
  }
}

export function applyStageDifficultyTransition(
  state: GameState,
  newStage: 'middle' | 'high'
): void {
  const prevTurn = newStage === 'middle' ? 12 : 36
  const nextTurn = newStage === 'middle' ? 13 : 37
  const prevXt = getTeachingBenchmarkXt(prevTurn)
  const nextXt = getTeachingBenchmarkXt(nextTurn)

  for (const id of ALL_SUBJECT_IDS) {
    const sub = state.subjects[id]
    // 继承溢出优势进复习奖励（对标 CourseData.InheritProgress，留存部分优势但不直接碾压新学段）
    const lead = (sub.progress ?? 0) + (sub.reviewBonus ?? 0) - prevXt
    const carryLead =
      newStage === 'middle'
        ? clamp(lead * 0.35 - 3.6, -7.5, -1.0)
        : clamp(lead * 0.25 - 2.3, -5.5, -0.5)
    sub.progress = round1(Math.max(2, nextXt + carryLead))
    sub.reviewBonus = round1(Math.max(0, sub.reviewBonus * 0.25))
    sub.staleTurns = 0
    sub.inflated = 0
    const full = getFullScoreForStage(id, newStage, 'regular')
    const est = estimateSubjectScore(state, id, newStage, 'regular', nextTurn)
    sub.mastery = round1(clamp((est / Math.max(1, full)) * 100, 18, 92))
    sub.peakMastery = Math.max(sub.peakMastery, sub.mastery)
  }
}

export function applyTurnDecay(state: GameState): void {
  const calendar = buildCalendar(state.birthYear)
  const stage: StageId = calendar[state.turn - 1]?.stage ?? 'elementary'
  const active = new Set(
    getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  )
  let decayFactor = 1.0
  if (state.equippedStrategies.includes('mistake_book')) decayFactor *= 0.6
  if (state.equippedStrategies.includes('tablet_notes')) decayFactor *= 0.75
  if ((state.methodologies ?? []).includes('meth_review')) decayFactor *= 0.75

  for (const id of ALL_SUBJECT_IDS) {
    const sub = state.subjects[id]
    if (sub.inflated > 0) {
      sub.inflated = round1(Math.max(0, sub.inflated * 0.84))
    }

    if (!active.has(id)) continue
    sub.staleTurns += 1
    if (sub.staleTurns >= 6 && sub.progress > 2) {
      const baseDrop = stage === 'high' ? 0.06 : stage === 'middle' ? 0.06 : 0.05
      sub.progress = round1(Math.max(0, sub.progress - baseDrop * decayFactor))
    }
  }
  syncSubjectMasteryFromProgress(state)
}

/**
 * 新高考 3+1+2 五档等级赋分制（30..100）
 */
export function scaleElectiveScore(
  rawScore: number,
  subjectId: ElectiveChoice
): number {
  const clamped = clamp(rawScore, 0, 100)
  const diff = SUBJECT_META[subjectId].competitionDifficulty
  const shifted = clamp(clamped - (diff - 1.0) * 18, 0, 100)

  let scaled: number
  if (shifted >= 82) {
    scaled = 86 + ((shifted - 82) / 18) * 14
  } else if (shifted >= 64) {
    scaled = 71 + ((shifted - 64) / 18) * 14
  } else if (shifted >= 44) {
    scaled = 56 + ((shifted - 44) / 20) * 14
  } else if (shifted >= 24) {
    scaled = 41 + ((shifted - 24) / 20) * 14
  } else {
    scaled = 30 + (shifted / 24) * 10
  }
  return Math.round(clamp(scaled, 30, 100))
}

export function simulateExam(
  state: GameState,
  examStrategy: ExamStrategyId,
  minigameBonusPct: number,
  rng: () => number = Math.random
): ExamRecord {
  const calendar = buildCalendar(state.birthYear)
  const turnInfo = calendar[state.turn - 1]
  const stage = turnInfo.stage
  const examType = turnInfo.examType ?? 'regular'

  let subjectsToTest = getActiveSubjectsForTurn(
    state.turn,
    state.subjectSelection
  )
  if (examType === 'bioGeo') {
    subjectsToTest = ['biology', 'geography']
  }

  let examMod = minigameBonusPct
  for (const st of computeStatusEffects(state)) {
    examMod += st.examMod
  }
  examMod += (state.stats.grit - 40) * 0.001
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_final_notes')) examMod += 0.015
  if (ks.includes('ks_lighthouse_mark')) examMod += 0.015
  if ((state.explorePerks ?? []).includes('exp_exam_aura')) examMod += 0.025
  if ((state.highSchoolStrategies ?? []).includes('hs_mock_sprint') && stage === 'high') {
    examMod += 0.02
  }

  const suTrait = getTraitEffectiveness(state, 'su_wanqing')
  if (suTrait > 0) examMod += 0.02 * suTrait

  let strategyBaseMod = 0
  let varianceScale = 0.028
  if (examStrategy === 'steady') {
    strategyBaseMod = 0.008
    varianceScale = 0.015
  } else if (examStrategy === 'ambitious') {
    strategyBaseMod = getAttrLevel(state.stats.logic) >= 4 || state.stats.logic >= 55 ? 0.028 : -0.015
    varianceScale = 0.042
  } else if (examStrategy === 'careful') {
    strategyBaseMod = state.stats.discipline >= 50 ? 0.018 : 0.005
    varianceScale = 0.012
  }

  const subjectScores: ExamSubjectScore[] = []
  let totalScore = 0
  let fullTotalScore = 0

  for (const sid of subjectsToTest) {
    const subState = state.subjects[sid]
    const fullScore = getFullScoreForStage(sid, stage, examType)
    const meta = SUBJECT_META[sid]
    const usualEst = estimateSubjectScore(state, sid, stage, examType)
    const baseRatio = clamp(usualEst / Math.max(1, fullScore), 0.22, 0.99)

    const inflatedPenalty =
      subState.inflated >= 6
        ? round1(Math.min(0.16, subState.inflated * 0.0075))
        : 0

    const jitter = (rng() * 2 - 1) * varianceScale
    const finalRatio = clamp(
      baseRatio + examMod + strategyBaseMod + jitter - inflatedPenalty,
      0.2,
      0.995
    )

    const rawScore = Math.round(finalRatio * fullScore)
    let scaledScore = rawScore
    if (
      stage === 'high' &&
      state.turn >= 44 &&
      meta.isScaledElective &&
      (sid === 'chemistry' ||
        sid === 'biology' ||
        sid === 'politics' ||
        sid === 'geography')
    ) {
      scaledScore = scaleElectiveScore(rawScore, sid)
    }

    subjectScores.push({
      subjectId: sid,
      name: meta.name,
      rawScore,
      scaledScore,
      fullScore,
      masteryAtExam: round1(subState.mastery),
      inflatedPenalty: Math.round(inflatedPenalty * fullScore)
    })

    totalScore += scaledScore
    fullTotalScore += fullScore
  }

  const ratio = fullTotalScore > 0 ? totalScore / fullTotalScore : 0.5
  const percentile = clamp(Math.round(ratio * 104 - 2), 1, 99)
  const gradeRank = clamp(Math.round(((100 - percentile) / 100) * 599) + 1, 1, 600)

  const prevSameStage = [...state.examHistory]
    .reverse()
    .find((e) => e.stage === stage)
  const rankDelta = prevSameStage ? gradeRank - prevSameStage.gradeRank : null

  const sortedByWeak = [...subjectScores].sort(
    (a, b) => a.scaledScore / a.fullScore - b.scaledScore / b.fullScore
  )
  const weakestSubject = sortedByWeak[0]?.subjectId ?? 'math'

  let newSchoolTier: SchoolTier | undefined
  if (examType === 'placement') {
    newSchoolTier =
      ratio >= 0.84 ? 'top' : ratio >= 0.73 ? 'key' : ratio >= 0.6 ? 'normal' : 'underdog'
  } else if (examType === 'zhongkao') {
    newSchoolTier =
      ratio >= 0.85 ? 'top' : ratio >= 0.74 ? 'key' : ratio >= 0.61 ? 'normal' : 'underdog'
  }

  const rewardMoney =
    ratio >= 0.88 ? 120 : ratio >= 0.76 ? 80 : ratio >= 0.62 ? 45 : 20
  const rewardTrust = getRealAddValue(
    state,
    'trust',
    gradeRank <= 30 ? 10 : gradeRank <= 100 ? 7 : gradeRank <= 250 ? 4 : 1
  )

  let comment = ''
  if (ratio >= 0.88) {
    comment = '发挥极稳！各科基本没有明显短板，保持节奏和作息即可。'
  } else if (ratio >= 0.76) {
    comment = `成绩处于中上上游，建议下一阶段重点补齐【${SUBJECT_META[weakestSubject].name}】。`
  } else if (ratio >= 0.62) {
    comment = `基础尚可但拉开差距的点在【${SUBJECT_META[weakestSubject].name}】，注意清理虚假掌握度。`
  } else {
    comment = `本次考场节奏偏乱，【${SUBJECT_META[weakestSubject].name}】急需集中攻坚与错题复盘。`
  }

  void ACH_TITLES
  return {
    examId: turnInfo.examId ?? `exam_${state.turn}`,
    examTitle: turnInfo.examTitle ?? `${turnInfo.gradeLabel}${turnInfo.periodLabel}`,
    examType,
    turn: state.turn,
    year: turnInfo.year,
    stage,
    strategyUsed: examStrategy,
    minigameBonusPct,
    subjectScores,
    totalScore,
    fullTotalScore,
    gradeRank,
    rankDelta,
    percentile,
    weakestSubject,
    comment,
    rewardMoney,
    rewardTrust,
    newSchoolTier
  }
}
