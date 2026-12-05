import { describe, expect, it } from 'vitest'
import { AI_SPOT_ERROR_BANK, EXAM_QUIZ_BANK } from '../../data/minigameBank'
import {
  computeStudyGain,
  getDisplayStudyEfficiency,
  getMasteryTier,
  pickTurnHotSubjects,
  scaleElectiveScore,
  simulateExam
} from '../academicEngine'
import { createInitialState } from '../stateFactory'
import { performAction, resolveStudyQuiz } from '../turnEngine'

describe('academicEngine', () => {
  it('handles AI deep dive strategy differently based on discipline and tech', () => {
    const lowState = createInitialState({
      playerName: '测试生',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'warm'
    })
    lowState.turn = 20 // 初中
    lowState.stats.discipline = 35
    lowState.stats.tech = 30
    lowState.equippedStrategies = ['ai_deep_dive']

    const lowGain = computeStudyGain(lowState, 'math', 8)
    expect(lowGain.inflatedDelta).toBeGreaterThan(0)
    expect(lowGain.triggeredCards).toContain('AI 深度拆题')

    const highState = createInitialState({
      playerName: '学霸',
      gender: 'girl',
      birthYear: 2012,
      familyPerk: 'tech'
    })
    highState.turn = 20
    highState.stats.discipline = 62
    highState.stats.tech = 52
    highState.equippedStrategies = ['ai_deep_dive']

    const highGain = computeStudyGain(highState, 'math', 8)
    expect(highGain.inflatedDelta).toBe(0)
    expect(highGain.realDelta).toBeGreaterThan(lowGain.realDelta)
    expect(highGain.logicDelta).toBeGreaterThan(0)
  })

  it('accumulates inflated mastery with photo_search and penalizes exam scores', () => {
    const cleanState = createInitialState({
      playerName: '扎实生',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    cleanState.turn = 36 // 中考
    cleanState.subjects.math.mastery = 75
    cleanState.subjects.chinese.mastery = 75
    cleanState.subjects.english.mastery = 75

    const wateredState = JSON.parse(JSON.stringify(cleanState))
    wateredState.equippedStrategies = ['photo_search']
    const trapGain = computeStudyGain(wateredState, 'math', 8)
    expect(trapGain.inflatedDelta).toBeGreaterThanOrEqual(7)

    wateredState.subjects.math.inflated = 22
    wateredState.subjects.chinese.inflated = 20
    wateredState.subjects.english.inflated = 20

    const cleanExam = simulateExam(cleanState, 'steady', 0, () => 0.5)
    const wateredExam = simulateExam(wateredState, 'steady', 0, () => 0.5)

    expect(cleanExam.totalScore).toBeLessThanOrEqual(cleanExam.fullTotalScore)
    expect(wateredExam.totalScore).toBeLessThan(cleanExam.totalScore)
    expect(
      wateredExam.subjectScores.some((s) => s.inflatedPenalty > 0)
    ).toBe(true)
  })

  it('scales 3+1+2 electives properly into 30-100 and respects competition difficulty', () => {
    const chem75 = scaleElectiveScore(75, 'chemistry')
    const pol75 = scaleElectiveScore(75, 'politics')
    expect(chem75).toBeGreaterThanOrEqual(30)
    expect(chem75).toBeLessThanOrEqual(100)
    expect(pol75).toBeGreaterThanOrEqual(30)
    expect(pol75).toBeLessThanOrEqual(100)
    expect(pol75).toBeGreaterThanOrEqual(chem75)

    expect(scaleElectiveScore(0, 'chemistry')).toBe(30)
    expect(scaleElectiveScore(100, 'politics')).toBe(100)
  })

  it('tracks hot subjects, cross-subject synergy, streak fatigue, and stage-gated drill/water actions', () => {
    expect(getMasteryTier(35).label).toBe('入门')
    expect(getMasteryTier(78).label).toBe('拔尖')
    expect(pickTurnHotSubjects(1, ['chinese', 'math', 'english', 'general'])).toHaveLength(1)
    expect(
      pickTurnHotSubjects(20, ['chinese', 'math', 'english', 'physics'])
    ).toHaveLength(2)

    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turnHotSubjects = ['math']
    const hotEff = getDisplayStudyEfficiency(state, 'math')
    const coldEff = getDisplayStudyEfficiency(state, 'chinese')
    expect(hotEff).toBeGreaterThan(coldEff)

    // 小学不能使用错题挤水分，但可使用基础巩固
    expect(performAction(state, 'squeeze_water').ok).toBe(false)
    expect(performAction(state, 'elem_drill').ok).toBe(true)

    // 连续单科疲劳 vs 切换学科举一反三
    state.lastStudiedSubject = 'chinese'
    state.sameSubjectStreak = 1
    const streakEff = getDisplayStudyEfficiency(state, 'chinese')
    const crossEff = getDisplayStudyEfficiency(state, 'english')
    expect(crossEff).toBeGreaterThan(streakEff)

    // 第 3 次 study_focus 触发随堂知识提问并可结算
    state.turn = 20
    state.ap = 4
    state.totalStudies = 2
    state.vitals.energy = 80
    const sRes = performAction(state, 'study_focus', 'math')
    expect(sRes.ok).toBe(true)
    expect(state.pendingStudyQuiz).not.toBeNull()
    const quiz = EXAM_QUIZ_BANK.find((q) => q.id === state.pendingStudyQuiz!.quizId)!
    const beforeMath = state.subjects.math.mastery
    const qRes = resolveStudyQuiz(state, quiz.answerIndex)
    expect(qRes.correct).toBe(true)
    expect(state.subjects.math.mastery).toBeGreaterThan(beforeMath)
    expect(state.pendingStudyQuiz).toBeNull()
  })

  it('has 24 challenging quiz items (8 per stage) and 12 valid AI spot-error items', () => {
    expect(EXAM_QUIZ_BANK).toHaveLength(24)
    for (const st of ['elementary', 'middle', 'high'] as const) {
      const items = EXAM_QUIZ_BANK.filter((q) => q.stage === st)
      expect(items).toHaveLength(8)
      for (const q of items) {
        expect(q.options).toHaveLength(4)
        expect(q.answerIndex).toBeGreaterThanOrEqual(0)
        expect(q.answerIndex).toBeLessThan(4)
      }
    }
    expect(AI_SPOT_ERROR_BANK).toHaveLength(12)
    for (const item of AI_SPOT_ERROR_BANK) {
      expect(item.flawedIndex).toBeGreaterThanOrEqual(0)
      expect(item.flawedIndex).toBeLessThan(item.steps.length)
    }
  })
})
