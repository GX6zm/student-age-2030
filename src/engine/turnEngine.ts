import { ACTION_MAP } from '../data/actions'
import { BOOK_MAP, BOOKS, KEEPSAKE_MAP } from '../data/booksAndKeepsakes'
import { CHARACTER_ROUTE_EVENTS } from '../data/characterRoutes'
import { CLASSMATE_MAP, CLASSMATES } from '../data/characters'
import { formatText } from '../data/dialogues'
import { EVENTS } from '../data/events'
import { STORY_EVENTS } from '../data/storyMain'
import { LOCATION_MAP } from '../data/locations'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import {
  PARENT_CHAT_QUOTES_BY_SPEAKER,
  PARENT_TOPICS
} from '../data/parents'
import {
  ALL_SUBJECT_IDS,
  SUBJECT_META,
  TOTAL_TURNS,
  buildCalendar,
  getActiveSubjectsForTurn,
  getStageOrder
} from '../data/phases'
import {
  DATE_SCENES,
  ROMANCE_RULES,
  getRomancePartnerId,
  getRomanceTier
} from '../data/romance'
import { SOCIAL_FEED_TEMPLATES, getStageMessagesForTurn } from '../data/socialFeed'
import { STRATEGY_CARDS, STRATEGY_SLOT_LIMITS } from '../data/strategies'
import {
  ACH_INCENTIVES,
  ACH_TITLES,
  EXPLORE_PERKS,
  HIGH_SCHOOL_STRATEGIES,
  HIGH_SCHOOL_STRATEGY_COSTS,
  METHODOLOGIES,
  MOOD_MODES,
  VALUES_LIST,
  WORLDVIEWS
} from '../data/studentAgeRules'
import type {
  CharacterTendencies,
  CoreAttrId,
  ElectiveChoice,
  EventChoice,
  EventDef,
  EventEffects,
  GameState,
  LocationId,
  MoodModeId,
  ParentTopicId,
  PrimaryChoice,
  SocialPost,
  SubjectId,
  WorldviewId
} from '../types/game'
import {
  applyStageDifficultyTransition,
  applyTurnDecay,
  computeStudyGain,
  estimateSubjectScore,
  getMaxEnergy,
  getStudyRankTier,
  getTurnEnergyRecovery,
  pickTurnHotSubjects,
  syncSubjectMasteryFromProgress
} from './academicEngine'
import { evaluateCondition } from './conditionEval'
import { unlockMetaCg } from './saveManager'
import {
  clamp,
  clamp3DStat,
  getAchRankIndex,
  getAchTitleLabel,
  getAttrLevel,
  getEnergyCarryCap,
  getExpLevel,
  getMaxFollowedCount,
  getRealAddValue,
  getRelationTier,
  getSocialCapacity,
  getSocialEnthusiasmCost,
  getStudyMotivationCost,
  getStudyPressureForTurn,
  getTraitEffectiveness,
  getVindicateCost,
  getVindicateSuccessRate,
  round1
} from './studentAgeEngine'

export const ALL_EVENTS: EventDef[] = [...EVENTS, ...CHARACTER_ROUTE_EVENTS, ...STORY_EVENTS]

function pushBrief(state: GameState, line: string): void {
  if (!state.turnBrief) state.turnBrief = []
  state.turnBrief.unshift(line)
  if (state.turnBrief.length > 14) {
    state.turnBrief = state.turnBrief.slice(0, 14)
  }
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100
}

function addSubjectProgress(
  state: GameState,
  subjectId: SubjectId,
  progressDelta: number,
  inflatedDelta = 0
): void {
  const s = state.subjects[subjectId]
  s.progress = round2(Math.max(0, (s.progress ?? 0) + progressDelta))
  s.inflated = round1(clamp(s.inflated + inflatedDelta, 0, 45))
  if (progressDelta > 0) {
    s.staleTurns = 0
  }
  syncSubjectMasteryFromProgress(state)
}

/** 兼容旧版调用名：将按分数比例转成合理进度增量 */
function addMasteryProgress(
  state: GameState,
  subjectId: SubjectId,
  legacyDelta: number,
  inflatedDelta = 0
): void {
  const progressEquivalent = round1(legacyDelta * 0.14)
  addSubjectProgress(state, subjectId, progressEquivalent, inflatedDelta)
}

function grantKeepsakeToState(state: GameState, keepsakeId: string): boolean {
  if (!KEEPSAKE_MAP[keepsakeId]) return false
  if (!state.keepsakes) state.keepsakes = []
  if (state.keepsakes.includes(keepsakeId)) return false
  state.keepsakes.push(keepsakeId)
  return true
}

export function checkAttrMilestones(state: GameState): void {
  if (!state.attrMilestonesClaimed) {
    state.attrMilestonesClaimed = { logic: 0, eq: 0, health: 0 }
  }
  const map: Array<{ key: CoreAttrId; val: number; label: string }> = [
    { key: 'logic', val: state.stats.logic, label: '智力' },
    { key: 'eq', val: state.stats.eq, label: '情商' },
    { key: 'health', val: state.vitals.health, label: '体魄' }
  ]

  for (const item of map) {
    const curLv = getAttrLevel(item.val)
    const prevLv = state.attrMilestonesClaimed[item.key] ?? 0
    if (curLv > prevLv) {
      for (let lv = prevLv + 1; lv <= curLv; lv++) {
        if (item.key === 'logic' && lv <= METHODOLOGIES.length) {
          const m = METHODOLOGIES[lv - 1]
          if (m && !state.methodologies.includes(m.id)) {
            state.methodologies.push(m.id)
            pushBrief(state, `智力升至 Lv.${lv}，习得方法论【${m.name}】`)
          }
        } else if (item.key === 'eq' && lv <= VALUES_LIST.length) {
          const v = VALUES_LIST[lv - 1]
          if (v && !state.values.includes(v.id)) {
            state.values.push(v.id)
            pushBrief(state, `情商升至 Lv.${lv}，激活价值观【${v.name}】`)
          }
        } else if (item.key === 'health' && lv <= 5) {
          pushBrief(state, `体魄升至 Lv.${lv}，精力恢复速度进一步提高！`)
        }
        if (lv >= 6) {
          state.explorePoints += 1
          pushBrief(state, `${item.label}突破 Lv.${lv}，获得探索点 +1！`)
        }
      }
      state.attrMilestonesClaimed[item.key] = curLv
    }
  }
}

export function addAchievementPoints(
  state: GameState,
  delta: number,
  isPassive = false
): void {
  if (delta <= 0) return
  const real = getRealAddValue(state, 'achievement', delta, isPassive)
  state.achievement = round1(clamp(state.achievement + real, 0, 1500))

  // 进步人生观 Lv5 转化：获成就同步获动力
  if (state.worldview === 'progress' && !isPassive) {
    const singleBoost = !getRomancePartnerId(state) ? 0.65 : 0.4
    state.motivation = clamp(round1(state.motivation + real * singleBoost), 0, 120)
  }

  const rankIdx = getAchRankIndex(state.achievement)
  if (rankIdx > (state.achRankClaimed ?? 0)) {
    state.achRankClaimed = rankIdx
    const title = getAchTitleLabel(state.achievement)
    pushBrief(state, `成就晋升【${title}】！解锁 3 选 1 成就激励！`)
    if (!state.pendingAchChoices) {
      state.pendingAchChoices = rollAchIncentiveChoices(state)
    }
  }
}

export function rollAchIncentiveChoices(state: GameState): string[] {
  const owned = new Set(state.achIncentives ?? [])
  const pool = ACH_INCENTIVES.filter((inc) => {
    if (inc.requiresMeditation && (state.meditationCount ?? 0) < inc.requiresMeditation) {
      return false
    }
    if (inc.id === 'inc_limit_break' && state.limitBreakStat !== null) {
      return false
    }
    if (!inc.repeatable && owned.has(inc.id)) return false
    return true
  })
  const seed = state.turn * 17 + Math.floor(state.achievement) + (state.achIncentives?.length ?? 0)
  const picked: string[] = []
  const copy = [...pool]
  let idxSeed = seed
  while (picked.length < 3 && copy.length > 0) {
    idxSeed = (idxSeed * 1103515245 + 12345) >>> 0
    const i = idxSeed % copy.length
    picked.push(copy.splice(i, 1)[0].id)
  }
  return picked
}

export function chooseAchIncentive(
  state: GameState,
  incentiveId: string,
  limitBreakTarget?: CoreAttrId
): { ok: boolean; message: string } {
  if (!state.pendingAchChoices || !state.pendingAchChoices.includes(incentiveId)) {
    return { ok: false, message: '当前没有可选的该项激励。' }
  }
  const def = ACH_INCENTIVES.find((i) => i.id === incentiveId)
  if (!def) return { ok: false, message: '未知成就激励。' }

  if (incentiveId === 'inc_meditation') {
    state.meditationCount = (state.meditationCount ?? 0) + 1
    state.vitals.mood = clamp(state.vitals.mood + 20, 0, 999)
    state.motivation = clamp(state.motivation + 15, 0, 120)
  } else if (incentiveId === 'inc_limit_break') {
    state.limitBreakStat = limitBreakTarget ?? 'logic'
    state.achIncentives.push(incentiveId)
  } else if (!state.achIncentives.includes(incentiveId)) {
    state.achIncentives.push(incentiveId)
  }
  state.pendingAchChoices = null
  const msg = `获得成就激励【${def.name}】！`
  state.turnLog.unshift(msg)
  pushBrief(state, msg)
  return { ok: true, message: msg }
}

export function refreshAchChoices(state: GameState): { ok: boolean; message: string } {
  if (!state.pendingAchChoices) return { ok: false, message: '当前无需刷新。' }
  if (state.vitals.mood < 12) return { ok: false, message: '心情不足（刷新需 12 心情）。' }
  state.vitals.mood = clamp(state.vitals.mood - 12, 0, 999)
  state.achRankClaimed = state.achRankClaimed + 0 // keep rank
  state.meditationCount = state.meditationCount + 0
  // slightly shift roll
  state.vitals.stress = clamp(state.vitals.stress, 0, 100)
  const owned = new Set(state.achIncentives ?? [])
  const pool = ACH_INCENTIVES.filter((inc) => {
    if (inc.requiresMeditation && (state.meditationCount ?? 0) < inc.requiresMeditation) return false
    if (inc.id === 'inc_limit_break' && state.limitBreakStat !== null) return false
    if (!inc.repeatable && owned.has(inc.id)) return false
    return !state.pendingAchChoices!.includes(inc.id)
  })
  if (pool.length >= 2) {
    state.pendingAchChoices = pool.slice(0, 3).map((p) => p.id)
  } else {
    state.pendingAchChoices = rollAchIncentiveChoices(state)
  }
  return { ok: true, message: '消耗 12 心情，已刷新激励选项！' }
}

export function addTrust(state: GameState, delta: number, isPassive = false): number {
  const real = delta > 0 ? getRealAddValue(state, 'trust', delta, isPassive) : delta
  state.trust = round1(clamp(state.trust + real, 0, 300))
  if (real > 0 && state.worldview === 'responsibility' && !isPassive) {
    const bonus = round1(real * 0.3)
    const mod = (state.turn + Math.floor(state.trust)) % 3
    if (mod === 0) applyStats(state, { logic: bonus }, true)
    else if (mod === 1) applyStats(state, { eq: bonus }, true)
    else applyVitals(state, { health: bonus }, true)
  }
  return real
}

