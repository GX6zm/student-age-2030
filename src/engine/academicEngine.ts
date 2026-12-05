import {
  ALL_SUBJECT_IDS,
  SUBJECT_META,
  buildCalendar,
  getActiveSubjectsForTurn
} from '../data/phases'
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

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10
}

export function getMaxEnergy(
  state: Pick<GameState, 'vitals' | 'keepsakes'>
): number {
  const ks = state.keepsakes ?? []
  let cap = 64 + Math.round(state.vitals.health * 0.65)
  if (ks.includes('ks_old_watch')) cap += 8
  if (ks.includes('ks_wristband_ran')) cap += 6
  return cap
}

export function getTurnEnergyRecovery(
  state: Pick<GameState, 'vitals' | 'equippedStrategies' | 'ownedGear' | 'keepsakes'>,
  isHoliday: boolean
): number {
  const ks = state.keepsakes ?? []
  let rec = (isHoliday ? 58 : 44) + Math.round(state.vitals.health * 0.35)
  if (state.equippedStrategies.includes('regular_sleep')) rec += 10
  if (state.ownedGear.includes('gear_lamp')) rec += 3
  if (ks.includes('ks_wristband_ran')) rec += 4
  if (ks.includes('ks_family_photo')) rec += 5
  return rec
}

export function getTotalInflated(state: GameState): number {
  return round1(
    ALL_SUBJECT_IDS.reduce((acc, id) => acc + state.subjects[id].inflated, 0)
  )
}

