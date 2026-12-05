import { buildCalendar } from '../data/phases'
import type { ConditionSpec, GameState, PersonalityStats } from '../types/game'

export function evaluateCondition(
  state: GameState,
  cond?: ConditionSpec
): boolean {
  if (!cond) return true

  const calendar = buildCalendar(state.birthYear)
  const turnInfo = calendar[state.turn - 1]
  if (!turnInfo) return false

  if (cond.stage && turnInfo.stage !== cond.stage) return false
  if (cond.stages && !cond.stages.includes(turnInfo.stage)) return false
  if (cond.exactTurn !== undefined && state.turn !== cond.exactTurn) return false
  if (cond.minTurn !== undefined && state.turn < cond.minTurn) return false
  if (cond.maxTurn !== undefined && state.turn > cond.maxTurn) return false
  if (cond.schoolTier && state.schoolTier !== cond.schoolTier) return false
  if (cond.minStress !== undefined && state.vitals.stress < cond.minStress) {
    return false
  }
  if (cond.minMoney !== undefined && state.money < cond.minMoney) {
    return false
  }
  if (cond.hasFlag && !state.flags[cond.hasFlag]) return false
  if (cond.notFlag && state.flags[cond.notFlag]) return false

  if (cond.minStat) {
    for (const [k, v] of Object.entries(cond.minStat)) {
      const key = k as keyof PersonalityStats
      if (v !== undefined && state.stats[key] < v) return false
    }
  }

  if (cond.minAffinity) {
    for (const [id, minVal] of Object.entries(cond.minAffinity)) {
      if ((state.classmates[id]?.affinity ?? 0) < minVal) return false
    }
  }

  if (cond.minInflated !== undefined) {
    const totalInflated = Object.values(state.subjects).reduce(
      (sum, s) => sum + s.inflated,
      0
    )
    if (totalInflated < cond.minInflated) return false
  }

  return true
}