export function addExperience(state: GameState, delta: number, isPassive = false): number {
  const real = delta > 0 ? getRealAddValue(state, 'experience', delta, isPassive) : delta
  const prevLv = getExpLevel(state.experience)
  state.experience = round1(clamp(state.experience + real, 0, 1500))
  const nextLv = getExpLevel(state.experience)
  if (nextLv > prevLv) {
    pushBrief(state, `阅历升至 Lv.${nextLv}！人格机制与人生观根基更稳固。`)
    if (nextLv >= 5 && !state.worldview) {
      state.pendingWorldviewPick = true
    }
    if (state.worldview && nextLv > 5 && state.worldviewLevel < 10) {
      state.worldviewLevel += 1
      pushBrief(state, `人生观随阅历精进至 Lv.${state.worldviewLevel}！`)
    }
  }
  return real
}

export function addFavor(
  state: GameState,
  classmateId: string,
  baseDelta: number,
  isPassive = false
): number {
  const cs = state.classmates[classmateId]
  if (!cs) return 0
  const def = CLASSMATE_MAP[classmateId]
  const real = baseDelta > 0 ? getRealAddValue(state, 'favor', baseDelta, isPassive) : baseDelta
  const prevTier = getRelationTier(cs.affinity, cs.relationMode)
  cs.met = true
  cs.affinity = round1(clamp(cs.affinity + real, 0, 450))
  const nextTier = getRelationTier(cs.affinity, cs.relationMode)

  if (nextTier.minFavor > prevTier.minFavor && cs.relationMode !== 'romance') {
    addAchievementPoints(state, 5, true)
    applyStats(state, { eq: 5 }, true)
    pushBrief(state, `与 ${def?.name ?? classmateId} 关系进阶为【${nextTier.label}】！成就 +5、情商 +5`)
    if (nextTier.id === 'bestie' && cs.relationMode === 'normal') {
      cs.relationMode = 'bestie'
    }
  }
  return real
}

export function applyTendencies(
  state: GameState,
  delta?: Partial<CharacterTendencies>
): void {
  if (!delta) return
  for (const k of Object.keys(delta) as Array<keyof CharacterTendencies>) {
    const v = delta[k]
    if (v !== undefined) {
      state.tendencies[k] = round1(clamp((state.tendencies[k] ?? 0) + v, 0, 999))
    }
  }
}

export function applyVitals(
  state: GameState,
  delta: Partial<GameState['vitals']>,
  isPassive = false
): void {
  if (delta.health !== undefined) {
    const realHealth =
      delta.health > 0 ? getRealAddValue(state, 'health', delta.health, isPassive) : delta.health
    state.vitals.health = clamp3DStat(state, 'health', state.vitals.health + realHealth)
    checkAttrMilestones(state)
  }
  const maxE = getMaxEnergy(state)
  if (delta.energy !== undefined) {
    state.vitals.energy = round1(clamp(state.vitals.energy + delta.energy, 0, maxE))
  } else if (state.vitals.energy > maxE) {
    state.vitals.energy = maxE
  }
  if (delta.mood !== undefined) {
    state.vitals.mood = round1(clamp(state.vitals.mood + delta.mood, 0, 999))
  }
  if (delta.stress !== undefined) {
    state.vitals.stress = round1(clamp(state.vitals.stress + delta.stress, 0, 100))
  }
}

export function applyStats(
  state: GameState,
  delta: Partial<GameState['stats']>,
  isPassive = false
): void {
  if (delta.discipline !== undefined) {
    state.stats.discipline = round1(clamp(state.stats.discipline + delta.discipline, 0, 100))
  }
  if (delta.logic !== undefined) {
    const realLogic =
      delta.logic > 0 ? getRealAddValue(state, 'logic', delta.logic, isPassive) : delta.logic
    state.stats.logic = clamp3DStat(state, 'logic', state.stats.logic + realLogic)
  }
  if (delta.eq !== undefined) {
    const realEq = delta.eq > 0 ? getRealAddValue(state, 'eq', delta.eq, isPassive) : delta.eq
    state.stats.eq = clamp3DStat(state, 'eq', state.stats.eq + realEq)
  }
  if (delta.grit !== undefined) {
    state.stats.grit = round1(clamp(state.stats.grit + delta.grit, 0, 100))
  }
  if (delta.tech !== undefined) {
    state.stats.tech = round1(clamp(state.stats.tech + delta.tech, 0, 100))
  }
  checkAttrMilestones(state)
}

function getRelaxBonusMultiplier(state: GameState): number {
  const ranTrait = getTraitEffectiveness(state, 'chen_ran')
  let mult = 1.0 + 0.35 * ranTrait
  if ((state.keepsakes ?? []).includes('ks_radio_tape')) {
    mult += 0.12
  }
  return mult
}

export function getEffectiveActionEnergyCost(
  state: GameState,
  actionId: string,
  targetSubject?: SubjectId
): number {
  const action = ACTION_MAP[actionId]
  if (!action) return 0
  if (actionId === 'study_focus' && targetSubject) {
    const res = computeStudyGain(state, targetSubject)
    return Math.max(8, action.energyCost - res.energyDelta)
  }
  return action.energyCost
}

export function isEventEligible(state: GameState, ev: EventDef): boolean {
  if (ev.once && state.triggeredEvents.includes(ev.id)) return false
  if (ev.routeCharacterId && ev.routeChapter !== undefined) {
    const mate = state.classmates[ev.routeCharacterId]
    if (!mate || !mate.met) return false
    if ((mate.routeStage ?? 0) !== ev.routeChapter - 1) return false
  }
  return evaluateCondition(state, ev.condition)
}

/** 自动事件池：普通事件与主线章节；角色个人线事件由玩家手动开启，不进入池。 */
export function getEligibleAutoEvents(state: GameState): EventDef[] {
  return ALL_EVENTS.filter(
    (ev) => !ev.routeCharacterId && isEventEligible(state, ev)
  ).sort((a, b) => (b.priority ?? 1) - (a.priority ?? 1))
}

export function getAvailableRouteEvent(
  state: GameState,
  classmateId: string
): EventDef | null {
  const matches = CHARACTER_ROUTE_EVENTS.filter(
    (ev) => ev.routeCharacterId === classmateId && isEventEligible(state, ev)
  ).sort((a, b) => (a.routeChapter ?? 0) - (b.routeChapter ?? 0))
  return matches[0] ?? null
}

export function getAllAvailableRouteEvents(state: GameState): EventDef[] {
  return CLASSMATES.map((c) => getAvailableRouteEvent(state, c.id)).filter(
    (ev): ev is EventDef => ev !== null
  )
}

/** 根据页数推进书籍阅读进度（被回合自动阅读 & 主动静心阅读共用） */
export function advanceBookPages(
  state: GameState,
  pages: number,
  explicitBookId?: string
): { readBookTitle?: string; completedBookTitle?: string; grantedKeepsake?: string } {
  if (!state.bookProgress) state.bookProgress = {}
  if (!state.bookPagesProgress) state.bookPagesProgress = {}

  let bookId = explicitBookId ?? state.activeBookId ?? null
  if (
    !bookId ||
    state.bookProgress[bookId] === undefined ||
    state.bookProgress[bookId] >= (BOOK_MAP[bookId]?.totalChapters ?? 0)
  ) {
    bookId =
      BOOKS.find(
        (b) =>
          state.bookProgress![b.id] !== undefined &&
          state.bookProgress![b.id] < b.totalChapters
      )?.id ?? null
  }
  if (!bookId || !BOOK_MAP[bookId]) return {}

  const book = BOOK_MAP[bookId]
  state.activeBookId = bookId
  const curPages = (state.bookPagesProgress[bookId] ?? 0) + pages
  state.bookPagesProgress[bookId] = curPages

  const pagesPerChap = book.totalPages / Math.max(1, book.totalChapters)
  const targetChaps = Math.min(book.totalChapters, Math.floor(curPages / pagesPerChap))
  const curChaps = state.bookProgress[bookId] ?? 0

  let grantedKeepsake: string | undefined
  let completedBookTitle: string | undefined

  for (let c = curChaps + 1; c <= targetChaps; c++) {
    state.bookProgress[bookId] = c
    const pr = book.perReadEffects
    applyStats(state, {
      logic: pr.logic,
      eq: pr.eq,
      grit: pr.grit,
      tech: pr.tech,
      discipline: pr.discipline
    })
    applyVitals(state, { health: pr.health, stress: pr.stress, mood: pr.mood })
    if (pr.subject) {
      addMasteryProgress(state, pr.subject.id, pr.subject.amount)
    }
    if ((state.achIncentives ?? []).includes('inc_collector')) {
      addAchievementPoints(state, 1.5, true)
      applyVitals(state, { mood: 2 }, true)
    }
    addExperience(state, 4, true)

    if (c >= book.totalChapters) {
      const fin = book.finishEffects
      applyStats(state, {
        logic: fin.logic,
        eq: fin.eq,
        grit: fin.grit,
        tech: fin.tech,
        discipline: fin.discipline
      })
      applyVitals(state, { health: fin.health, mood: fin.mood })
      if (fin.subject) {
        addMasteryProgress(state, fin.subject.id, fin.subject.amount)
      }
      if (fin.grantKeepsake && grantKeepsakeToState(state, fin.grantKeepsake)) {
        grantedKeepsake = KEEPSAKE_MAP[fin.grantKeepsake]?.name
      }
      addAchievementPoints(state, 6)
      completedBookTitle = book.title
      const nextBook = BOOKS.find(
        (b) =>
          state.bookProgress?.[b.id] !== undefined &&
          (state.bookProgress[b.id] ?? 0) < b.totalChapters
      )
      state.activeBookId = nextBook?.id ?? null
    }
  }

  return { readBookTitle: book.title, completedBookTitle, grantedKeepsake }
}

/** 切换地图地点并触发首次偶遇奖励 */
export function visitLocation(
  state: GameState,
  locationId: LocationId
): { encountered: string[] } {
  state.currentLocation = locationId
  if (!state.encounteredThisTurn) state.encounteredThisTurn = []
  const newlyEncountered: string[] = []
  const bonus = (state.achIncentives ?? []).includes('inc_icebreaker') ? 3 : 2

  for (const cm of CLASSMATES) {
    const cs = state.classmates[cm.id]
    if (!cs || !cs.met) continue
    if (
      state.classmateLocations?.[cm.id] === locationId &&
      !state.encounteredThisTurn.includes(cm.id)
    ) {
      state.encounteredThisTurn.push(cm.id)
      addFavor(state, cm.id, bonus)
      newlyEncountered.push(cm.name)
    }
  }
  if (newlyEncountered.length > 0) {
    pushBrief(
      state,
      `在${LOCATION_MAP[locationId].shortName}偶遇 ${newlyEncountered.join('、')}，好感 +${bonus}！`
    )
  }
  return { encountered: newlyEncountered }
}

