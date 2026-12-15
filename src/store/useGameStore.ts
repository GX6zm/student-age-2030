import { computed, reactive, ref } from 'vue'
import { BOOKS } from '../data/booksAndKeepsakes'
import { CLASSMATE_MAP } from '../data/characters'
import { getRomancePartnerId } from '../data/romance'
import {
  getActionSpokenBubble,
  getIdleSpokenBubble,
  getStagePostReplies
} from '../data/dialogues'
import { LOCATION_MAP } from '../data/locations'
import {
  SCHOOL_TIER_LABELS,
  STAGE_LABELS,
  SUBJECT_META,
  TOTAL_TURNS,
  buildCalendar,
  getActiveSubjectsForTurn
} from '../data/phases'
import { SHOP_ITEMS } from '../data/shopItems'
import { STRATEGY_SLOT_LIMITS } from '../data/strategies'
import { HONOR_SHOP_ITEMS } from '../data/studentAgeRules'
import {
  computeStatusEffects,
  getDisplayStudyEfficiency,
  getMaxEnergy,
  getStudyRankTier,
  getTotalInflated,
  getTurnEnergyRecovery,
  simulateExam
} from '../engine/academicEngine'
import {
  getEligibleVolunteerOptions,
  resolveEnding
} from '../engine/endingEngine'
import { applyNegotiationOutcome } from '../engine/negotiationEngine'
import {
  getHallOfFame,
  getMetaProfile,
  loadFromSlot,
  markMinigameCleared,
  recordHallOfFame,
  saveMetaProfile,
  saveToSlot
} from '../engine/saveManager'
import { soundEngine } from '../engine/soundEngine'
import { createInitialState, type NewGameConfig } from '../engine/stateFactory'
import { OPENING_EVENT_ID } from '../data/storyMain'
import {
  getAchTitleLabel,
  getAttrLevel,
  getExpLevel,
  getSocialCapacity,
  getStudyPressureForTurn
} from '../engine/studentAgeEngine'
import {
  ALL_EVENTS,
  addFavor,
  addTrust,
  advanceTurn,
  applyAiMinigameResult,
  applyStats,
  applyVitals,
  attemptConfession,
  buyBook,
  chooseAchIncentive,
  chooseWorldview,
  confirmSubjectSelection,
  getAllAvailableRouteEvents,
  getAvailableRouteEvent,
  getEffectiveActionEnergyCost,
  performAction,
  performParentInteraction,
  refreshAchChoices,
  resolveEventChoice,
  resolveStudyQuiz,
  toggleFollowClassmate,
  toggleStrategyCard,
  unlockExplorePerk,
  unlockHighSchoolStrategy,
  visitLocation
} from '../engine/turnEngine'
import type {
  CoreAttrId,
  ElectiveChoice,
  EventChoice,
  ExamRecord,
  ExamStrategyId,
  GameState,
  HallOfFameEntry,
  LocationId,
  MetaProfile,
  ParentTopicId,
  PrimaryChoice,
  SubjectId,
  VolunteerOption,
  WorldviewId
} from '../types/game'

export type DrawerName =
  | null
  | 'notebook'
  | 'shop'
  | 'saveload'
  | 'scoreHistory'
  | 'aiMinigame'
  | 'negotiate'
  | 'parents'
  // 兼容旧名称：打开对应手账页签
  | 'strategy'
  | 'classmates'
  | 'bookshelf'

export type NotebookTab =
  | 'profile'
  | 'academics'
  | 'build'
  | 'social'
  | 'collection'
  | 'cg'
  | 'log'

const screen = ref<'title' | 'playing'>('title')
const state = ref<GameState>(
  createInitialState({
    playerName: '林致远',
    gender: 'boy',
    birthYear: 2012,
    familyPerk: 'scholar'
  })
)

const viewMode = ref<'scene' | 'map'>('scene')
const activeDrawer = ref<DrawerName>(null)
const notebookTab = ref<NotebookTab>('profile')
const deviceDrawerOpen = ref(false)
const selectedSubject = ref<SubjectId>('math')
const selectedClassmateId = ref<string>('lin_zhixia')
const toastMsg = ref<string | null>(null)
const hallOfFame = ref<HallOfFameEntry[]>(getHallOfFame())
const metaProfile = ref<MetaProfile>(getMetaProfile())
const isMuted = ref<boolean>(soundEngine.isMuted())
const lastEventOutcome = ref<{
  title: string
  resultText: string
  tags: string[]
} | null>(null)

