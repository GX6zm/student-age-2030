import { describe, expect, it } from 'vitest'
import { getRomancePartnerId, getRomanceTier } from '../../data/romance'
import { createInitialState } from '../stateFactory'
import { advanceTurn, applyEventEffects, performAction } from '../turnEngine'

function makeRomanceState() {
  const state = createInitialState({
    playerName: '测试',
    gender: 'boy',
    birthYear: 2012,
    familyPerk: 'warm'
  })
  state.turn = 50
  state.money = 500
  state.vitals.energy = 100
  state.classmates.lin_zhixia.met = true
  return state
}

describe('Romance line (intimacy / dates / neglect)', () => {
  it('rejects dates without a partner, then lets dates raise intimacy once per turn', () => {
    const state = makeRomanceState()
    expect(performAction(state, 'date_partner').ok).toBe(false)

    applyEventEffects(state, {
      setRelationMode: { classmateId: 'lin_zhixia', mode: 'romance' }
    })
    expect(getRomancePartnerId(state)).toBe('lin_zhixia')
    expect(state.classmates.lin_zhixia.intimacy).toBe(40)

    const energyBefore = state.vitals.energy
    const moneyBefore = state.money
    const res = performAction(state, 'date_partner')
    expect(res.ok).toBe(true)
    expect(state.classmates.lin_zhixia.intimacy).toBeGreaterThan(40)
    expect(state.vitals.energy).toBeLessThan(energyBefore)
    expect(state.money).toBe(moneyBefore - 25)

    expect(performAction(state, 'date_partner').ok).toBe(false)
  })

  it('maps intimacy to tiers', () => {
    expect(getRomanceTier(30)).toBe('暧昧期')
    expect(getRomanceTier(140)).toBe('热恋期')
    expect(getRomanceTier(300)).toBe('相守期')
  })

  it('neglect lowers intimacy and eventually downgrades romance to bestie', () => {
    const state = makeRomanceState()
    applyEventEffects(state, {
      setRelationMode: { classmateId: 'lin_zhixia', mode: 'romance' }
    })
    const mate = state.classmates.lin_zhixia
    mate.lastDateTurn = state.turn - 6
    mate.intimacy = 50
    advanceTurn(state)
    expect(mate.intimacy).toBeLessThan(50)
    expect(mate.relationMode).toBe('romance')

    mate.intimacy = 11
    mate.lastDateTurn = state.turn - 6
    advanceTurn(state)
    expect(mate.relationMode).toBe('bestie')
  })
})