export function computeStatusEffects(state: GameState): StatusEffect[] {
  const list: StatusEffect[] = []

  if (state.vitals.mood >= 72 && state.vitals.stress <= 38) {
    list.push({
      id: 'flow_state',
      name: '心流专注',
      type: 'buff',
      desc: '心情愉悦且压力可控：学习真实效率 +8%，考场发挥 +3%',
      effMod: 0.08,
      examMod: 0.03
    })
  }

  if (state.vitals.energy < 25) {
    list.push({
      id: 'sleep_deprived',
      name: '精力透支',
      type: 'debuff',
      desc: '精力低于 25：学习效率 -22%，考场易粗心（发挥 -4%）',
      effMod: -0.22,
      examMod: -0.04
    })
  }

  if (state.vitals.stress >= 72) {
    list.push({
      id: 'exam_anxiety',
      name: '高压失眠',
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
      desc: '心情低落（≤25）：学习提不起劲（效率 -12%）',
      effMod: -0.12,
      examMod: -0.02
    })
  }

  const totalInflated = getTotalInflated(state)
  if (totalInflated >= 18) {
    list.push({
      id: 'ai_illusion',
      name: 'AI 虚假自信警示',
      type: 'warn',
      desc: `累计虚高掌握度 ${totalInflated}：大考遇到变式题极易失分，建议“整理错题”或玩“AI找茬”挤干水分`,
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
  if (mastery >= 90) return { level: 5, label: '宗师' }
  if (mastery >= 75) return { level: 4, label: '拔尖' }
  if (mastery >= 60) return { level: 3, label: '精通' }
  if (mastery >= 40) return { level: 2, label: '熟练' }
  return { level: 1, label: '入门' }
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
  realDelta: number
  inflatedDelta: number
  stressDelta: number
  energyDelta: number
  moodDelta: number
  techDelta: number
  logicDelta: number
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

  // 学校档位加成
  const schoolBonusMap: Record<SchoolTier, number> = {
    top: 1.08,
    key: 1.04,
    normal: 1.0,
    underdog: 0.95
  }
  let mult = schoolBonusMap[state.schoolTier]

  // 学习动力：60 为基准，满动力 +8%，见底 -12%
  mult += ((state.motivation ?? 80) - 60) * 0.002

  // 性格与核心智力加成
  mult += (state.stats.discipline - 40) * 0.0015
  mult += (state.stats.logic - 40) * 0.002

  // 珍视物品学科效率被动
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_old_watch') && (subjectId === 'chinese' || subjectId === 'english')) {
    mult += 0.04
  }
  if (ks.includes('ks_red_notebook') && (subjectId === 'math' || subjectId === 'physics')) {
    mult += 0.04
  }
  if (ks.includes('ks_letter_2030')) {
    mult += 0.05
  }
  if (ks.includes('ks_threebody_mark')) {
    mult += 0.03
  }

  // 状态 Buff/Debuff
  const statuses = computeStatusEffects(state)
  for (const st of statuses) {
    mult += st.effMod
  }

  // 装备加成
  if (state.ownedGear.includes('gear_bluebook')) {
    mult += 0.06
  }

  // 同学搭子被动（挚友/心动线强化加成）
  const lu = state.classmates.lu_chenzhou
  if (
    (lu?.affinity ?? 0) >= 45 &&
    ['math', 'physics', 'chemistry'].includes(subjectId)
  ) {
    if (lu?.relationMode === 'romance') {
      mult += 0.13
    } else if (lu?.relationMode === 'bestie') {
      mult += 0.1
    } else {
      mult += 0.07
    }
  }

  let inflatedDelta = 0
  let stressDelta = stage === 'elementary' ? 3 : stage === 'middle' ? 6 : 8
  let energyDelta = 0
  let moodDelta = 0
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
    energyDelta -= 2
    triggeredCards.push('早读晚练')
  }
  if (equipped.includes('pomodoro') && state.stats.discipline >= 45) {
    mult += 0.1
    moodDelta += 2
    triggeredCards.push('番茄钟自习')
  }
  if (
    equipped.includes('bilibili_course') &&
    state.subjects[subjectId].mastery < 60
  ) {
    mult += 0.16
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
      mult += 0.18
      logicDelta += 1
    } else {
      mult += 0.08
      inflatedDelta += 4.5
    }
  }
  if (equipped.includes('photo_search')) {
    triggeredCards.push('拍照搜题')
    mult -= 0.35
    energyDelta += 4
    stressDelta -= 4
    inflatedDelta += 7
  }
  if (equipped.includes('night_owl')) {
    triggeredCards.push('熬夜狂人')
    mult += 0.16
    stressDelta += 7
  }
  if (
    equipped.includes('sea_of_problems') &&
    ['math', 'physics', 'chemistry'].includes(subjectId)
  ) {
    triggeredCards.push('题海战术')
    mult += 0.15
    stressDelta += 5
  }
  if (
    equipped.includes('olympiad_camp') &&
    ['math', 'physics', 'chemistry'].includes(subjectId)
  ) {
    triggeredCards.push('学科竞赛班')
    logicDelta += 2
    competitionDelta += 3
  }
  if (equipped.includes('study_buddy')) {
    const anyHigh = Object.values(state.classmates).some(
      (c) => c.met && c.affinity >= 35
    )
    if (anyHigh) {
      triggeredCards.push('搭子互助')
      mult += 0.1
      stressDelta -= 3
    }
  }

  // 今日热区学科（灵感 +15%）
  if ((state.turnHotSubjects ?? []).includes(subjectId)) {
    mult += 0.15
    triggeredCards.push('今日灵感')
  }

  // 文理/跨学科切换：举一反三（+8% 效率且锻炼思维）
  if (state.lastStudiedSubject && state.lastStudiedSubject !== subjectId) {
    mult += 0.08
    logicDelta += 1
    triggeredCards.push('举一反三')
  }

  // 连续死磕同一门学科产生边际疲劳
  if (state.lastStudiedSubject === subjectId) {
    const streak = state.sameSubjectStreak ?? 0
    if (streak >= 2) {
      mult -= 0.28
      stressDelta += 4
      triggeredCards.push('单科倦怠')
    } else if (streak >= 1) {
      mult -= 0.14
      stressDelta += 2
      triggeredCards.push('单科疲劳')
    }
  }

  // 林知夏发小文科护航
  if (
    (state.classmates.lin_zhixia?.affinity ?? 0) >= 40 &&
    ['chinese', 'english'].includes(subjectId)
  ) {
    energyDelta += 2
  }

  // 护眼台灯 & 降噪耳机
  if (state.ownedGear.includes('gear_lamp')) {
    energyDelta += 2
  }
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
  const safe = Math.max(0.25, rawMult)
  if (safe <= 1.2) return safe
  return Math.min(1.65, 1.2 + (safe - 1.2) * 0.4)
}

