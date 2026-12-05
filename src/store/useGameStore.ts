import { computed, reactive, ref } from 'vue'
import { BOOKS } from '../data/booksAndKeepsakes'
import { CLASSMATE_MAP } from '../data/characters'
import { getRomancePartnerId } from '../data/romance'
import {
  getActionSpokenBubble,
  getIdleSpokenBubble,
  getStagePostReplies
} from '../data/dialogues'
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
import {
  computeStatusEffects,
  getDisplayStudyEfficiency,
  getMaxEnergy,
  getTotalInflated,
  getTurnEnergyRecovery,
  simulateExam
} from '../engine/academicEngine'
import {
  getEligibleVolunteerOptions,
  resolveEnding
} from '../engine/endingEngine'
import {
  getHallOfFame,
  loadFromSlot,
  recordHallOfFame,
  saveToSlot
} from '../engine/saveManager'
import { createInitialState, type NewGameConfig } from '../engine/stateFactory'
import {
  ALL_EVENTS,
  advanceTurn,
  applyAiMinigameResult,
  applyStats,
  applyVitals,
  buyBook,
  confirmSubjectSelection,
  getAllAvailableRouteEvents,
  getAvailableRouteEvent,
  getEffectiveActionEnergyCost,
  performAction,
  performParentInteraction,
  resolveEventChoice,
  resolveStudyQuiz,
  toggleStrategyCard
} from '../engine/turnEngine'
import type {
  ElectiveChoice,
  EventChoice,
  ExamRecord,
  ExamStrategyId,
  GameState,
  HallOfFameEntry,
  ParentTopicId,
  PrimaryChoice,
  SubjectId,
  VolunteerOption
} from '../types/game'

export type DrawerName =
  | null
  | 'strategy'
  | 'classmates'
  | 'shop'
  | 'saveload'
  | 'scoreHistory'
  | 'aiMinigame'
  | 'bookshelf'
  | 'parents'

const screen = ref<'title' | 'playing'>('title')
const state = ref<GameState>(
  createInitialState({
    playerName: '周明轩',
    gender: 'boy',
    birthYear: 2012,
    familyPerk: 'scholar'
  })
)

