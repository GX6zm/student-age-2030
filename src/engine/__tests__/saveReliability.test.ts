import { afterEach, describe, expect, it, vi } from 'vitest'
import { CLASSMATES } from '../../data/characters'
import { ALL_SUBJECT_IDS, getActiveSubjectsForTurn } from '../../data/phases'
import type { GameState } from '../../types/game'
import { getRomancePartnerId } from '../../data/romance'
import {
  clearAllSaves,
  deleteSlot,
  exportSaveJson,
  importSaveJson,
  loadFromSlot,
  migrateSaveState,
  saveToSlot
} from '../saveManager'
import { createInitialState } from '../stateFactory'
import { ALL_EVENTS, attemptConfession, resolveEventChoice } from '../turnEngine'

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => (data.has(key) ? data.get(key)! : null),
    setItem: (key: string, value: string) => {
      data.set(key, String(value))
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
    clear: () => data.clear(),
    key: (index: number) => [...data.keys()][index] ?? null,
    get length() {
      return data.size
    }
  }
}

function makeLegacy(overrides: Record<string, unknown> = {}): GameState {
  const base = createInitialState({
    playerName: '旧档同学',
    gender: 'boy',
    birthYear: 2012,
    familyPerk: 'scholar'
  })
  const raw = JSON.parse(JSON.stringify(base)) as Record<string, any>
  raw.version = 1
  raw.turn = 44
  for (const key of [
    'subjectSelection',
    'pendingEventId',
    'pendingExamTurn',
    'pendingSubjectSelect',
    'pendingEnding',
    'endingResult',
    'examHistory',
    'socialPosts',
    'messages',
    'turnLog',
    'turnBrief',
    'unlockedAchievements',
    'aiMinigamesWon',
    'totalStudies',
    'turnHotSubjects',
    'lastStudiedSubject',
    'sameSubjectStreak',
    'pendingStudyQuiz',
    'bookProgress',
    'bookPagesProgress',
    'activeBookId',
    'keepsakes',
    'parentBond',
    'parentTalkedThisTurn',
    'restedThisTurn',
    'dateThisTurn',
    'ownedGear',
    'unlockedStrategies',
    'equippedStrategies',
    'flags',
    'triggeredEvents',
    'stats',
    'tendencies',
    'methodologies',
    'values',
    'achIncentives',
    'pendingAchChoices',
    'pendingWorldviewPick',
    'explorePerks',
    'highSchoolStrategies',
    'attrMilestonesClaimed',
    'negotiationLevels',
    'negotiationLoseStreak',
    'clubProject',
    'pendingConfessionId',
    'pendingNegotiationId'
  ]) {
    delete raw[key]
  }
  raw.subjects = { math: raw.subjects.math }
  delete raw.classmates.heroine_4
  raw.classmates.lin_zhixia = {
    ...raw.classmates.lin_zhixia,
    met: true,
    affinity: 200,
    relationMode: 'romance',
    intimacy: 10
  }
  raw.classmates.heroine_3 = {
    ...raw.classmates.heroine_3,
    met: true,
    affinity: 200,
    relationMode: 'romance',
    intimacy: 99,
    unlockedCgs: ['cg_h3_1', 'cg_h3_2']
  }
  raw.pendingEventId = 'evt_removed_event'
  raw.pendingExamTurn = 44
  raw.pendingSubjectSelect = true
  raw.pendingConfessionId = 'heroine_3'
  Object.assign(raw, overrides)
  return raw as unknown as GameState
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('save reliability: legacy save migration & import hardening', () => {
  it('fills all missing v1 fields and never leaves the player blocked on empty exam/event/subject-select modals', () => {
    const migrated = migrateSaveState(makeLegacy())

    expect(migrated.version).toBe(2)
    expect(migrated.subjectSelection).toEqual({
      locked: false,
      primary: null,
      electives: []
    })
    expect(getActiveSubjectsForTurn(44, migrated.subjectSelection)).toEqual([
      'chinese',
      'math',
      'english',
      'physics',
      'chemistry',
      'biology'
    ])
    expect(Object.keys(migrated.subjects).sort()).toEqual([...ALL_SUBJECT_IDS].sort())
    expect(migrated.examHistory).toEqual([])
    expect(migrated.pendingExamTurn).toBeNull()
    expect(migrated.pendingEventId).toBeNull()
    expect(migrated.pendingSubjectSelect).toBe(false)
    expect(migrated.pendingConfessionId).toBeNull()
    expect(migrated.flags.has_romance_partner).toBe(true)

    expect(migrated.classmates.heroine_4).toBeDefined()
    expect(migrated.classmates.heroine_4.met).toBe(false)
    expect(migrated.classmates.heroine_3.relationMode).toBe('bestie')
    expect(migrated.classmates.heroine_3.intimacy).toBe(0)
    expect(migrated.classmates.heroine_3.lastDateTurn).toBeUndefined()
    expect(migrated.classmates.heroine_3.unlockedCgs).toEqual(['cg_h3_1'])
    expect(migrated.classmates.lin_zhixia.relationMode).toBe('romance')
  })

  it('keeps valid pending states and restores real pending confession / event info', () => {
    const raw = makeLegacy({
      turn: 44,
      examHistory: [{ turn: 43, examId: 'high_1_7' }],
      pendingExamTurn: null,
      pendingSubjectSelect: true,
      pendingEventId: 'story_e1_ch05_afterschool',
      pendingConfessionId: 'lin_zhixia',
      triggeredEvents: []
    })
    const migrated = migrateSaveState(raw)

    expect(migrated.pendingSubjectSelect).toBe(true)
    expect(migrated.pendingEventId).toBe('story_e1_ch05_afterschool')
    expect(migrated.pendingConfessionId).toBe('lin_zhixia')
    expect(migrated.flags.has_romance_partner).toBe(true)
  })

  it('keeps pendingExamTurn only when the current turn actually has an exam', () => {
    const migrated = migrateSaveState(
      makeLegacy({
        turn: 43,
        examHistory: [],
        pendingExamTurn: 43,
        pendingSubjectSelect: false,
        pendingEventId: null,
        pendingConfessionId: null
      })
    )
    expect(migrated.pendingExamTurn).toBe(43)
    expect(migrated.pendingSubjectSelect).toBe(false)

    const stale = migrateSaveState(
      makeLegacy({
        turn: 44,
        pendingExamTurn: 44,
        pendingSubjectSelect: false,
        pendingEventId: null,
        pendingConfessionId: null
      })
    )
    expect(stale.pendingExamTurn).toBeNull()
  })

  it('imports exported saves and rejects malformed JSON with clear messages', () => {
    const state = createInitialState({
      playerName: '导入测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    state.turn = 16
    state.classmates.lin_zhixia.met = true
    state.pendingConfessionId = 'lin_zhixia'

    const restored = importSaveJson(exportSaveJson(state))
    expect(restored.playerName).toBe('导入测试')
    expect(restored.pendingConfessionId).toBe('lin_zhixia')
    expect(restored.subjectSelection).toEqual({
      locked: false,
      primary: null,
      electives: []
    })

    expect(() => importSaveJson('')).toThrow('存档内容为空')
    expect(() => importSaveJson('{oops')).toThrow('解析失败')
    expect(() => importSaveJson('[]')).toThrow('结构无效')
    expect(() =>
      importSaveJson(JSON.stringify({ turn: 0, subjects: {}, vitals: {} }))
    ).toThrow('回合数无效')
    expect(() =>
      importSaveJson(JSON.stringify({ turn: 1, vitals: {} }))
    ).toThrow('缺少学科数据')
    expect(() =>
      importSaveJson(JSON.stringify({ turn: 1, subjects: state.subjects }))
    ).toThrow('缺少角色状态数据')
  })

  it('migrates an old high-school save imported as raw JSON without losing the run or crashing on day 44', () => {
    const raw = JSON.parse(JSON.stringify(makeLegacy())) as Record<string, unknown>
    raw.gender = 'girl'
    raw.pendingEventId = 'evt_removed_event'
    raw.pendingConfessionId = 'heroine_3'
    const migrated = importSaveJson(JSON.stringify(raw))
    expect(migrated.turn).toBe(44)
    expect(migrated.gender).toBe('boy')
    expect(migrated.playerName).toBe('旧档同学')
    expect(migrated.subjectSelection.locked).toBe(false)
    expect(migrated.pendingEventId).toBeNull()
    expect(migrated.pendingConfessionId).toBeNull()
    expect(migrated.classmates.lin_zhixia.relationMode).toBe('romance')
    expect(migrated.classmates.heroine_3.relationMode).toBe('bestie')
  })
})

describe('save reliability: storage failures & placeholder CG cleanup', () => {
  it('returns null/false instead of throwing when localStorage is full or unavailable', () => {
    const state = createInitialState({
      playerName: '存储测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'tech'
    })
    const brokenStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      }
    }
    vi.stubGlobal('window', { localStorage: brokenStorage })

    expect(saveToSlot('slot1', state)).toBeNull()
    expect(deleteSlot('slot1')).toBe(false)
    expect(clearAllSaves()).toBe(false)
  })

  it('round-trips a manual save through storage and cleans placeholder confession CG from meta', () => {
    const storage = createMemoryStorage({
      sa2030_meta_v1: JSON.stringify({
        honorPoints: 5,
        totalRuns: 2,
        unlockedShopIds: [],
        talentBonusPoints: 0,
        unlockedCgs: ['cg_h3_2', 'cg_lin_2', 'cg_h5_2'],
        minigameCleared: {}
      })
    })
    vi.stubGlobal('window', { localStorage: storage })

    migrateSaveState(makeLegacy())
    const meta = JSON.parse(storage.getItem('sa2030_meta_v1')!) as {
      unlockedCgs: string[]
    }
    expect(meta.unlockedCgs).toEqual(['cg_lin_2'])

    const state = createInitialState({
      playerName: '存档往返',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 16
    const saved = saveToSlot('slot2', state)
    expect(saved?.playerName).toBe('存档往返')
    expect(saved?.turn).toBe(16)

    const loaded = loadFromSlot('slot2')
    expect(loaded?.playerName).toBe('存档往返')
    expect(loaded?.subjectSelection).toEqual({
      locked: false,
      primary: null,
      electives: []
    })
    expect(deleteSlot('slot2')).toBe(true)
    expect(loadFromSlot('slot2')).toBeNull()
  })

  it('clears auto and manual slots while keeping the cross-run meta profile', () => {
    const storage = createMemoryStorage()
    vi.stubGlobal('window', { localStorage: storage })
    const state = createInitialState({
      playerName: '清档测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })

    expect(saveToSlot('auto', state)).not.toBeNull()
    expect(saveToSlot('slot1', state)).not.toBeNull()
    expect(saveToSlot('slot3', state)).not.toBeNull()
    storage.setItem('sa2030_meta_v1', JSON.stringify({ honorPoints: 99 }))

    expect(clearAllSaves()).toBe(true)
    expect(loadFromSlot('auto')).toBeNull()
    expect(loadFromSlot('slot1')).toBeNull()
    expect(loadFromSlot('slot3')).toBeNull()
    expect(storage.getItem('sa2030_meta_v1')).toContain('honorPoints')
  })
})

describe('placeholder confession loophole', () => {
  it('blocks direct placeholder confession without charging mood/trust', () => {
    const state = createInitialState({
      playerName: '占位测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 16
    const placeholder = CLASSMATES.find((cm) => cm.isPlaceholder)!
    const cs = state.classmates[placeholder.id]
    cs.met = true
    cs.affinity = 200
    state.vitals.mood = 100
    state.trust = 100
    const beforeMood = state.vitals.mood
    const beforeTrust = state.trust

    const res = attemptConfession(state, placeholder.id, () => 0)
    expect(res.ok).toBe(false)
    expect(res.success).toBe(false)
    expect(res.message).toContain('专属剧情尚未完成')
    expect(state.vitals.mood).toBe(beforeMood)
    expect(state.trust).toBe(beforeTrust)
    expect(cs.relationMode).not.toBe('romance')
  })

  it('ignores placeholder relations in getRomancePartnerId and force-downgrades/removes placeholder triggers', () => {
    const state = createInitialState({
      playerName: '占位测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 16
    const placeholder = CLASSMATES.find((cm) => cm.isPlaceholder)!
    const cs = state.classmates[placeholder.id]
    cs.met = true
    cs.affinity = 200

    // 占位角色即使残留 romance 状态，也不能被当成恋爱对象
    cs.relationMode = 'romance'
    expect(getRomancePartnerId(state)).toBeNull()

    // 强行传入 romance 关系效果时，占位角色只能落为 bestie
    const routeEv = ALL_EVENTS.find((ev) => ev.id === 'route_h3_4')!
    const fakeRomanceChoice = {
      ...routeEv.choices[0],
      effects: {
        setRelationMode: {
          classmateId: placeholder.id,
          mode: 'romance' as const
        }
      }
    }
    resolveEventChoice(state, routeEv, fakeRomanceChoice)
    expect(cs.relationMode).toBe('bestie')

    // 占位角色第四幕的 promptConfessionId 不会写入 pendingConfessionId
    const romanceChoice = routeEv.choices.find(
      (choice) => choice.effects.promptConfessionId
    )!
    resolveEventChoice(state, routeEv, romanceChoice)
    expect(state.pendingConfessionId).toBeNull()
    expect(cs.affinity).toBeGreaterThan(200)

    // 真实可攻略角色不受影响
    const lin = state.classmates.lin_zhixia
    lin.met = true
    lin.affinity = 200
    lin.relationMode = 'romance'
    expect(getRomancePartnerId(state)).toBe('lin_zhixia')
  })
})
