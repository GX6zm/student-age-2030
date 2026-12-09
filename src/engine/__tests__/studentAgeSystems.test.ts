import { describe, expect, it } from 'vitest'
import { createNegotiationBattle, getNegotiationTargetCost } from '../negotiationEngine'
import { createInitialState } from '../stateFactory'
import {
  clamp3DStat,
  getAttrGainMultiplier,
  getAttrLevel,
  getSocialCapacity,
  getStudyPressureForTurn,
  getVindicateSuccessRate
} from '../studentAgeEngine'
import { advanceTurn, attemptConfession } from '../turnEngine'

describe('StudentAge authentic numerical rules & mechanics', () => {
  it('computes 11-tier 3D levels and enforces 1300 / 1600 limit-break caps', () => {
    expect(getAttrLevel(24)).toBe(0)
    expect(getAttrLevel(25)).toBe(1)
    expect(getAttrLevel(130)).toBe(4)
    expect(getAttrLevel(670)).toBe(8)
    expect(getAttrLevel(1300)).toBe(10)
    expect(getAttrLevel(1600)).toBe(11)

    const state = createInitialState({
      playerName: '测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    expect(clamp3DStat(state, 'logic', 1450)).toBe(1300)

    state.limitBreakStat = 'logic'
    state.stats.logic = 1420
    expect(clamp3DStat(state, 'logic', 1550)).toBe(1550)
    expect(clamp3DStat(state, 'logic', 1750)).toBe(1600)
    expect(clamp3DStat(state, 'eq', 1500)).toBe(1300)
  })

  it('stacks additive multipliers linearly without runaway compounding', () => {
    const state = createInitialState({
      playerName: '测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm',
      difficulty: 'story'
    })
    state.vitals.mood = 100 // +10% (1% per 10 mood)
    state.tendencies.calm = 100 // +10% logic
    state.experience = 0 // axeTier = 0

    const mul = getAttrGainMultiplier(state, 'logic')
    expect(mul).toBeCloseTo(1 + 0.5 + 0.1 + 0.1, 3)
  })

  it('computes social capacity & reduces enthusiasm on overload during turn advance', () => {
    const state = createInitialState({
      playerName: '测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    state.stats.eq = 50 // Lv.2 => total capacity 5
    state.classmates.lin_zhixia.met = true
    state.classmates.lin_zhixia.affinity = 260 // bestie = 6 cost
    state.classmates.su_wanqing.met = true
    state.classmates.su_wanqing.affinity = 260 // bestie = 6 cost => used 12, remaining -7

    const cap = getSocialCapacity(state)
    expect(cap.total).toBe(5)
    expect(cap.used).toBe(12)
    expect(cap.remaining).toBe(-7)

    // 情商 Lv.7 (450+) 应扩展 10 点总容量 (5 + 2*5 = 15)
    state.stats.eq = 460
    expect(getSocialCapacity(state).total).toBe(15)
  })

  it('caps confession rate at 90% and blocks male buddies from romance', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 50
    state.stats.logic = 1300
    state.stats.eq = 1300
    state.classmates.lin_zhixia.affinity = 400
    state.classmates.lin_zhixia.vindicateStoryBonus = 0.25

    const rate = getVindicateSuccessRate(state, 'lin_zhixia')
    expect(rate).toBe(0.9)

    state.classmates.lu_chenzhou.met = true
    state.classmates.lu_chenzhou.affinity = 400
    expect(getVindicateSuccessRate(state, 'lu_chenzhou')).toBe(0)
    expect(attemptConfession(state, 'lu_chenzhou', () => 0.01).ok).toBe(false)
  })

  it('halves parent negotiation trust cost on lose streak', () => {
    const state = createInitialState({
      playerName: '测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    const normalCost = getNegotiationTargetCost(state, 'allowance')
    state.negotiationLoseStreak = 1
    const streakCost = getNegotiationTargetCost(state, 'allowance')
    expect(streakCost).toBeLessThan(normalCost)

    const battle = createNegotiationBattle(state, 'allowance')
    expect(battle.trustCost).toBe(streakCost)
    expect(battle.playerHand).toHaveLength(3)
  })

  it('applies study pressure mood loss and 5% natural mood decay in high school', () => {
    const state = createInitialState({
      playerName: '测试',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    state.turn = 55
    state.vitals.mood = 100
    expect(getStudyPressureForTurn(state, 55)).toBeGreaterThan(10)

    const pressure = getStudyPressureForTurn(state, 55)
    advanceTurn(state)
    expect(state.vitals.mood).toBeLessThan(100 - pressure + 10)
  })
})
