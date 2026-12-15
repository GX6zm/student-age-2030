import { CLASSMATES, CLASSMATE_MAP } from '../data/characters'
import { CHARACTER_ROUTE_EVENTS } from '../data/characterRoutes'
import { EVENTS } from '../data/events'
import { ALL_SUBJECT_IDS, buildCalendar } from '../data/phases'
import { STORY_EVENTS } from '../data/storyMain'
import type {
  ClassmateState,
  ElectiveChoice,
  GameState,
  HallOfFameEntry,
  MetaProfile,
  PrimaryChoice,
  SaveSlotMeta,
  SubjectId,
  SubjectSelection,
  SubjectState
} from '../types/game'

const SLOT_PREFIX = 'sa2030_save_'
const HALL_KEY = 'sa2030_hall_of_fame'
const META_KEY = 'sa2030_meta_v1'

export const SAVE_SLOT_IDS = ['auto', 'slot1', 'slot2', 'slot3'] as const

const DEFAULT_TALENTS: GameState['talents'] = {
  init_logic: 2,
  init_eq: 2,
  init_health: 2,
  read_speed: 1,
  energy_rec: 1,
  turn_motivation: 0,
  turn_money: 0,
  turn_exp: 0,
  turn_trust: 0,
  turn_mood: 0
}

const DEFAULT_UNLOCKED_STRATEGIES = [
  'mistake_book',
  'morning_read',
  'regular_sleep',
  'study_buddy'
]
const DEFAULT_EQUIPPED_STRATEGIES = ['mistake_book', 'regular_sleep']
const START_PROGRESS: Partial<Record<SubjectId, number>> = {
  chinese: 1.2,
  math: 1.2,
  english: 1.2,
  general: 1.2,
  pe: 2.0
}
const ELECTIVE_CHOICES: ElectiveChoice[] = [
  'chemistry',
  'biology',
  'politics',
  'geography'
]
const PENDING_EVENT_PATTERN = /^(evt_|story_|route_)/
const KNOWN_EVENT_IDS = new Set(
  [...EVENTS, ...STORY_EVENTS, ...CHARACTER_ROUTE_EVENTS].map((ev) => ev.id)
)
const PLACEHOLDER_CONFESSION_CG_IDS = new Set(
  CLASSMATES.filter((cm) => cm.isPlaceholder)
    .map((cm) => cm.cgSlots?.[1]?.id)
    .filter((id): id is string => Boolean(id))
)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return [...fallback]
  return value.filter((item): item is string => typeof item === 'string')
}

function defaultSubjectState(sid: SubjectId): SubjectState {
  return {
    mastery: 39,
    peakMastery: 39,
    progress: START_PROGRESS[sid] ?? 1.0,
    reviewBonus: 0,
    inflated: 0,
    staleTurns: 0
  }
}

function normalizeSubjectSelection(value: unknown): SubjectSelection {
  const raw = isRecord(value) ? value : {}
  const primary: PrimaryChoice | null =
    raw.primary === 'physics' || raw.primary === 'history' ? raw.primary : null
  const rawElectives = Array.isArray(raw.electives) ? raw.electives : []
  const electives = [
    ...new Set(
      rawElectives.filter(
        (item): item is ElectiveChoice =>
          typeof item === 'string' && (ELECTIVE_CHOICES as string[]).includes(item)
      )
    )
  ].slice(0, 2)
  return {
    locked: Boolean(raw.locked) && primary !== null && electives.length === 2,
    primary,
    electives
  }
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage
    }
  } catch {
    return null
  }
  return null
}

const DEFAULT_META: MetaProfile = {
  honorPoints: 0,
  totalRuns: 0,
  unlockedShopIds: [],
  talentBonusPoints: 0,
  unlockedCgs: [],
  minigameCleared: {
    examBoard: false,
    aiDebug: false,
    negotiation: false
  }
}

