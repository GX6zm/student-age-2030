import { CLASSMATES } from '../data/characters'
import { ALL_SUBJECT_IDS, buildCalendar } from '../data/phases'
import type {
  ClassmateState,
  GameState,
  HallOfFameEntry,
  MetaProfile,
  SaveSlotMeta
} from '../types/game'

const SLOT_PREFIX = 'sa2030_save_'
const HALL_KEY = 'sa2030_hall_of_fame'
const META_KEY = 'sa2030_meta_v1'

export const SAVE_SLOT_IDS = ['auto', 'slot1', 'slot2', 'slot3'] as const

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
  const storage = getStorage()
  if (!storage) return
  storage.setItem(META_KEY, JSON.stringify(meta))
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
 * 兼容旧版 v1 存档并补全 StudentAge 体系字段
 */
export function migrateSaveState(raw: GameState): GameState {
  const s = raw as GameState
  if (!s.difficulty) s.difficulty = 'normal'
  if (!s.talents) {
    s.talents = {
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
  }
  if (!s.personalityAxes) {
    s.personalityAxes = {
      social: 'extrovert',
      mindset: 'open',
      judgment: 'rational',
      drive: 'driven'
    }
  }
  if (!s.personalityMechanism) s.personalityMechanism = 'diary'
  if (!s.activeMoodMode) s.activeMoodMode = 'happy'
  if (s.mottoLevel === undefined) s.mottoLevel = 0
  if (s.mechanismUsedThisTurn === undefined) s.mechanismUsedThisTurn = false
  if (s.worldview === undefined) s.worldview = null
  if (s.worldviewLevel === undefined) s.worldviewLevel = 0
  if (!s.currentLocation) s.currentLocation = 'classroom'
  if (!s.classmateLocations) s.classmateLocations = { lin_zhixia: 'classroom' }
  if (!s.encounteredThisTurn) s.encounteredThisTurn = []
  if (s.enthusiasm === undefined) s.enthusiasm = 15
  if (s.trust === undefined) s.trust = 12
  if (s.experience === undefined) s.experience = 0
  if (s.achievement === undefined) s.achievement = 0
  if (s.strategyPoints === undefined) s.strategyPoints = 0
  if (s.explorePoints === undefined) s.explorePoints = 0
  if (s.studyPressure === undefined) s.studyPressure = 0
  if (s.studyCountThisTurn === undefined) s.studyCountThisTurn = 0
  if (s.jobCountThisTurn === undefined) s.jobCountThisTurn = 0
  if (s.homeworkDoneThisTurn === undefined) s.homeworkDoneThisTurn = false
  if (s.undoHomeworkStreak === undefined) s.undoHomeworkStreak = 0
  if (s.reviewCharges === undefined) s.reviewCharges = 1
  if (!s.tendencies) {
    s.tendencies = { upright: 10, rebel: 10, greed: 10, tact: 10, calm: 10, brave: 10 }
  }
  if (!s.methodologies) s.methodologies = []
  if (!s.values) s.values = []
  if (!s.achIncentives) s.achIncentives = []
  if (s.pendingAchChoices === undefined) s.pendingAchChoices = null
  if (s.pendingWorldviewPick === undefined) s.pendingWorldviewPick = false
  if (s.limitBreakStat === undefined) s.limitBreakStat = null
  if (!s.explorePerks) s.explorePerks = []
  if (!s.highSchoolStrategies) s.highSchoolStrategies = []
  if (s.meditationCount === undefined) s.meditationCount = 0
  if (!s.attrMilestonesClaimed) {
    s.attrMilestonesClaimed = { logic: 0, eq: 0, health: 0 }
  }
  if (s.achRankClaimed === undefined) s.achRankClaimed = 0
  if (s.readSpeed === undefined) s.readSpeed = 10
  if (!s.bookPagesProgress) s.bookPagesProgress = {}
  if (!s.negotiationLevels) {
    s.negotiationLevels = { allowance: 0, sleep: 0, praise: 0, gearSubsidy: false }
  }
  if (s.negotiationLoseStreak === undefined) s.negotiationLoseStreak = 0
  if (s.clubProject === undefined) s.clubProject = null
  if (!s.turnBrief) s.turnBrief = [...(s.turnLog ?? []).slice(0, 5)]
  if (s.pendingConfessionId === undefined) s.pendingConfessionId = null
  if (s.pendingNegotiationId === undefined) s.pendingNegotiationId = null

  for (const sid of ALL_SUBJECT_IDS) {
    if (s.subjects[sid]) {
      if (s.subjects[sid].progress === undefined) {
        s.subjects[sid].progress = Math.max(1, Math.round((s.subjects[sid].mastery ?? 35) * 0.25))
      }
      if (s.subjects[sid].reviewBonus === undefined) {
        s.subjects[sid].reviewBonus = 0
      }
    }
  }
  for (const cm of CLASSMATES) {
    if (!s.classmates[cm.id]) {
      const fresh: ClassmateState = {
        id: cm.id,
        met: false,
        affinity: 0,
        followed: false,
        studyTogetherCount: 0,
        routeStage: 0,
        relationMode: 'normal',
        intimacy: 0,
        socialCountThisTurn: 0,
        giftedThisTurn: false,
        vindicateStoryBonus: 0,
        compatibility: 50,
        unlockedCgs: []
      }
      s.classmates[cm.id] = fresh
    } else {
      const cs = s.classmates[cm.id]
      if (!cm.canRomance && cs.relationMode === 'romance') {
        cs.relationMode = 'bestie'
      }
      if (cs.followed === undefined) cs.followed = cs.met && cs.affinity >= 15
      if (cs.socialCountThisTurn === undefined) cs.socialCountThisTurn = 0
      if (cs.compatibility === undefined) cs.compatibility = 50
      if (!cs.unlockedCgs) cs.unlockedCgs = []
    }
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
  const t = calendar[state.turn - 1]
  const lastExam = state.examHistory[state.examHistory.length - 1]
  return {
    slotId,
    savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    playerName: state.playerName,
    gradeLabel: t ? `${t.gradeLabel} · ${t.periodLabel}` : '已毕业',
    year: t?.year ?? state.birthYear + 18,
    turn: state.turn,
    schoolTier: state.schoolTier,
    latestExamSummary: lastExam
      ? `${lastExam.examTitle} ${lastExam.totalScore}/${lastExam.fullTotalScore} (第${lastExam.gradeRank}名)`
      : '尚无考试记录'
  }
}

export function saveToSlot(slotId: string, state: GameState): SaveSlotMeta | null {
  const storage = getStorage()
  const meta = buildSaveMeta(slotId, state)
  if (!storage) return meta
  const envelope: StoredEnvelope = {
    meta,
    state: JSON.parse(JSON.stringify(state))
  }
  storage.setItem(`${SLOT_PREFIX}${slotId}`, JSON.stringify(envelope))
  return meta
}

export function loadFromSlot(slotId: string): GameState | null {
  const storage = getStorage()
  if (!storage) return null
  const raw = storage.getItem(`${SLOT_PREFIX}${slotId}`)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredEnvelope | GameState
    if ('state' in parsed && parsed.state) {
      return migrateSaveState(parsed.state)
    }
    if ('version' in parsed && 'turn' in parsed) {
      return migrateSaveState(parsed as GameState)
    }
  } catch {
    return null
  }
  return null
}

export function listSlots(): Array<{ slotId: string; meta: SaveSlotMeta | null }> {
  const storage = getStorage()
  return SAVE_SLOT_IDS.map((slotId) => {
    if (!storage) return { slotId, meta: null }
    const raw = storage.getItem(`${SLOT_PREFIX}${slotId}`)
    if (!raw) return { slotId, meta: null }
    try {
      const parsed = JSON.parse(raw) as StoredEnvelope
      return { slotId, meta: parsed.meta ?? null }
    } catch {
      return { slotId, meta: null }
    }
  })
}

export function deleteSlot(slotId: string): void {
  const storage = getStorage()
  if (!storage) return
  storage.removeItem(`${SLOT_PREFIX}${slotId}`)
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
  const parsed = JSON.parse(rawText)
  const candidate = parsed?.state ?? parsed
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    typeof candidate.turn !== 'number' ||
    !candidate.subjects ||
    !candidate.vitals
  ) {
    throw new Error('存档 JSON 结构无效或版本不兼容')
  }
  return migrateSaveState(candidate as GameState)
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
