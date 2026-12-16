import { test } from 'node:test'
import assert from 'node:assert/strict'

import { validateEvent, validateSummaries } from './validate.mjs'

function validEvent(overrides = {}) {
  return {
    id: 'evt_test_valid',
    title: '测试事件',
    stage: 'elementary',
    sceneTag: '测试场景',
    once: true,
    priority: 1,
    condition: { exactTurn: 2 },
    speakerId: 'narrator',
    lines: [{ speakerId: 'narrator', speakerName: '旁白', text: '一句测试台词' }],
    choices: [
      {
        id: 'c1',
        label: '继续',
        resultText: '完成',
        effects: { stats: { eq: 1 }, setFlag: 'test_flag' }
      }
    ],
    ...overrides
  }
}

test('合法事件通过校验', () => {
  const res = validateEvent(validEvent(), { category: 'events' })
  assert.equal(res.ok, true)
  assert.equal(res.errors, 0)
})

test('未知 speakerId 被拦截', () => {
  const event = validEvent()
  event.lines[0].speakerId = 'linzhixia'
  const res = validateEvent(event, { category: 'events' })
  assert.equal(res.ok, false)
  assert.ok(res.issues.some((i) => i.path === 'lines.0.speakerId' && i.level === 'error'))
})

test('effects 中出现未知字段被拦截', () => {
  const event = validEvent()
  event.choices[0].effects.foo = 1
  const res = validateEvent(event, { category: 'events' })
  assert.equal(res.ok, false)
  assert.ok(res.issues.some((i) => i.path === 'choices.0.effects.foo' && i.level === 'error'))
})

test('routeChapter 越界或缺少 routeCharacterId 被拦截', () => {
  const event = validEvent({ routeCharacterId: 'lin_zhixia', routeChapter: 6 })
  const res = validateEvent(event, { category: 'routes' })
  assert.equal(res.ok, false)
  assert.ok(res.issues.some((i) => i.path === 'routeChapter'))

  const halfRoute = validEvent({ routeChapter: 1 })
  const res2 = validateEvent(halfRoute, { category: 'events' })
  assert.equal(res2.ok, false)
})

test('主线单句超过 92 字是错误，普通事件是提示', () => {
  const longText = '字'.repeat(93)
  const base = validEvent()
  base.lines[0].text = longText
  const asEvent = validateEvent(base, { category: 'events' })
  assert.equal(asEvent.ok, true)
  assert.equal(asEvent.warnings, 1)
  const asStory = validateEvent(base, { category: 'story' })
  assert.equal(asStory.ok, false)
})

test('重复 id 被拦截（新建）', () => {
  const existing = validEvent()
  const res = validateEvent(validEvent(), { category: 'events', existingEvents: [existing] })
  assert.equal(res.ok, false)
  assert.ok(res.issues.some((i) => i.path === 'id'))
})

test('个人线文本结构校验', () => {
  const summaries = {
    lin_zhixia: {
      id: 'lin_zhixia',
      routeTitle: '测试路线',
      chapterTitles: ['一', '二', '三', '四', '五'],
      romanceEpilogue: '恋人结局',
      bestieEpilogue: '挚友结局',
      warmNormalEpilogue: '普通·亲近',
      distantNormalEpilogue: '普通·疏远'
    }
  }
  assert.equal(validateSummaries(summaries).ok, true)
  summaries.lin_zhixia.chapterTitles = ['一']
  assert.equal(validateSummaries(summaries).ok, false)
})
