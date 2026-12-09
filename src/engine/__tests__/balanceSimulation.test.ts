import { describe, expect, it } from 'vitest'
import { ALL_EVENTS, advanceTurn, confirmSubjectSelection, performAction, performParentInteraction, resolveEventChoice } from '../turnEngine'
import { TOTAL_TURNS, buildCalendar, getActiveSubjectsForTurn } from '../../data/phases'
import {
  applyStageDifficultyTransition,
  computeStudyGain,
  getDisplayStudyEfficiency,
  getTeachingBenchmarkXt,
  simulateExam
} from '../academicEngine'
import { createInitialState } from '../stateFactory'

function runPlaythrough(mode: 'casual' | 'balanced' | 'hardcore') {
  const state = createInitialState({
    playerName: mode,
    gender: 'boy',
    birthYear: 2012,
    familyPerk: mode === 'hardcore' ? 'scholar' : mode === 'balanced' ? 'warm' : 'warm'
  })
  const calendar = buildCalendar(state.birthYear)

  const checkpoints = {
    firstReach: {} as Record<string, number>,
    finalMastery: {} as Record<string, number>,
    t12Math: 0,
    placementRatio: 0,
    zhongkaoRatio: 0,
    gaokaoScore: 0,
    finalLogic: 0
  }

  for (let step = 1; step <= TOTAL_TURNS; step++) {
    // 处理事件
    if (state.pendingEventId) {
      const ev = ALL_EVENTS.find((e) => e.id === state.pendingEventId)
      if (ev) {
        const picked =
          mode === 'hardcore' ? ev.choices[0] : ev.choices[ev.choices.length - 1]
        resolveEventChoice(state, ev, picked)
      }
    }

    const tInfo = calendar[state.turn - 1]
    const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)

    // Hardcore：中后期自动装配实用策略并保持无水状态
    if (mode === 'hardcore') {
      if (tInfo.stage === 'elementary') {
        state.equippedStrategies = ['mistake_book', 'regular_sleep']
      } else if (tInfo.stage === 'middle') {
        state.equippedStrategies = ['mistake_book', 'pomodoro', 'regular_sleep']
      } else {
        state.equippedStrategies = [
          'mistake_book',
          'pomodoro',
          'ai_deep_dive',
          'regular_sleep'
        ]
        state.stats.discipline = Math.max(state.stats.discipline, 60)
        state.stats.tech = Math.max(state.stats.tech, 50)
        if (!state.ownedGear.includes('gear_bluebook') && state.money >= 98) {
          state.ownedGear.push('gear_bluebook')
          state.money -= 98
        }
        if (!state.ownedGear.includes('gear_anc_earphone') && state.money >= 420) {
          state.ownedGear.push('gear_anc_earphone')
          state.money -= 420
        }
      }
    } else if (mode === 'balanced') {
      if (tInfo.stage !== 'elementary') {
        state.equippedStrategies = ['mistake_book', 'pomodoro', 'regular_sleep']
      }
    } else {
      state.equippedStrategies = ['regular_sleep']
    }

    // 每日行动规划
    if (mode === 'casual') {
      // 休闲玩家：不做作业/不复习，每回合仅主动学习 1 次，剩下踢球、逛街、找爸妈
      const weakest = [...active].sort(
        (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
      )[0]
      if (state.vitals.energy >= 24) performAction(state, 'study_focus', weakest)
      if (state.vitals.energy >= 14) performAction(state, 'sport_play')
      if (!state.parentTalkedThisTurn && state.vitals.energy >= 12) {
        performParentInteraction(state, 'chat')
      }
      if (state.vitals.energy >= 12) performAction(state, 'citywalk_anime')
    } else if (mode === 'balanced') {
      // 均衡玩家：优先完成作业 + 2 次主动学习 + 阶段复习 + 减压休息
      if (!state.homeworkDoneThisTurn && state.vitals.energy >= 24) {
        performAction(state, 'do_homework')
      }
      let guard = 0
      while (state.vitals.energy >= 16 && guard < 4) {
        guard++
        if (state.vitals.stress >= 58) {
          performAction(state, 'sport_play')
        } else if (state.vitals.energy < 24 && !state.restedThisTurn) {
          performAction(state, 'sleep_recover')
        } else if (
          (state.reviewCharges ?? 0) > 0 &&
          state.motivation >= 10 &&
          state.turn % 4 === 0 &&
          guard === 1
        ) {
          performAction(state, 'review_study')
        } else if (guard <= 2) {
          const candidates = [...active].filter((s) => s !== state.lastStudiedSubject)
          const weakest = [...candidates].sort(
            (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
          )[0] ?? active[0]
          const r = performAction(state, 'study_focus', weakest)
          if (!r.ok) performAction(state, 'sport_play')
        } else {
          performAction(state, 'sport_play')
        }
      }
    } else {
      // 硬核优化玩家：完成作业 + 阶段复习 + 初中体育特训 + 抓热区/举一反三高效冲刺 + 保持高心情
      if (!state.homeworkDoneThisTurn && state.vitals.energy >= 16) {
        performAction(state, 'do_homework')
      }
      if ((state.reviewCharges ?? 0) > 0 && state.motivation >= 12 && state.vitals.energy >= 16) {
        performAction(state, 'review_study')
      }
      if (tInfo.stage === 'middle' && state.subjects.pe.mastery < 80 && state.vitals.energy >= 18) {
        performAction(state, 'pe_drill')
      }
      if (state.vitals.mood < 48 && state.vitals.energy >= 12) {
        performAction(state, 'citywalk_anime')
      }
      let guard = 0
      while (state.vitals.energy >= 14 && guard < 5) {
        guard++
        if (state.vitals.stress >= 55) {
          performAction(state, 'sport_play')
          continue
        }
        if (state.vitals.energy < 22 && !state.restedThisTurn) {
          performAction(state, 'sleep_recover')
          continue
        }
        const candidates = [...active].filter(
          (s) => s !== state.lastStudiedSubject
        )
        const hotCandidate = (state.turnHotSubjects ?? []).find((s) =>
          candidates.includes(s)
        )
        const target =
          hotCandidate ??
          [...candidates].sort(
            (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
          )[0] ??
          active[0]
        const res = performAction(state, 'study_focus', target)
        if (!res.ok) {
          performAction(state, 'sport_play')
          break
        }
      }
    }

    if (step === 12) {
      checkpoints.t12Math = state.subjects.math.mastery
    }
    for (const sid of active) {
      const m = state.subjects[sid].mastery
      for (const th of [80, 90, 100]) {
        const key = `${sid}@${th}`
        if (m >= th && checkpoints.firstReach[key] === undefined) {
          checkpoints.firstReach[key] = step
        }
      }
      if (step === TOTAL_TURNS) checkpoints.finalMastery[sid] = m
    }

    // 模拟考试
    if (tInfo.examId) {
      const bonus =
        mode === 'hardcore' ? 0.08 : mode === 'balanced' ? 0.03 : 0.0
      const strat =
        mode === 'hardcore'
          ? state.stats.logic >= 55
            ? 'ambitious'
            : 'careful'
          : 'steady'
      const rec = simulateExam(state, strat, bonus, () => 0.5)
      state.examHistory.push(rec)
      state.money += rec.rewardMoney
      if (rec.newSchoolTier) state.schoolTier = rec.newSchoolTier
      state.pendingExamTurn = null

      if (tInfo.examType === 'placement') {
        checkpoints.placementRatio = rec.totalScore / rec.fullTotalScore
      } else if (tInfo.examType === 'zhongkao') {
        checkpoints.zhongkaoRatio = rec.totalScore / rec.fullTotalScore
      } else if (tInfo.examType === 'gaokao') {
        checkpoints.gaokaoScore = rec.totalScore
      }
    }

    if (tInfo.triggersSubjectSelect && !state.subjectSelection.locked) {
      confirmSubjectSelection(state, 'physics', ['chemistry', 'biology'])
    }

    if (step === TOTAL_TURNS) {
      checkpoints.finalLogic = state.stats.logic
    }

    advanceTurn(state)
  }

  return checkpoints
}

describe('Numerical balance & multi-archetype 78-turn pacing', () => {
  it('keeps Turn 1 efficiency and single-action gains realistic (no instant 90+)', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    const mathEff = getDisplayStudyEfficiency(state, 'math')
    expect(mathEff).toBeGreaterThanOrEqual(98)
    expect(mathEff).toBeLessThanOrEqual(128)

    const before = state.subjects.math.mastery
    performAction(state, 'study_focus', 'math')
    const delta1 = state.subjects.math.mastery - before
    expect(delta1).toBeGreaterThanOrEqual(1.0)
    expect(delta1).toBeLessThanOrEqual(7.0)

    performAction(state, 'study_focus', 'math')
    performAction(state, 'study_focus', 'math')
    expect(state.subjects.math.mastery).toBeLessThan(70)
  })

  it('applies meaningful stage difficulty transitions while preserving prior lead', () => {
    const star = createInitialState({
      playerName: '学霸',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    star.turn = 12
    star.subjects.math.progress = getTeachingBenchmarkXt(12) + 6

    const mid = createInitialState({
      playerName: '普通',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    mid.turn = 12
    mid.subjects.math.progress = getTeachingBenchmarkXt(12) - 2

    applyStageDifficultyTransition(star, 'middle')
    applyStageDifficultyTransition(mid, 'middle')
    expect(star.subjects.math.mastery).toBeGreaterThanOrEqual(42)
    expect(star.subjects.math.mastery).toBeLessThanOrEqual(62)
    expect(star.subjects.math.mastery).toBeGreaterThan(mid.subjects.math.mastery)

    star.turn = 36
    star.subjects.math.progress = getTeachingBenchmarkXt(36) + 6
    mid.turn = 36
    mid.subjects.math.progress = getTeachingBenchmarkXt(36) - 2
    applyStageDifficultyTransition(star, 'high')
    applyStageDifficultyTransition(mid, 'high')
    expect(star.subjects.math.mastery).toBeGreaterThanOrEqual(45)
    expect(star.subjects.math.mastery).toBeLessThanOrEqual(62)
    expect(star.subjects.math.mastery).toBeGreaterThan(mid.subjects.math.mastery)
  })

  it('separates Casual / Balanced / Hardcore playstyles into authentic 2030 Gaokao score bands', () => {
    const casual = runPlaythrough('casual')
    const balanced = runPlaythrough('balanced')
    const hardcore = runPlaythrough('hardcore')

    // 打印实测数值便于直观核对各档表现
    console.log('[Balance Simulation]', JSON.stringify({ casual, balanced, hardcore }))

    expect(hardcore.t12Math).toBeGreaterThan(balanced.t12Math)
    expect(balanced.t12Math).toBeGreaterThan(casual.t12Math)

    expect(hardcore.placementRatio).toBeGreaterThan(balanced.placementRatio)
    expect(balanced.placementRatio).toBeGreaterThan(casual.placementRatio)

    expect(hardcore.zhongkaoRatio).toBeGreaterThan(balanced.zhongkaoRatio)
    expect(balanced.zhongkaoRatio).toBeGreaterThan(casual.zhongkaoRatio)

    expect(casual.gaokaoScore).toBeGreaterThanOrEqual(420)
    expect(casual.gaokaoScore).toBeLessThanOrEqual(565)

    expect(balanced.gaokaoScore).toBeGreaterThanOrEqual(560)
    expect(balanced.gaokaoScore).toBeLessThanOrEqual(665)

    expect(hardcore.gaokaoScore).toBeGreaterThanOrEqual(660)
    expect(hardcore.gaokaoScore).toBeLessThanOrEqual(745)

    expect(hardcore.finalLogic).toBeGreaterThan(balanced.finalLogic)
    expect(balanced.finalLogic).toBeGreaterThan(casual.finalLogic)
  })

  it('mastery zone (90+) is hard for plain drilling but reachable through breakthrough training', () => {
    const state = createInitialState({ playerName: 'm', gender: 'boy', birthYear: 2012, familyPerk: 'warm' })
    state.turn = 60
    state.subjects.math.progress = getTeachingBenchmarkXt(60) + 6.5
    state.subjects.math.mastery = 92
    const plain = computeStudyGain(state, 'math').realDelta
    const breakthrough = computeStudyGain(state, 'math', undefined, { breakthrough: true }).realDelta
    expect(plain).toBeLessThanOrEqual(0.25)
    expect(breakthrough).toBeGreaterThanOrEqual(plain * 2)
  })
})