const perfMode = ref<'smooth' | 'standard'>(
  (() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('sa2030_perf_mode')
          : null
      return saved === 'smooth' ? 'smooth' : 'standard'
    } catch {
      return 'standard'
    }
  })()
)
const floatingPopups = ref<
  Array<{ id: number; text: string; tone: 'positive' | 'negative' | 'neutral' }>
>([])
const customBubble = ref<string>('')

function togglePerfMode(): void {
  perfMode.value = perfMode.value === 'smooth' ? 'standard' : 'smooth'
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('sa2030_perf_mode', perfMode.value)
    }
  } catch {
    // ignore
  }
  showToast(
    perfMode.value === 'smooth'
      ? '已切换为流畅模式（关闭毛玻璃模糊与常驻浮动）'
      : '已切换为标准动效'
  )
}

function toggleSoundMute(): void {
  isMuted.value = soundEngine.toggleMute()
  showToast(isMuted.value ? '已开启静音' : '已开启界面微音效')
}

let toastTimer: ReturnType<typeof setTimeout> | null = null
let popupSeq = 1

export function pushFloatingPopup(
  text: string,
  tone: 'positive' | 'negative' | 'neutral' = 'positive'
): void {
  const id = popupSeq++
  floatingPopups.value.push({ id, text, tone })
  setTimeout(() => {
    floatingPopups.value = floatingPopups.value.filter((p) => p.id !== id)
  }, 1850)
}

export function showToast(msg: string): void {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = null
  }, 3200)
}

