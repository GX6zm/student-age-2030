import { buildCalendar } from '../data/phases'
import type { GameState, HallOfFameEntry, SaveSlotMeta } from '../types/game'

const SLOT_PREFIX = 'sa2030_save_'
const HALL_KEY = 'sa2030_hall_of_fame'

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
      return parsed.state
    }
    if ('version' in parsed && 'turn' in parsed) {
      return parsed as GameState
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
  return candidate as GameState
}

export function recordHallOfFame(state: GameState): HallOfFameEntry[] {
  if (!state.endingResult) return getHallOfFame()
  const entry: HallOfFameEntry = {
    id: `hof_${Date.now()}`,
    finishedAt: new Date().toLocaleDateString('zh-CN'),
    playerName: state.playerName,
    birthYear: state.birthYear,
    finalScore: state.endingResult.finalScore,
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
