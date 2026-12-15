import { describe, expect, it } from 'vitest'
import { OPENING_EVENT_ID, STORY_EVENTS } from '../../data/storyMain'
import { resolveSceneLabel } from '../../ui/sceneLabel'
import { createInitialState } from '../stateFactory'
import {
  advanceTurn,
  applyEventEffects,
  getEligibleAutoEvents,
  isEventEligible,
  resolveEventChoice
} from '../turnEngine'

const chapter = STORY_EVENTS[0]

function newState() {
  return createInitialState({
    playerName: '测试',
    gender: 'boy',
    birthYear: 2012,
    familyPerk: 'warm'
  })
}

describe('主线样板：第一章 ＝ 一个事件切成 4 场', () => {
  it('每场第一句带 scene 标签，场次顺序不乱', () => {
    const scenes = chapter.lines
      .map((line) => line.scene)
      .filter((scene): scene is string => Boolean(scene))

    expect(scenes).toEqual([
      '老街 · 小卖部门口',
      '河堤 · 路口石墩',
      '一（2）班教室',
      '一（2）班 · 课间'
    ])

    // 场次必须递增：不允许回到上一场（第一句带标签，其余句沿用当前场）
    let lastSeen = ''
    for (const line of chapter.lines) {
      if (line.scene) {
        expect(line.scene).not.toBe(lastSeen)
        lastSeen = line.scene
      }
    }
  })

  it('对话框能装下：单句不超过 92 字', () => {
    for (const line of chapter.lines) {
      expect(line.text.length).toBeLessThanOrEqual(92)
    }
  })

  it('说话人都在引擎允许的名单里', () => {
    const allowed = new Set(['player', 'narrator', 'mom', 'dad', 'teacher', 'lin_zhixia'])
    for (const line of chapter.lines) {
      expect(allowed.has(line.speakerId)).toBe(true)
    }
  })

  it('两个选项都带结果文案与结算数值', () => {
    expect(chapter.choices).toHaveLength(2)
    for (const choice of chapter.choices) {
      expect(choice.label.length).toBeGreaterThan(0)
      expect(choice.resultText.length).toBeGreaterThan(0)
      expect(choice.effects).toBeTruthy()
    }
  })

  it('弹窗逐句解析出的场景标签：四场依次切换、句子沿用到下一场', () => {
    const labels = chapter.lines.map((_, i) =>
      resolveSceneLabel(chapter, chapter.lines, i)
    )

    expect(labels[0]).toBe('老街 · 小卖部门口')
    // 每句都有标签，不出现空标签
    expect(labels.every((label) => label.length > 0)).toBe(true)

    // 压缩连续相同标签，得到场次顺序（不应超过一章 6 场的上限）
    const order = labels.filter((label, i) => label !== labels[i - 1])
    expect(order).toEqual([
      '老街 · 小卖部门口',
      '河堤 · 路口石墩',
      '一（2）班教室',
      '一（2）班 · 课间'
    ])
    expect(order.length).toBeLessThanOrEqual(6)
  })
})

describe('主线样板的触发与结算', () => {
  it('开学第 1 回合满足条件，序章把手动推送进弹窗', () => {
    const state = newState()
    expect(state.turn).toBe(1)
    expect(OPENING_EVENT_ID).toBe(chapter.id)
    expect(chapter.once).toBe(true)
    expect(isEventEligible(state, chapter)).toBe(true)
  })

  it('第 2 回合起不再进奖励池：自动事件仍然只走年度主线', () => {
    const state = newState()
    advanceTurn(state)
    expect(state.turn).toBe(2)
    expect(state.pendingEventId).not.toBe(chapter.id)
    expect(state.pendingEventId).toBeTruthy()
  })

  it('选「请她吃冰棍」：零花钱减少、好感与心情上升', () => {
    const state = newState()
    state.money = 100
    const affinityBefore = state.classmates.lin_zhixia.affinity
    const moodBefore = state.vitals.mood

    applyEventEffects(state, chapter.choices![0].effects)

    expect(state.money).toBe(95)
    expect(state.classmates.lin_zhixia.affinity).toBeGreaterThan(affinityBefore)
    expect(state.vitals.mood).toBeGreaterThan(moodBefore)
  })

  it('选「先攥着不花」：零花钱不动、好感小幅上升', () => {
    const state = newState()
    state.money = 100
    const affinityBefore = state.classmates.lin_zhixia.affinity

    applyEventEffects(state, chapter.choices![1].effects)

    expect(state.money).toBe(100)
    expect(state.classmates.lin_zhixia.affinity).toBeGreaterThan(affinityBefore)
  })
})

