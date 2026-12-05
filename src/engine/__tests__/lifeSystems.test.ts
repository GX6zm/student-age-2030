import { describe, expect, it } from 'vitest'
import { KEEPSAKE_MAP } from '../../data/booksAndKeepsakes'
import { CHARACTER_ROUTE_EVENTS } from '../../data/characterRoutes'
import {
  computeStudyGain,
  getMaxEnergy,
  getTurnEnergyRecovery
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
    const baseCap = getMaxEnergy(state)
    const baseRec = getTurnEnergyRecovery(state, false)

    // 消耗体力后锻炼提升体魄，应立刻提高上限与回复速度
    state.vitals.energy -= 30
    const sportRes = performAction(state, 'sport_play')
    expect(sportRes.ok).toBe(true)

    expect(getMaxEnergy(state)).toBeGreaterThan(baseCap)
    expect(getTurnEnergyRecovery(state, false)).toBeGreaterThan(baseRec)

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
    state.turn = 20 // 初中可买《三体》
    state.money = 120
    state.vitals.energy = getMaxEnergy(state)

    const bRes = buyBook(state, 'book_threebody')
    expect(bRes.ok).toBe(true)
    expect(state.activeBookId).toBe('book_threebody')

    const logicBefore = state.stats.logic
    const physBefore = state.subjects.physics.mastery
    const studyBefore = computeStudyGain(state, 'physics', 8).realDelta

    // 分 3 节读完《三体》
    expect(performAction(state, 'read_book').ok).toBe(true)
    expect(performAction(state, 'read_book').ok).toBe(true)
    expect(performAction(state, 'read_book').ok).toBe(true)

    expect(state.bookProgress?.book_threebody).toBe(3)
    expect(state.stats.logic).toBeGreaterThan(logicBefore)
    expect(state.subjects.physics.mastery).toBeGreaterThan(physBefore)
    expect(state.keepsakes).toContain('ks_threebody_mark')
    expect(KEEPSAKE_MAP.ks_threebody_mark).toBeDefined()

    // 珍视物水滴金属书签提供常驻全科学习加成
    const studyAfter = computeStudyGain(state, 'physics', 8).realDelta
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