export function refreshClassmateLocations(state: GameState): void {
  const calendar = buildCalendar(state.birthYear)
  const isHoliday = calendar[state.turn - 1]?.isHoliday ?? false
  const locs: Record<string, LocationId> = {}
  CLASSMATES.forEach((cm, idx) => {
    const pool = cm.homeLocations.length > 0 ? cm.homeLocations : (['classroom'] as LocationId[])
    if (isHoliday && pool.includes('classroom')) {
      locs[cm.id] = 'street'
    } else {
      locs[cm.id] = pool[(state.turn + idx) % pool.length]
    }
  })
  state.classmateLocations = locs
}

export interface ActionOutcome {
  ok: boolean
  message: string
  popupText?: string
  popupTone?: 'positive' | 'negative' | 'neutral'
  launchesMinigame?: 'ai_debug' | 'negotiate'
}

export function performAction(
  state: GameState,
  actionId: string,
  targetSubject?: SubjectId,
  targetClassmateId?: string
): ActionOutcome {
  const action = ACTION_MAP[actionId]
  if (!action) return { ok: false, message: '未知行动。' }

  const calendar = buildCalendar(state.birthYear)
  const currentTurn = calendar[state.turn - 1]
  const currentStage = currentTurn.stage

  if (action.minStage && getStageOrder(currentStage) < getStageOrder(action.minStage)) {
    return { ok: false, message: '当前学段尚未解锁该行动。' }
  }
  if (action.maxStage && getStageOrder(currentStage) > getStageOrder(action.maxStage)) {
    return { ok: false, message: '当前学段已不再提供该行动。' }
  }
  if (actionId === 'sleep_recover' && state.restedThisTurn) {
    return { ok: false, message: '本回合已经补过觉了，下回合再来休息吧。' }
  }
  if (actionId === 'do_homework' && state.homeworkDoneThisTurn) {
    return { ok: false, message: '本回合的作业已经全部完成！' }
  }
  if (actionId === 'personal_desk' && state.mechanismUsedThisTurn) {
    return { ok: false, message: '本回合已经触发过人格机制了。' }
  }
  if (actionId === 'talk_parents') {
    const res = performParentInteraction(state, 'chat')
    return { ok: res.ok, message: res.message, popupText: res.ok ? '信任↑ · 压力↓' : undefined }
  }
  if (actionId === 'family_negotiate') {
    return { ok: true, message: '打开家庭议事台', launchesMinigame: 'negotiate' }
  }
  if (actionId === 'date_partner') {
    if (!getRomancePartnerId(state)) {
      return { ok: false, message: '还没有恋爱对象，先对心仪的密友(150+)发起正式表白吧！' }
    }
    if (state.dateThisTurn) {
      return { ok: false, message: '本回合已经约过会了，给彼此留些空间吧。' }
    }
  }

  const activeSubjects = getActiveSubjectsForTurn(state.turn, state.subjectSelection)

  if (action.needsSubject) {
    if (!targetSubject || !activeSubjects.includes(targetSubject)) {
      return { ok: false, message: '请先选择一门当前开设的学科。' }
    }
  }
  if (action.needsClassmate) {
    if (!targetClassmateId || !state.classmates[targetClassmateId]?.met) {
      return { ok: false, message: '请先选择一位已结识的同学。' }
    }
  }

  // 主动学习动态动力消耗
  const dynMotivationCost =
    actionId === 'study_focus'
      ? getStudyMotivationCost(currentStage, state.studyCountThisTurn ?? 0)
      : action.motivationCost ?? 0
  if (dynMotivationCost > 0 && state.motivation < dynMotivationCost) {
    return {
      ok: false,
      message: `学习动力不足（本次需 ${dynMotivationCost}，当前 ${Math.floor(state.motivation)}），可通过休息/听歌/切换下回合恢复。`
    }
  }

  // 社交类动作（结伴自习/约茶/互讲错题）递增热情消耗
  const isSocialEnthusiasmAction =
    action.needsClassmate &&
    targetClassmateId &&
    ['study_together', 'hangout_tea', 'exchange_notes'].includes(actionId)
  const entCost =
    isSocialEnthusiasmAction && targetClassmateId
      ? getSocialEnthusiasmCost(state.classmates[targetClassmateId].socialCountThisTurn ?? 0)
      : 0
  if (entCost > 0 && state.enthusiasm < entCost) {
    return {
      ok: false,
      message: `热情不足（对同一位同学连续互动需 ${entCost} 热情，当前 ${round1(state.enthusiasm)}）。`
    }
  }

  const energyCost = getEffectiveActionEnergyCost(state, actionId, targetSubject)
  if (energyCost > 0 && state.vitals.energy < energyCost) {
    return {
      ok: false,
      message: `精力不足（需 ${energyCost}，当前 ${round1(state.vitals.energy)}/${getMaxEnergy(state)}）。`
    }
  }
  if (action.moneyCost && state.money < action.moneyCost) {
    return { ok: false, message: `零花钱不足（需要 ¥${action.moneyCost}）。` }
  }
  if (actionId === 'review_study' && (state.reviewCharges ?? 0) <= 0) {
    return { ok: false, message: '暂无可用复习次数（完成作业或主动学习累积进度可获复习次数）。' }
  }

  // 人格机制：转变心态耗心情不耗精力；其它耗少许精力
  if (actionId === 'personal_desk') {
    if (state.personalityMechanism === 'mood_shift') {
      if (state.vitals.mood < 5) return { ok: false, message: '心情不足 5 点，无法转变心态。' }
      state.vitals.mood = clamp(state.vitals.mood - 5, 0, 999)
      const order: MoodModeId[] = ['happy', 'sad', 'angry', 'focus']
      const next = order[(order.indexOf(state.activeMoodMode) + 1) % order.length]
      state.activeMoodMode = next
      state.mechanismUsedThisTurn = true
      const msg = `心态切换为【${MOOD_MODES[next].label}】（${MOOD_MODES[next].desc}）`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: `心态·${MOOD_MODES[next].label}`, popupTone: 'positive' }
    }
    if (state.personalityMechanism === 'diary') {
      if (state.vitals.energy < 8) return { ok: false, message: '精力不足 8。' }
      applyVitals(state, { energy: -8, mood: 8 })
      addExperience(state, 5)
      addAchievementPoints(state, 4)
      state.mechanismUsedThisTurn = true
      const msg = '写下今日手账日记：心情 +8、阅历↑、成就↑'
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: '日记心情 +8', popupTone: 'positive' }
    }
    if (state.personalityMechanism === 'social_circle') {
      if (state.vitals.energy < 10) return { ok: false, message: '精力不足 10。' }
      applyVitals(state, { energy: -10 })
      state.enthusiasm = clamp(round1(state.enthusiasm + 6), 0, 200)
      const metMates = Object.values(state.classmates).filter((c) => c.met)
      if (metMates.length > 0) {
        const pick = metMates[state.turn % metMates.length]
        addFavor(state, pick.id, 5)
      }
      state.mechanismUsedThisTurn = true
      const msg = '经营班级小圈分享校园趣事：热情 +6，同学好感↑'
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: '热情 +6 · 好感↑', popupTone: 'positive' }
    }
    // motto
    const costMood = 5 + (state.mottoLevel ?? 0) * 3
    if (state.vitals.mood < costMood) {
      return { ok: false, message: `强化座右铭需消耗 ${costMood} 心情。` }
    }
    state.vitals.mood = clamp(state.vitals.mood - costMood, 0, 999)
    state.mottoLevel = Math.min(10, (state.mottoLevel ?? 0) + 1)
    state.motivation = clamp(state.motivation + 10, 0, 120)
    state.strategyPoints += 6
    state.mechanismUsedThisTurn = true
    const msg = `立下座右铭 Lv.${state.mottoLevel}：动力 +10、策略点 +6！`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `座右铭 Lv.${state.mottoLevel}`, popupTone: 'positive' }
  }

  if (actionId === 'read_book') {
    const progress = state.bookProgress ?? {}
    const hasBook = BOOKS.some(
      (b) => progress[b.id] !== undefined && progress[b.id] < b.totalChapters
    )
    if (!hasBook) {
      return { ok: false, message: '书架暂无在读书籍，先去书店买本好书吧！' }
    }
    applyVitals(state, { energy: -energyCost })
    const res = advanceBookPages(state, Math.round(state.readSpeed * 1.5))
    const doneNote = res.completedBookTitle
      ? `并读完了${res.completedBookTitle}${res.grantedKeepsake ? `（获珍视物「${res.grantedKeepsake}」）` : ''}！`
      : ''
    const msg = `静心阅读${res.readBookTitle ?? ''}：推进 ${Math.round(state.readSpeed * 1.5)} 页 ${doneNote}`
    state.turnLog.unshift(msg)
    return {
      ok: true,
      message: msg,
      popupText: res.completedBookTitle ? '全书读完 +大收获' : '阅读领悟 +三维',
      popupTone: 'positive'
    }
  }

  // 扣除消耗
  applyVitals(state, { energy: -energyCost })
  if (action.moneyCost) state.money -= action.moneyCost
  if (dynMotivationCost > 0) {
    state.motivation = clamp(round1(state.motivation - dynMotivationCost), 0, 120)
  }
  if (entCost > 0 && targetClassmateId) {
    state.enthusiasm = clamp(round1(state.enthusiasm - entCost), 0, 200)
    state.classmates[targetClassmateId].socialCountThisTurn =
      (state.classmates[targetClassmateId].socialCountThisTurn ?? 0) + 1
  }

  if (actionId === 'date_partner') {
    const pid = getRomancePartnerId(state)!
    const mate = state.classmates[pid]
    const def = CLASSMATE_MAP[pid]
    const eqLv = getAttrLevel(state.stats.eq)
    const gain = ROMANCE_RULES.dateGain + Math.min(6, eqLv)
    const scenes = DATE_SCENES[pid] ?? [{ title: '散步', text: '你们并肩走了很久。' }]
    const scene = scenes[(state.turn + (mate.intimacy ?? 0)) % scenes.length]
    const beforeTier = getRomanceTier(mate.intimacy ?? ROMANCE_RULES.startIntimacy)
    mate.intimacy = clamp((mate.intimacy ?? ROMANCE_RULES.startIntimacy) + gain, 0, ROMANCE_RULES.maxIntimacy)
    mate.lastDateTurn = state.turn
    addFavor(state, pid, 5)
    state.dateThisTurn = true
    applyVitals(state, { mood: 14, stress: -10 })
    applyStats(state, { eq: 5 })
    const afterTier = getRomanceTier(mate.intimacy)
    const tierNote = afterTier !== beforeTier ? ` · 进入【${afterTier}】` : ''
    const msg = `约会·${scene.title}（${def.name}）：${scene.text} 亲密度 +${gain}${tierNote}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `亲密度 +${gain}${tierNote}`, popupTone: 'positive' }
  }

  if (actionId === 'study_focus' && targetSubject) {
    const beforeEst = estimateSubjectScore(state, targetSubject)
    const res = computeStudyGain(state, targetSubject)
    addSubjectProgress(state, targetSubject, res.realDelta, res.inflatedDelta)
    const afterEst = estimateSubjectScore(state, targetSubject)

    if (state.lastStudiedSubject === targetSubject) {
      state.sameSubjectStreak = (state.sameSubjectStreak ?? 0) + 1
    } else {
      state.lastStudiedSubject = targetSubject
      state.sameSubjectStreak = 1
    }

    state.studyCountThisTurn = (state.studyCountThisTurn ?? 0) + 1
    applyVitals(state, { stress: res.stressDelta, mood: res.moodDelta })
    applyStats(state, { tech: res.techDelta, logic: round1(Math.max(0.8, res.logicDelta * 0.6 + 0.9)) })
    state.competitionPoints += res.competitionDelta
    state.totalStudies += 1
    if (state.totalStudies % 3 === 0) {
      state.reviewCharges = Math.min(6, (state.reviewCharges ?? 0) + 1)
    }

    if (state.equippedStrategies.includes('night_owl')) {
      applyVitals(state, { health: -3 })
    }
    if (state.equippedStrategies.includes('study_buddy')) {
      const topMate = Object.values(state.classmates)
        .filter((c) => c.met)
        .sort((a, b) => b.affinity - a.affinity)[0]
      if (topMate && topMate.affinity >= 80) {
        addFavor(state, topMate.id, 2, true)
      }
    }

    if (!state.pendingStudyQuiz && state.totalStudies % 3 === 0) {
      const stagePool = EXAM_QUIZ_BANK.filter((q) => q.stage === currentStage)
      const subjectPool = stagePool.filter((q) => q.subject === targetSubject)
      const pickPool = subjectPool.length > 0 ? subjectPool : stagePool
      if (pickPool.length > 0) {
        const picked = pickPool[(state.turn + state.totalStudies) % pickPool.length]
        state.pendingStudyQuiz = {
          subjectId: targetSubject,
          quizId: picked.id,
          bonusGain: 2.0
        }
      }
    }

    const subName = SUBJECT_META[targetSubject].name
    const cardTag = res.triggeredCards.length > 0 ? `（${res.triggeredCards.join('·')}）` : ''
    const scoreDelta = afterEst - beforeEst
    const scoreNote = scoreDelta > 0 ? `（估分 +${scoreDelta}）` : ''
    const waterNote = res.inflatedDelta > 0 ? `，水分 +${res.inflatedDelta}` : ''
    const msg = `主动学习【${subName}】${cardTag}：进度 +${res.realDelta}${scoreNote}${waterNote}`
    state.turnLog.unshift(msg)
    return {
      ok: true,
      message: msg,
      popupText: `${subName}进度 +${res.realDelta}${res.isCrit ? ' · 豁然开朗!' : ''}`,
      popupTone: res.inflatedDelta > 0 ? 'neutral' : 'positive'
    }
  }

  if (actionId !== 'study_focus') {
    state.sameSubjectStreak = 0
  }

  if (actionId === 'do_homework') {
    state.homeworkDoneThisTurn = true
    state.undoHomeworkStreak = 0
    if (currentStage === 'elementary' && !(state.explorePerks ?? []).includes('exp_habit')) {
      applyVitals(state, { mood: -2 })
    }
    const stageHw =
      currentStage === 'elementary' ? 0.05 : currentStage === 'middle' ? 0.03 : 0.02
    const baseHw = round1(
      stageHw +
        (state.methodologies?.length ?? 0) * 0.004 +
        ((state.achIncentives ?? []).includes('inc_problem') ? 0.01 : 0)
    )
    for (const sid of activeSubjects) {
      addSubjectProgress(state, sid, baseHw, 0)
    }
    applyStats(state, { discipline: 2, logic: 0.8 })
    state.reviewCharges = Math.min(6, (state.reviewCharges ?? 0) + 1)
    const msg = `完成本回合全部作业（全科进度 +${baseHw}，复习次数 +1，自律 +2）`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: '作业完成 · 全科↑', popupTone: 'positive' }
  }

  if (actionId === 'review_study') {
    state.reviewCharges = Math.max(0, (state.reviewCharges ?? 1) - 1)
    const weakest = [...activeSubjects]
      .sort((a, b) => state.subjects[a].mastery - state.subjects[b].mastery)
      .slice(0, 2)
    const mult = (state.highSchoolStrategies ?? []).includes('hs_error_analyze') ? 1.35 : 1.0
    const methBoost = (state.methodologies ?? []).includes('meth_feynman') ? 1.12 : 1.0
    const bonus = round1(0.28 * mult * methBoost)
    for (const sid of weakest) {
      state.subjects[sid].reviewBonus = round1(
        Math.min(2.0, (state.subjects[sid].reviewBonus ?? 0) + bonus)
      )
      state.subjects[sid].inflated = round1(Math.max(0, state.subjects[sid].inflated - 4))
    }
    syncSubjectMasteryFromProgress(state)
    applyStats(state, { logic: 1.5 })
    const msg = `阶段复习（${weakest.map((s) => SUBJECT_META[s].name).join('、')}）：考点巩固 +${bonus} 并清理虚浮！`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `复习巩固 +${bonus}`, popupTone: 'positive' }
  }

  if (actionId === 'study_balanced') {
    const weakest = [...activeSubjects]
      .sort((a, b) => state.subjects[a].mastery - state.subjects[b].mastery)
      .slice(0, 3)

    const balBase =
      currentStage === 'elementary' ? 0.36 : currentStage === 'middle' ? 0.30 : 0.16
    const summary: string[] = []
    for (const sid of weakest) {
      const res = computeStudyGain(state, sid, balBase)
      addSubjectProgress(state, sid, res.realDelta, round1(res.inflatedDelta * 0.5))
      summary.push(`${SUBJECT_META[sid].name}+${res.realDelta}`)
    }
    applyVitals(state, { stress: 4 })
    applyStats(state, { logic: 3 })
    state.totalStudies += 1
    const msg = `均衡自习：${summary.join('、')}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: '均衡补强 +3科', popupTone: 'positive' }
  }

  if (actionId === 'elem_drill') {
    const weakest = [...activeSubjects].sort(
      (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
    )[0]
    if (weakest) {
      addSubjectProgress(state, weakest, 0.7, 0)
    }
    applyStats(state, { discipline: 2, logic: 4 })
    applyTendencies(state, { upright: 3 })
    applyVitals(state, { stress: 2 })
    state.totalStudies += 1
    const msg = `基础巩固：【${SUBJECT_META[weakest].name}】稳步提升，智力↑，正直 +3`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `${SUBJECT_META[weakest].name}基础↑`, popupTone: 'positive' }
  }

  if (actionId === 'squeeze_water') {
    let cleanedTotal = 0
    let budget = 10
    for (const sid of activeSubjects) {
      const s = state.subjects[sid]
      if (s.inflated > 0 && budget > 0) {
        const take = Math.min(s.inflated, budget)
        s.inflated = round1(s.inflated - take)
        addSubjectProgress(state, sid, round1(take * 0.14), 0)
        cleanedTotal = round1(cleanedTotal + take)
        budget = round1(budget - take)
      }
    }
    const weakest = [...activeSubjects].sort(
      (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
    )[0]
    if (weakest) {
      addSubjectProgress(state, weakest, 0.45, 0)
    }
    applyStats(state, { discipline: 2, logic: 4 })
    applyTendencies(state, { calm: 4 })
    applyVitals(state, { stress: 3 })
    const msg =
      cleanedTotal > 0
        ? `错题挤水分：清除 ${cleanedTotal} 点虚高水分并夯实【${SUBJECT_META[weakest].name}】！`
        : `认真复盘错题本：【${SUBJECT_META[weakest].name}】巩固提升，冷静 +4`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: cleanedTotal > 0 ? `水分 -${cleanedTotal}` : '错题复盘↑', popupTone: 'positive' }
  }

  if (actionId === 'ai_debug') {
    state.turnLog.unshift('开启【AI 找茬实战】挑战，准备揪出模型推理漏洞…')
    return {
      ok: true,
      message: '启动 AI 找茬挑战',
      launchesMinigame: 'ai_debug'
    }
  }

  if (actionId === 'olympiad_grind') {
    const sciencePool: SubjectId[] = activeSubjects.includes('physics')
      ? ['math', 'physics']
      : ['math']
    for (const sid of sciencePool) {
      const res = computeStudyGain(
        state,
        sid,
        currentStage === 'middle' ? 0.55 : 0.35,
        { breakthrough: true }
      )
      addSubjectProgress(state, sid, res.realDelta, 0)
    }
    applyStats(state, { logic: 7 })
    state.competitionPoints += 5
    state.strategyPoints += 4
    applyVitals(state, { stress: 7 })
    const msg = `竞赛培优：${sciencePool.map((s) => SUBJECT_META[s].name).join('、')}突破，智力↑，竞赛积分 +5`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: '竞赛突破 +5积分', popupTone: 'positive' }
  }

  if (actionId === 'pe_drill') {
    addSubjectProgress(state, 'pe', 1.2, 0)
    applyVitals(state, { health: 9, stress: -5 })
    applyTendencies(state, { brave: 4 })
    const msg = `体育中考特训：体育进度大涨，体魄大幅提升（体力上限 ${getMaxEnergy(state)}）`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: '体魄↑ · 体育特训', popupTone: 'positive' }
  }

  const relaxMult = getRelaxBonusMultiplier(state)

  if (actionId === 'sport_play') {
    const stressCut = -Math.round(12 * relaxMult)
    const moodGain = Math.round(7 * relaxMult)
    applyVitals(state, {
      stress: stressCut,
      health: 7,
      mood: moodGain
    })
    applyTendencies(state, { brave: 4 })
    const msg = `操场锻炼：体魄大涨（体力上限 ${getMaxEnergy(state)}），心情 +${moodGain}，压力 ${stressCut}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `体魄↑ · 心情 +${moodGain}`, popupTone: 'positive' }
  }

  if (actionId === 'sleep_recover') {
    state.restedThisTurn = true
    const stressCut = -Math.round(9 * relaxMult)
    const rec = 26 + (state.negotiationLevels?.sleep ?? 0) * 6
    applyVitals(state, {
      energy: rec,
      health: 3,
      stress: stressCut,
      mood: 4
    })
    state.motivation = clamp(state.motivation + 5, 0, 120)
    const msg = `深度补觉：精力 +${rec}，体魄↑，动力 +5`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `精力 +${rec} · 动力 +5`, popupTone: 'positive' }
  }

  if (actionId === 'citywalk_anime') {
    const spent = state.money >= 15 ? 15 : 0
    state.money -= spent
    const moodGain = Math.round((spent > 0 ? 18 : 13) * relaxMult)
    const stressCut = -Math.round(12 * relaxMult)
    applyVitals(state, { mood: moodGain, stress: stressCut })
    applyStats(state, { grit: 1, eq: 3 })
    state.motivation = clamp(state.motivation + 4, 0, 120)
    const msg =
      spent > 0
        ? `买杯果茶听歌逛街（-¥15）：心情 +${moodGain}，情商↑，压力 ${stressCut}`
        : `听歌散步：心情 +${moodGain}，情商↑，压力 ${stressCut}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `心情 +${moodGain}`, popupTone: 'positive' }
  }

  if (actionId === 'club_activity') {
    const eff = 1 + (getAttrLevel(state.stats.eq) * 0.08)
    applyVitals(state, { mood: 8, stress: -7 })
    applyStats(state, { eq: round1(6 * eff), tech: 2, grit: 1 })
    addExperience(state, 5)
    const presentMates = Object.keys(state.classmates).filter(
      (id) => state.classmates[id]?.met && state.classmateLocations?.[id] === 'club'
    )
    let partnerNote = ''
    if (presentMates.length > 0) {
      const pickedId = presentMates[state.turn % presentMates.length]
      const g = addFavor(state, pickedId, 5)
      partnerNote = `，${CLASSMATE_MAP[pickedId].name}好感 +${g}`
    }
    const msg = `社团日常：情商↑、阅历↑、心情 +8${partnerNote}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: '情商↑ · 阅历↑', popupTone: 'positive' }
  }

  if (actionId === 'club_project') {
    if (!state.clubProject) {
      const titles = ['校园气象站微传感器', 'AI 学习错题整理插件', '滨河小城声景播客特辑', '中学生体测配速手环']
      state.clubProject = {
        title: titles[state.turn % titles.length],
        progress: 0,
        stage: 1,
        maxStage: 3
      }
    }
    const proj = state.clubProject
    const stepGain = Math.round(35 + getAttrLevel(state.stats.logic) * 5 + getAttrLevel(state.stats.eq) * 4)
    proj.progress += stepGain
    applyStats(state, { tech: 3, eq: 4 })
    if (proj.progress >= 100) {
      proj.stage += 1
      proj.progress = 0
    }
    if (proj.stage > proj.maxStage) {
      applyStats(state, { logic: 14, eq: 14, tech: 5 })
      applyVitals(state, { mood: 16 })
      state.strategyPoints += 12
      state.money += 80
      addAchievementPoints(state, 10)
      const doneName = proj.title
      state.clubProject = null
      const msg = `【创客项目完工】《${doneName}》在校园展演大获好评！智/情 +14，策略点 +12，奖金 ¥80，成就 +10！`
      state.turnLog.unshift(msg)
      pushBrief(state, msg)
      return { ok: true, message: msg, popupText: '创客项目完工！大丰收', popupTone: 'positive' }
    }
    const msg = `推进创客项目《${proj.title}》（第 ${proj.stage}/3 阶段 ${proj.progress}%）：信息与情商提升`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `项目第${proj.stage}阶段 ${proj.progress}%`, popupTone: 'positive' }
  }

  if (actionId === 'chores_errand') {
    const cnt = state.jobCountThisTurn ?? 0
    const moodCost = Math.round(4 * (1 + cnt * 0.6))
    if (cnt > 0 && state.vitals.mood < moodCost) {
      return { ok: false, message: `同回合连续兼职心情消耗暴增（本次需 ${moodCost} 心情）。` }
    }
    if (cnt > 0) {
      applyVitals(state, { mood: -moodCost })
    }
    state.jobCountThisTurn = cnt + 1
    let earn = currentStage === 'elementary' ? 32 : currentStage === 'middle' ? 54 : 78
    if ((state.achIncentives ?? []).includes('inc_housework')) earn = Math.round(earn * 1.3)
    state.money += earn
    applyStats(state, { discipline: 2 })
    applyTendencies(state, { greed: 3 })
    applyVitals(state, { stress: 2 })
    const msg = `兼职攒钱：零花钱 +¥${earn}，自律 +2${cnt > 0 ? `（重复兼职耗心情 ${moodCost}）` : ''}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg, popupText: `零花钱 +¥${earn}`, popupTone: 'positive' }
  }

  if (targetClassmateId && CLASSMATE_MAP[targetClassmateId]) {
    const def = CLASSMATE_MAP[targetClassmateId]
    const eqLv = getAttrLevel(state.stats.eq)
    const eqBonus = Math.min(3, Math.floor(eqLv / 3))

    if (actionId === 'study_together') {
      const candidate =
        def.specialtySubjects.find((s) => activeSubjects.includes(s)) ?? activeSubjects[0]
      const res = computeStudyGain(state, candidate)
      addSubjectProgress(state, candidate, res.realDelta, 0)
      const gained = addFavor(state, targetClassmateId, 4 + eqBonus)
      state.classmates[targetClassmateId].studyTogetherCount += 1
      applyStats(state, { eq: 2.5 })
      applyVitals(state, { mood: 3, stress: -2 })
      const msg = `与 ${def.name} 结伴自习【${SUBJECT_META[candidate].name}】：好感 +${gained}（耗热情 ${entCost}）`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: `${def.name}好感 +${gained}`, popupTone: 'positive' }
    }

    if (actionId === 'hangout_tea') {
      const gained = addFavor(state, targetClassmateId, 6 + eqBonus)
      applyVitals(state, { mood: 9, stress: -9 })
      applyStats(state, { eq: 3.5 })
      const msg = `请 ${def.name} 喝果茶：好感 +${gained}，心情 +9，情商↑（耗热情 ${entCost}）`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: `${def.name}好感 +${gained}`, popupTone: 'positive' }
    }

    if (actionId === 'exchange_notes') {
      const weakest = [...activeSubjects].sort(
        (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
      )[0]
      if (weakest) {
        addSubjectProgress(state, weakest, 1.15, 0)
        state.subjects[weakest].inflated = round1(
          Math.max(0, state.subjects[weakest].inflated - 4)
        )
      }
      const gained = addFavor(state, targetClassmateId, 4.5 + eqBonus)
      applyStats(state, { eq: 3, logic: 3 })
      applyVitals(state, { stress: -2 })
      const msg = `与 ${def.name} 互讲错题：【${SUBJECT_META[weakest].name}】巩固，好感 +${gained}`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg, popupText: `${def.name}好感 +${gained}`, popupTone: 'positive' }
    }
  }

  return { ok: false, message: '无法执行该行动。' }
}

