/**
 * 剧情内容校验器：供编辑器服务端 / CLI 共用，零依赖。
 * 规则对齐 src/types/game.ts 的 EventDef / ConditionSpec / EventEffects 与 docs/STORY_FORMAT.md。
 */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  CLASSMATES,
  GROUP_CHANNELS,
  LOCATIONS,
  MOODS,
  RELATION_MODES,
  SCHOOL_TIERS,
  SOCIAL_CHANNELS,
  SPEAKERS,
  STAGES,
  STATS,
  SUBJECTS,
  TENDENCIES,
  VITALS
} from './metadata.mjs'

const STAGE_IDS = new Set(STAGES.map((x) => x.id))
const MOOD_IDS = new Set(MOODS.map((x) => x.id))
const LOCATION_IDS = new Set(LOCATIONS.map((x) => x.id))
const SUBJECT_IDS = new Set(SUBJECTS.map((x) => x.id))
const STAT_IDS = new Set(STATS.map((x) => x.id))
const VITAL_IDS = new Set(VITALS.map((x) => x.id))
const TENDENCY_IDS = new Set(TENDENCIES.map((x) => x.id))
const SPEAKER_IDS = new Set(SPEAKERS.map((x) => x.id))
const CLASSMATE_IDS = new Set(CLASSMATES.map((x) => x.id))
const SCHOOL_TIER_IDS = new Set(SCHOOL_TIERS.map((x) => x.id))
const RELATION_MODE_IDS = new Set(RELATION_MODES.map((x) => x.id))
const GROUP_CHANNEL_IDS = new Set(GROUP_CHANNELS.map((x) => x.id))
const SOCIAL_CHANNEL_IDS = new Set(SOCIAL_CHANNELS.map((x) => x.id))

const EVENT_KEYS = new Set([
  'id', 'title', 'stage', 'sceneTag', 'location', 'once', 'priority', 'condition',
  'routeCharacterId', 'routeChapter', 'unlockHint', 'speakerId', 'lines', 'choices'
])
const LINE_KEYS = new Set(['speakerId', 'speakerName', 'mood', 'text', 'scene'])
const CHOICE_KEYS = new Set(['id', 'label', 'hint', 'condition', 'resultText', 'effects'])
const CONDITION_KEYS = new Set([
  'stage', 'stages', 'minTurn', 'maxTurn', 'exactTurn', 'minStat', 'minAffinity',
  'hasFlag', 'notFlag', 'minStress', 'minInflated', 'minMoney', 'schoolTier'
])
const EFFECT_KEYS = new Set([
  'mastery', 'allActiveMastery', 'inflated', 'vitals', 'stats', 'tendencies', 'money',
  'enthusiasm', 'motivation', 'trust', 'experience', 'achievement', 'strategyPoints',
  'explorePoints', 'competitionPoints', 'affinity', 'vindicateStoryBonus', 'setFlag',
  'clearFlag', 'unlockStrategyId', 'grantKeepsake', 'parentBond', 'promptConfessionId',
  'setRouteStage', 'setRelationMode', 'groupMessage', 'socialPost'
])
const SIMPLE_NUMBER_EFFECTS = [
  'allActiveMastery', 'inflated', 'money', 'enthusiasm', 'motivation', 'trust',
  'experience', 'achievement', 'strategyPoints', 'explorePoints', 'competitionPoints',
  'parentBond'
]
const SIMPLE_STRING_EFFECTS = [
  'setFlag', 'clearFlag', 'unlockStrategyId', 'grantKeepsake', 'promptConfessionId'
]
const SUMMARY_TEXT_KEYS = [
  'routeTitle', 'romanceEpilogue', 'bestieEpilogue', 'warmNormalEpilogue', 'distantNormalEpilogue'
]