export function getMetaProfile(): MetaProfile {
  const storage = getStorage()
  if (!storage) return { ...DEFAULT_META, minigameCleared: { ...DEFAULT_META.minigameCleared }, unlockedShopIds: [], unlockedCgs: [] }
  const raw = storage.getItem(META_KEY)
  if (!raw) return { ...DEFAULT_META, minigameCleared: { ...DEFAULT_META.minigameCleared }, unlockedShopIds: [], unlockedCgs: [] }
  try {
    const parsed = JSON.parse(raw) as Partial<MetaProfile>
    return {
      honorPoints: parsed.honorPoints ?? 0,
      totalRuns: parsed.totalRuns ?? 0,
      unlockedShopIds: Array.isArray(parsed.unlockedShopIds) ? parsed.unlockedShopIds : [],
      talentBonusPoints: parsed.talentBonusPoints ?? 0,
      unlockedCgs: Array.isArray(parsed.unlockedCgs) ? parsed.unlockedCgs : [],
      minigameCleared: {
        examBoard: Boolean(parsed.minigameCleared?.examBoard),
        aiDebug: Boolean(parsed.minigameCleared?.aiDebug),
        negotiation: Boolean(parsed.minigameCleared?.negotiation)
      }
    }
  } catch {
    return { ...DEFAULT_META, minigameCleared: { ...DEFAULT_META.minigameCleared }, unlockedShopIds: [], unlockedCgs: [] }
  }
}

export function saveMetaProfile(meta: MetaProfile): void {
  try {
    const storage = getStorage()
    if (!storage) return
    storage.setItem(META_KEY, JSON.stringify(meta))
  } catch {
    // 元数据写入失败不影响主流程
  }
}

export function addMetaHonor(points: number): MetaProfile {
  const meta = getMetaProfile()
  meta.honorPoints += Math.max(0, Math.round(points))
  meta.totalRuns += 1
  saveMetaProfile(meta)
  return meta
}

export function markMinigameCleared(key: keyof MetaProfile['minigameCleared']): MetaProfile {
  const meta = getMetaProfile()
  meta.minigameCleared[key] = true
  saveMetaProfile(meta)
  return meta
}

export function unlockMetaCg(cgId: string): void {
  const meta = getMetaProfile()
  if (!meta.unlockedCgs.includes(cgId)) {
    meta.unlockedCgs.push(cgId)
    saveMetaProfile(meta)
  }
}

/**
 * 兼容旧版 v1 存档并补全 StudentAge 体系字段。
 * 迁移必须保证：缺失字段能补齐、旧存档不会卡在空事件/选科弹窗、占位角色不会被当成可攻略对象。
 */