/** 正式表白判定与结算 */
export function attemptConfession(
  state: GameState,
  classmateId: string,
  rng: () => number = Math.random
): { ok: boolean; success: boolean; rate: number; message: string } {
  const def = CLASSMATE_MAP[classmateId]
  const cs = state.classmates[classmateId]
  if (!def || !cs || !cs.met) {
    return { ok: false, success: false, rate: 0, message: '尚未结识该同学。' }
  }
  if (def.isPlaceholder) {
    return {
      ok: false,
      success: false,
      rate: 0,
      message: `${def.name}的专属剧情尚未完成，暂时无法表白。`
    }
  }
  if (!def.canRomance) {
    return { ok: false, success: false, rate: 0, message: `${def.name}是纯正的铁哥们/兄弟线，无法恋爱表白。` }
  }
  const existing = getRomancePartnerId(state)
  if (existing) {
    return { ok: false, success: false, rate: 0, message: `已与 ${CLASSMATE_MAP[existing]?.name} 确立恋爱关系。` }
  }
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  if (stage === 'elementary') {
    return { ok: false, success: false, rate: 0, message: '小学阶段还太早啦，升入中学(≥密友150)再表白吧！' }
  }
  if (cs.affinity < 150 && (cs.vindicateStoryBonus ?? 0) <= 0) {
    return { ok: false, success: false, rate: 0, message: '关系需达到「密友 (好感≥150)」才可表白！' }
  }

  const rate = getVindicateSuccessRate(state, classmateId)
  const cost = getVindicateCost(rate)
  if (state.vitals.mood < cost.mood) {
    return { ok: false, success: false, rate, message: `心情不足（表白紧张需消耗 ${cost.mood} 心情）。` }
  }
  if (state.trust < cost.trust) {
    return { ok: false, success: false, rate, message: `信任不足（表白需消耗 ${cost.trust} 信任）。` }
  }

  state.vitals.mood = clamp(state.vitals.mood - cost.mood, 0, 999)
  state.trust = clamp(state.trust - cost.trust, 0, 300)
  state.pendingConfessionId = null

  const won = rng() <= rate
  if (won) {
    cs.relationMode = 'romance'
    cs.intimacy = ROMANCE_RULES.startIntimacy
    cs.lastDateTurn = state.turn
    cs.followed = true
    state.flags.has_romance_partner = true
    const cgId = def.cgSlots?.[1]?.id
    if (cgId && !cs.unlockedCgs?.includes(cgId)) {
      cs.unlockedCgs = [...(cs.unlockedCgs ?? []), cgId]
      unlockMetaCg(cgId)
    }
    const msg = `表白成功！你与 ${def.name} 正式成为恋人（开启亲密度 0~520）！`
    state.turnLog.unshift(msg)
    pushBrief(state, msg)
    return { ok: true, success: true, rate, message: msg }
  }

  cs.affinity = clamp(round1(cs.affinity + 10), 0, 450)
  const msg = `向 ${def.name} 表白没能成（成功率 ${Math.round(rate * 100)}%）。她沉默了一会儿，说眼下还想先把书念稳；好感 +10。`
  state.turnLog.unshift(msg)
  pushBrief(state, msg)
  return { ok: true, success: false, rate, message: msg }
}