export function getMasteryCeilingScale(mastery: number): number {
  // 90 以上为「精通」区：普通刷题几乎不涨，需靠竞赛培优、随堂提问、AI 找茬突破
  if (mastery >= 92) return 0.04
  if (mastery >= 88) return 0.08
  if (mastery >= 84) return 0.16
  if (mastery >= 75) return 0.32
  if (mastery >= 65) return 0.55
  if (mastery >= 52) return 0.78
  return 1.0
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
  baseGain: number,
  opts: { breakthrough?: boolean } = {}
): StudyGainResult {
  const calendar = buildCalendar(state.birthYear)
  const stage: StageId = calendar[state.turn - 1]?.stage ?? 'elementary'
  const ctx = buildStudyContext(state, subjectId)

  // S 型高分段边际递减 + 学段课程深度系数
  const currentMastery = state.subjects[subjectId].mastery
  const baseCeiling = getMasteryCeilingScale(currentMastery)
  // 突破型训练（竞赛培优）在精通区仍保有 50% 效率
  const ceilingScale =
    opts.breakthrough && currentMastery >= 84
      ? Math.max(baseCeiling, 0.5)
      : baseCeiling
  const stageScale =
    stage === 'elementary' ? 0.85 : stage === 'middle' ? 0.62 : 0.25

  // 精力充沛时偶发「豁然开朗」突破暴击（×1.25）
  const seed =
    state.turn * 11 + state.totalStudies * 7 + Math.round(currentMastery)
  const isCrit =
    state.vitals.energy >= 35 &&
    (seed % 6 === 0 ||
      (state.vitals.mood >= 78 &&
        state.stats.logic >= 58 &&
        state.totalStudies % 4 === 1))

  const critScale = isCrit ? 1.25 : 1.0
  if (isCrit) {
    ctx.logicDelta += 1
    ctx.moodDelta += 2
    ctx.triggeredCards.push('豁然开朗')
  }

  const softMult = applyEfficiencySoftCap(ctx.mult)
  const realDelta = round1(
    Math.max(0.15, baseGain * softMult * stageScale * ceilingScale * critScale)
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
  const elemBaseSet = new Set<SubjectId>([
    'chinese',
    'math',
    'english',
    'general',
    'pe'
  ])

  for (const id of ALL_SUBJECT_IDS) {
    const sub = state.subjects[id]
    if (newStage === 'middle') {
      if (elemBaseSet.has(id)) {
        sub.mastery = round1(
          clamp(32 + Math.max(0, sub.mastery - 30) * 0.42, 28, 62)
        )
      } else {
        sub.mastery = round1(
          clamp(30 + (state.stats.logic - 40) * 0.25, 28, 42)
        )
      }
    } else {
      sub.mastery = round1(
        clamp(28 + Math.max(0, sub.mastery - 30) * 0.4, 26, 56)
      )
    }
    sub.peakMastery = Math.max(sub.peakMastery, sub.mastery)
    sub.staleTurns = 0
    sub.inflated = 0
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

  for (const id of ALL_SUBJECT_IDS) {
    const sub = state.subjects[id]
    // 水分自然随遗忘稍微回落，但无法自动转真掌握
    if (sub.inflated > 0) {
      sub.inflated = round1(Math.max(0, sub.inflated * 0.82))
    }

    if (!active.has(id)) continue

    sub.staleTurns += 1
    if (sub.staleTurns >= 4 && sub.mastery > 28) {
      const stageBase =
        stage === 'high' ? 0.55 : stage === 'middle' ? 0.48 : 0.35
      const highBonus = sub.mastery >= 78 ? 0.35 : 0
      const drop = round1((stageBase + highBonus) * decayFactor)
      sub.mastery = round1(Math.max(24, sub.mastery - drop))
    }
  }
}

/**
 * 新高考 3+1+2 五档等级赋分制（30..100）
 * 化学竞争更陡峭，政治/生物赋分相对温和
 */
export function scaleElectiveScore(
  rawScore: number,
  subjectId: ElectiveChoice
): number {
  const clamped = clamp(rawScore, 0, 100)
  const diff = SUBJECT_META[subjectId].competitionDifficulty
  // 把原始分按科目竞争度折算成虚拟百分位，再映射到 30-100 等级区间
  const shifted = clamp(clamped - (diff - 1.0) * 18, 0, 100)

  let scaled: number
  if (shifted >= 82) {
    // A档: 86-100
    scaled = 86 + ((shifted - 82) / 18) * 14
  } else if (shifted >= 64) {
    // B档: 71-85
    scaled = 71 + ((shifted - 64) / 18) * 14
  } else if (shifted >= 44) {
    // C档: 56-70
    scaled = 56 + ((shifted - 44) / 20) * 14
  } else if (shifted >= 24) {
    // D档: 41-55
    scaled = 41 + ((shifted - 24) / 20) * 14
  } else {
    // E档: 30-40
    scaled = 30 + (shifted / 24) * 10
  }

  return Math.round(clamp(scaled, 30, 100))
}

function getFullScoreForStage(
  subjectId: SubjectId,
  stage: StageId,
  examType: string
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

  // 临场总加成
  let examMod = minigameBonusPct
  for (const st of computeStatusEffects(state)) {
    examMod += st.examMod
  }
  // 抗压与苏晚晴搭子加成（挚友/心动线强化加成）
  examMod += (state.stats.grit - 40) * 0.001
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_final_notes')) examMod += 0.015
  if (ks.includes('ks_lighthouse_mark')) examMod += 0.015
  const su = state.classmates.su_wanqing
  if ((su?.affinity ?? 0) >= 45) {
    if (su?.relationMode === 'romance') {
      examMod += 0.035
    } else if (su?.relationMode === 'bestie') {
      examMod += 0.025
    } else {
      examMod += 0.015
    }
  }

  // 考场策略波动
  let strategyBaseMod = 0
  let varianceScale = 0.03
  if (examStrategy === 'steady') {
    strategyBaseMod = 0.008
    varianceScale = 0.015
  } else if (examStrategy === 'ambitious') {
    // 冲刺压轴题：思维>=55有正期望，否则风险更大
    strategyBaseMod = state.stats.logic >= 55 ? 0.028 : -0.015
    varianceScale = 0.045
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

    // 真实掌握度直接映射得分率（高中高考压轴难度更高，需做折算）
    const baseRatio =
      stage === 'high'
        ? clamp((subState.mastery * 0.94) / 100, 0.22, 0.95)
        : clamp(subState.mastery / 100, 0.22, 0.99)
    // AI 水分反噬：高水分平时看着还行，考场大题变式会直接扣掉有效比例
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
  // 映射到 1..600 名年级排名（按略偏正态分布映射）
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

  // 学校晋升判定（小升初 / 中考）
  let newSchoolTier: SchoolTier | undefined
  if (examType === 'placement') {
    newSchoolTier =
      ratio >= 0.84
        ? 'top'
        : ratio >= 0.73
          ? 'key'
          : ratio >= 0.6
            ? 'normal'
            : 'underdog'
  } else if (examType === 'zhongkao') {
    newSchoolTier =
      ratio >= 0.85
        ? 'top'
        : ratio >= 0.74
          ? 'key'
          : ratio >= 0.61
            ? 'normal'
            : 'underdog'
  }

  const rewardMoney =
    ratio >= 0.88 ? 120 : ratio >= 0.76 ? 80 : ratio >= 0.62 ? 45 : 20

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
    newSchoolTier
  }
}
