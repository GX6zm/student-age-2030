import { ACTION_MAP } from '../data/actions'
import { BOOK_MAP, BOOKS, KEEPSAKE_MAP } from '../data/booksAndKeepsakes'
import { CHARACTER_ROUTE_EVENTS } from '../data/characterRoutes'
import { CLASSMATE_MAP, CLASSMATES } from '../data/characters'
import { EVENTS } from '../data/events'
import { EXAM_QUIZ_BANK } from '../data/minigameBank'
import { PARENT_CHAT_QUOTES, PARENT_TOPICS } from '../data/parents'
import {
  SUBJECT_META,
  TOTAL_TURNS,
  buildCalendar,
  getActiveSubjectsForTurn,
  getStageOrder
} from '../data/phases'
import { SOCIAL_FEED_TEMPLATES, getStageMessagesForTurn } from '../data/socialFeed'
import { STRATEGY_CARDS, STRATEGY_SLOT_LIMITS } from '../data/strategies'
import type {
  ElectiveChoice,
  EventChoice,
  EventDef,
  EventEffects,
  GameState,
  ParentTopicId,
  PrimaryChoice,
  SocialPost,
  SubjectId
} from '../types/game'
import {
  applyStageDifficultyTransition,
  applyTurnDecay,
  clamp,
  computeStudyGain,
  getMasteryTier,
  getMaxEnergy,
  getTurnEnergyRecovery,
  pickTurnHotSubjects,
  round1
} from './academicEngine'
import { evaluateCondition } from './conditionEval'
import { formatText } from '../data/dialogues'
import {
  DATE_SCENES,
  ROMANCE_RULES,
  getRomancePartnerId,
  getRomanceTier
} from '../data/romance'

function addMastery(
  state: GameState,
  subjectId: SubjectId,
  delta: number,
  inflatedDelta = 0,
  mode: 'raw' | 'scaled' | 'breakthrough' = 'raw'
): void {
  const s = state.subjects[subjectId]
  // 精通区（84+）：固定加成类来源按档位折减；突破类来源（提问/AI找茬/竞赛/读书）保留较多
  if (delta > 0 && mode !== 'scaled') {
    const m = s.mastery
    const f =
      mode === 'breakthrough'
        ? m >= 92 ? 0.5 : m >= 84 ? 0.7 : 1
        : m >= 92 ? 0.12 : m >= 88 ? 0.22 : m >= 84 ? 0.4 : 1
    delta = round1(delta * f)
  }
  s.mastery = round1(clamp(s.mastery + delta, 0, 100))
  s.peakMastery = Math.max(s.peakMastery, s.mastery)
  s.inflated = round1(clamp(s.inflated + inflatedDelta, 0, 45))
  if (delta > 0) {
    s.staleTurns = 0
  }
}

function grantKeepsakeToState(state: GameState, keepsakeId: string): boolean {
  if (!KEEPSAKE_MAP[keepsakeId]) return false
  if (!state.keepsakes) state.keepsakes = []
  if (state.keepsakes.includes(keepsakeId)) return false
  state.keepsakes.push(keepsakeId)
  return true
}

export function applyVitals(
  state: GameState,
  delta: Partial<GameState['vitals']>
): void {
  if (delta.health !== undefined) {
    state.vitals.health = clamp(state.vitals.health + delta.health, 0, 100)
  }
  const maxE = getMaxEnergy(state)
  if (delta.energy !== undefined) {
    state.vitals.energy = clamp(state.vitals.energy + delta.energy, 0, maxE)
  } else if (state.vitals.energy > maxE) {
    state.vitals.energy = maxE
  }
  if (delta.mood !== undefined) {
    state.vitals.mood = clamp(state.vitals.mood + delta.mood, 0, 100)
  }
  if (delta.stress !== undefined) {
    state.vitals.stress = clamp(state.vitals.stress + delta.stress, 0, 100)
  }
}

export function applyStats(
  state: GameState,
  delta: Partial<GameState['stats']>
): void {
  if (delta.discipline !== undefined) {
    state.stats.discipline = clamp(state.stats.discipline + delta.discipline, 0, 100)
  }
  if (delta.logic !== undefined) {
    state.stats.logic = clamp(state.stats.logic + delta.logic, 0, 100)
  }
  if (delta.eq !== undefined) {
    state.stats.eq = clamp(state.stats.eq + delta.eq, 0, 100)
  }
  if (delta.grit !== undefined) {
    state.stats.grit = clamp(state.stats.grit + delta.grit, 0, 100)
  }
  if (delta.tech !== undefined) {
    state.stats.tech = clamp(state.stats.tech + delta.tech, 0, 100)
  }
}