/** 切换关注同学（默认最多 4 位，陪伴人生观 5 位） */
export function toggleFollowClassmate(
  state: GameState,
  classmateId: string
): { ok: boolean; message: string } {
  const cs = state.classmates[classmateId]
  const def = CLASSMATE_MAP[classmateId]
  if (!cs || !cs.met || !def) return { ok: false, message: '尚未结识该同学。' }

  if (cs.followed) {
    cs.followed = false
    return { ok: true, message: `已取消关注 ${def.name}（长期未关注将缓慢衰减好感）` }
  }
  const max = getMaxFollowedCount(state)
  const cur = Object.values(state.classmates).filter((c) => c.met && c.followed).length
  if (cur >= max) {
    return { ok: false, message: `当前最多同时关注 ${max} 位同学（陪伴人生观可扩至 5 位）。` }
  }
  cs.followed = true
  return { ok: true, message: `已关注 ${def.name}` }
}

export function chooseWorldview(
  state: GameState,
  worldviewId: WorldviewId
): { ok: boolean; message: string } {
  const def = WORLDVIEWS.find((w) => w.id === worldviewId)
  if (!def) return { ok: false, message: '未知人生观。' }
  state.worldview = worldviewId
  state.worldviewLevel = Math.max(1, getExpLevel(state.experience))
  state.pendingWorldviewPick = false
  if (worldviewId === 'companion') {
    state.enthusiasm = clamp(state.enthusiasm + 20, 0, 200)
  }
  const msg = `确立人生观【${def.name}】（Lv.${state.worldviewLevel}）！`
  state.turnLog.unshift(msg)
  pushBrief(state, msg)
  return { ok: true, message: msg }
}

export function unlockExplorePerk(
  state: GameState,
  perkId: string
): { ok: boolean; message: string } {
  const perk = EXPLORE_PERKS.find((p) => p.id === perkId)
  if (!perk) return { ok: false, message: '未知探索项。' }
  if (state.explorePerks.includes(perkId)) return { ok: false, message: '已解锁该项。' }
  if (state.explorePoints < perk.cost) {
    return { ok: false, message: `探索点不足（需 ${perk.cost} 点）。` }
  }
  state.explorePoints -= perk.cost
  state.explorePerks.push(perkId)
  if (perkId === 'exp_bookworm') state.readSpeed += 10
  const msg = `解锁探索能力【${perk.name}】！`
  state.turnLog.unshift(msg)
  return { ok: true, message: msg }
}