export function useGameStore() {
  const calendar = computed(() => buildCalendar(state.value.birthYear))
  const currentTurnInfo = computed(
    () => calendar.value[state.value.turn - 1] ?? calendar.value[0]
  )
  const currentStage = computed(() => currentTurnInfo.value.stage)
  const stageLabel = computed(() => STAGE_LABELS[currentStage.value])
  const schoolName = computed(
    () => SCHOOL_TIER_LABELS[state.value.schoolTier][currentStage.value]
  )
  const activeSubjects = computed(() =>
    getActiveSubjectsForTurn(state.value.turn, state.value.subjectSelection)
  )
  const statusEffects = computed(() => computeStatusEffects(state.value))
  const totalInflated = computed(() => getTotalInflated(state.value))
  const studyEfficiency = computed(() =>
    getDisplayStudyEfficiency(state.value, selectedSubject.value)
  )
  const maxEnergy = computed(() => getMaxEnergy(state.value))
  const turnEnergyRecovery = computed(() =>
    getTurnEnergyRecovery(state.value, currentTurnInfo.value.isHoliday)
  )
  const studyRank = computed(() => getStudyRankTier(state.value))
  const socialCapacity = computed(() => getSocialCapacity(state.value))
  const logicLv = computed(() => getAttrLevel(state.value.stats.logic))
  const eqLv = computed(() => getAttrLevel(state.value.stats.eq))
  const healthLv = computed(() => getAttrLevel(state.value.vitals.health))
  const expLv = computed(() => getExpLevel(state.value.experience))
  const achTitle = computed(() => getAchTitleLabel(state.value.achievement))
  const nextStudyPressure = computed(() =>
    getStudyPressureForTurn(state.value, state.value.turn)
  )

  const examCompletedThisTurn = computed(() =>
    Boolean(
      currentTurnInfo.value.examId &&
        state.value.examHistory.some((e) => e.turn === state.value.turn)
    )
  )

  const ownedBooksCount = computed(
    () => Object.keys(state.value.bookProgress ?? {}).length
  )
  const finishedBooksCount = computed(() => {
    const progress = state.value.bookProgress ?? {}
    return BOOKS.filter((b) => (progress[b.id] ?? 0) >= b.totalChapters).length
  })
  const keepsakesCount = computed(() => (state.value.keepsakes ?? []).length)
  const strategySlotLimit = computed(
    () => STRATEGY_SLOT_LIMITS[currentStage.value]
  )
  const unreadMessagesCount = computed(
    () => state.value.messages.filter((m) => !m.read).length
  )

  const countdownText = computed(() => {
    const t = state.value.turn
    if (t <= 12) return `距小升初还有 ${12 - t} 回合`
    if (t <= 36) return `距中考还有 ${36 - t} 回合`
    return `距 ${state.value.birthYear + 18} 高考还有 ${TOTAL_TURNS - t} 回合`
  })

  // 严格非重叠模态优先级：选科 > 考试 > 成就激励 > 人生观 > 表白仪式 > 剧情 > 结局
  const activeBlockingModal = computed<
    | 'subjectSelect'
    | 'exam'
    | 'achReward'
    | 'worldviewPick'
    | 'confession'
    | 'event'
    | 'ending'
    | null
  >(() => {
    if (state.value.pendingSubjectSelect) return 'subjectSelect'
    if (state.value.pendingExamTurn !== null) return 'exam'
    if (state.value.pendingAchChoices && state.value.pendingAchChoices.length > 0) {
      return 'achReward'
    }
    if (state.value.pendingWorldviewPick && !state.value.worldview) {
      return 'worldviewPick'
    }
    if (state.value.pendingConfessionId) return 'confession'
    if (state.value.pendingEventId !== null) return 'event'
    if (state.value.pendingEnding) return 'ending'
    return null
  })

  const pendingEvent = computed(() =>
    state.value.pendingEventId
      ? ALL_EVENTS.find((e) => e.id === state.value.pendingEventId) ?? null
      : null
  )

  const availableRouteEvents = computed(() =>
    getAllAvailableRouteEvents(state.value)
  )

  const availableRouteCount = computed(() => availableRouteEvents.value.length)

  const notebookAlertCount = computed(
    () =>
      availableRouteCount.value +
      (state.value.explorePoints >= 1 ? 1 : 0)
  )

  const protagonistMood = computed<'normal' | 'happy' | 'tired' | 'determined'>(() => {
    if (state.value.vitals.energy < 20 || state.value.vitals.stress >= 72) {
      return 'tired'
    }
    if (state.value.vitals.mood >= 90 && state.value.vitals.stress <= 40) {
      return 'happy'
    }
    if (currentTurnInfo.value.examTitle || state.value.turn >= 65) {
      return 'determined'
    }
    return 'normal'
  })

  const protagonistBubble = computed(() => {
    if (customBubble.value) return customBubble.value
    return getIdleSpokenBubble(
      state.value,
      currentStage.value,
      currentTurnInfo.value
    )
  })

  function openNotebook(tab: NotebookTab = 'profile'): void {
    notebookTab.value = tab
    activeDrawer.value = 'notebook'
    soundEngine.play('page')
  }

  function ensureValidSelections(): void {
    const subs = activeSubjects.value
    if (!subs.includes(selectedSubject.value)) {
      selectedSubject.value = subs[0] ?? 'chinese'
    }
    if (!state.value.classmates[selectedClassmateId.value]?.met) {
      const firstMet = Object.values(state.value.classmates).find((c) => c.met)
      if (firstMet) selectedClassmateId.value = firstMet.id
    }
  }

  function startNewGame(config: NewGameConfig): void {
    state.value = createInitialState(config)
    if (ALL_EVENTS.some((ev) => ev.id === OPENING_EVENT_ID)) {
      state.value.pendingEventId = OPENING_EVENT_ID
    }
    activeDrawer.value = null
    deviceDrawerOpen.value = false
    viewMode.value = 'scene'
    customBubble.value = ''
    lastEventOutcome.value = null
    screen.value = 'playing'
    ensureValidSelections()
    saveToSlot('auto', state.value)
    soundEngine.play('levelUp')
    showToast(`欢迎开启 ${state.value.birthYear + 18} 届学生时代！`)
  }

  function loadGame(slotId: string): boolean {
    const loaded = loadFromSlot(slotId)
    if (!loaded) {
      showToast('未找到该存档记录')
      return false
    }
    state.value = loaded
    activeDrawer.value = null
    deviceDrawerOpen.value = false
    viewMode.value = 'scene'
    customBubble.value = ''
    lastEventOutcome.value = null
    screen.value = 'playing'
    ensureValidSelections()
    soundEngine.play('page')
    showToast('已读取存档！')
    return true
  }

  function replaceState(newState: GameState): void {
    state.value = newState
    activeDrawer.value = null
    deviceDrawerOpen.value = false
    customBubble.value = ''
    screen.value = 'playing'
    ensureValidSelections()
    saveToSlot('auto', state.value)
  }

  function visitCityLocation(locId: LocationId): void {
    const loc = LOCATION_MAP[locId]
    if (loc?.minStage === 'middle' && currentStage.value === 'elementary') {
      showToast('「社团创客中心」将在升入初中后开放！')
      return
    }
    const { encountered } = visitLocation(state.value, locId)
    viewMode.value = 'scene'
    soundEngine.play(encountered.length > 0 ? 'gain' : 'click')
    if (encountered.length > 0) {
      pushFloatingPopup(`偶遇 ${encountered[0]} · 好感↑`, 'positive')
      showToast(`来到${loc.shortName}，正好碰见 ${encountered.join('、')}！`)
    }
    saveToSlot('auto', state.value)
  }

  function runAction(actionId: string, overrideSubject?: SubjectId): void {
    if (overrideSubject) selectedSubject.value = overrideSubject
    if (actionId === 'talk_parents') {
      activeDrawer.value = 'parents'
      soundEngine.play('page')
      return
    }
    if (actionId === 'read_book') {
      const progress = state.value.bookProgress ?? {}
      const hasUnfinished = BOOKS.some(
        (b) => progress[b.id] !== undefined && progress[b.id] < b.totalChapters
      )
      if (!hasUnfinished) {
        openNotebook('collection')
        showToast('书架暂无在读书籍，先去商业街小店买本好书吧！')
        return
      }
    }
    const res = performAction(
      state.value,
      actionId,
      selectedSubject.value,
      selectedClassmateId.value
    )
    if (!res.ok) {
      soundEngine.play('fail')
      showToast(res.message)
      return
    }
    saveToSlot('auto', state.value)
    if (res.launchesMinigame === 'ai_debug') {
      activeDrawer.value = 'aiMinigame'
      soundEngine.play('page')
      return
    }
    if (res.launchesMinigame === 'negotiate') {
      activeDrawer.value = 'negotiate'
      soundEngine.play('page')
      return
    }
    const subName = SUBJECT_META[selectedSubject.value]?.name ?? '学科'
    const mateName = CLASSMATE_MAP[
      actionId === 'date_partner'
        ? getRomancePartnerId(state.value) ?? selectedClassmateId.value
        : selectedClassmateId.value
    ]?.name
    customBubble.value = getActionSpokenBubble(
      actionId,
      currentStage.value,
      state.value.gender,
      subName,
      mateName,
      res.message.includes('水分')
    )
    soundEngine.play(res.popupText?.includes('豁然开朗') ? 'crit' : 'gain')
    pushFloatingPopup(res.popupText ?? '行动完成', res.popupTone ?? 'positive')
    showToast(res.message)
  }

  function purchaseBook(bookId: string): void {
    const res = buyBook(state.value, bookId)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('gain')
      pushFloatingPopup('新书已上架', 'positive')
      saveToSlot('auto', state.value)
    }
  }

  function selectActiveBook(bookId: string): void {
    if (state.value.bookProgress?.[bookId] === undefined) return
    state.value.activeBookId = bookId
    saveToSlot('auto', state.value)
  }

  function talkToParents(topicId: ParentTopicId) {
    const res = performParentInteraction(state.value, topicId)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('gain')
      pushFloatingPopup('信任 & 默契↑', 'positive')
      saveToSlot('auto', state.value)
    }
    return res
  }

  function actionEnergyCost(actionId: string): number {
    return getEffectiveActionEnergyCost(
      state.value,
      actionId,
      selectedSubject.value
    )
  }

  function finishAiMinigame(won: boolean, subjectId: SubjectId): string {
    const msg = applyAiMinigameResult(state.value, won, subjectId)
    if (won) {
      metaProfile.value = markMinigameCleared('aiDebug')
      soundEngine.play('crit')
    } else {
      soundEngine.play('fail')
    }
    saveToSlot('auto', state.value)
    return msg
  }

  function finishNegotiation(
    targetId: 'allowance' | 'sleep' | 'praise' | 'gear_subsidy',
    won: boolean,
    trustCost: number
  ): string {
    const msg = applyNegotiationOutcome(state.value, targetId, won, trustCost)
    if (won) {
      metaProfile.value = markMinigameCleared('negotiation')
      soundEngine.play('levelUp')
      pushFloatingPopup('家庭议事达成！', 'positive')
    } else {
      soundEngine.play('fail')
      pushFloatingPopup('下次重谈信任减半', 'neutral')
    }
    saveToSlot('auto', state.value)
    showToast(msg)
    return msg
  }

  function answerStudyQuiz(selectedIndex: number | null): void {
    const res = resolveStudyQuiz(state.value, selectedIndex)
    if (res.message) {
      if (selectedIndex !== null) {
        soundEngine.play(res.correct ? 'crit' : 'click')
        pushFloatingPopup(
          res.correct ? '思路贯通 · 智力↑' : '考点补漏',
          res.correct ? 'positive' : 'neutral'
        )
      }
      showToast(res.message)
    }
    saveToSlot('auto', state.value)
  }

  function nextTurn(): void {
    if (activeBlockingModal.value !== null) {
      showToast('请先完成当前弹窗事项')
      return
    }
    customBubble.value = ''
    advanceTurn(state.value)
    ensureValidSelections()
    soundEngine.play('page')
    pushFloatingPopup(
      `第 ${state.value.turn} 回合 · ${currentTurnInfo.value.periodLabel}`,
      'neutral'
    )
    saveToSlot('auto', state.value)
  }

  function chooseEventOption(choice: EventChoice): void {
    if (!pendingEvent.value) return
    const ev = pendingEvent.value
    const tags: string[] = []
    const ef = choice.effects
    if (ef.affinity) {
      for (const [id, v] of Object.entries(ef.affinity)) {
        if (v) tags.push(`${CLASSMATE_MAP[id]?.name ?? id} 好感 +${v}`)
      }
    }
    if (ef.stats?.logic) tags.push(`智力 +${ef.stats.logic}`)
    if (ef.stats?.eq) tags.push(`情商 +${ef.stats.eq}`)
    if (ef.vitals?.health) tags.push(`体魄 +${ef.vitals.health}`)
    if (ef.vitals?.mood) tags.push(`心情 ${ef.vitals.mood >= 0 ? '+' : ''}${ef.vitals.mood}`)
    if (ef.vitals?.stress) tags.push(`压力 ${ef.vitals.stress >= 0 ? '+' : ''}${ef.vitals.stress}`)
    if (ef.grantKeepsake) tags.push(`珍视物「${ef.grantKeepsake}」`)

    lastEventOutcome.value = {
      title: ev.title,
      resultText: choice.resultText,
      tags
    }
    resolveEventChoice(state.value, ev, choice)
    soundEngine.play('gain')
    saveToSlot('auto', state.value)
  }

  function dismissEventOutcome(): void {
    lastEventOutcome.value = null
  }

  function getRouteEventFor(classmateId: string) {
    return getAvailableRouteEvent(state.value, classmateId)
  }

  function startRouteChapter(classmateId: string): void {
    if (activeBlockingModal.value) return
    const ev = getAvailableRouteEvent(state.value, classmateId)
    if (!ev) return
    activeDrawer.value = null
    lastEventOutcome.value = null
    state.value.pendingEventId = ev.id
    saveToSlot('auto', state.value)
    soundEngine.play('page')
  }

  function toggleFollow(classmateId: string): void {
    const res = toggleFollowClassmate(state.value, classmateId)
    showToast(res.message)
    saveToSlot('auto', state.value)
  }

  function openConfession(classmateId: string): void {
    const def = CLASSMATE_MAP[classmateId]
    const cs = state.value.classmates[classmateId]
    if (!def || !cs || !def.canRomance || def.isPlaceholder) {
      showToast(
        def?.isPlaceholder
          ? `${def.name}的专属剧情尚未完成，暂时无法表白。`
          : '该同学无法恋爱表白。'
      )
      return
    }
    state.value.pendingConfessionId = classmateId
    activeDrawer.value = null
    saveToSlot('auto', state.value)
  }

  function closeConfession(): void {
    if (state.value.pendingConfessionId === null) return
    state.value.pendingConfessionId = null
    saveToSlot('auto', state.value)
  }

  function submitConfession(classmateId: string) {
    const res = attemptConfession(state.value, classmateId)
    if (res.ok && res.success) {
      soundEngine.play('confess')
      pushFloatingPopup('表白成功！成为恋人', 'positive')
    } else {
      soundEngine.play('fail')
      pushFloatingPopup('继续积累好感与三维', 'neutral')
    }
    showToast(res.message)
    saveToSlot('auto', state.value)
    return res
  }

  function pickAchIncentive(incentiveId: string, limitBreakTarget?: CoreAttrId): void {
    const res = chooseAchIncentive(state.value, incentiveId, limitBreakTarget)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('levelUp')
      saveToSlot('auto', state.value)
    }
  }

  function refreshAch(): void {
    const res = refreshAchChoices(state.value)
    showToast(res.message)
    if (res.ok) saveToSlot('auto', state.value)
  }

  function pickWorldview(worldviewId: WorldviewId): void {
    const res = chooseWorldview(state.value, worldviewId)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('levelUp')
      saveToSlot('auto', state.value)
    }
  }

  function buyExplorePerk(perkId: string): void {
    const res = unlockExplorePerk(state.value, perkId)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('gain')
      saveToSlot('auto', state.value)
    }
  }

  function buyHighSchoolStrategy(stratId: string): void {
    const res = unlockHighSchoolStrategy(state.value, stratId)
    showToast(res.message)
    if (res.ok) {
      soundEngine.play('gain')
      saveToSlot('auto', state.value)
    }
  }

  function runExam(
    examStrategy: ExamStrategyId,
    minigameBonusPct: number,
    isMajorBoard = false
  ): ExamRecord {
    const record = simulateExam(state.value, examStrategy, minigameBonusPct)
    state.value.examHistory.push(record)
    state.value.money += record.rewardMoney
    if (record.rewardTrust) addTrust(state.value, record.rewardTrust)
    if (record.newSchoolTier) state.value.schoolTier = record.newSchoolTier
    if (isMajorBoard) {
      metaProfile.value = markMinigameCleared('examBoard')
    }
    soundEngine.play('bell')
    state.value.turnLog.unshift(
      `【${record.examTitle}】总分 ${record.totalScore}/${record.fullTotalScore}，年级第 ${record.gradeRank} 名，奖学金 +¥${record.rewardMoney}`
    )
    return record
  }

  function enterExam(): void {
    const turnInfo = currentTurnInfo.value
    if (!turnInfo.examId || examCompletedThisTurn.value) return
    if (activeBlockingModal.value !== null && activeBlockingModal.value !== 'exam') return
    state.value.pendingExamTurn = state.value.turn
    saveToSlot('auto', state.value)
    soundEngine.play('page')
  }

  function finishExamModal(): void {
    const turnInfo = currentTurnInfo.value
    state.value.pendingExamTurn = null
    if (turnInfo.triggersSubjectSelect && !state.value.subjectSelection.locked) {
      state.value.pendingSubjectSelect = true
    } else if (turnInfo.examType === 'gaokao') {
      state.value.pendingEnding = true
    }
    saveToSlot('auto', state.value)
  }

  function submitSubjectSelection(
    primary: PrimaryChoice,
    electives: ElectiveChoice[]
  ): boolean {
    const res = confirmSubjectSelection(state.value, primary, electives)
    if (!res.ok) {
      showToast(res.message)
      return false
    }
    ensureValidSelections()
    saveToSlot('auto', state.value)
    soundEngine.play('levelUp')
    showToast(res.message)
    return true
  }

  function toggleStrategy(cardId: string): void {
    const res = toggleStrategyCard(state.value, cardId)
    soundEngine.play(res.ok ? 'click' : 'fail')
    showToast(res.message)
    if (res.ok) saveToSlot('auto', state.value)
  }

  function likePost(postId: string): void {
    const post = state.value.socialPosts.find((p) => p.id === postId)
    if (!post || post.likedByPlayer) return
    post.likedByPlayer = true
    post.likes += 1
    applyVitals(state.value, { mood: 1 })
    if (state.value.classmates[post.authorId]) {
      const gained = addFavor(state.value, post.authorId, 1)
      showToast(`点赞了 ${post.authorName} 的动态（好感 +${gained}，心情 +1）`)
    } else {
      showToast('已点赞动态（心情 +1）')
    }
    soundEngine.play('click')
    saveToSlot('auto', state.value)
  }

  function commentPost(postId: string): void {
    const post = state.value.socialPosts.find((p) => p.id === postId)
    if (!post || post.commentedByPlayer) return
    post.commentedByPlayer = true
    const replies = getStagePostReplies(currentStage.value)
    const text = replies[(post.turn + post.likes) % replies.length]
    post.comments.push({ author: state.value.playerName, text })
    if (state.value.classmates[post.authorId]) {
      const gained = addFavor(state.value, post.authorId, 1.5)
      showToast(`评论互动成功（${post.authorName}好感 +${gained}）`)
    } else {
      applyVitals(state.value, { mood: 2 })
      showToast('评论成功（心情 +2）')
    }
    soundEngine.play('click')
    saveToSlot('auto', state.value)
  }

  function markMessagesRead(): void {
    state.value.messages.forEach((m) => {
      m.read = true
    })
    saveToSlot('auto', state.value)
  }

  function claimRedPacket(msgId: string): void {
    const msg = state.value.messages.find((m) => m.id === msgId)
    if (!msg || !msg.redPacketAmount || msg.redPacketClaimed) return
    msg.redPacketClaimed = true
    msg.read = true
    state.value.money += msg.redPacketAmount
    applyVitals(state.value, { mood: 6 })
    soundEngine.play('gain')
    showToast(`领取红包 ¥${msg.redPacketAmount}，心情 +6！`)
    saveToSlot('auto', state.value)
  }

  function getItemEffectivePrice(itemId: string, basePrice: number): number {
    if (
      state.value.negotiationLevels?.gearSubsidy &&
      (itemId === 'gear_tablet_pen' || itemId === 'gear_anc_earphone')
    ) {
      return Math.round(basePrice * 0.5)
    }
    return basePrice
  }

  function buyShopItem(itemId: string, giftTargetId?: string): void {
    const item = SHOP_ITEMS.find((i) => i.id === itemId)
    if (!item) return
    if (item.once && state.value.ownedGear.includes(item.id)) {
      showToast('该装备已拥有')
      return
    }
    const price = getItemEffectivePrice(item.id, item.price)
    if (state.value.money < price) {
      showToast(`零花钱不足（需 ¥${price}）`)
      return
    }

    if (item.category === 'gift' && giftTargetId) {
      const def = CLASSMATE_MAP[giftTargetId]
      const cmState = state.value.classmates[giftTargetId]
      if (!def || !cmState) return
      if (cmState.giftedThisTurn) {
        showToast(`本回合已经送过 ${def.name} 礼物了，下回合再来吧。`)
        return
      }
      state.value.money -= price
      cmState.giftedThisTurn = true
      const isFav = def.favoriteGiftIds.includes(item.id)
      const gained = addFavor(state.value, giftTargetId, isFav ? 12 : 7)
      applyVitals(state.value, { mood: 4 })
      soundEngine.play('gain')
      pushFloatingPopup(`${def.name}好感 +${gained}`, 'positive')
      showToast(
        `送给 ${def.name}【${item.name}】${isFav ? '（TA超喜欢！）' : ''}：好感 +${gained}`
      )
      saveToSlot('auto', state.value)
      return
    }

    state.value.money -= price

    if (item.category === 'gear') {
      state.value.ownedGear.push(item.id)
      if (item.id === 'gear_lamp') applyStats(state.value, { grit: 2 })
      if (item.id === 'gear_bluebook') applyStats(state.value, { discipline: 3 })
      if (item.id === 'gear_tablet_pen') {
        state.value.flags.gear_tablet_pen = true
        applyStats(state.value, { tech: 4 })
        if (!state.value.unlockedStrategies.includes('tablet_notes')) {
          state.value.unlockedStrategies.push('tablet_notes')
        }
      }
      if (item.id === 'gear_anc_earphone') applyStats(state.value, { grit: 3 })
      soundEngine.play('levelUp')
      showToast(`购入学习装备【${item.name}】（¥${price}）！`)
      saveToSlot('auto', state.value)
      return
    }

    if (item.category === 'consumable') {
      if (item.id === 'item_ice_tea') {
        applyVitals(state.value, { energy: 12, mood: 16, stress: -10 })
      } else if (item.id === 'item_coffee') {
        applyVitals(state.value, { energy: 24, mood: 4, stress: 4 })
      } else if (item.id === 'item_massage') {
        applyVitals(state.value, { health: 10, stress: -18, energy: 10 })
      }
      soundEngine.play('gain')
      showToast(`使用了【${item.name}】！`)
    }
    saveToSlot('auto', state.value)
  }

  function unlockHonorShopItem(shopId: string): boolean {
    const item = HONOR_SHOP_ITEMS.find((i) => i.id === shopId)
    if (!item) return false
    const meta = getMetaProfile()
    if (meta.unlockedShopIds.includes(shopId)) {
      showToast('已解锁该项目')
      return false
    }
    if (meta.honorPoints < item.cost) {
      showToast(`荣誉点不足（需要 ${item.cost}，当前 ${meta.honorPoints}）`)
      return false
    }
    meta.honorPoints -= item.cost
    meta.unlockedShopIds.push(shopId)
    if (shopId === 'shop_talent_1' || shopId === 'shop_talent_2') {
      meta.talentBonusPoints += 2
    } else if (shopId === 'shop_talent_3' || shopId === 'shop_talent_4') {
      meta.talentBonusPoints += 3
    }
    saveMetaProfile(meta)
    metaProfile.value = meta
    soundEngine.play('levelUp')
    showToast(`时光档案馆解锁【${item.name}】！`)
    return true
  }

  function getVolunteerChoices(): VolunteerOption[] {
    return getEligibleVolunteerOptions(state.value)
  }

  function finalizeVolunteerEnding(option: VolunteerOption): void {
    resolveEnding(state.value, option)
    metaProfile.value = getMetaProfile()
    hallOfFame.value = recordHallOfFame(state.value)
    saveToSlot('auto', state.value)
    soundEngine.play('levelUp')
  }

  return reactive({
    screen,
    state,
    viewMode,
    activeDrawer,
    notebookTab,
    deviceDrawerOpen,
    selectedSubject,
    selectedClassmateId,
    toastMsg,
    perfMode,
    togglePerfMode,
    isMuted,
    toggleSoundMute,
    lastEventOutcome,
    dismissEventOutcome,
    floatingPopups,
    protagonistMood,
    protagonistBubble,
    hallOfFame,
    metaProfile,
    calendar,
    currentTurnInfo,
    currentStage,
    stageLabel,
    schoolName,
    activeSubjects,
    statusEffects,
    totalInflated,
    studyEfficiency,
    maxEnergy,
    turnEnergyRecovery,
    studyRank,
    socialCapacity,
    logicLv,
    eqLv,
    healthLv,
    expLv,
    achTitle,
    nextStudyPressure,
    examCompletedThisTurn,
    ownedBooksCount,
    finishedBooksCount,
    keepsakesCount,
    strategySlotLimit,
    unreadMessagesCount,
    notebookAlertCount,
    countdownText,
    activeBlockingModal,
    pendingEvent,
    availableRouteEvents,
    availableRouteCount,
    openNotebook,
    visitCityLocation,
    getRouteEventFor,
    startRouteChapter,
    toggleFollow,
    openConfession,
    closeConfession,
    submitConfession,
    pickAchIncentive,
    refreshAch,
    pickWorldview,
    buyExplorePerk,
    buyHighSchoolStrategy,
    startNewGame,
    loadGame,
    replaceState,
    runAction,
    actionEnergyCost,
    purchaseBook,
    selectActiveBook,
    talkToParents,
    finishAiMinigame,
    finishNegotiation,
    answerStudyQuiz,
    nextTurn,
    chooseEventOption,
    runExam,
    enterExam,
    finishExamModal,
    submitSubjectSelection,
    toggleStrategy,
    likePost,
    commentPost,
    markMessagesRead,
    claimRedPacket,
    getItemEffectivePrice,
    buyShopItem,
    unlockHonorShopItem,
    getVolunteerChoices,
    finalizeVolunteerEnding
  })
}