export function migrateSaveState(raw: GameState): GameState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('存档数据为空或格式错误')
  }
  const s = raw as GameState

  if (typeof s.playerName !== 'string' || !s.playerName.trim()) s.playerName = '林致远'
  if (s.gender !== 'boy' && s.gender !== 'girl') s.gender = 'boy'
  if (s.birthYear !== 2011 && s.birthYear !== 2012) s.birthYear = 2012
  if (s.difficulty !== 'story' && s.difficulty !== 'normal' && s.difficulty !== 'hardcore') {
    s.difficulty = 'normal'
  }
  if (s.familyPerk !== 'scholar' && s.familyPerk !== 'warm' && s.familyPerk !== 'tech') {
    s.familyPerk = 'scholar'
  }
  if (
    s.schoolTier !== 'top' &&
    s.schoolTier !== 'key' &&
    s.schoolTier !== 'normal' &&
    s.schoolTier !== 'underdog'
  ) {
    s.schoolTier = 'normal'
  }

  const calendar = buildCalendar(s.birthYear)
  const rawTurn =
    typeof s.turn === 'number' && Number.isFinite(s.turn) ? Math.round(s.turn) : 1
  s.turn = Math.min(calendar.length, Math.max(1, rawTurn))
  const turnInfo = calendar[s.turn - 1]
  const selectIdx = calendar.findIndex((item) => item.triggersSubjectSelect)
  const selectTurn = selectIdx >= 0 ? calendar[selectIdx].turn : 0
  const selectExamId = selectIdx >= 0 ? calendar[selectIdx].examId : undefined

  if (typeof s.money !== 'number' || !Number.isFinite(s.money)) s.money = 60
  if (typeof s.competitionPoints !== 'number') s.competitionPoints = 0
  if (typeof s.motivation !== 'number') s.motivation = 45
  if (typeof s.enthusiasm !== 'number') s.enthusiasm = 15
  if (typeof s.trust !== 'number') s.trust = 12
  if (typeof s.experience !== 'number') s.experience = 0
  if (typeof s.achievement !== 'number') s.achievement = 0
  if (typeof s.strategyPoints !== 'number') s.strategyPoints = 0
  if (typeof s.explorePoints !== 'number') s.explorePoints = 0
  if (typeof s.studyPressure !== 'number') s.studyPressure = 0
  if (typeof s.studyCountThisTurn !== 'number') s.studyCountThisTurn = 0
  if (typeof s.jobCountThisTurn !== 'number') s.jobCountThisTurn = 0
  if (typeof s.homeworkDoneThisTurn !== 'boolean') s.homeworkDoneThisTurn = false
  if (typeof s.undoHomeworkStreak !== 'number') s.undoHomeworkStreak = 0
  if (typeof s.reviewCharges !== 'number') s.reviewCharges = 1
  if (typeof s.aiMinigamesWon !== 'number') s.aiMinigamesWon = 0
  if (typeof s.totalStudies !== 'number') s.totalStudies = 0
  if (typeof s.readSpeed !== 'number') s.readSpeed = 10
  if (typeof s.maxAp !== 'number' || s.maxAp <= 0) s.maxAp = turnInfo?.maxAp ?? 4
  if (typeof s.ap !== 'number' || !Number.isFinite(s.ap)) s.ap = s.maxAp

  s.talents = {
    ...DEFAULT_TALENTS,
    ...(s.talents && typeof s.talents === 'object' ? s.talents : {})
  }
  s.personalityAxes = {
    social: 'extrovert',
    mindset: 'open',
    judgment: 'rational',
    drive: 'driven',
    ...(s.personalityAxes && typeof s.personalityAxes === 'object' ? s.personalityAxes : {})
  }
  if (!s.personalityMechanism) s.personalityMechanism = 'diary'
  if (!s.activeMoodMode) s.activeMoodMode = 'happy'
  if (s.mottoLevel === undefined) s.mottoLevel = 0
  if (s.mechanismUsedThisTurn === undefined) s.mechanismUsedThisTurn = false
  if (s.worldview === undefined) s.worldview = null
  if (s.worldviewLevel === undefined) s.worldviewLevel = 0
  if (!s.currentLocation) s.currentLocation = 'classroom'

  const rawLocations = isRecord(s.classmateLocations)
    ? (s.classmateLocations as GameState['classmateLocations'])
    : {}
  const locations: GameState['classmateLocations'] = { ...rawLocations }
  for (const cm of CLASSMATES) {
    if (!locations[cm.id]) locations[cm.id] = cm.homeLocations[0] ?? 'classroom'
  }
  s.classmateLocations = locations
  s.encounteredThisTurn = Array.isArray(s.encounteredThisTurn)
    ? s.encounteredThisTurn.filter((id): id is string => typeof id === 'string')
    : []

  s.vitals = {
    energy: 100,
    mood: 45,
    stress: 10,
    health: 6 + s.talents.init_health * 4,
    ...(s.vitals && typeof s.vitals === 'object' ? s.vitals : {})
  }
  s.stats = {
    discipline: 42,
    logic: 6 + s.talents.init_logic * 4,
    eq: 6 + s.talents.init_eq * 4,
    grit: 42,
    tech: 38,
    ...(s.stats && typeof s.stats === 'object' ? s.stats : {})
  }
  s.tendencies = {
    upright: 10,
    rebel: 10,
    greed: 10,
    tact: 10,
    calm: 10,
    brave: 10,
    ...(s.tendencies && typeof s.tendencies === 'object' ? s.tendencies : {})
  }

  if (!isRecord(s.subjects)) s.subjects = {} as Record<SubjectId, SubjectState>
  for (const sid of ALL_SUBJECT_IDS) {
    const existing = s.subjects[sid] as Partial<SubjectState> | undefined
    s.subjects[sid] = {
      ...defaultSubjectState(sid),
      ...(existing && typeof existing === 'object' ? existing : {})
    }
  }

  s.subjectSelection = normalizeSubjectSelection(s.subjectSelection)
  s.examHistory = Array.isArray(s.examHistory)
    ? s.examHistory.filter((item) => item && typeof item === 'object')
    : []

  const pendingExamTurnValid =
    typeof s.pendingExamTurn === 'number' &&
    Number.isInteger(s.pendingExamTurn) &&
    s.pendingExamTurn === s.turn &&
    Boolean(turnInfo?.examId)
  s.pendingExamTurn = pendingExamTurnValid ? s.turn : null
  const subjectSelectCompleted = Boolean(
    selectExamId &&
      s.examHistory.some((item) => item.turn === selectTurn && item.examId === selectExamId)
  )
  s.pendingSubjectSelect = Boolean(
    selectTurn > 0 &&
      s.turn >= selectTurn &&
      !s.subjectSelection.locked &&
      subjectSelectCompleted &&
      s.pendingExamTurn === null
  )

  if (typeof s.pendingEnding !== 'boolean') s.pendingEnding = false
  s.endingResult =
    s.endingResult && typeof s.endingResult === 'object' ? s.endingResult : null
  s.pendingEventId =
    typeof s.pendingEventId === 'string' &&
    PENDING_EVENT_PATTERN.test(s.pendingEventId) &&
    KNOWN_EVENT_IDS.has(s.pendingEventId)
      ? s.pendingEventId
      : null

  s.socialPosts = Array.isArray(s.socialPosts)
    ? s.socialPosts.filter((item) => item && typeof item === 'object')
    : []
  s.messages = Array.isArray(s.messages)
    ? s.messages.filter((item) => item && typeof item === 'object')
    : []
  s.turnLog = toStringArray(s.turnLog)
  s.turnBrief = toStringArray(s.turnBrief, s.turnLog.slice(0, 5))
  if (s.turnBrief.length === 0 && s.turnLog.length > 0) {
    s.turnBrief = s.turnLog.slice(0, 5)
  }
  s.unlockedAchievements = toStringArray(s.unlockedAchievements)
  s.ownedGear = toStringArray(s.ownedGear)
  s.keepsakes = toStringArray(s.keepsakes)
  s.methodologies = toStringArray(s.methodologies)
  s.values = toStringArray(s.values)
  s.achIncentives = toStringArray(s.achIncentives)
  s.explorePerks = toStringArray(s.explorePerks)
  s.highSchoolStrategies = toStringArray(s.highSchoolStrategies)
  s.pendingAchChoices = Array.isArray(s.pendingAchChoices)
    ? s.pendingAchChoices.filter((item): item is string => typeof item === 'string')
    : null
  if (s.pendingAchChoices && s.pendingAchChoices.length === 0) s.pendingAchChoices = null
  s.pendingWorldviewPick = Boolean(s.pendingWorldviewPick) && s.worldview === null
  if (s.limitBreakStat === undefined) s.limitBreakStat = null
  s.meditationCount = typeof s.meditationCount === 'number' ? s.meditationCount : 0
  s.attrMilestonesClaimed = {
    logic: 0,
    eq: 0,
    health: 0,
    ...(s.attrMilestonesClaimed && typeof s.attrMilestonesClaimed === 'object'
      ? s.attrMilestonesClaimed
      : {})
  }
  if (s.achRankClaimed === undefined) s.achRankClaimed = 0
  if (!s.bookPagesProgress || typeof s.bookPagesProgress !== 'object') {
    s.bookPagesProgress = {}
  }
  s.bookProgress =
    s.bookProgress && typeof s.bookProgress === 'object' ? s.bookProgress : {}
  s.activeBookId = typeof s.activeBookId === 'string' ? s.activeBookId : null
  s.parentBond =
    typeof s.parentBond === 'number'
      ? s.parentBond
      : s.familyPerk === 'warm'
        ? 55
        : 46
  if (typeof s.parentTalkedThisTurn !== 'boolean') s.parentTalkedThisTurn = false
  if (typeof s.restedThisTurn !== 'boolean') s.restedThisTurn = false
  if (typeof s.dateThisTurn !== 'boolean') s.dateThisTurn = false
  if (!s.negotiationLevels || typeof s.negotiationLevels !== 'object') {
    s.negotiationLevels = { allowance: 0, sleep: 0, praise: 0, gearSubsidy: false }
  }
  s.negotiationLevels = {
    allowance: s.negotiationLevels.allowance ?? 0,
    sleep: s.negotiationLevels.sleep ?? 0,
    praise: s.negotiationLevels.praise ?? 0,
    gearSubsidy: Boolean(s.negotiationLevels.gearSubsidy)
  }
  if (typeof s.negotiationLoseStreak !== 'number') s.negotiationLoseStreak = 0
  if (s.clubProject === undefined) s.clubProject = null

  const unlockedStrategies = toStringArray(
    s.unlockedStrategies,
    DEFAULT_UNLOCKED_STRATEGIES
  )
  s.unlockedStrategies =
    unlockedStrategies.length > 0 ? unlockedStrategies : [...DEFAULT_UNLOCKED_STRATEGIES]
  s.equippedStrategies = toStringArray(
    s.equippedStrategies,
    DEFAULT_EQUIPPED_STRATEGIES
  ).filter((id) => s.unlockedStrategies.includes(id))

  const hotSubjects = Array.isArray(s.turnHotSubjects)
    ? s.turnHotSubjects.filter(
        (sid): sid is SubjectId =>
          typeof sid === 'string' && (ALL_SUBJECT_IDS as readonly string[]).includes(sid)
      )
    : []
  s.turnHotSubjects = hotSubjects.length > 0 ? hotSubjects : ['math']
  s.lastStudiedSubject =
    typeof s.lastStudiedSubject === 'string' &&
    (ALL_SUBJECT_IDS as readonly string[]).includes(s.lastStudiedSubject)
      ? (s.lastStudiedSubject as SubjectId)
      : null
  s.sameSubjectStreak =
    typeof s.sameSubjectStreak === 'number' ? s.sameSubjectStreak : 0
  if (!isRecord(s.pendingStudyQuiz)) {
    s.pendingStudyQuiz = null
  } else {
    const quiz = s.pendingStudyQuiz as {
      subjectId?: unknown
      quizId?: unknown
      bonusGain?: unknown
    }
    const validQuiz =
      typeof quiz.subjectId === 'string' &&
      (ALL_SUBJECT_IDS as readonly string[]).includes(quiz.subjectId) &&
      typeof quiz.quizId === 'string' &&
      typeof quiz.bonusGain === 'number'
    s.pendingStudyQuiz = validQuiz
      ? {
          subjectId: quiz.subjectId as SubjectId,
          quizId: quiz.quizId as string,
          bonusGain: quiz.bonusGain as number
        }
      : null
  }

  s.flags = isRecord(s.flags) ? (s.flags as Record<string, boolean>) : {}
  s.triggeredEvents = toStringArray(s.triggeredEvents)
  if (s.pendingEventId && s.triggeredEvents.includes(s.pendingEventId)) {
    s.pendingEventId = null
  }

  if (!isRecord(s.classmates)) s.classmates = {}
  for (const cm of CLASSMATES) {
    const existing = s.classmates[cm.id]
    if (!existing || typeof existing !== 'object') {
      const fresh: ClassmateState = {
        id: cm.id,
        met: cm.firstStage === 'elementary',
        affinity: cm.id === 'lin_zhixia' ? 18 : 0,
        followed: cm.id === 'lin_zhixia',
        studyTogetherCount: 0,
        routeStage: 0,
        relationMode: 'normal',
        intimacy: 0,
        socialCountThisTurn: 0,
        giftedThisTurn: false,
        vindicateStoryBonus: 0,
        compatibility: cm.gender === 'female' ? 62 : 58,
        unlockedCgs: []
      }
      s.classmates[cm.id] = fresh
      continue
    }
    const cs = existing
    if (typeof cs.met !== 'boolean') cs.met = cm.firstStage === 'elementary'
    if (typeof cs.affinity !== 'number') cs.affinity = 0
    if (typeof cs.followed !== 'boolean') cs.followed = cs.met && cs.affinity >= 15
    if (typeof cs.studyTogetherCount !== 'number') cs.studyTogetherCount = 0
    if (typeof cs.routeStage !== 'number') cs.routeStage = 0
    if (
      cs.relationMode !== 'normal' &&
      cs.relationMode !== 'bestie' &&
      cs.relationMode !== 'romance'
    ) {
      cs.relationMode = 'normal'
    }
    if (cm.isPlaceholder || !cm.canRomance) {
      if (cs.relationMode === 'romance') cs.relationMode = 'bestie'
      cs.intimacy = 0
      delete cs.lastDateTurn
    } else if (typeof cs.intimacy !== 'number') {
      cs.intimacy = 0
    }
    if (typeof cs.socialCountThisTurn !== 'number') cs.socialCountThisTurn = 0
    if (typeof cs.giftedThisTurn !== 'boolean') cs.giftedThisTurn = false
    if (typeof cs.vindicateStoryBonus !== 'number') cs.vindicateStoryBonus = 0
    if (typeof cs.compatibility !== 'number') cs.compatibility = 50
    if (!Array.isArray(cs.unlockedCgs)) cs.unlockedCgs = []
    cs.unlockedCgs = cs.unlockedCgs.filter(
      (id) => typeof id === 'string' && !PLACEHOLDER_CONFESSION_CG_IDS.has(id)
    )
  }

  const hasRealRomance = Object.values(s.classmates).some((cs) => {
    const def = CLASSMATE_MAP[cs.id]
    return cs.relationMode === 'romance' && Boolean(def?.canRomance) && !def?.isPlaceholder
  })
  if (hasRealRomance) {
    s.flags.has_romance_partner = true
  } else {
    delete s.flags.has_romance_partner
  }

  const pendingConfession =
    typeof s.pendingConfessionId === 'string' ? s.pendingConfessionId : null
  const pendingConfessionDef = pendingConfession
    ? CLASSMATE_MAP[pendingConfession]
    : undefined
  if (
    !pendingConfession ||
    !pendingConfessionDef ||
    !pendingConfessionDef.canRomance ||
    pendingConfessionDef.isPlaceholder ||
    !s.classmates[pendingConfession]?.met
  ) {
    s.pendingConfessionId = null
  } else {
    s.pendingConfessionId = pendingConfession
  }
  s.pendingNegotiationId =
    typeof s.pendingNegotiationId === 'string' ? s.pendingNegotiationId : null

  // 占位角色不会产生真实恋爱结局，清掉历史上可能写入的占位表白 CG 解锁记录。
  try {
    const meta = getMetaProfile()
    const cleaned = meta.unlockedCgs.filter((id) => !PLACEHOLDER_CONFESSION_CG_IDS.has(id))
    if (cleaned.length !== meta.unlockedCgs.length) {
      meta.unlockedCgs = cleaned
      saveMetaProfile(meta)
    }
  } catch {
    // 元数据清理失败不应阻止存档读取
  }

  s.version = 2
  return s
}