export function unlockHighSchoolStrategy(
  state: GameState,
  stratId: string
): { ok: boolean; message: string } {
  const strat = HIGH_SCHOOL_STRATEGIES.find((s) => s.id === stratId)
  if (!strat) return { ok: false, message: '未知策略点项目。' }
  if (state.highSchoolStrategies.includes(stratId)) return { ok: false, message: '已学习。' }
  const idx = state.highSchoolStrategies.length
  const cost = HIGH_SCHOOL_STRATEGY_COSTS[Math.min(idx, HIGH_SCHOOL_STRATEGY_COSTS.length - 1)]
  if (state.strategyPoints < cost) {
    return { ok: false, message: `策略点不足（当前解锁需 ${cost} 点）。` }
  }
  state.strategyPoints -= cost
  state.highSchoolStrategies.push(stratId)
  if (stratId === 'hs_fast_read') state.readSpeed += 8
  const msg = `消耗 ${cost} 策略点习得【${strat.name}】！`
  state.turnLog.unshift(msg)
  return { ok: true, message: msg }
}

export function buyBook(
  state: GameState,
  bookId: string
): { ok: boolean; message: string } {
  const book = BOOK_MAP[bookId]
  if (!book) return { ok: false, message: '未知书籍。' }
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  if (getStageOrder(stage) < getStageOrder(book.minStage)) {
    return { ok: false, message: '当前学段暂不推荐购买该书。' }
  }
  if (state.bookProgress?.[bookId] !== undefined) {
    return { ok: false, message: '书架上已经有这本书了。' }
  }
  const price = (state.explorePerks ?? []).includes('exp_bookworm')
    ? Math.round(book.price * 0.8)
    : book.price
  if (state.money < price) {
    return { ok: false, message: `零花钱不足（需要 ¥${price}）。` }
  }
  state.money -= price
  if (!state.bookProgress) state.bookProgress = {}
  state.bookProgress[bookId] = 0
  if (!state.bookPagesProgress) state.bookPagesProgress = {}
  state.bookPagesProgress[bookId] = 0
  if (!state.activeBookId) {
    state.activeBookId = bookId
  }
  const msg = `购入${book.title}放入书架（花费 ¥${price}）！`
  state.turnLog.unshift(msg)
  return { ok: true, message: msg }
}

export function performParentInteraction(
  state: GameState,
  topicId: ParentTopicId
): { ok: boolean; message: string; dialogue: string } {
  const isMom = state.turn % 2 === 1
  if (state.parentTalkedThisTurn) {
    return {
      ok: false,
      message: '这阶段已经跟家里聊过了。',
      dialogue: isMom
        ? '梁慧芳摆摆手：“行了别在这儿磨蹭，回屋看你的书去，我还要盘楼下的货。”'
        : '周建国挥挥报纸：“去去去，该干嘛干嘛去，下回再跟你爷俩唠。”'
    }
  }
  const topic = PARENT_TOPICS.find((t) => t.id === topicId)
  if (!topic) {
    return { ok: false, message: '未知交流话题。', dialogue: '' }
  }
  if (state.vitals.energy < topic.energyCost) {
    return {
      ok: false,
      message: `精力不足（需要 ${topic.energyCost}，当前 ${round1(state.vitals.energy)}/${getMaxEnergy(state)}）。`,
      dialogue: '困得直打哈欠，先回屋睡一觉再来唠吧。'
    }
  }

  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  applyVitals(state, { energy: -topic.energyCost })
  state.parentTalkedThisTurn = true

  let bondDelta = 6
  let dialogue = ''
  let summary = ''
  const eqLv = getAttrLevel(state.stats.eq)

  if (topicId === 'chat') {
    bondDelta = 6
    const trustGain = addTrust(state, 4 + Math.floor(eqLv / 2))
    applyVitals(state, { stress: -12, mood: 8 })
    applyStats(state, { eq: 4 })
    const quotes = PARENT_CHAT_QUOTES_BY_SPEAKER[isMom ? 'mom' : 'dad'][stage]
    dialogue = quotes[(state.turn + (state.parentBond ?? 46)) % quotes.length]
    summary = `饭后唠嗑：信任 +${trustGain}，心情 +8，压力 -12，情商↑`
  } else if (topicId === 'report') {
    bondDelta = 7
    const latestExam = state.examHistory[state.examHistory.length - 1]
    if (latestExam && latestExam.percentile >= 70) {
      const reward = stage === 'elementary' ? 35 : stage === 'middle' ? 60 : 85
      state.money += reward
      const trustGain = addTrust(state, 5)
      applyVitals(state, { mood: 10, stress: -6 })
      dialogue = isMom
        ? `梁慧芳把【${latestExam.examTitle}】成绩条看了两遍，嘴角压不住笑，从零钱袋里抽出 ¥${reward} 拍桌上：“考进前 ${100 - latestExam.percentile}% 了啊？拿去买书，不许全造在烤肠上！”`
        : `周建国推高老花镜端详着【${latestExam.examTitle}】卷子，乐得直拍大腿：“好小子，比全年级 ${latestExam.percentile}% 的人考得都高！这 ¥${reward} 爸批了，改善伙食去！”`
      summary = `报喜拿奖：零花钱 +¥${reward}，信任 +${trustGain}，心情 +10`
    } else if (latestExam) {
      const trustGain = addTrust(state, 4)
      applyVitals(state, { stress: -14, mood: 6 })
      applyStats(state, { grit: 2 })
      dialogue = isMom
        ? `梁慧芳扫了一眼【${latestExam.examTitle}】卷上的红叉，叹口气把汤碗推给你：“先把饭吃饱。粗心丢的分自己拿红笔订正完，下回别在同一个坑里摔就行。”`
        : `周建国把【${latestExam.examTitle}】卷子折好递回来：“名次掉两下怕什么，谁还没考砸过几回？把没吃透的题圈出来，明儿接着干。”`
      summary = `家里看卷子：信任 +${trustGain}，压力 -14，抗压 +2`
    } else {
      const trustGain = addTrust(state, 4)
      applyVitals(state, { mood: 6, stress: -8 })
      applyStats(state, { discipline: 2 })
      dialogue = isMom
        ? '梁慧芳听完你列的两周作业安排，点点头：“心里有数就行，别光嘴上排得好看，三天打鱼两天晒网。”'
        : '周建国听你说完这阵子的复习打算，满意地点点头：“成，知道自己哪科缺火候，比你爸当年强多了。”'
      summary = `跟家里对计划：信任 +${trustGain}，自律 +2，压力 -8`
    }
  } else if (topicId === 'allowance') {
    bondDelta = 4
    const curBond = state.parentBond ?? 46
    const bonus = Math.round(curBond * 0.25 + eqLv * 2)
    const amount = Math.max(25, Math.min(65, 22 + bonus))
    state.money += amount
    applyStats(state, { eq: 3 })
    dialogue = isMom
      ? `梁慧芳接过你写的教辅和笔芯单子核了一遍，扫码转来 ¥${amount}：“小票留着回来给我看啊，多出来的零头归你买水喝。”`
      : `周建国瞄了一眼楼下没动静，痛快掏出 ¥${amount} 塞你手里：“买资料该花就花，不够再跟爸吱声。”`
    summary = `报销学习经费 +¥${amount}，情商↑`
  } else {
    bondDelta = 9
    const trustGain = addTrust(state, 5)
    applyVitals(state, { health: 6, mood: 10, stress: -10 })
    applyStats(state, { eq: 5, grit: 1 })
    dialogue = isMom
      ? '帮梁慧芳把新进的两箱饮料码进冰柜，晚饭后跟着她在河堤青石板上溜达了半小时，吹完河风脑子清爽多了。'
      : '帮周建国卸完三轮车上的货箱，爷俩揣着两瓶汽水在河堤石墩边边走边扯闲篇，攒了一周的闷气散了个干净。'
    summary = `看店与河堤溜弯：信任 +${trustGain}，体魄↑，心情 +10，压力 -10`
  }

  state.parentBond = clamp((state.parentBond ?? 46) + bondDelta, 0, 100)
  if (state.parentBond >= 65 && grantKeepsakeToState(state, 'ks_family_photo')) {
    summary += ' · 解锁珍视物「周记门前全家福」'
    state.messages.unshift({
      id: `msg_fam_ks_${state.turn}_${Date.now()}`,
      turn: state.turn,
      sender: '梁慧芳',
      channel: 'family',
      content: '上次在小卖部卷帘门前拍的那张一家三口洗出来了，我买了个木头相框摆电视柜左边了。',
      read: false
    })
  }

  state.turnLog.unshift(summary)
  return { ok: true, message: summary, dialogue }
}

export function resolveStudyQuiz(
  state: GameState,
  selectedIndex: number | null
): { correct: boolean; message: string } {
  const pending = state.pendingStudyQuiz
  state.pendingStudyQuiz = null
  if (!pending) return { correct: false, message: '' }

  const quiz = EXAM_QUIZ_BANK.find((q) => q.id === pending.quizId)
  if (selectedIndex === null || !quiz) {
    return { correct: false, message: '已跳过本次随堂提问。' }
  }

  const subName = SUBJECT_META[pending.subjectId].name
  if (selectedIndex === quiz.answerIndex) {
    addMasteryProgress(state, pending.subjectId, pending.bonusGain, 0)
    applyStats(state, { logic: 5 })
    applyVitals(state, { mood: 5 })
    const msg = `答对随堂提问！【${subName}】进度跃升，智力↑`
    state.turnLog.unshift(msg)
    return { correct: true, message: msg }
  }

  addMasteryProgress(state, pending.subjectId, 0.8, 0)
  applyStats(state, { discipline: 1 })
  const msg = `提问答错（正解：${quiz.options[quiz.answerIndex]}），复盘记下考点：${subName} 略微巩固`
  state.turnLog.unshift(msg)
  return { correct: false, message: msg }
}

export function applyAiMinigameResult(
  state: GameState,
  won: boolean,
  subjectId: SubjectId
): string {
  const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  const target = active.includes(subjectId) ? subjectId : active[0]

  if (won) {
    state.aiMinigamesWon += 1
    addMasteryProgress(state, target, 4.2, 0)
    const secondWeak = [...active].find((s) => s !== target) ?? target
    addMasteryProgress(state, secondWeak, 2.2, 0)
    const clearAmt = (state.achIncentives ?? []).includes('inc_tech') ? 9 : 6
    for (const sid of active) {
      state.subjects[sid].inflated = round1(
        Math.max(0, state.subjects[sid].inflated - clearAmt)
      )
    }
    applyStats(state, { logic: 8, tech: 3, discipline: 2 })
    applyVitals(state, { mood: 6 })
    addAchievementPoints(state, 5)
    const msg = `【AI 找茬胜利】识破模型漏洞！${SUBJECT_META[target].name}与${SUBJECT_META[secondWeak].name}大幅巩固，全科水分清理！`
    state.turnLog.unshift(msg)
    return msg
  }

  addMasteryProgress(state, target, 1.2, 0)
  applyStats(state, { tech: 1 })
  applyVitals(state, { stress: 3 })
  const msg = `AI 找茬差一点点看破，看懂复盘解析后：${SUBJECT_META[target].name}小幅巩固，信息素养 +1`
  state.turnLog.unshift(msg)
  return msg
}