export function categoryFromId(id) {
  if (typeof id !== 'string') return 'events'
  if (id.startsWith('story_')) return 'story'
  if (id.startsWith('route_')) return 'routes'
  return 'events'
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function isInt(value) {
  return isFiniteNumber(value) && Number.isInteger(value)
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function describe(value) {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

/** 收集所有事件里 setFlag / clearFlag 与 hasFlag 的使用情况，用于 flag 一致性警告。 */
export function collectFlags(events) {
  const setFlags = new Set()
  const conditionRefs = []
  const visitCondition = (cond, eventId, basePath) => {
    if (!isObject(cond)) return
    if (isNonEmptyString(cond.hasFlag)) {
      conditionRefs.push({ flag: cond.hasFlag, eventId, path: `${basePath}.hasFlag`, kind: 'hasFlag' })
    }
    if (isNonEmptyString(cond.notFlag)) {
      conditionRefs.push({ flag: cond.notFlag, eventId, path: `${basePath}.notFlag`, kind: 'notFlag' })
    }
  }
  for (const ev of events) {
    if (!isObject(ev)) continue
    visitCondition(ev.condition, ev.id, 'condition')
    if (Array.isArray(ev.choices)) {
      ev.choices.forEach((choice, ci) => {
        if (!isObject(choice)) return
        visitCondition(choice.condition, ev.id, `choices.${ci}.condition`)
        const eff = choice.effects
        if (!isObject(eff)) return
        if (isNonEmptyString(eff.setFlag)) setFlags.add(eff.setFlag)
        if (isNonEmptyString(eff.clearFlag)) setFlags.add(eff.clearFlag)
      })
    }
  }
  return { setFlags, conditionRefs }
}

function validateCondition(cond, pathLabel, ctx, add, issues) {
  if (!isObject(cond)) {
    add('error', pathLabel, '条件必须是对象')
    return
  }
  for (const key of Object.keys(cond)) {
    if (!CONDITION_KEYS.has(key)) {
      add('error', `${pathLabel}.${key}`, `未知的条件字段 "${key}"`)
    }
  }
  if (cond.stage !== undefined && !STAGE_IDS.has(cond.stage)) {
    add('error', `${pathLabel}.stage`, `stage 必须是 ${[...STAGE_IDS].join(' / ')} 之一`)
  }
  if (cond.stages !== undefined) {
    if (!Array.isArray(cond.stages) || cond.stages.length === 0) {
      add('error', `${pathLabel}.stages`, 'stages 必须是非空数组')
    } else {
      cond.stages.forEach((s, i) => {
        if (!STAGE_IDS.has(s)) add('error', `${pathLabel}.stages.${i}`, `未知学段 "${s}"`)
      })
      if (new Set(cond.stages).size !== cond.stages.length) {
        add('warning', `${pathLabel}.stages`, 'stages 中存在重复学段')
      }
      if (cond.stage && !cond.stages.includes(cond.stage)) {
        add('warning', `${pathLabel}`, `同时写了 stage=${cond.stage} 与 stages，且 stage 不在 stages 中，条件可能永远不成立`)
      }
    }
  }
  for (const key of ['minTurn', 'maxTurn', 'exactTurn']) {
    if (cond[key] !== undefined) {
      if (!isInt(cond[key]) || cond[key] < 1 || cond[key] > 78) {
        add('error', `${pathLabel}.${key}`, `${key} 必须是 1–78 的整数`)
      }
    }
  }
  if (isInt(cond.minTurn) && isInt(cond.maxTurn) && cond.minTurn > cond.maxTurn) {
    add('error', `${pathLabel}`, `minTurn(${cond.minTurn}) 不能大于 maxTurn(${cond.maxTurn})`)
  }
  if (cond.exactTurn !== undefined && (cond.minTurn !== undefined || cond.maxTurn !== undefined)) {
    add('warning', `${pathLabel}`, 'exactTurn 与 minTurn/maxTurn 同时存在时条件会非常严格，确认是否故意')
  }
  if (cond.minStat !== undefined) {
    if (!isObject(cond.minStat)) {
      add('error', `${pathLabel}.minStat`, 'minStat 必须是对象')
    } else {
      for (const [k, v] of Object.entries(cond.minStat)) {
        if (!STAT_IDS.has(k)) add('error', `${pathLabel}.minStat.${k}`, `未知属性 "${k}"（可用：${[...STAT_IDS].join('、')}）`)
        if (!isFiniteNumber(v)) add('error', `${pathLabel}.minStat.${k}`, '门槛数值必须是数字')
      }
    }
  }
  if (cond.minAffinity !== undefined) {
    if (!isObject(cond.minAffinity)) {
      add('error', `${pathLabel}.minAffinity`, 'minAffinity 必须是对象')
    } else {
      for (const [k, v] of Object.entries(cond.minAffinity)) {
        if (!CLASSMATE_IDS.has(k)) add('error', `${pathLabel}.minAffinity.${k}`, `未知角色 id "${k}"`)
        if (!isFiniteNumber(v)) add('error', `${pathLabel}.minAffinity.${k}`, '好感门槛必须是数字')
      }
    }
  }
  for (const key of ['hasFlag', 'notFlag']) {
    if (cond[key] !== undefined && !isNonEmptyString(cond[key])) {
      add('error', `${pathLabel}.${key}`, `${key} 必须是非空字符串`)
    }
  }
  if (cond.hasFlag && cond.notFlag && cond.hasFlag === cond.notFlag) {
    add('error', `${pathLabel}`, `hasFlag 与 notFlag 不能是同一个 flag（${cond.hasFlag}）`)
  }
  for (const key of ['minStress', 'minInflated', 'minMoney']) {
    if (cond[key] !== undefined && !isFiniteNumber(cond[key])) {
      add('error', `${pathLabel}.${key}`, `${key} 必须是数字`)
    }
  }
  if (cond.schoolTier !== undefined && !SCHOOL_TIER_IDS.has(cond.schoolTier)) {
    add('error', `${pathLabel}.schoolTier`, `未知学校档位 "${cond.schoolTier}"`)
  }
  // flag 一致性：当前事件内引用但全局从未 set/clear
  if (cond.hasFlag && isNonEmptyString(cond.hasFlag) && ctx.setFlags && !ctx.setFlags.has(cond.hasFlag)) {
    add('warning', `${pathLabel}.hasFlag`, `flag "${cond.hasFlag}" 在所有事件里都没有被 setFlag/clearFlag`)
  }
  if (cond.notFlag && isNonEmptyString(cond.notFlag) && ctx.setFlags && !ctx.setFlags.has(cond.notFlag)) {
    const engineWhitelist = new Set(['has_romance_partner', 'route_lin_true_end'])
    if (!engineWhitelist.has(cond.notFlag)) {
      add('warning', `${pathLabel}.notFlag`, `flag "${cond.notFlag}" 在所有事件里都没有被 setFlag/clearFlag，除非引擎内置，否则不会生效`)
    }
  }
  void issues
}

function validateNumberMap(map, pathLabel, add, validKeys, label) {
  if (!isObject(map)) {
    add('error', pathLabel, `${label}必须是对象`)
    return
  }
  for (const [k, v] of Object.entries(map)) {
    if (!validKeys.has(k)) {
      add('error', `${pathLabel}.${k}`, `未知${label}键 "${k}"`)
    }
    if (!isFiniteNumber(v)) {
      add('error', `${pathLabel}.${k}`, `${label}数值必须是数字`)
    }
  }
}

export function validateEffects(effects, pathLabel, add) {
  if (!isObject(effects)) {
    add('error', pathLabel, 'effects 必须是对象（没有效果时写 {}）')
    return
  }
  for (const key of Object.keys(effects)) {
    if (!EFFECT_KEYS.has(key)) {
      add('error', `${pathLabel}.${key}`, `未知的效果字段 "${key}"，不在 EventEffects 白名单内`)
    }
  }
  if (effects.mastery !== undefined) validateNumberMap(effects.mastery, `${pathLabel}.mastery`, add, SUBJECT_IDS, '学科')
  if (effects.stats !== undefined) validateNumberMap(effects.stats, `${pathLabel}.stats`, add, STAT_IDS, '属性')
  if (effects.vitals !== undefined) validateNumberMap(effects.vitals, `${pathLabel}.vitals`, add, VITAL_IDS, '状态')
  if (effects.tendencies !== undefined) validateNumberMap(effects.tendencies, `${pathLabel}.tendencies`, add, TENDENCY_IDS, '倾向')
  if (effects.affinity !== undefined) {
    validateNumberMap(effects.affinity, `${pathLabel}.affinity`, add, CLASSMATE_IDS, '角色')
    if (isObject(effects.affinity)) {
      for (const [k, v] of Object.entries(effects.affinity)) {
        if (isFiniteNumber(v) && (v < -100 || v > 100)) {
          add('error', `${pathLabel}.affinity.${k}`, `好感增量 ${v} 超出合理范围 -100..100`)
        }
      }
    }
  }
  if (effects.vindicateStoryBonus !== undefined) {
    validateNumberMap(effects.vindicateStoryBonus, `${pathLabel}.vindicateStoryBonus`, add, CLASSMATE_IDS, '角色')
    if (isObject(effects.vindicateStoryBonus)) {
      for (const [k, v] of Object.entries(effects.vindicateStoryBonus)) {
        if (isFiniteNumber(v) && (v < 0 || v > 0.35)) {
          add('warning', `${pathLabel}.vindicateStoryBonus.${k}`, `证据加成 ${v} 超出常见范围 0..0.35`)
        }
      }
    }
  }
  for (const key of SIMPLE_NUMBER_EFFECTS) {
    if (effects[key] !== undefined && !isFiniteNumber(effects[key])) {
      add('error', `${pathLabel}.${key}`, `${key} 必须是数字`)
    }
  }
  for (const key of SIMPLE_STRING_EFFECTS) {
    if (effects[key] !== undefined && !isNonEmptyString(effects[key])) {
      add('error', `${pathLabel}.${key}`, `${key} 必须是非空字符串`)
    }
  }

  if (effects.setRouteStage !== undefined) {
    const v = effects.setRouteStage
    const p = `${pathLabel}.setRouteStage`
    if (!isObject(v)) add('error', p, 'setRouteStage 必须是对象 { classmateId, stage }')
    else {
      for (const k of Object.keys(v)) if (!['classmateId', 'stage'].includes(k)) add('error', `${p}.${k}`, `未知字段 "${k}"`)
      if (!CLASSMATE_IDS.has(v.classmateId)) add('error', `${p}.classmateId`, `未知角色 id "${v.classmateId}"`)
      if (!isInt(v.stage) || v.stage < 0 || v.stage > 5) add('error', `${p}.stage`, 'stage 必须是 0–5 的整数')
    }
  }
  if (effects.setRelationMode !== undefined) {
    const v = effects.setRelationMode
    const p = `${pathLabel}.setRelationMode`
    if (!isObject(v)) add('error', p, 'setRelationMode 必须是对象 { classmateId, mode }')
    else {
      for (const k of Object.keys(v)) if (!['classmateId', 'mode'].includes(k)) add('error', `${p}.${k}`, `未知字段 "${k}"`)
      if (!CLASSMATE_IDS.has(v.classmateId)) add('error', `${p}.classmateId`, `未知角色 id "${v.classmateId}"`)
      if (!RELATION_MODE_IDS.has(v.mode)) add('error', `${p}.mode`, 'mode 必须是 normal / bestie / romance')
    }
  }
  if (effects.groupMessage !== undefined) {
    const v = effects.groupMessage
    const p = `${pathLabel}.groupMessage`
    if (!isObject(v)) add('error', p, 'groupMessage 必须是对象')
    else {
      for (const k of Object.keys(v)) if (!['sender', 'channel', 'content', 'redPacketAmount'].includes(k)) add('error', `${p}.${k}`, `未知字段 "${k}"`)
      if (!isNonEmptyString(v.sender)) add('error', `${p}.sender`, 'sender 必须是非空字符串')
      if (!GROUP_CHANNEL_IDS.has(v.channel)) add('error', `${p}.channel`, 'channel 必须是 family / class / dm')
      if (!isNonEmptyString(v.content)) add('error', `${p}.content`, 'content 必须是非空字符串')
      if (v.redPacketAmount !== undefined && (!isFiniteNumber(v.redPacketAmount) || v.redPacketAmount < 0)) {
        add('error', `${p}.redPacketAmount`, 'redPacketAmount 必须是非负数字')
      }
    }
  }
  if (effects.socialPost !== undefined) {
    const v = effects.socialPost
    const p = `${pathLabel}.socialPost`
    if (!isObject(v)) add('error', p, 'socialPost 必须是对象')
    else {
      for (const k of Object.keys(v)) if (!['authorId', 'authorName', 'channel', 'content', 'tag'].includes(k)) add('error', `${p}.${k}`, `未知字段 "${k}"`)
      if (!isNonEmptyString(v.authorId)) add('error', `${p}.authorId`, 'authorId 必须是非空字符串')
      if (!isNonEmptyString(v.authorName)) add('error', `${p}.authorName`, 'authorName 必须是非空字符串')
      if (!SOCIAL_CHANNEL_IDS.has(v.channel)) add('error', `${p}.channel`, 'channel 必须是 watch / moments / wall')
      if (!isNonEmptyString(v.content)) add('error', `${p}.content`, 'content 必须是非空字符串')
      if (v.tag !== undefined && typeof v.tag !== 'string') add('error', `${p}.tag`, 'tag 必须是字符串')
    }
  }
}

/**
 * 校验单个事件。
 * @param {any} event
 * @param {{ category?: string, existingEvents?: any[], selfId?: string|null, expectedFileId?: string|null }} options
 */
export function validateEvent(event, options = {}) {
  const issues = []
  const add = (level, pathLabel, message) => {
    issues.push({ level, path: pathLabel, message })
  }
  const category = options.category ?? categoryFromId(event?.id)
  const existingEvents = Array.isArray(options.existingEvents) ? options.existingEvents : []
  const selfId = options.selfId ?? null

  if (!isObject(event)) {
    add('error', '', '事件必须是 JSON 对象')
    return { ok: false, errors: 1, warnings: 0, issues, category }
  }

  if (!isNonEmptyString(event.id)) {
    add('error', 'id', 'id 必须是非空字符串')
  } else {
    if (!/^[a-z][a-z0-9_]{2,63}$/.test(event.id)) {
      add('error', 'id', 'id 只能由小写字母、数字、下划线组成，以字母开头，长度 3–64（例：evt_elem_hello）')
    }
    const duplicate = existingEvents.find((e) => isObject(e) && e.id === event.id && e.id !== selfId)
    if (duplicate) add('error', 'id', `事件 id "${event.id}" 已存在，不能重复`)
    if (options.expectedFileId && event.id !== options.expectedFileId) {
      add('error', 'id', `事件 id（${event.id}）必须与文件名（${options.expectedFileId}.json）一致`)
    }
  }

  for (const key of Object.keys(event)) {
    if (!EVENT_KEYS.has(key)) {
      add('error', key, `未知的事件字段 "${key}"`)
    }
  }

  if (!isNonEmptyString(event.title)) add('error', 'title', 'title 不能为空')
  if (!STAGE_IDS.has(event.stage)) add('error', 'stage', `stage 必须是 ${[...STAGE_IDS].join(' / ')} 之一`)
  if (!isNonEmptyString(event.sceneTag)) add('error', 'sceneTag', 'sceneTag 不能为空')
  if (event.location !== undefined && !LOCATION_IDS.has(event.location)) {
    add('error', 'location', `location 必须是 ${[...LOCATION_IDS].join(' / ')} 之一`)
  }
  if (typeof event.once !== 'boolean') add('error', 'once', 'once 必须是布尔值 true / false')
  if (event.priority !== undefined && !isFiniteNumber(event.priority)) add('error', 'priority', 'priority 必须是数字')
  if (event.unlockHint !== undefined && typeof event.unlockHint !== 'string') add('error', 'unlockHint', 'unlockHint 必须是字符串')
  if (event.speakerId !== undefined && !SPEAKER_IDS.has(event.speakerId)) {
    add('error', 'speakerId', `未知说话人 id "${event.speakerId}"`)
  } else if (event.speakerId === undefined) {
    add('error', 'speakerId', 'speakerId 必填')
  }

  const hasRouteCharacter = event.routeCharacterId !== undefined
  const hasRouteChapter = event.routeChapter !== undefined
  if (hasRouteCharacter !== hasRouteChapter) {
    add('error', 'routeChapter', 'routeCharacterId 与 routeChapter 必须同时出现（个人线事件）或同时省略')
  }
  if (hasRouteCharacter) {
    if (!CLASSMATE_IDS.has(event.routeCharacterId)) {
      add('error', 'routeCharacterId', `未知角色 id "${event.routeCharacterId}"`)
    }
    if (!isInt(event.routeChapter) || event.routeChapter < 1 || event.routeChapter > 5) {
      add('error', 'routeChapter', 'routeChapter 必须是 1–5 的整数')
    }
  }
  if (category === 'routes') {
    if (!hasRouteCharacter) add('error', 'routeCharacterId', '个人线事件必须填写 routeCharacterId 与 routeChapter')
  }

  const flags = collectFlags(
    existingEvents.filter((e) => isObject(e) && e.id !== event.id).concat([event])
  )
  const ctx = { setFlags: flags.setFlags }

  if (event.condition !== undefined) {
    validateCondition(event.condition, 'condition', ctx, add, issues)
  }

  if (!Array.isArray(event.lines)) {
    add('error', 'lines', 'lines 必须是数组')
  } else {
    if (event.lines.length === 0) add('error', 'lines', 'lines 至少需要 1 条台词')
    let sceneCount = 0
    const seenScenes = new Set()
    event.lines.forEach((line, i) => {
      const p = `lines.${i}`
      if (!isObject(line)) {
        add('error', p, '台词必须是对象')
        return
      }
      for (const key of Object.keys(line)) {
        if (!LINE_KEYS.has(key)) add('error', `${p}.${key}`, `未知的台词字段 "${key}"`)
      }
      if (!SPEAKER_IDS.has(line.speakerId)) {
        add('error', `${p}.speakerId`, `未知说话人 "${line.speakerId}"（可用：${[...SPEAKER_IDS].join('、')}）`)
      }
      if (!isNonEmptyString(line.speakerName)) add('error', `${p}.speakerName`, 'speakerName 不能为空')
      if (!isNonEmptyString(line.text)) add('error', `${p}.text`, '台词文本不能为空')
      if (line.mood !== undefined && !MOOD_IDS.has(line.mood)) {
        add('error', `${p}.mood`, `mood 必须是 ${[...MOOD_IDS].join(' / ')} 之一`)
      }
      if (line.scene !== undefined) {
        if (!isNonEmptyString(line.scene)) add('error', `${p}.scene`, 'scene 必须是非空字符串')
        else if (!seenScenes.has(line.scene)) {
          seenScenes.add(line.scene)
          sceneCount += 1
        }
      }
      if (typeof line.text === 'string' && line.text.length > 92) {
        const level = category === 'story' ? 'error' : 'warning'
        add(level, `${p}.text`, `单句 ${line.text.length} 字，超过 92 字的对话框上限，请拆句`)
      }
    })
    if (category === 'story') {
      if (sceneCount > 6) add('warning', 'lines', `本章共 ${sceneCount} 个分场，格式约定为 3–6 场，超出建议拆章`)
      const hasSceneOnFirst = isObject(event.lines[0]) && isNonEmptyString(event.lines[0].scene)
      if (!hasSceneOnFirst) add('warning', 'lines.0.scene', '主线章节第一句建议写 scene 分场标签')
    }
  }

  if (!Array.isArray(event.choices)) {
    add('error', 'choices', 'choices 必须是数组（没有选项时写 []）')
  } else {
    if (event.choices.length === 0) add('warning', 'choices', '没有任何选项，确认剧情如何结束')
    const choiceIds = new Set()
    event.choices.forEach((choice, ci) => {
      const p = `choices.${ci}`
      if (!isObject(choice)) {
        add('error', p, '选项必须是对象')
        return
      }
      for (const key of Object.keys(choice)) {
        if (!CHOICE_KEYS.has(key)) add('error', `${p}.${key}`, `未知的选项字段 "${key}"`)
      }
      if (!isNonEmptyString(choice.id)) {
        add('error', `${p}.id`, '选项 id 不能为空')
      } else {
        if (choiceIds.has(choice.id)) add('error', `${p}.id`, `选项 id "${choice.id}" 在本事件内重复`)
        choiceIds.add(choice.id)
      }
      if (!isNonEmptyString(choice.label)) add('error', `${p}.label`, '选项文案 label 不能为空')
      if (choice.hint !== undefined && typeof choice.hint !== 'string') add('error', `${p}.hint`, 'hint 必须是字符串')
      if (!isNonEmptyString(choice.resultText)) add('error', `${p}.resultText`, 'resultText 不能为空')
      if (choice.condition !== undefined) validateCondition(choice.condition, `${p}.condition`, ctx, add, issues)
      if (choice.effects === undefined) add('error', `${p}.effects`, 'effects 必填（没有效果时写 {}）')
      else validateEffects(choice.effects, `${p}.effects`, add)
      if (category === 'story') {
        if (typeof choice.label === 'string' && choice.label.length > 24) {
          add('warning', `${p}.label`, `选项文案 ${choice.label.length} 字，超过建议的 24 字`)
        }
        if (typeof choice.resultText === 'string' && choice.resultText.length > 60) {
          add('warning', `${p}.resultText`, `结算文案 ${choice.resultText.length} 字，超过建议的 60 字`)
        }
      }
    })
  }

  const errors = issues.filter((i) => i.level === 'error').length
  const warnings = issues.filter((i) => i.level === 'warning').length
  return { ok: errors === 0, errors, warnings, issues, category }
}

/** 校验 route-summaries.json 的结构。 */
export function validateSummaries(summaries) {
  const issues = []
  const add = (level, pathLabel, message) => issues.push({ level, path: pathLabel, message })
  if (!isObject(summaries)) {
    add('error', '', '个人线文本必须是对象')
    return { ok: false, errors: 1, warnings: 0, issues }
  }
  for (const [id, summary] of Object.entries(summaries)) {
    const p = id
    if (!CLASSMATE_IDS.has(id)) add('warning', p, `未知角色 id "${id}"`)
    if (!isObject(summary)) {
      add('error', p, '个人线文本必须是对象')
      continue
    }
    for (const key of Object.keys(summary)) {
      if (!['id', 'routeTitle', 'chapterTitles', 'romanceEpilogue', 'bestieEpilogue', 'warmNormalEpilogue', 'distantNormalEpilogue'].includes(key)) {
        add('error', `${p}.${key}`, `未知字段 "${key}"`)
      }
    }
    if (summary.id !== id) add('error', `${p}.id`, `id 必须与键名 "${id}" 一致`)
    for (const key of SUMMARY_TEXT_KEYS) {
      if (!isNonEmptyString(summary[key])) add('error', `${p}.${key}`, `${key} 不能为空`)
    }
    if (!Array.isArray(summary.chapterTitles) || summary.chapterTitles.length !== 5) {
      add('error', `${p}.chapterTitles`, 'chapterTitles 必须是 5 个标题的数组')
    } else {
      summary.chapterTitles.forEach((t, i) => {
        if (!isNonEmptyString(t)) add('error', `${p}.chapterTitles.${i}`, '章节标题不能为空')
      })
    }
  }
  const errors = issues.filter((i) => i.level === 'error').length
  const warnings = issues.filter((i) => i.level === 'warning').length
  return { ok: errors === 0, errors, warnings, issues }
}

/** 数值字段（用于生成 diff 摘要等场景，忽略 undefined）。 */
export function effectSummary(effects) {
  if (!isObject(effects)) return ''
  const parts = []
  if (isObject(effects.affinity)) {
    for (const [k, v] of Object.entries(effects.affinity)) parts.push(`好感 ${k} ${v >= 0 ? '+' : ''}${v}`)
  }
  if (isObject(effects.stats)) {
    for (const [k, v] of Object.entries(effects.stats)) parts.push(`${STATS.find((s) => s.id === k)?.label ?? k} ${v >= 0 ? '+' : ''}${v}`)
  }
  if (isObject(effects.vitals)) {
    for (const [k, v] of Object.entries(effects.vitals)) parts.push(`${VITALS.find((s) => s.id === k)?.label ?? k} ${v >= 0 ? '+' : ''}${v}`)
  }
  if (isObject(effects.mastery)) {
    for (const [k, v] of Object.entries(effects.mastery)) parts.push(`${SUBJECTS.find((s) => s.id === k)?.label ?? k} ${v >= 0 ? '+' : ''}${v}`)
  }
  if (isFiniteNumber(effects.money)) parts.push(`零花钱 ${effects.money >= 0 ? '+' : ''}${effects.money}`)
  return parts.join('，')
}

// ---------------------------------------------------------------- CLI

async function runCli() {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const root = path.resolve(here, '../..')
  const contentDir = path.join(root, 'content')
  const indexPath = path.join(contentDir, 'index.json')
  const index = JSON.parse(await readFile(indexPath, 'utf8'))
  const allEvents = []
  const idToCategory = new Map()
  for (const category of ['events', 'story', 'routes']) {
    for (const id of index.categories?.[category] ?? []) {
      idToCategory.set(id, category)
      try {
        const ev = JSON.parse(await readFile(path.join(contentDir, 'events', `${id}.json`), 'utf8'))
        allEvents.push(ev)
      } catch (err) {
        console.error(`✗ 无法读取事件 ${id}.json：${err.message}`)
      }
    }
  }
  // 检查目录里存在但未被 index 登记的文件
  const files = (await readdir(path.join(contentDir, 'events'))).filter((f) => f.endsWith('.json'))
  for (const file of files) {
    const id = file.replace(/\.json$/i, '')
    if (!idToCategory.has(id)) {
      console.log(`⚠ content/events/${file} 未在 content/index.json 中登记，游戏不会加载它`)
    }
  }
  let totalErrors = 0
  let totalWarnings = 0
  for (const ev of allEvents) {
    const category = idToCategory.get(ev.id) ?? categoryFromId(ev.id)
    const result = validateEvent(ev, { category, existingEvents: allEvents, selfId: ev.id })
    totalErrors += result.errors
    totalWarnings += result.warnings
    for (const issue of result.issues) {
      const icon = issue.level === 'error' ? '✗' : '⚠'
      const prefix = issue.path ? `${ev.id} :: ${issue.path}` : `${ev.id}`
      console.log(`${icon} [${category}] ${prefix} — ${issue.message}`)
    }
  }
  // route summaries
  try {
    const summaries = JSON.parse(await readFile(path.join(contentDir, 'route-summaries.json'), 'utf8'))
    const res = validateSummaries(summaries)
    totalErrors += res.errors
    totalWarnings += res.warnings
    for (const issue of res.issues) {
      console.log(`${issue.level === 'error' ? '✗' : '⚠'} [summaries] ${issue.path} — ${issue.message}`)
    }
  } catch (err) {
    totalErrors += 1
    console.error(`✗ 无法读取 route-summaries.json：${err.message}`)
  }
  console.log(`\n共校验 ${allEvents.length} 个事件：${totalErrors} 个错误，${totalWarnings} 个警告`)
  if (totalErrors > 0) process.exitCode = 1
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  runCli().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
