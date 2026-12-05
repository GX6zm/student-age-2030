import { describe, expect, it } from 'vitest'
import {
  CHARACTER_ROUTE_EVENTS,
  CLASSMATE_ROUTE_SUMMARIES
} from '../../data/characterRoutes'
import { CLASSMATES } from '../../data/characters'
import { evaluateCondition } from '../conditionEval'
import { getEligibleVolunteerOptions, resolveEnding } from '../endingEngine'
import { createInitialState } from '../stateFactory'
import {
  ALL_EVENTS,
  getAllAvailableRouteEvents,
  getAvailableRouteEvent,
  performAction,
  resolveEventChoice
} from '../turnEngine'

describe('Deep personal character routes (5 acts x 4 classmates)', () => {
  it('defines 20 valid route chapters without gender slash artifacts', () => {
    expect(CHARACTER_ROUTE_EVENTS).toHaveLength(20)
    expect(ALL_EVENTS.length).toBeGreaterThanOrEqual(20)

    for (const cm of CLASSMATES) {
      const chapters = CHARACTER_ROUTE_EVENTS.filter(
        (ev) => ev.routeCharacterId === cm.id
      ).sort((a, b) => (a.routeChapter ?? 0) - (b.routeChapter ?? 0))
      expect(chapters.map((c) => c.routeChapter)).toEqual([1, 2, 3, 4, 5])

      for (const ch of chapters) {
        expect(ch.once).toBe(true)
        expect(ch.lines.length).toBeGreaterThanOrEqual(4)
        expect(ch.unlockHint).toBeTruthy()
        expect(ch.choices.length).toBeGreaterThanOrEqual(1)

        const corpus = [
          ch.title,
          ch.sceneTag,
          ...ch.lines.map((l) => l.text),
          ...ch.choices.flatMap((c) => [c.label, c.hint ?? '', c.resultText]),
          ch.choices
            .map((c) => c.effects.socialPost?.content ?? '')
            .join(' ')
        ].join(' ')
        expect(corpus).not.toMatch(/哥们\/|姐妹\/|他\/她|兄弟\//)
      }

      const summary = CLASSMATE_ROUTE_SUMMARIES[cm.id]
      expect(summary).toBeDefined()
      expect(summary.chapterTitles).toHaveLength(5)
    }
  })

  it('unlocks sequentially by stage/turn/affinity and enforces single-romance exclusivity', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })

    // 回合 1 尚未到第 3 回合，林知夏第 1 幕未解锁
    expect(getAvailableRouteEvent(state, 'lin_zhixia')).toBeNull()

    // 推进到第 3 回合，林知夏初始好感 25 刚好解锁第 1 幕
    state.turn = 3
    const lin1 = getAvailableRouteEvent(state, 'lin_zhixia')
    expect(lin1?.id).toBe('route_lin_1')
    expect(getAllAvailableRouteEvents(state).some((e) => e.id === 'route_lin_1')).toBe(
      true
    )

    resolveEventChoice(state, lin1!, lin1!.choices[0])
    expect(state.classmates.lin_zhixia.routeStage).toBe(1)

    // 依次推进林知夏第 2 ~ 5 幕（走心动线）
    state.turn = 16
    state.classmates.lin_zhixia.affinity = 45
    const lin2 = getAvailableRouteEvent(state, 'lin_zhixia')
    expect(lin2?.id).toBe('route_lin_2')
    resolveEventChoice(state, lin2!, lin2!.choices[0])

    state.turn = 29
    state.classmates.lin_zhixia.affinity = 58
    const lin3 = getAvailableRouteEvent(state, 'lin_zhixia')
    expect(lin3?.id).toBe('route_lin_3')
    resolveEventChoice(state, lin3!, lin3!.choices[0])

    state.turn = 48
    state.classmates.lin_zhixia.affinity = 72
    const lin4 = getAvailableRouteEvent(state, 'lin_zhixia')
    expect(lin4?.id).toBe('route_lin_4')
    const romanceChoice = lin4!.choices.find((c) => c.id === 'lin_4_romance')
    expect(romanceChoice).toBeDefined()
    expect(evaluateCondition(state, romanceChoice!.condition)).toBe(true)
    resolveEventChoice(state, lin4!, romanceChoice!)

    expect(state.flags.has_romance_partner).toBe(true)
    expect(state.classmates.lin_zhixia.relationMode).toBe('romance')
    expect(state.messages.some((m) => m.sender === '林知夏')).toBe(true)

    state.turn = 68
    state.classmates.lin_zhixia.affinity = 86
    const lin5 = getAvailableRouteEvent(state, 'lin_zhixia')
    expect(lin5?.id).toBe('route_lin_5')
    resolveEventChoice(state, lin5!, lin5!.choices[0])
    expect(state.classmates.lin_zhixia.routeStage).toBe(5)
    expect(state.flags.route_lin_true_end).toBe(true)

    // 此时已有心动对象，陆沉舟第 4 幕心动选项应被锁定，只能走挚友线
    state.classmates.lu_chenzhou.met = true
    state.classmates.lu_chenzhou.affinity = 80
    state.classmates.lu_chenzhou.routeStage = 3
    state.triggeredEvents.push('route_lu_1', 'route_lu_2', 'route_lu_3')
    state.turn = 58

    const lu4 = getAvailableRouteEvent(state, 'lu_chenzhou')
    expect(lu4?.id).toBe('route_lu_4')
    const luRomance = lu4!.choices.find((c) => c.id === 'lu_4_romance')
    const luBestie = lu4!.choices.find((c) => c.id === 'lu_4_bestie')
    expect(evaluateCondition(state, luRomance!.condition)).toBe(false)
    expect(evaluateCondition(state, luBestie!.condition)).toBe(true)
    resolveEventChoice(state, lu4!, luBestie!)
    expect(state.classmates.lu_chenzhou.relationMode).toBe('bestie')

    state.turn = 71
    const lu5 = getAvailableRouteEvent(state, 'lu_chenzhou')
    expect(lu5?.id).toBe('route_lu_5')
    resolveEventChoice(state, lu5!, lu5!.choices[0])

    // 验证陈燃挚友放大放松倍率仍可正常生效并结算 2030 纪念册结局
    state.classmates.chen_ran.met = true
    state.classmates.chen_ran.affinity = 65
    state.classmates.chen_ran.relationMode = 'bestie'
    const sportRes = performAction(state, 'sport_play')
    expect(sportRes.ok).toBe(true)

    state.classmates.su_wanqing.met = true
    state.classmates.su_wanqing.affinity = 52
    state.examHistory.push({
      examId: 'gaokao',
      examTitle: '2030 全国高考',
      examType: 'gaokao',
      turn: 78,
      year: 2030,
      stage: 'high',
      strategyUsed: 'steady',
      minigameBonusPct: 0.03,
      subjectScores: [],
      totalScore: 660,
      fullTotalScore: 750,
      gradeRank: 18,
      rankDelta: -5,
      percentile: 97,
      weakestSubject: 'english',
      comment: '稳健发挥',
      rewardMoney: 1000
    })

    const volunteer = getEligibleVolunteerOptions(state)[0]
    const ending = resolveEnding(state, volunteer)
    expect(ending.bestClassmateId).toBe('lin_zhixia')
    expect(ending.bestRelationMode).toBe('romance')
    expect(ending.classmateEpilogue).toContain(
      CLASSMATE_ROUTE_SUMMARIES.lin_zhixia.romanceEpilogue
    )
    expect(ending.classmateEpilogue).toContain('心动还停留在含蓄的试探里')
    expect(ending.classmateUpdates).toHaveLength(4)
    expect(ending.achievements).toContain('十二年之约')
    expect(ending.achievements).toContain('双星并肩')
  })
})