export function applyEventEffects(state: GameState, effects: EventEffects): void {
  if (effects.mastery) {
    for (const [k, v] of Object.entries(effects.mastery)) {
      if (v !== undefined) {
        addMasteryProgress(state, k as SubjectId, v, 0)
      }
    }
  }
  if (effects.allActiveMastery) {
    const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
    for (const sid of active) {
      addMasteryProgress(state, sid, effects.allActiveMastery, 0)
    }
  }
  if (effects.inflated) {
    const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
    const share = round1(effects.inflated / Math.max(1, Math.min(3, active.length)))
    for (const sid of active.slice(0, 3)) {
      state.subjects[sid].inflated = round1(
        clamp(state.subjects[sid].inflated + share, 0, 45)
      )
    }
  }
  if (effects.vitals) applyVitals(state, effects.vitals)
  if (effects.stats) applyStats(state, effects.stats)
  if (effects.tendencies) applyTendencies(state, effects.tendencies)
  if (effects.money) state.money = Math.max(0, state.money + effects.money)
  if (effects.enthusiasm) state.enthusiasm = clamp(state.enthusiasm + effects.enthusiasm, 0, 200)
  if (effects.motivation) state.motivation = clamp(state.motivation + effects.motivation, 0, 120)
  if (effects.trust) addTrust(state, effects.trust)
  if (effects.experience) addExperience(state, effects.experience)
  if (effects.achievement) addAchievementPoints(state, effects.achievement)
  if (effects.strategyPoints) state.strategyPoints += effects.strategyPoints
  if (effects.explorePoints) state.explorePoints += effects.explorePoints
  if (effects.competitionPoints) state.competitionPoints += effects.competitionPoints
  if (effects.affinity) {
    for (const [id, delta] of Object.entries(effects.affinity)) {
      if (state.classmates[id]) {
        addFavor(state, id, delta)
      }
    }
  }
  if (effects.vindicateStoryBonus) {
    for (const [id, bonus] of Object.entries(effects.vindicateStoryBonus)) {
      if (state.classmates[id]) {
        state.classmates[id].vindicateStoryBonus = round1(
          Math.min(0.35, (state.classmates[id].vindicateStoryBonus ?? 0) + bonus)
        )
      }
    }
  }
  if (effects.setFlag) state.flags[effects.setFlag] = true
  if (effects.clearFlag) delete state.flags[effects.clearFlag]
  if (effects.setRouteStage) {
    const mate = state.classmates[effects.setRouteStage.classmateId]
    if (mate) {
      mate.met = true
      mate.routeStage = Math.max(mate.routeStage ?? 0, effects.setRouteStage.stage)
      const def = CLASSMATE_MAP[effects.setRouteStage.classmateId]
      if (effects.setRouteStage.stage === 1 && def?.cgSlots?.[0]) {
        mate.unlockedCgs = [...new Set([...(mate.unlockedCgs ?? []), def.cgSlots[0].id])]
        unlockMetaCg(def.cgSlots[0].id)
      }
      if (effects.setRouteStage.stage === 5 && def?.cgSlots?.[2]) {
        mate.unlockedCgs = [...new Set([...(mate.unlockedCgs ?? []), def.cgSlots[2].id])]
        unlockMetaCg(def.cgSlots[2].id)
      }
    }
  }
  if (effects.setRelationMode) {
    const mate = state.classmates[effects.setRelationMode.classmateId]
    const def = CLASSMATE_MAP[effects.setRelationMode.classmateId]
    if (mate) {
      mate.met = true
      if (
        effects.setRelationMode.mode === 'romance' &&
        (!def || !def.canRomance || def.isPlaceholder)
      ) {
        mate.relationMode = 'bestie'
      } else {
        mate.relationMode = effects.setRelationMode.mode
      }
      if (mate.relationMode === 'romance') {
        mate.intimacy = Math.max(mate.intimacy ?? 0, ROMANCE_RULES.startIntimacy)
        mate.lastDateTurn = state.turn
      }
    }
  }
  if (effects.promptConfessionId) {
    const target = CLASSMATE_MAP[effects.promptConfessionId]
    if (target?.canRomance && !target.isPlaceholder) {
      state.pendingConfessionId = effects.promptConfessionId
    }
  }
  if (effects.unlockStrategyId && !state.unlockedStrategies.includes(effects.unlockStrategyId)) {
    state.unlockedStrategies.push(effects.unlockStrategyId)
  }
  if (effects.grantKeepsake) {
    grantKeepsakeToState(state, effects.grantKeepsake)
  }
  if (effects.parentBond !== undefined) {
    state.parentBond = clamp((state.parentBond ?? 46) + effects.parentBond, 0, 100)
  }
  if (effects.groupMessage) {
    state.messages.unshift({
      id: `msg_evt_${state.turn}_${state.messages.length + 1}_${Date.now()}`,
      turn: state.turn,
      sender: effects.groupMessage.sender,
      channel: effects.groupMessage.channel,
      content: formatText(effects.groupMessage.content, state),
      read: false,
      redPacketAmount: effects.groupMessage.redPacketAmount,
      redPacketClaimed: false
    })
  }
  if (effects.socialPost) {
    const calendar = buildCalendar(state.birthYear)
    const stage = calendar[state.turn - 1]?.stage ?? 'middle'
    state.socialPosts.unshift({
      id: `post_evt_${state.turn}_${Date.now()}`,
      turn: state.turn,
      stage,
      authorId: effects.socialPost.authorId,
      authorName: effects.socialPost.authorName,
      channel: effects.socialPost.channel,
      tag: effects.socialPost.tag ?? '校园动态',
      content: formatText(effects.socialPost.content, state),
      likes: 5,
      likedByPlayer: false,
      commentedByPlayer: false,
      comments: []
    })
  }
}

export function resolveEventChoice(
  state: GameState,
  event: EventDef,
  choice: EventChoice
): void {
  applyEventEffects(state, choice.effects)
  if (!state.triggeredEvents.includes(event.id)) {
    state.triggeredEvents.push(event.id)
  }
  state.pendingEventId = null
  const text = `【剧情·${event.title}】${formatText(choice.resultText, state)}`
  state.turnLog.unshift(text)
  pushBrief(state, text)
  // 主线章节结算后，若本回合还有可触发的自动事件（例如与普通事件同回合），
  // 立即排入待播放队列，避免被主线章节挤掉。
  if (STORY_EVENTS.some((ev) => ev.id === event.id)) {
    const nextAuto = getEligibleAutoEvents(state)[0]
    if (nextAuto) state.pendingEventId = nextAuto.id
  }
}

export function toggleStrategyCard(
  state: GameState,
  cardId: string
): { ok: boolean; message: string } {
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1].stage
  const limit = STRATEGY_SLOT_LIMITS[stage]
  const card = STRATEGY_CARDS.find((c) => c.id === cardId)
  if (!card) return { ok: false, message: '未找到策略卡。' }

  if (state.equippedStrategies.includes(cardId)) {
    state.equippedStrategies = state.equippedStrategies.filter((id) => id !== cardId)
    return { ok: true, message: `已卸下【${card.name}】` }
  }

  if (state.equippedStrategies.length >= limit) {
    return { ok: false, message: `当前学段最多同时装配 ${limit} 张策略卡，请先卸下一张。` }
  }

  if (card.conflictsWith) {
    for (const conflictId of card.conflictsWith) {
      if (state.equippedStrategies.includes(conflictId)) {
        const conflictName =
          STRATEGY_CARDS.find((c) => c.id === conflictId)?.name ?? conflictId
        return {
          ok: false,
          message: `【${card.name}】与已装配的【${conflictName}】互斥，无法共存。`
        }
      }
    }
  }

  state.equippedStrategies.push(cardId)
  return { ok: true, message: `已装配【${card.name}】` }
}

export function isStrategyUnlocked(state: GameState, cardId: string): boolean {
  const card = STRATEGY_CARDS.find((c) => c.id === cardId)
  if (!card) return false
  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1].stage
  if (getStageOrder(stage) < getStageOrder(card.minStage)) return false

  if (card.requiresFlag && !state.flags[card.requiresFlag]) return false
  if (card.requiresAnyAffinity !== undefined) {
    const anyMet = Object.values(state.classmates).some(
      (c) => c.met && c.affinity >= card.requiresAnyAffinity!
    )
    if (!anyMet) return false
  }
  if (card.archetype === 'ai') {
    return state.unlockedStrategies.includes(card.id) || stage === 'high'
  }
  return true
}

export function confirmSubjectSelection(
  state: GameState,
  primary: PrimaryChoice,
  electives: ElectiveChoice[]
): { ok: boolean; message: string } {
  if (electives.length !== 2 || electives[0] === electives[1]) {
    return { ok: false, message: '请选择 1 门首选科目（物理/历史）和 2 门不同的再选科目。' }
  }
  state.subjectSelection = {
    locked: true,
    primary,
    electives: [...electives]
  }
  state.pendingSubjectSelect = false
  syncSubjectMasteryFromProgress(state)
  const names = [primary, ...electives].map((id) => SUBJECT_META[id].name).join(' + ')
  const msg = `已完成新高考 3+1+2 选科定档：语数外 + ${names}！`
  state.turnLog.unshift(msg)
  pushBrief(state, msg)
  return { ok: true, message: `已定科：${names}` }
}