const activeDrawer = ref<DrawerName>(null)
const deviceDrawerOpen = ref(false)
const selectedSubject = ref<SubjectId>('math')
const selectedClassmateId = ref<string>('lin_zhixia')
const toastMsg = ref<string | null>(null)
const hallOfFame = ref<HallOfFameEntry[]>(getHallOfFame())
const perfMode = ref<'smooth' | 'standard'>(
  (() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('sa2030_perf_mode')
          : null
      return saved === 'standard' ? 'standard' : 'smooth'
    } catch {
      return 'smooth'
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
      ? '已切换为流畅版（关闭模糊与多余动效）'
      : '已切换为标准动效'
  )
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
  }, 1800)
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

  // 严格非重叠模态优先级：选科 > 考试 > 剧情 > 结局
  const activeBlockingModal = computed<
    'subjectSelect' | 'exam' | 'event' | 'ending' | null
  >(() => {
    if (state.value.pendingSubjectSelect) return 'subjectSelect'
    if (state.value.pendingExamTurn !== null) return 'exam'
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

  const protagonistMood = computed<'normal' | 'happy' | 'tired' | 'determined'>(() => {
    if (state.value.vitals.energy < 28 || state.value.vitals.stress >= 72) {
      return 'tired'
    }
    if (state.value.vitals.mood >= 78 && state.value.vitals.stress <= 40) {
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
    activeDrawer.value = null
    deviceDrawerOpen.value = false
    customBubble.value = ''
    screen.value = 'playing'
    ensureValidSelections()
    saveToSlot('auto', state.value)
    showToast(`欢迎开启 ${state.value.birthYear} 届学生时代！`)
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
    customBubble.value = ''
    screen.value = 'playing'
    ensureValidSelections()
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

  function runAction(actionId: string): void {
    if (actionId === 'talk_parents') {
      activeDrawer.value = 'parents'
      return
    }
    if (actionId === 'read_book') {
      const progress = state.value.bookProgress ?? {}
      const hasUnfinished = BOOKS.some(
        (b) => progress[b.id] !== undefined && progress[b.id] < b.totalChapters
      )
      if (!hasUnfinished) {
        activeDrawer.value = 'bookshelf'
        showToast('书架暂无在读书籍，先去书店挑本好书吧！')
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
      showToast(res.message)
      return
    }
    if (res.launchesMinigame === 'ai_debug') {
      activeDrawer.value = 'aiMinigame'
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
    const isRelax = [
      'sport_play',
      'sleep_recover',
      'citywalk_anime',
      'club_activity',
      'read_book'
    ].includes(actionId)
    const isEarn = actionId === 'chores_errand'
    if (actionId === 'read_book') {
      pushFloatingPopup('阅读收获 +三维', 'positive')
    } else if (isRelax) {
      pushFloatingPopup('身心舒畅 +状态', 'positive')
    } else if (isEarn) {
      pushFloatingPopup('零花钱到账！', 'positive')
    } else if (res.message.includes('水分')) {
      pushFloatingPopup('效率提升 (注意水分)', 'neutral')
    } else {
      pushFloatingPopup('掌握度 UP!', 'positive')
    }
    showToast(res.message)
  }

  function purchaseBook(bookId: string): void {
    const res = buyBook(state.value, bookId)
    showToast(res.message)
    if (res.ok) {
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
      pushFloatingPopup('亲子默契 +', 'positive')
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
    saveToSlot('auto', state.value)
    return msg
  }

  function answerStudyQuiz(selectedIndex: number | null): void {
    const res = resolveStudyQuiz(state.value, selectedIndex)
    if (res.message) {
      if (selectedIndex !== null) {
        pushFloatingPopup(
          res.correct ? '思路贯通 +掌握度' : '考点补漏 +1.0',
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
    pushFloatingPopup(`第 ${state.value.turn} 回合 · ${currentTurnInfo.value.periodLabel}`, 'neutral')
    saveToSlot('auto', state.value)
  }

  function chooseEventOption(choice: EventChoice): void {
    if (!pendingEvent.value) return
    resolveEventChoice(state.value, pendingEvent.value, choice)
    saveToSlot('auto', state.value)
  }

  function getRouteEventFor(classmateId: string) {
    return getAvailableRouteEvent(state.value, classmateId)
  }

  function startRouteChapter(classmateId: string): void {
    if (activeBlockingModal.value) return
    const ev = getAvailableRouteEvent(state.value, classmateId)
    if (!ev) return
    activeDrawer.value = null
    state.value.pendingEventId = ev.id
  }

  function runExam(
    examStrategy: ExamStrategyId,
    minigameBonusPct: number
  ): ExamRecord {
    const record = simulateExam(state.value, examStrategy, minigameBonusPct)
    state.value.examHistory.push(record)
    state.value.money += record.rewardMoney
    if (record.newSchoolTier) {
      state.value.schoolTier = record.newSchoolTier
    }
    state.value.turnLog.unshift(
      `【${record.examTitle}】总分 ${record.totalScore}/${record.fullTotalScore}，年级第 ${record.gradeRank} 名，获得奖励 ¥${record.rewardMoney}`
    )
    return record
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
    showToast(res.message)
    return true
  }

  function toggleStrategy(cardId: string): void {
    const res = toggleStrategyCard(state.value, cardId)
    showToast(res.message)
  }

  function likePost(postId: string): void {
    const post = state.value.socialPosts.find((p) => p.id === postId)
    if (!post || post.likedByPlayer) return
    post.likedByPlayer = true
    post.likes += 1
    applyVitals(state.value, { mood: 2 })
    if (state.value.classmates[post.authorId]) {
      const cm = state.value.classmates[post.authorId]
      cm.affinity = Math.min(100, cm.affinity + 2)
      showToast(`点赞了 ${post.authorName} 的动态（好感 +2，心情 +2）`)
    } else {
      showToast('已点赞动态（心情 +2）')
    }
  }

  function commentPost(postId: string): void {
    const post = state.value.socialPosts.find((p) => p.id === postId)
    if (!post || post.commentedByPlayer) return
    post.commentedByPlayer = true
    const replies = getStagePostReplies(currentStage.value)
    const text = replies[(post.turn + post.likes) % replies.length]
    post.comments.push({ author: state.value.playerName, text })
    if (state.value.classmates[post.authorId]) {
      const cm = state.value.classmates[post.authorId]
      cm.affinity = Math.min(100, cm.affinity + 3)
      showToast(`评论互动成功（${post.authorName}好感 +3）`)
    } else {
      applyVitals(state.value, { mood: 2 })
      showToast('评论成功（心情 +2）')
    }
  }

  function markMessagesRead(): void {
    state.value.messages.forEach((m) => {
      m.read = true
    })
  }

  function claimRedPacket(msgId: string): void {
    const msg = state.value.messages.find((m) => m.id === msgId)
    if (!msg || !msg.redPacketAmount || msg.redPacketClaimed) return
    msg.redPacketClaimed = true
    msg.read = true
    state.value.money += msg.redPacketAmount
    applyVitals(state.value, { mood: 6 })
    showToast(`领取红包 ¥${msg.redPacketAmount}，心情 +6！`)
  }

  function buyShopItem(itemId: string, giftTargetId?: string): void {
    const item = SHOP_ITEMS.find((i) => i.id === itemId)
    if (!item) return
    if (item.once && state.value.ownedGear.includes(item.id)) {
      showToast('该装备已拥有')
      return
    }
    if (state.value.money < item.price) {
      showToast(`零花钱不足（需 ¥${item.price}）`)
      return
    }
    state.value.money -= item.price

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
      showToast(`购入学习装备【${item.name}】！`)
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
      showToast(`使用了【${item.name}】！`)
      return
    }

    if (item.category === 'gift' && giftTargetId) {
      const def = CLASSMATE_MAP[giftTargetId]
      const cmState = state.value.classmates[giftTargetId]
      if (!def || !cmState) return
      const isFav = def.favoriteGiftIds.includes(item.id)
      const gain = isFav ? 14 : 9
      cmState.affinity = Math.min(100, cmState.affinity + gain)
      applyVitals(state.value, { mood: 5 })
      showToast(
        `送给 ${def.name}【${item.name}】${isFav ? '（TA超喜欢！）' : ''}：好感 +${gain}`
      )
    }
  }

  function getVolunteerChoices(): VolunteerOption[] {
    return getEligibleVolunteerOptions(state.value)
  }

  function finalizeVolunteerEnding(option: VolunteerOption): void {
    resolveEnding(state.value, option)
    hallOfFame.value = recordHallOfFame(state.value)
    saveToSlot('auto', state.value)
  }

  return reactive({
    screen,
    state,
    activeDrawer,
    deviceDrawerOpen,
    selectedSubject,
    selectedClassmateId,
    toastMsg,
    perfMode,
    togglePerfMode,
    floatingPopups,
    protagonistMood,
    protagonistBubble,
    hallOfFame,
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
    ownedBooksCount,
    finishedBooksCount,
    keepsakesCount,
    strategySlotLimit,
    unreadMessagesCount,
    countdownText,
    activeBlockingModal,
    pendingEvent,
    availableRouteEvents,
    availableRouteCount,
    getRouteEventFor,
    startRouteChapter,
    startNewGame,
    loadGame,
    replaceState,
    runAction,
    actionEnergyCost,
    purchaseBook,
    selectActiveBook,
    talkToParents,
    finishAiMinigame,
    answerStudyQuiz,
    nextTurn,
    chooseEventOption,
    runExam,
    finishExamModal,
    submitSubjectSelection,
    toggleStrategy,
    likePost,
    commentPost,
    markMessagesRead,
    claimRedPacket,
    buyShopItem,
    getVolunteerChoices,
    finalizeVolunteerEnding
  })
}