function getRelaxBonusMultiplier(state: GameState): number {
  const ran = state.classmates.chen_ran
  let mult = 1.0
  if ((ran?.affinity ?? 0) >= 40) {
    if (ran?.relationMode === 'romance') mult = 1.45
    else if (ran?.relationMode === 'bestie') mult = 1.35
    else mult = 1.25
  }
  if ((state.keepsakes ?? []).includes('ks_radio_tape')) {
    mult += 0.1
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
    const res = computeStudyGain(state, targetSubject, 3.8)
    return Math.max(12, action.energyCost - res.energyDelta)
  }
  return action.energyCost
}

export const ALL_EVENTS: EventDef[] = [...EVENTS, ...CHARACTER_ROUTE_EVENTS]

export function isEventEligible(state: GameState, ev: EventDef): boolean {
  if (ev.once && state.triggeredEvents.includes(ev.id)) return false
  if (ev.routeCharacterId && ev.routeChapter !== undefined) {
    const mate = state.classmates[ev.routeCharacterId]
    if (!mate || !mate.met) return false
    if ((mate.routeStage ?? 0) !== ev.routeChapter - 1) return false
  }
  return evaluateCondition(state, ev.condition)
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

export interface ActionOutcome {
  ok: boolean
  message: string
  launchesMinigame?: 'ai_debug'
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
  const currentStage = calendar[state.turn - 1].stage

  if (action.minStage && getStageOrder(currentStage) < getStageOrder(action.minStage)) {
    return { ok: false, message: '当前学段尚未解锁该行动。' }
  }
  if (action.maxStage && getStageOrder(currentStage) > getStageOrder(action.maxStage)) {
    return { ok: false, message: '当前学段已不再提供该行动。' }
  }
  if (actionId === 'sleep_recover' && state.restedThisTurn) {
    return { ok: false, message: '本回合已经补过觉了，留着精力推进回合吧。' }
  }
  if (actionId === 'talk_parents') {
    const res = performParentInteraction(state, 'chat')
    return { ok: res.ok, message: res.message }
  }
  if (actionId === 'date_partner') {
    if (!getRomancePartnerId(state)) {
      return { ok: false, message: '你还没有心动同行的 TA，先走完个人线、确认关系吧。' }
    }
    if (state.dateThisTurn) {
      return { ok: false, message: '本回合已经约过会了，别让 TA 太累。' }
    }
  }

  const activeSubjects = getActiveSubjectsForTurn(
    state.turn,
    state.subjectSelection
  )

  // 需要前置校验的行动
  if (action.needsSubject) {
    if (!targetSubject || !activeSubjects.includes(targetSubject)) {
      return { ok: false, message: '请先点选一门当前开设的学科。' }
    }
  }
  if (action.needsClassmate) {
    if (!targetClassmateId || !state.classmates[targetClassmateId]?.met) {
      return { ok: false, message: '请先选择一位已结识的同学。' }
    }
  }

  const energyCost = getEffectiveActionEnergyCost(state, actionId, targetSubject)
  if (energyCost > 0 && state.vitals.energy < energyCost) {
    return {
      ok: false,
      message: `体力不足（需 ${energyCost}，当前 ${state.vitals.energy}/${getMaxEnergy(state)}），可补觉或进入下一回合。`
    }
  }
  if (action.moneyCost && state.money < action.moneyCost) {
    return { ok: false, message: `零花钱不足（需要 ¥${action.moneyCost}）。` }
  }

  if (actionId === 'read_book') {
    const progress = state.bookProgress ?? {}
    let bookId = state.activeBookId ?? null
    if (
      !bookId ||
      progress[bookId] === undefined ||
      progress[bookId] >= (BOOK_MAP[bookId]?.totalChapters ?? 0)
    ) {
      bookId =
        BOOKS.find(
          (b) => progress[b.id] !== undefined && progress[b.id] < b.totalChapters
        )?.id ?? null
    }
    if (!bookId || !BOOK_MAP[bookId]) {
      return { ok: false, message: '书架暂无在读书籍，先去小店买本好书吧！' }
    }
    const book = BOOK_MAP[bookId]
    state.vitals.energy = clamp(
      state.vitals.energy - energyCost,
      0,
      getMaxEnergy(state)
    )
    const nextChap = (progress[bookId] ?? 0) + 1
    if (!state.bookProgress) state.bookProgress = {}
    state.bookProgress[bookId] = nextChap
    state.activeBookId = bookId

    const pr = book.perReadEffects
    applyStats(state, {
      logic: pr.logic,
      eq: pr.eq,
      grit: pr.grit,
      tech: pr.tech,
      discipline: pr.discipline
    })
    applyVitals(state, {
      health: pr.health,
      stress: pr.stress,
      mood: pr.mood
    })
    if (pr.subject) {
      addMastery(state, pr.subject.id, pr.subject.amount, 0, 'breakthrough')
    }

    let extraMsg = ''
    if (nextChap >= book.totalChapters) {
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
        addMastery(state, fin.subject.id, fin.subject.amount, 0, 'breakthrough')
      }
      if (fin.grantKeepsake && grantKeepsakeToState(state, fin.grantKeepsake)) {
        extraMsg = ` 并解锁珍视物「${KEEPSAKE_MAP[fin.grantKeepsake].name}」！`
      }
      // 自动切换到下一本未读书籍
      const nextBook = BOOKS.find(
        (b) =>
          state.bookProgress?.[b.id] !== undefined &&
          (state.bookProgress[b.id] ?? 0) < b.totalChapters
      )
      state.activeBookId = nextBook?.id ?? null
      const msg = `读完${book.title}！收获全书感悟${extraMsg}`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg }
    }

    const msg = `阅读${book.title}（${nextChap}/${book.totalChapters}节）：${book.perReadHint}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  state.vitals.energy = clamp(
    state.vitals.energy - energyCost,
    0,
    getMaxEnergy(state)
  )
  if (action.moneyCost) {
    state.money -= action.moneyCost
  }

  if (actionId === 'date_partner') {
    const pid = getRomancePartnerId(state)!
    const mate = state.classmates[pid]
    const def = CLASSMATE_MAP[pid]
    const eqBonus = state.stats.eq >= 70 ? 2 : state.stats.eq >= 50 ? 1 : 0
    const gain = ROMANCE_RULES.dateGain + eqBonus
    const scenes = DATE_SCENES[pid] ?? [{ title: '散步', text: '你们并肩走了很久。' }]
    const scene = scenes[(state.turn + (mate.intimacy ?? 0)) % scenes.length]
    const beforeTier = getRomanceTier(mate.intimacy ?? ROMANCE_RULES.startIntimacy)
    mate.intimacy = clamp((mate.intimacy ?? ROMANCE_RULES.startIntimacy) + gain, 0, 100)
    mate.lastDateTurn = state.turn
    mate.affinity = clamp(mate.affinity + 2, 0, 100)
    state.dateThisTurn = true
    applyVitals(state, { mood: 12, stress: -9 })
    applyStats(state, { eq: 1 })
    const afterTier = getRomanceTier(mate.intimacy)
    const tierNote = afterTier !== beforeTier ? `，关系进入【${afterTier}】` : ''
    const msg = `约会·${scene.title}（${def.name}）：${scene.text}亲密度 +${gain}${tierNote}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'study_focus' && targetSubject) {
    const beforeTier = getMasteryTier(state.subjects[targetSubject].mastery)
    const res = computeStudyGain(state, targetSubject, 3.8)
    addMastery(state, targetSubject, res.realDelta, res.inflatedDelta, 'scaled')
    const afterTier = getMasteryTier(state.subjects[targetSubject].mastery)

    if (state.lastStudiedSubject === targetSubject) {
      state.sameSubjectStreak = (state.sameSubjectStreak ?? 0) + 1
    } else {
      state.lastStudiedSubject = targetSubject
      state.sameSubjectStreak = 1
    }

    applyVitals(state, {
      stress: res.stressDelta,
      mood: res.moodDelta
    })
    state.motivation = clamp((state.motivation ?? 80) - 4, 0, 100)
    applyStats(state, { tech: res.techDelta, logic: res.logicDelta })
    state.competitionPoints += res.competitionDelta
    state.totalStudies += 1

    let tierNote = ''
    if (afterTier.level > beforeTier.level) {
      applyStats(state, { logic: 2, grit: 1 })
      applyVitals(state, { mood: 6 })
      tierNote = ` · 突破至 Lv.${afterTier.level} ${afterTier.label}`
    }

    if (state.equippedStrategies.includes('night_owl')) {
      applyVitals(state, { health: -4 })
    }
    if (state.equippedStrategies.includes('study_buddy')) {
      const topMate = Object.values(state.classmates)
        .filter((c) => c.met)
        .sort((a, b) => b.affinity - a.affinity)[0]
      if (topMate && topMate.affinity >= 35) {
        topMate.affinity = clamp(topMate.affinity + 1, 0, 100)
      }
    }

    // 每 3 次精研有一次课堂/自习突发知识卡提问
    if (!state.pendingStudyQuiz && state.totalStudies % 3 === 0) {
      const stagePool = EXAM_QUIZ_BANK.filter((q) => q.stage === currentStage)
      const subjectPool = stagePool.filter((q) => q.subject === targetSubject)
      const pickPool = subjectPool.length > 0 ? subjectPool : stagePool
      if (pickPool.length > 0) {
        const picked =
          pickPool[(state.turn + state.totalStudies) % pickPool.length]
        state.pendingStudyQuiz = {
          subjectId: targetSubject,
          quizId: picked.id,
          bonusGain: 2.0
        }
      }
    }

    const subName = SUBJECT_META[targetSubject].name
    const cardTag =
      res.triggeredCards.length > 0
        ? `（${res.triggeredCards.join('·')}）`
        : ''
    const waterNote =
      res.inflatedDelta > 0 ? `，附带水分 +${res.inflatedDelta}` : ''
    const msg = `精研【${subName}】${cardTag}：掌握 +${res.realDelta}${waterNote}${tierNote}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  // 非连续单科行为可缓解单科学习疲劳
  if (actionId !== 'study_focus') {
    state.sameSubjectStreak = 0
  }

  if (actionId === 'study_balanced') {
    const weakest = [...activeSubjects]
      .sort((a, b) => state.subjects[a].mastery - state.subjects[b].mastery)
      .slice(0, 3)

    const summary: string[] = []
    for (const sid of weakest) {
      const res = computeStudyGain(state, sid, 1.2)
      const finalDelta =
        state.subjects[sid].mastery >= 72
          ? round1(Math.max(0.15, res.realDelta * 0.5))
          : res.realDelta
      addMastery(state, sid, finalDelta, round1(res.inflatedDelta * 0.6), 'scaled')
      summary.push(`${SUBJECT_META[sid].name}+${finalDelta}`)
    }
    applyVitals(state, { stress: 6 })
    state.motivation = clamp((state.motivation ?? 80) - 4, 0, 100)
    state.totalStudies += 1
    const msg = `均衡复习：${summary.join('、')}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'elem_drill') {
    const weakest = [...activeSubjects].sort(
      (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
    )[0]
    if (weakest) {
      addMastery(state, weakest, 2.4, 0)
    }
    applyStats(state, { discipline: 2, logic: 1 })
    applyVitals(state, { stress: 2 })
    state.totalStudies += 1
    const msg = `基础巩固：【${SUBJECT_META[weakest].name}】+2.4，自律 +2，智力 +1`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'squeeze_water') {
    let cleanedTotal = 0
    let budget = 10
    for (const sid of activeSubjects) {
      const s = state.subjects[sid]
      if (s.inflated > 0 && budget > 0) {
        const take = Math.min(s.inflated, budget)
        s.inflated = round1(s.inflated - take)
        addMastery(state, sid, round1(take * 0.25), 0)
        cleanedTotal = round1(cleanedTotal + take)
        budget = round1(budget - take)
      }
    }
    const weakest = [...activeSubjects].sort(
      (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
    )[0]
    if (weakest) {
      addMastery(state, weakest, 1.8, 0)
    }
    applyStats(state, { discipline: 2 })
    applyVitals(state, { stress: 3 })
    const msg =
      cleanedTotal > 0
        ? `错题复盘挤干水分：清除 ${cleanedTotal} 点虚假掌握度并巩固【${SUBJECT_META[weakest].name}】！`
        : `认真复盘错题本：【${SUBJECT_META[weakest].name}】掌握度 +1.8，自律 +2`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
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
      const res = computeStudyGain(state, sid, 2.8, { breakthrough: true })
      addMastery(state, sid, res.realDelta, 0, 'scaled')
    }
    applyStats(state, { logic: 2 })
    state.competitionPoints += 5
    applyVitals(state, { stress: 9 })
    const msg = `竞赛拔尖培优：${sciencePool.map((s) => SUBJECT_META[s].name).join('、')}提升，智力 +2，竞赛积分 +5`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'pe_drill') {
    addMastery(state, 'pe', 5.5, 0)
    applyVitals(state, { health: 5, stress: -6 })
    const msg = `体育中考专项训练：体育 +5.5，体魄 +5（体力上限升至 ${getMaxEnergy(state)}）`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  // 放松类
  const relaxMult = getRelaxBonusMultiplier(state)

  if (actionId === 'sport_play') {
    const stressCut = -Math.round(14 * relaxMult)
    const moodGain = Math.round(8 * relaxMult)
    applyVitals(state, {
      stress: stressCut,
      health: 4,
      mood: moodGain
    })
    const msg = `操场运动：体魄 +4（体力上限 ${getMaxEnergy(state)}），压力 ${stressCut}，心情 +${moodGain}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'sleep_recover') {
    state.restedThisTurn = true
    const stressCut = -Math.round(10 * relaxMult)
    applyVitals(state, {
      energy: 26,
      health: 2,
      stress: stressCut,
      mood: 5
    })
    const msg = `补觉恢复：体力 +26，体魄 +2，压力 ${stressCut}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'citywalk_anime') {
    const spent = state.money >= 15 ? 15 : 0
    state.money -= spent
    const moodGain = Math.round((spent > 0 ? 18 : 13) * relaxMult)
    const stressCut = -Math.round(15 * relaxMult)
    applyVitals(state, { mood: moodGain, stress: stressCut })
    applyStats(state, { grit: 1, eq: 1 })
    const msg =
      spent > 0
        ? `买杯饮品听歌散步（-¥15）：心情 +${moodGain}，压力 ${stressCut}，情商 +1`
        : `校园散步听歌：心情 +${moodGain}，压力 ${stressCut}，情商 +1`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'club_activity') {
    applyVitals(state, { mood: 10, stress: -8 })
    applyStats(state, { eq: 3, tech: 2, grit: 1 })
    const metList = Object.values(state.classmates).filter((c) => c.met)
    let partnerNote = ''
    if (metList.length > 0) {
      const picked = metList[state.turn % metList.length]
      picked.affinity = clamp(picked.affinity + 4, 0, 100)
      partnerNote = `，${CLASSMATE_MAP[picked.id].name}好感 +4`
    }
    const msg = `社团活动：情商 +3，信息素养 +2，心情 +10${partnerNote}`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  if (actionId === 'chores_errand') {
    const earn =
      currentStage === 'elementary' ? 30 : currentStage === 'middle' ? 50 : 70
    state.money += earn
    applyStats(state, { discipline: 2 })
    applyVitals(state, { stress: 2 })
    const msg = `帮工攒钱：零花钱 +¥${earn}，自律 +2`
    state.turnLog.unshift(msg)
    return { ok: true, message: msg }
  }

  // 社交类（受情商 eq 加成）
  if (targetClassmateId && CLASSMATE_MAP[targetClassmateId]) {
    const def = CLASSMATE_MAP[targetClassmateId]
    const cmState = state.classmates[targetClassmateId]
    const eqBonus = state.stats.eq >= 80 ? 4 : state.stats.eq >= 60 ? 2 : 0

    if (actionId === 'study_together') {
      const candidate =
        def.specialtySubjects.find((s) => activeSubjects.includes(s)) ??
        activeSubjects[0]
      const res = computeStudyGain(state, candidate, 2.8)
      addMastery(state, candidate, res.realDelta, 0, 'scaled')
      const affGain = 7 + eqBonus
      cmState.affinity = clamp(cmState.affinity + affGain, 0, 100)
      cmState.studyTogetherCount += 1
      applyVitals(state, { mood: 4, stress: -3 })
      const msg = `与 ${def.name} 自习【${SUBJECT_META[candidate].name}】：掌握 +${res.realDelta}，好感 +${affGain}`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg }
    }

    if (actionId === 'hangout_tea') {
      const affGain = 11 + eqBonus
      cmState.affinity = clamp(cmState.affinity + affGain, 0, 100)
      applyVitals(state, { mood: 13, stress: -11 })
      applyStats(state, { eq: 2 })
      const msg = `请 ${def.name} 喝奶茶：好感 +${affGain}，心情 +13，压力 -11，情商 +2`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg }
    }

    if (actionId === 'exchange_notes') {
      const weakest = [...activeSubjects].sort(
        (a, b) => state.subjects[a].mastery - state.subjects[b].mastery
      )[0]
      if (weakest) {
        addMastery(state, weakest, 3.0, 0)
        state.subjects[weakest].inflated = round1(
          Math.max(0, state.subjects[weakest].inflated - 4)
        )
      }
      const affGain = 6 + eqBonus
      cmState.affinity = clamp(cmState.affinity + affGain, 0, 100)
      applyStats(state, { eq: 2, logic: 1 })
      applyVitals(state, { stress: -2 })
      const msg = `与 ${def.name} 互讲错题：【${SUBJECT_META[weakest].name}】+3.0，好感 +${affGain}`
      state.turnLog.unshift(msg)
      return { ok: true, message: msg }
    }
  }

  return { ok: false, message: '无法执行该行动。' }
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
  if (state.money < book.price) {
    return { ok: false, message: `零花钱不足（需要 ¥${book.price}）。` }
  }
  state.money -= book.price
  if (!state.bookProgress) state.bookProgress = {}
  state.bookProgress[bookId] = 0
  if (!state.activeBookId) {
    state.activeBookId = bookId
  }
  const msg = `购入${book.title}放入书架（花费 ¥${book.price}）！`
  state.turnLog.unshift(msg)
  return { ok: true, message: msg }
}