export function advanceTurn(state: GameState): void {
  const calendar = buildCalendar(state.birthYear)

  if (state.turn >= TOTAL_TURNS) {
    state.pendingEnding = true
    return
  }

  const briefs: string[] = []

  // 回合末：随堂教学/假期网课基础进度 + 学习压力扣除心情 + 未做作业累计
  const curTurnInfo = calendar[state.turn - 1]
  const classProg = curTurnInfo.isHoliday
    ? 0.35
    : curTurnInfo.stage === 'elementary'
      ? 0.37
      : curTurnInfo.stage === 'middle'
        ? 0.36
        : 0.4
  for (const sid of getActiveSubjectsForTurn(state.turn, state.subjectSelection)) {
    const sub = state.subjects[sid]
    sub.progress = round2(Math.max(0, (sub.progress ?? 0) + classProg))
  }
  const curPressure = getStudyPressureForTurn(state, state.turn)
  state.studyPressure = curPressure
  if (curPressure > 0 && !curTurnInfo.isHoliday) {
    const beforeMood = state.vitals.mood
    state.vitals.mood = round1(Math.max(0, state.vitals.mood - curPressure))
    briefs.push(`学习压力 -${curPressure} 心情（${round1(beforeMood)} → ${state.vitals.mood}）`)
  }
  if (!state.homeworkDoneThisTurn && !curTurnInfo.isHoliday) {
    state.undoHomeworkStreak = (state.undoHomeworkStreak ?? 0) + 1
  }

  // 心情每回合自然衰减 5%
  state.vitals.mood = round1(Math.max(0, state.vitals.mood * 0.95))

  const prevTurn = calendar[state.turn - 1]
  state.turn += 1
  const nextTurn = calendar[state.turn - 1]

  let stageTransitionNote: string | null = null
  if (
    prevTurn &&
    nextTurn.stage !== prevTurn.stage &&
    (nextTurn.stage === 'middle' || nextTurn.stage === 'high')
  ) {
    applyStageDifficultyTransition(state, nextTurn.stage)
    stageTransitionNote = `【学段跃迁】升入${nextTurn.stage === 'middle' ? '初中' : '高中'}，已按新学段难度重标定课标基准！`
    briefs.unshift(stageTransitionNote)
    if (nextTurn.stage === 'high' && !state.worldview) {
      state.pendingWorldviewPick = true
    }
  }

  // 重置回合计数
  state.maxAp = nextTurn.maxAp
  state.ap = nextTurn.maxAp
  state.studyCountThisTurn = 0
  state.jobCountThisTurn = 0
  state.homeworkDoneThisTurn = false
  state.mechanismUsedThisTurn = false
  state.lastStudiedSubject = null
  state.sameSubjectStreak = 0
  state.pendingStudyQuiz = null
  state.restedThisTurn = false
  state.dateThisTurn = false
  state.parentTalkedThisTurn = false
  state.encounteredThisTurn = []
  for (const cs of Object.values(state.classmates)) {
    cs.socialCountThisTurn = 0
    cs.giftedThisTurn = false
  }
  state.turnHotSubjects = pickTurnHotSubjects(
    state.turn,
    getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  )

  // 解锁新学段人物并刷新城市场景位置
  for (const cm of CLASSMATES) {
    if (getStageOrder(nextTurn.stage) >= getStageOrder(cm.firstStage) && !state.classmates[cm.id].met) {
      state.classmates[cm.id].met = true
      if (!cm.isPlaceholder) {
        briefs.push(`新同学【${cm.name}】加入了本学段！可前往地图对应城区结识。`)
      }
    }
  }
  refreshClassmateLocations(state)

  // 寒假回合切回家里陪伴雪夜氛围
  if (nextTurn.periodLabel.includes('寒假')) {
    state.currentLocation = 'home'
  }

  // 精力跨回合保留 + 回复上限结算（1:1 StudentAge 公式）
  const carryCap = getEnergyCarryCap(state)
  const carriedEnergy = Math.min(state.vitals.energy, carryCap)
  const recovery = getTurnEnergyRecovery(state, nextTurn.isHoliday)
  const maxE = getMaxEnergy(state)
  state.vitals.energy = round1(clamp(carriedEnergy + recovery, 0, maxE))
  briefs.push(`精力重置：保留 ${round1(carriedEnergy)} + 恢复 ${recovery} → ${state.vitals.energy}/${maxE}`)

  // 被动收入与资源结算
  const studyRank = getStudyRankTier(state)
  const baseAllowance =
    6 +
    (state.talents?.turn_money ?? 0) * 2 +
    (state.negotiationLevels?.allowance ?? 0) * 10 +
    studyRank.turnMoney
  const passiveMoney = Math.max(0, Math.round(getRealAddValue(state, 'money', Math.max(0, baseAllowance), true)))
  state.money += passiveMoney

  const stageMotBase =
    nextTurn.stage === 'elementary' ? 10 : nextTurn.stage === 'middle' ? 15 : 22
  const baseMot =
    stageMotBase +
    (state.talents?.turn_motivation ?? 0) * 1.5 +
    (state.negotiationLevels?.praise ?? 0) * 2 +
    (nextTurn.isHoliday ? 12 : 0) +
    (state.personalityAxes.drive === 'driven' ? 3 : 0) +
    (state.methodologies?.length ?? 0) * 0.8
  const motGain = getRealAddValue(state, 'motivation', baseMot, true)
  state.motivation = round1(clamp(state.motivation + motGain, 0, 120))

  // 社交容量 & 热情回复 / 超载惩罚
  const cap = getSocialCapacity(state)
  let entDelta =
    4 +
    (state.values?.length ?? 0) * 0.5 +
    (state.personalityAxes.social === 'extrovert' ? 1.5 : 0) +
    (state.worldview === 'companion' ? 2 : 0) +
    ((state.explorePerks ?? []).includes('exp_social_master') ? 2 : 0)
  if (cap.remaining < 0) {
    const penalty = round1(cap.remaining * 0.5)
    entDelta += penalty
    briefs.push(`社交容量超载（${cap.remaining}），每回合热情扣除 ${Math.abs(penalty)}！`)
  }

  // 未关注同学衰减 + 返还少量热情
  let unfocusCount = 0
  for (const cm of CLASSMATES) {
    const cs = state.classmates[cm.id]
    if (!cs || !cs.met || cm.isPlaceholder) continue
    if (!cs.followed && cs.affinity > 10 && cs.relationMode !== 'romance') {
      cs.affinity = round1(Math.max(10, cs.affinity - 3))
      unfocusCount += 1
    }
    if (cs.affinity >= 30) {
      addExperience(state, 0.5, true)
      if (cs.affinity >= 80) addTrust(state, 0.5, true)
      if (cs.affinity >= 150) addAchievementPoints(state, 0.4, true)
    }
  }
  state.enthusiasm = round1(clamp(state.enthusiasm + entDelta + unfocusCount, 0, 200))

  // 信任、阅历、策略点、心情被动
  const baseTrust =
    1.5 +
    (state.talents?.turn_trust ?? 0) * 0.5 +
    ((state.achIncentives ?? []).includes('inc_housework') ? 1 : 0)
  addTrust(state, baseTrust, true)
  addExperience(state, 2 + (state.talents?.turn_exp ?? 0) * 0.6 + (state.activeMoodMode === 'sad' ? 2 : 0), true)
  if (studyRank.turnAch > 0) {
    addAchievementPoints(state, studyRank.turnAch, true)
  }

  const logicLv = getAttrLevel(state.stats.logic)
  const spGain =
    Math.max(0, logicLv - 5) * 5 +
    ((state.achIncentives ?? []).includes('inc_problem') ? 4 : 0) +
    ((state.keepsakes ?? []).includes('ks_final_notes') ? 2 : 0)
  if (spGain > 0) state.strategyPoints += spGain

  let stressRecover = nextTurn.isHoliday ? -10 : -4
  let moodRecover =
    (nextTurn.isHoliday ? 6 : 2) +
    (state.talents?.turn_mood ?? 0) * 0.8 +
    (state.negotiationLevels?.praise ?? 0) * 1.0 +
    (state.activeMoodMode === 'happy' ? 2 : 0) +
    (state.personalityAxes.drive === 'chill' ? 2 : 0) +
    (state.worldview === 'free' ? 4 : 0)
  if (state.equippedStrategies.includes('regular_sleep')) stressRecover -= 4
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_sticker')) moodRecover += 2
  if (ks.includes('ks_family_photo')) stressRecover -= 3
  const linTrait = getTraitEffectiveness(state, 'lin_zhixia')
  if (linTrait > 0) {
    stressRecover -= Math.round(3 * linTrait)
    moodRecover += round1(1.5 * linTrait)
  }
  applyVitals(state, { stress: stressRecover, mood: moodRecover }, true)

  // 被动阅读推进在读书籍
  const autoRead = advanceBookPages(state, state.readSpeed)
  if (autoRead.completedBookTitle) {
    briefs.push(`自动阅读完《${autoRead.completedBookTitle}》！${autoRead.grantedKeepsake ? `解锁「${autoRead.grantedKeepsake}」` : ''}`)
  }

  // 恋爱线：亲密度加成与冷落衰减
  const partnerId = getRomancePartnerId(state)
  if (partnerId) {
    const mate = state.classmates[partnerId]
    const partnerName = CLASSMATE_MAP[partnerId]?.name ?? 'TA'
    const intimacy = mate.intimacy ?? ROMANCE_RULES.startIntimacy
    if (intimacy >= ROMANCE_RULES.deepAt) {
      applyVitals(state, { stress: -2, mood: 2 }, true)
    } else if (intimacy >= ROMANCE_RULES.warmAt) {
      applyVitals(state, { mood: 1 }, true)
    }
    const idle = state.turn - (mate.lastDateTurn ?? state.turn)
    if (idle >= ROMANCE_RULES.neglectAfterTurns) {
      mate.intimacy = clamp(intimacy - ROMANCE_RULES.neglectPenalty, 0, ROMANCE_RULES.maxIntimacy)
      applyVitals(state, { mood: -3 })
      if (mate.intimacy <= ROMANCE_RULES.breakupAt) {
        mate.relationMode = 'bestie'
        const msg = `放学路口，${partnerName}把借你的伞递了回来：“最近各忙各的，咱们还是先退回朋友吧。”——长期疏远，关系退回挚友。`
        briefs.push(msg)
      } else {
        briefs.push(`提醒：已 ${idle} 回合未与${partnerName}约会，亲密度 -${ROMANCE_RULES.neglectPenalty}`)
      }
    }
  }

  // 遗忘与水分衰减
  applyTurnDecay(state)

  // 消息与校园动态
  const newMsgs = getStageMessagesForTurn(state.turn, nextTurn.stage)
  newMsgs.forEach((m, i) => {
    state.messages.unshift({
      ...m,
      id: `msg_${state.turn}_${i}`,
      read: false
    })
  })

  const usedAuthorsContents = new Set(state.socialPosts.map((p) => p.content))
  const candidates = SOCIAL_FEED_TEMPLATES.filter(
    (t) => t.stage === nextTurn.stage && !usedAuthorsContents.has(t.content)
  )
  if (candidates.length > 0) {
    const picked = candidates[state.turn % candidates.length]
    const post: SocialPost = {
      id: `post_${state.turn}_${picked.id}`,
      turn: state.turn,
      stage: nextTurn.stage,
      authorId: picked.authorId,
      authorName: picked.authorName,
      channel: picked.channel,
      tag: picked.tag,
      content: picked.content,
      likes: 2 + (state.turn % 7),
      likedByPlayer: false,
      commentedByPlayer: false,
      comments: [...picked.comments]
    }
    state.socialPosts.unshift(post)
    if (state.socialPosts.length > 30) {
      state.socialPosts = state.socialPosts.slice(0, 30)
    }
  }

  // 考试触发
  if (nextTurn.examId) {
    state.pendingExamTurn = state.turn
    briefs.unshift(`本回合重要考核：【${nextTurn.examTitle}】（请前往教学楼或点击顶部提示进入考场）`)
  }

  // 主线剧情事件触发（个人线事件由同学互动/地图红点手动开启，普通事件自动弹出）
  const eligibleAutoEvents = getEligibleAutoEvents(state)

  if (eligibleAutoEvents.length > 0) {
    state.pendingEventId = eligibleAutoEvents[0].id
  }

  const head = `第 ${state.turn}/${TOTAL_TURNS} 回合：${nextTurn.year}年 · ${nextTurn.gradeLabel} · ${nextTurn.periodLabel}`
  state.turnBrief = [head, ...briefs]
  state.turnLog.unshift(head, ...briefs)
  if (state.turnLog.length > 60) state.turnLog = state.turnLog.slice(0, 60)
  void ALL_SUBJECT_IDS
}