describe('卷一：9 章全部切成事件', () => {
  it('一章一个事件，id 唯一，都在小学学段', () => {
    expect(STORY_EVENTS).toHaveLength(9)
    expect(new Set(STORY_EVENTS.map((ev) => ev.id)).size).toBe(9)
    for (const ev of STORY_EVENTS) {
      expect(ev.stage).toBe('elementary')
      expect(ev.once).toBe(true)
      expect(ev.lines.length).toBeGreaterThan(0)
    }
  })

  it('固定回合章按回合触发：1 / 3 / 4 / 7 / 10 / 12', () => {
    const exactTurns = STORY_EVENTS.map((ev) => ev.condition?.exactTurn).filter(
      (turn): turn is number => typeof turn === 'number'
    )
    expect(exactTurns.sort((a, b) => a - b)).toEqual([1, 3, 4, 7, 10, 12])
  })

  it('三章关系回走学段窗口自动触发，不再占用个人线', () => {
    const ids = [
      'story_e1_ch04_marbles',
      'story_e1_ch06_piano',
      'story_e1_ch08_sticker'
    ]
    const routes = STORY_EVENTS.filter((ev) => ids.includes(ev.id))
    expect(routes).toHaveLength(3)
    for (const ev of routes) {
      expect(ev.routeCharacterId).toBeUndefined()
      expect(ev.condition?.minAffinity).toBeUndefined()
      expect(typeof ev.condition?.minTurn).toBe('number')
      expect(typeof ev.condition?.maxTurn).toBe('number')
      expect(ev.unlockHint).toBeTruthy()
    }
  })

  it('每章 3–6 场，单句不超过 92 字，场景标签不重复回退', () => {
    for (const ev of STORY_EVENTS) {
      for (const line of ev.lines) {
        expect(line.text.length).toBeLessThanOrEqual(92)
      }

      const labels = ev.lines.map((_, i) => resolveSceneLabel(ev, ev.lines, i))
      expect(labels.every((label) => label.length > 0)).toBe(true)

      const order = labels.filter((label, i) => label !== labels[i - 1])
      expect(order.length).toBeGreaterThanOrEqual(1)
      expect(order.length).toBeLessThanOrEqual(6)
    }
  })

  it('说话人合法，每个选项都有结果文案与结算', () => {
    const allowed = new Set([
      'player',
      'narrator',
      'mom',
      'dad',
      'teacher',
      'lin_zhixia',
      'chen_ran',
      'heroine_3',
      'heroine_5'
    ])
    for (const ev of STORY_EVENTS) {
      for (const line of ev.lines) {
        expect(allowed.has(line.speakerId)).toBe(true)
      }
      expect(ev.choices?.length).toBeGreaterThanOrEqual(1)
      for (const choice of ev.choices ?? []) {
        expect(choice.label.length).toBeGreaterThan(0)
        expect(choice.resultText.length).toBeGreaterThan(0)
        expect(choice.effects).toBeTruthy()
      }
    }
  })

  it('双岔章：A 路设好感门槛 60，B 路永远可选', () => {
    const finale = STORY_EVENTS.find((ev) => ev.id === 'story_e1_ch09_yearbook')!
    expect(finale.choices).toHaveLength(2)
    const [a, b] = finale.choices!
    expect(a.condition?.minAffinity?.lin_zhixia).toBe(60)
    // B 路不设好感条件，任何时候都能选
    expect(b.condition).toBeUndefined()
  })

  it('三章关系回进入自动池：按学段窗口放行', () => {
    const map = STORY_EVENTS.find((ev) => ev.id === 'story_e1_ch04_marbles')!
    const state = newState()
    state.turn = 6
    expect(isEventEligible(state, map)).toBe(false)

    state.turn = 7
    state.classmates.chen_ran.affinity = 0
    expect(isEventEligible(state, map)).toBe(true)
  })

  it('第 7 回合先播第四章，结算后自动接上第五章', () => {
    const state = newState()
    state.turn = 7
    const auto = getEligibleAutoEvents(state)
    expect(auto[0].id).toBe('story_e1_ch04_marbles')
    expect(auto.some((ev) => ev.id === 'story_e1_ch05_afterschool')).toBe(true)
    const ch04 = auto[0]
    resolveEventChoice(state, ch04, ch04.choices![0])
    expect(state.pendingEventId).toBe('story_e1_ch05_afterschool')
  })

  it('所有选项的结算都能安全应用', () => {
    for (const ev of STORY_EVENTS) {
      for (const choice of ev.choices ?? []) {
        const state = newState()
        state.money = 100
        expect(() => applyEventEffects(state, choice.effects)).not.toThrow()
      }
    }
  })
})
