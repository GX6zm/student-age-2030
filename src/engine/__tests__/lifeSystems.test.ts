import { describe, expect, it } from 'vitest'
import { KEEPSAKE_MAP } from '../../data/booksAndKeepsakes'
import { CHARACTER_ROUTE_EVENTS } from '../../data/characterRoutes'
import {
  computeStudyGain,
  getMaxEnergy,
  getTeachingBenchmarkXt,
  getTurnEnergyRecovery,
  syncSubjectMasteryFromProgress
} from '../academicEngine'
import { createInitialState } from '../stateFactory'
import {
  advanceTurn,
  buyBook,
  performAction,
  performParentInteraction,
  resolveEventChoice
} from '../turnEngine'

describe('Stamina scaling, books, keepsakes, and parent talks', () => {
  it('scales max stamina and turn recovery strictly with physical health', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    const baseRec = getTurnEnergyRecovery(state, false)

    // 体魄提升跨级（≥45 Lv.2）应提高回合体力回复；体魄达 Lv.6 (300+) 后上限扩展至 100 以上
    state.vitals.energy -= 30
    const sportRes = performAction(state, 'sport_play')
    expect(sportRes.ok).toBe(true)
    expect(state.vitals.health).toBeGreaterThan(18)

    state.vitals.health = 50 // Lv.2
    expect(getTurnEnergyRecovery(state, false)).toBeGreaterThan(baseRec)

    state.vitals.health = 320 // Lv.6
    expect(getMaxEnergy(state)).toBeGreaterThan(100)

    // 补觉每回合限 1 次，推进回合后重置
    const sleep1 = performAction(state, 'sleep_recover')
    expect(sleep1.ok).toBe(true)
    const sleep2 = performAction(state, 'sleep_recover')
    expect(sleep2.ok).toBe(false)

    advanceTurn(state)
    expect(state.restedThisTurn).toBe(false)
  })

  it('buys and reads books to completion, earning stats and keepsake passives', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 20 // 初中可买《三体》（90 页）
    state.money = 120
    state.vitals.energy = getMaxEnergy(state)
    state.subjects.physics.progress = getTeachingBenchmarkXt(20)
    syncSubjectMasteryFromProgress(state)

    const bRes = buyBook(state, 'book_threebody')
    expect(bRes.ok).toBe(true)
    expect(state.activeBookId).toBe('book_threebody')

    const logicBefore = state.stats.logic
    const physProgBefore = state.subjects.physics.progress
    const studyBefore = computeStudyGain(state, 'physics', 0.62).realDelta

    // 按页数与阅读速度（每次约 1.5x readSpeed 页）读完 90 页《三体》
    for (let i = 0; i < 6 && (state.bookProgress?.book_threebody ?? 0) < 3; i++) {
      state.vitals.energy = getMaxEnergy(state)
      expect(performAction(state, 'read_book').ok).toBe(true)
    }

    expect(state.bookProgress?.book_threebody).toBe(3)
    expect(state.stats.logic).toBeGreaterThan(logicBefore)
    expect(state.subjects.physics.progress).toBeGreaterThan(physProgBefore)
    expect(state.keepsakes).toContain('ks_threebody_mark')
    expect(KEEPSAKE_MAP.ks_threebody_mark).toBeDefined()

    // 珍视物水滴金属书签提供常驻全科学习加成
    const studyAfter = computeStudyGain(state, 'physics', 0.62).realDelta
    expect(studyAfter).toBeGreaterThan(studyBefore)
  })

  it('supports parent conversations and unlocks family photo keepsake at bond 65', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'girl',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    state.parentBond = 60

    const p1 = performParentInteraction(state, 'chat')
    expect(p1.ok).toBe(true)
    expect(p1.dialogue.length).toBeGreaterThan(5)
    expect(state.parentBond).toBeGreaterThanOrEqual(65)
    expect(state.keepsakes).toContain('ks_family_photo')

    // 每回合限制 1 次家长深度互动
    const p2 = performParentInteraction(state, 'allowance')
    expect(p2.ok).toBe(false)

    // 验证个人线信物授予
    const lin1 = CHARACTER_ROUTE_EVENTS.find((e) => e.id === 'route_lin_1')!
    resolveEventChoice(state, lin1, lin1.choices[0])
    expect(state.keepsakes).toContain('ks_sticker')
  })
})