interface StoredEnvelope {
  meta: SaveSlotMeta
  state: GameState
}

export function buildSaveMeta(slotId: string, state: GameState): SaveSlotMeta {
  const calendar = buildCalendar(state.birthYear)
  const turn = Math.min(calendar.length, Math.max(1, state.turn))
  const t = calendar[turn - 1]
  const exams = Array.isArray(state.examHistory) ? state.examHistory : []
  const lastExam = exams[exams.length - 1]
  return {
    slotId,
    savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    playerName: state.playerName || '林致远',
    gradeLabel: t ? `${t.gradeLabel} · ${t.periodLabel}` : '已毕业',
    year: t?.year ?? state.birthYear + 18,
    turn,
    schoolTier: state.schoolTier,
    latestExamSummary: lastExam
      ? `${lastExam.examTitle} ${lastExam.totalScore}/${lastExam.fullTotalScore} (第${lastExam.gradeRank}名)`
      : '尚无考试记录'
  }
}

export function saveToSlot(slotId: string, state: GameState): SaveSlotMeta | null {
  try {
    const storage = getStorage()
    if (!storage) return null
    const meta = buildSaveMeta(slotId, state)
    const envelope: StoredEnvelope = {
      meta,
      state: JSON.parse(JSON.stringify(state)) as GameState
    }
    storage.setItem(`${SLOT_PREFIX}${slotId}`, JSON.stringify(envelope))
    return meta
  } catch {
    return null
  }
}