export function performParentInteraction(
  state: GameState,
  topicId: ParentTopicId
): { ok: boolean; message: string; dialogue: string } {
  if (state.parentTalkedThisTurn) {
    return {
      ok: false,
      message: '本回合已经和爸妈好好聊过啦。',
      dialogue: '爸妈笑着摆摆手：“快去忙自己的事或早点休息吧，下回合再聊！”'
    }
  }
  const topic = PARENT_TOPICS.find((t) => t.id === topicId)
  if (!topic) {
    return { ok: false, message: '未知交流话题。', dialogue: '' }
  }
  if (state.vitals.energy < topic.energyCost) {
    return {
      ok: false,
      message: `体力不足（需要 ${topic.energyCost}，当前 ${state.vitals.energy}/${getMaxEnergy(state)}）。`,
      dialogue: '先补个觉恢复一点体力再陪爸妈说话吧。'
    }
  }

  const calendar = buildCalendar(state.birthYear)
  const stage = calendar[state.turn - 1]?.stage ?? 'elementary'
  state.vitals.energy = clamp(
    state.vitals.energy - topic.energyCost,
    0,
    getMaxEnergy(state)
  )
  state.parentTalkedThisTurn = true

  let bondDelta = 6
  let dialogue = ''
  let summary = ''

  if (topicId === 'chat') {
    bondDelta = 6
    applyVitals(state, { stress: -12, mood: 8 })
    applyStats(state, { eq: 2 })
    const quotes = PARENT_CHAT_QUOTES[stage]
    dialogue = quotes[(state.turn + (state.parentBond ?? 46)) % quotes.length]
    summary = '和爸妈聊天谈心：压力 -12，心情 +8，情商 +2，亲子默契 +6'
  } else if (topicId === 'report') {
    bondDelta = 7
    const latestExam = state.examHistory[state.examHistory.length - 1]
    if (latestExam && latestExam.percentile >= 70) {
      const reward = stage === 'elementary' ? 35 : stage === 'middle' ? 60 : 85
      state.money += reward
      applyVitals(state, { mood: 10, stress: -6 })
      dialogue = `爸妈看完你的【${latestExam.examTitle}】成绩开心得直点头：“超越了 ${latestExam.percentile}% 的同学！这 ¥${reward} 拿去买点爱吃的或好书！”`
      summary = `汇报佳绩获赞：零花钱 +¥${reward}，心情 +10，亲子默契 +7`
    } else if (latestExam) {
      applyVitals(state, { stress: -14, mood: 6 })
      applyStats(state, { grit: 2 })
      dialogue = `爸妈认真看了【${latestExam.examTitle}】卷面后宽慰你：“名次起伏很正常，错题弄懂就是实实在在的进步，家里永远托着你。”`
      summary = '和爸妈复盘考试并化解焦虑：压力 -14，抗压 +2，亲子默契 +7'
    } else {
      applyVitals(state, { mood: 6, stress: -8 })
      applyStats(state, { discipline: 2 })
      dialogue = '你跟爸妈认真聊了最近各科的学习计划，老爸老妈直夸你越来越有主见。'
      summary = '汇报近期学习规划：自律 +2，压力 -8，亲子默契 +7'
    }
  } else if (topicId === 'allowance') {
    bondDelta = 4
    const curBond = state.parentBond ?? 46
    const bonus = Math.round(curBond * 0.25 + state.stats.eq * 0.2)
    const amount = Math.max(25, Math.min(60, 22 + bonus))
    state.money += amount
    applyStats(state, { eq: 1 })
    dialogue = `你条理清晰地列出想买的书单和文具用途，老妈笑着转账 ¥${amount}：“会做预算了不起，挑真正有用的买！”`
    summary = `获批成长经费 +¥${amount}，情商 +1，亲子默契 +4`
  } else {
    bondDelta = 9
    applyVitals(state, { health: 4, mood: 10, stress: -10 })
    applyStats(state, { eq: 2, grit: 1 })
    dialogue = '陪爸妈去买菜做了顿热气腾腾的晚饭，饭后迎着晚风在小区外走了半小时，整个人彻底松弛下来。'
    summary = `家庭帮厨散步：体魄 +4（体力上限 ${getMaxEnergy(state)}），压力 -10，心情 +10，亲子默契 +9`
  }

  state.parentBond = clamp((state.parentBond ?? 46) + bondDelta, 0, 100)
  if (state.parentBond >= 65 && grantKeepsakeToState(state, 'ks_family_photo')) {
    summary += ' · 解锁珍视物「暖光全家福相框」'
    state.messages.unshift({
      id: `msg_fam_ks_${state.turn}_${Date.now()}`,
      turn: state.turn,
      sender: '相亲相爱一家人',
      channel: 'family',
      content: '周末路上顺便把全家合照洗出来装框啦，永远为你留着这盏暖灯！',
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
    addMastery(state, pending.subjectId, pending.bonusGain, 0, 'breakthrough')
    applyStats(state, { logic: 2 })
    applyVitals(state, { mood: 4 })
    const msg = `答对随堂提问！【${subName}】额外 +${pending.bonusGain}，思维 +2`
    state.turnLog.unshift(msg)
    return { correct: true, message: msg }
  }

  addMastery(state, pending.subjectId, 0.6, 0)
  applyStats(state, { discipline: 1 })
  const msg = `提问答错（正解：${quiz.options[quiz.answerIndex]}），复盘记下考点：${subName} +0.6`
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
    addMastery(state, target, 4.2, 0, 'breakthrough')
    // 同时顺带清除全科部分水分并强化第二门弱科
    const secondWeak = [...active].find((s) => s !== target) ?? target
    addMastery(state, secondWeak, 2.2, 0, 'breakthrough')
    for (const sid of active) {
      state.subjects[sid].inflated = round1(
        Math.max(0, state.subjects[sid].inflated - 6)
      )
    }
    applyStats(state, { logic: 3, tech: 3, discipline: 2 })
    applyVitals(state, { mood: 6 })
    const msg = `【AI 找茬胜利】识破模型漏洞！${SUBJECT_META[target].name}+4.2、${SUBJECT_META[secondWeak].name}+2.2，全科水分大幅清理！`
    state.turnLog.unshift(msg)
    return msg
  }

  addMastery(state, target, 1.2, 0)
  applyStats(state, { tech: 1 })
  applyVitals(state, { stress: 3 })
  const msg = `AI 找茬差一点点看破，好在看懂了复盘解析：${SUBJECT_META[target].name}+1.2，信息素养 +1`
  state.turnLog.unshift(msg)
  return msg
}

export function applyEventEffects(state: GameState, effects: EventEffects): void {
  if (effects.mastery) {
    for (const [k, v] of Object.entries(effects.mastery)) {
      if (v !== undefined) {
        addMastery(state, k as SubjectId, v, 0)
      }
    }
  }
  if (effects.allActiveMastery) {
    const active = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
    for (const sid of active) {
      addMastery(state, sid, effects.allActiveMastery, 0)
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
  if (effects.money) state.money = Math.max(0, state.money + effects.money)
  if (effects.competitionPoints) state.competitionPoints += effects.competitionPoints
  if (effects.affinity) {
    for (const [id, delta] of Object.entries(effects.affinity)) {
      if (state.classmates[id]) {
        state.classmates[id].met = true
        state.classmates[id].affinity = clamp(
          state.classmates[id].affinity + delta,
          0,
          100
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
    }
  }
  if (effects.setRelationMode) {
    const mate = state.classmates[effects.setRelationMode.classmateId]
    if (mate) {
      mate.met = true
      mate.relationMode = effects.setRelationMode.mode
      if (effects.setRelationMode.mode === 'romance') {
        mate.intimacy = Math.max(mate.intimacy ?? 0, ROMANCE_RULES.startIntimacy)
        mate.lastDateTurn = state.turn
      }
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
  state.turnLog.unshift(
    `【剧情·${event.title}】${formatText(choice.resultText, state)}`
  )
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

  // 检查互斥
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
  const names = [primary, ...electives].map((id) => SUBJECT_META[id].name).join(' + ')
  state.turnLog.unshift(`已完成新高考 3+1+2 选科定档：语数外 + ${names}！`)
  return { ok: true, message: `已定科：${names}` }
}

export function advanceTurn(state: GameState): void {
  const calendar = buildCalendar(state.birthYear)

  if (state.turn >= TOTAL_TURNS) {
    state.pendingEnding = true
    return
  }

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
    stageTransitionNote = `【学段难度跃迁】升入${nextTurn.stage === 'middle' ? '初中' : '高中'}，课程深度大幅提升，原有基础已折算为新学段起点！`
  }
  state.maxAp = nextTurn.maxAp
  state.ap = nextTurn.maxAp
  state.lastStudiedSubject = null
  state.sameSubjectStreak = 0
  state.pendingStudyQuiz = null
  state.restedThisTurn = false
  state.dateThisTurn = false
  state.parentTalkedThisTurn = false
  state.turnHotSubjects = pickTurnHotSubjects(
    state.turn,
    getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  )

  // 解锁新学段人物
  for (const cm of CLASSMATES) {
    if (getStageOrder(nextTurn.stage) >= getStageOrder(cm.firstStage)) {
      state.classmates[cm.id].met = true
    }
  }

  // 自然状态恢复（体魄决定回复速度 + 珍视物 + 规律作息 + 发小陪伴）
  const energyRecover = getTurnEnergyRecovery(state, nextTurn.isHoliday)
  state.motivation = clamp(
    (state.motivation ?? 80) +
      (nextTurn.isHoliday ? 14 : 6) +
      Math.round((state.vitals.mood - 50) * 0.1),
    0,
    100
  )
  let stressRecover = nextTurn.isHoliday ? -12 : -5
  let moodRecover = nextTurn.isHoliday ? 6 : 1
  if (state.equippedStrategies.includes('regular_sleep')) {
    stressRecover -= 4
  }
  const ks = state.keepsakes ?? []
  if (ks.includes('ks_sticker')) moodRecover += 2
  if (ks.includes('ks_family_photo')) stressRecover -= 3
  const lin = state.classmates.lin_zhixia
  if ((lin?.affinity ?? 0) >= 40) {
    if (lin?.relationMode === 'romance') {
      stressRecover -= 6
      moodRecover += 2
    } else if (lin?.relationMode === 'bestie') {
      stressRecover -= 5
    } else {
      stressRecover -= 3
    }
  }
  applyVitals(state, {
    energy: energyRecover,
    stress: stressRecover,
    mood: moodRecover
  })

  // 恋爱线：亲密度带来的稳定感，冷落会渐行渐远
  const partnerId = getRomancePartnerId(state)
  if (partnerId) {
    const mate = state.classmates[partnerId]
    const partnerName = CLASSMATE_MAP[partnerId]?.name ?? 'TA'
    const intimacy = mate.intimacy ?? ROMANCE_RULES.startIntimacy
    if (intimacy >= ROMANCE_RULES.deepAt) {
      applyVitals(state, { stress: -2, mood: 1 })
    } else if (intimacy >= ROMANCE_RULES.warmAt) {
      applyVitals(state, { mood: 1 })
    }
    const idle = state.turn - (mate.lastDateTurn ?? state.turn)
    if (idle >= ROMANCE_RULES.neglectAfterTurns) {
      mate.intimacy = clamp(intimacy - ROMANCE_RULES.neglectPenalty, 0, 100)
      applyVitals(state, { mood: -2 })
      if (mate.intimacy <= ROMANCE_RULES.breakupAt) {
        mate.relationMode = 'bestie'
        state.turnLog.unshift(
          `${partnerName}轻声说：“我们还是做最好的朋友吧。”——这段心动在长久的冷落里慢慢淡成了挚友。`
        )
      } else {
        state.turnLog.unshift(
          `你已经 ${idle} 回合没和${partnerName}好好见面了，亲密度 -${ROMANCE_RULES.neglectPenalty}。`
        )
      }
    }
  }

  // 遗忘与水分衰减
  applyTurnDecay(state)

  // 补充新学段系统通知与红包
  const newMsgs = getStageMessagesForTurn(state.turn, nextTurn.stage)
  newMsgs.forEach((m, i) => {
    state.messages.unshift({
      ...m,
      id: `msg_${state.turn}_${i}`,
      read: false
    })
  })

  // 补充 1 条阶段社交动态（去重优先）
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

  // 检查待触发考试
  if (nextTurn.examId) {
    state.pendingExamTurn = state.turn
  }

  // 筛选至多 1 条最高优先级 AVG 事件（含个人专属剧情线）
  const eligibleEvents = ALL_EVENTS.filter((ev) =>
    isEventEligible(state, ev)
  ).sort((a, b) => (b.priority ?? 1) - (a.priority ?? 1))

  if (eligibleEvents.length > 0) {
    state.pendingEventId = eligibleEvents[0].id
  }

  state.turnLog = stageTransitionNote
    ? [
        stageTransitionNote,
        `进入第 ${state.turn}/${TOTAL_TURNS} 回合：${nextTurn.year}年 · ${nextTurn.gradeLabel} · ${nextTurn.periodLabel}`
      ]
    : [
        `进入第 ${state.turn}/${TOTAL_TURNS} 回合：${nextTurn.year}年 · ${nextTurn.gradeLabel} · ${nextTurn.periodLabel}`
      ]
}


