import { describe, expect, it } from 'vitest'
import { TOTAL_TURNS, buildCalendar, getActiveSubjectsForTurn } from '../../data/phases'
import { simulateExam } from '../academicEngine'
import { getEligibleVolunteerOptions, resolveEnding } from '../endingEngine'
import { exportSaveJson, importSaveJson } from '../saveManager'
import { createInitialState } from '../stateFactory'
import {
  ALL_EVENTS,
  advanceTurn,
  confirmSubjectSelection,
  performAction,
  resolveEventChoice
} from '../turnEngine'

describe('78-turn full playthrough & save serialization', () => {
  it('completes elementary -> middle -> 3+1+2 high school -> 2030 gaokao -> ending without NaN', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    const calendar = buildCalendar(state.birthYear)
    expect(calendar).toHaveLength(TOTAL_TURNS)

    for (let step = 1; step <= TOTAL_TURNS; step++) {
      // 1. 优先处理触发的剧情事件
      if (state.pendingEventId) {
        const ev = ALL_EVENTS.find((e) => e.id === state.pendingEventId)
        expect(ev).toBeDefined()
        if (ev) {
          resolveEventChoice(state, ev, ev.choices[0])
        }
      }

      // 2. 分配本回合体力（交替学业攻坚、全科复习、运动与补觉）
      let guard = 0
      while (state.vitals.energy >= 26 && guard < 6) {
        guard++
        const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
        if (state.vitals.energy <= 35 && !state.restedThisTurn) {
          performAction(state, 'sleep_recover')
        } else if (state.vitals.stress >= 55) {
          performAction(state, 'sport_play')
        } else if (guard % 2 === 1) {
          const weakest = [...active].sort(
            (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
          )[0]
          performAction(state, 'study_focus', weakest)
        } else {
          performAction(state, 'study_balanced')
        }
      }

      // 3. 处理本回合考试
      const tInfo = calendar[state.turn - 1]
      if (tInfo.examId) {
        const rec = simulateExam(state, 'steady', 0.02, () => 0.5)
        state.examHistory.push(rec)
        state.money += rec.rewardMoney
        if (rec.newSchoolTier) state.schoolTier = rec.newSchoolTier
        state.pendingExamTurn = null

        expect(Number.isNaN(rec.totalScore)).toBe(false)
        expect(rec.totalScore).toBeGreaterThan(0)
        expect(rec.totalScore).toBeLessThanOrEqual(rec.fullTotalScore)
      }

      // 4. 高一上期末后强制选科 3+1+2
      if (tInfo.triggersSubjectSelect && !state.subjectSelection.locked) {
        const sel = confirmSubjectSelection(state, 'physics', [
          'chemistry',
          'biology'
        ])
        expect(sel.ok).toBe(true)
      }

      // 5. 推进到下一回合
      advanceTurn(state)
    }

    expect(state.turn).toBe(TOTAL_TURNS)
    expect(state.pendingEnding).toBe(true)
    expect(state.examHistory.length).toBeGreaterThanOrEqual(15)
    expect(state.subjectSelection.locked).toBe(true)

    const gaokao = state.examHistory.find((e) => e.examType === 'gaokao')
    expect(gaokao).toBeDefined()
    expect(gaokao!.fullTotalScore).toBe(750)

    const options = getEligibleVolunteerOptions(state)
    expect(options.length).toBeGreaterThan(0)

    const ending = resolveEnding(state, options[0])
    expect(ending.universityName.length).toBeGreaterThan(0)
    expect(ending.careerTitle.length).toBeGreaterThan(0)
    expect(Number.isNaN(ending.finalScore)).toBe(false)

    // 存档 JSON 导出/导入往返校验
    const json = exportSaveJson(state)
    const restored = importSaveJson(json)
    expect(restored.playerName).toBe('林致远')
    expect(restored.examHistory.length).toBe(state.examHistory.length)
    expect(restored.endingResult?.careerTitle).toBe(ending.careerTitle)
  })
})