export function loadFromSlot(slotId: string): GameState | null {
  try {
    const storage = getStorage()
    if (!storage) return null
    const raw = storage.getItem(`${SLOT_PREFIX}${slotId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredEnvelope | GameState
    if (parsed && typeof parsed === 'object' && 'state' in parsed && parsed.state) {
      return migrateSaveState(parsed.state)
    }
    if (parsed && typeof parsed === 'object' && 'version' in parsed && 'turn' in parsed) {
      return migrateSaveState(parsed as GameState)
    }
    return null
  } catch {
    return null
  }
}

export function listSlots(): Array<{ slotId: string; meta: SaveSlotMeta | null }> {
  const storage = getStorage()
  return SAVE_SLOT_IDS.map((slotId) => {
    if (!storage) return { slotId, meta: null }
    try {
      const raw = storage.getItem(`${SLOT_PREFIX}${slotId}`)
      if (!raw) return { slotId, meta: null }
      const parsed = JSON.parse(raw) as StoredEnvelope
      return { slotId, meta: parsed.meta ?? null }
    } catch {
      return { slotId, meta: null }
    }
  })
}

export function deleteSlot(slotId: string): boolean {
  try {
    const storage = getStorage()
    if (!storage) return false
    storage.removeItem(`${SLOT_PREFIX}${slotId}`)
    return true
  } catch {
    return false
  }
}

/** 清空自动存档与全部手动存档位；跨周目 meta（档案馆/名人堂）不在存档位内，不受影响。 */
export function clearAllSaves(): boolean {
  let ok = true
  for (const slotId of SAVE_SLOT_IDS) {
    if (!deleteSlot(slotId)) ok = false
  }
  return ok
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify(
    {
      app: 'student-age-2030',
      version: state.version,
      exportedAt: new Date().toISOString(),
      state
    },
    null,
    2
  )
}

export function importSaveJson(rawText: string): GameState {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('存档内容为空，请粘贴完整的存档 JSON。')
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new Error('存档 JSON 解析失败，请检查内容是否完整。')
  }
  const candidate =
    isRecord(parsed) && 'state' in parsed ? (parsed.state as unknown) : parsed
  if (!isRecord(candidate)) {
    throw new Error('存档 JSON 结构无效或版本不兼容')
  }
  const c = candidate as Partial<GameState>
  if (
    typeof c.turn !== 'number' ||
    !Number.isFinite(c.turn) ||
    c.turn < 1 ||
    c.turn > 78
  ) {
    throw new Error('存档回合数无效，无法导入。')
  }
  if (!isRecord(c.subjects)) {
    throw new Error('存档缺少学科数据，无法导入。')
  }
  if (!isRecord(c.vitals)) {
    throw new Error('存档缺少角色状态数据，无法导入。')
  }
  return migrateSaveState(candidate as unknown as GameState)
}

export function recordHallOfFame(state: GameState): HallOfFameEntry[] {
  if (!state.endingResult) return getHallOfFame()
  const entry: HallOfFameEntry = {
    id: `hof_${Date.now()}`,
    finishedAt: new Date().toLocaleDateString('zh-CN'),
    playerName: state.playerName,
    birthYear: state.birthYear,
    finalScore: state.endingResult.finalScore,
    runTotalScore: state.endingResult.runTotalScore,
    honorRankTitle: state.endingResult.honorRankTitle,
    universityName: state.endingResult.universityName,
    majorName: state.endingResult.majorName,
    careerTitle: state.endingResult.careerTitle,
    achievementsCount: state.endingResult.achievements.length
  }
  const existing = getHallOfFame()
  const updated = [entry, ...existing].slice(0, 12)
  const storage = getStorage()
  if (storage) {
    storage.setItem(HALL_KEY, JSON.stringify(updated))
  }
  return updated
}

export function getHallOfFame(): HallOfFameEntry[] {
  const storage = getStorage()
  if (!storage) return []
  const raw = storage.getItem(HALL_KEY)
  if (!raw) return []
  try {
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}
