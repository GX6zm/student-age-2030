import { CLASSMATES } from '../data/characters'
import { ALL_SUBJECT_IDS, buildCalendar } from '../data/phases'
import { getStageMessagesForTurn } from '../data/socialFeed'
import type {
  ClassmateState,
  DifficultyId,
  FamilyPerkId,
  GameState,
  Gender,
  LocationId,
  PersonalityAxes,
  PersonalityMechanismId,
  SubjectId,
  SubjectState,
  TalentId
} from '../types/game'
import { syncSubjectMasteryFromProgress } from './academicEngine'
import { getMetaProfile } from './saveManager'
import { getEnergyRecoveryCap } from './studentAgeEngine'

export interface NewGameConfig {
  playerName: string
  gender?: Gender
  birthYear: 2011 | 2012
  familyPerk: FamilyPerkId
  difficulty?: DifficultyId
  personalityAxes?: PersonalityAxes
  talents?: Partial<Record<TalentId, number>>
}

const DEFAULT_TALENTS: Record<TalentId, number> = {
  init_logic: 3,
  init_eq: 3,
  init_health: 3,
  read_speed: 2,
  energy_rec: 2,
  turn_motivation: 2,
  turn_money: 2,
  turn_exp: 1,
  turn_trust: 1,
  turn_mood: 1
}

const DEFAULT_AXES: PersonalityAxes = {
  social: 'extrovert',
  mindset: 'open',
  judgment: 'rational',
  drive: 'driven'
}

export function resolveMechanismFromAxes(axes: PersonalityAxes): PersonalityMechanismId {
  if (axes.judgment === 'emotional' && axes.drive === 'chill') return 'diary'
  if (axes.social === 'extrovert' && axes.mindset === 'open') return 'social_circle'
  if (axes.social === 'extrovert') return 'mood_shift'
  return 'motto'
}

export function createInitialState(config: NewGameConfig): GameState {
  const calendar = buildCalendar(config.birthYear)
  const firstTurn = calendar[0]
  const meta = getMetaProfile()
  const difficulty: DifficultyId = config.difficulty ?? 'normal'
  const gender: Gender = config.gender ?? 'boy'
  const axes: PersonalityAxes = config.personalityAxes ?? { ...DEFAULT_AXES }
  const talents: Record<TalentId, number> = {
    ...DEFAULT_TALENTS,
    ...(config.talents ?? {})
  }

  const subjects = {} as Record<SubjectId, SubjectState>
  for (const sid of ALL_SUBJECT_IDS) {
    const startProg =
      sid === 'chinese' || sid === 'math' || sid === 'english' || sid === 'general'
        ? 1.2
        : sid === 'pe'
          ? 2.0
          : 1.0
    subjects[sid] = {
      mastery: 39,
      peakMastery: 39,
      progress: startProg,
      reviewBonus: 0,
      inflated: 0,
      staleTurns: 0
    }
  }

  const classmates: Record<string, ClassmateState> = {}
  const classmateLocations: Record<string, LocationId> = {}
  for (const cm of CLASSMATES) {
    const isElem = cm.firstStage === 'elementary'
    classmates[cm.id] = {
      id: cm.id,
      met: isElem,
      affinity: cm.id === 'lin_zhixia' ? 18 : 0,
      followed: cm.id === 'lin_zhixia',
      studyTogetherCount: 0,
      routeStage: 0,
      relationMode: 'normal',
      intimacy: 0,
      socialCountThisTurn: 0,
      giftedThisTurn: false,
      vindicateStoryBonus: 0,
      compatibility: cm.gender === 'female' ? 62 : 58,
      unlockedCgs: []
    }
    classmateLocations[cm.id] = cm.homeLocations[0] ?? 'classroom'
  }

  // 对齐《学生时代》开局三维起点：6 + 天赋(0..5)*4 + 家庭加成 (~10..26)
  const stats = {
    discipline: 42,
    logic: 6 + talents.init_logic * 4,
    eq: 6 + talents.init_eq * 4,
    grit: 42,
    tech: 38
  }
  const vitals = {
    energy: 100,
    mood: 45 + Math.round(talents.turn_mood * 4),
    stress: 10,
    health: 6 + talents.init_health * 4
  }
  vitals.energy = getEnergyRecoveryCap({ vitals, keepsakes: [] })

  let money = 60 + (meta.unlockedShopIds.includes('shop_pocket_money') ? 120 : 0)
  let schoolTier: GameState['schoolTier'] = 'normal'
  let motivation = 45
  let trust = 12
  let enthusiasm = 16

  if (config.familyPerk === 'scholar') {
    stats.discipline += 8
    stats.logic += 6
    subjects.chinese.progress += 0.6
    subjects.math.progress += 0.6
    schoolTier = 'key'
  } else if (config.familyPerk === 'warm') {
    vitals.mood += 15
    vitals.stress = 5
    stats.eq += 6
    stats.grit += 6
    trust += 6
    enthusiasm += 4
    money += 50
  } else if (config.familyPerk === 'tech') {
    stats.tech += 12
    stats.logic += 4
    subjects.general.progress += 1.0
    motivation += 6
    money += 40
  }

  const startMsgs = getStageMessagesForTurn(1, 'elementary').map((m, idx) => ({
    ...m,
    id: `msg_1_${idx}`,
    read: false
  }))

  const state: GameState = {
    version: 2,
    playerName: config.playerName.trim() || '林致远',
    gender,
    birthYear: config.birthYear,
    difficulty,
    familyPerk: config.familyPerk,
    talents,
    personalityAxes: axes,
    personalityMechanism: resolveMechanismFromAxes(axes),
    activeMoodMode: 'happy',
    mottoLevel: 0,
    mechanismUsedThisTurn: false,
    worldview: null,
    worldviewLevel: 0,
    turn: 1,
    ap: firstTurn.maxAp,
    maxAp: firstTurn.maxAp,
    schoolTier,
    currentLocation: 'classroom',
    classmateLocations,
    encounteredThisTurn: [],
    money,
    competitionPoints: 0,
    motivation,
    enthusiasm,
    trust,
    experience: 0,
    achievement: 0,
    strategyPoints: 0,
    explorePoints: 0,
    studyPressure: 0,
    studyCountThisTurn: 0,
    jobCountThisTurn: 0,
    homeworkDoneThisTurn: false,
    undoHomeworkStreak: 0,
    reviewCharges: 1,
    vitals,
    stats,
    tendencies: {
      upright: 10,
      rebel: 10,
      greed: 10,
      tact: 10,
      calm: 10,
      brave: 10
    },
    subjects,
    subjectSelection: {
      locked: false,
      primary: null,
      electives: []
    },
    unlockedStrategies: [
      'mistake_book',
      'morning_read',
      'regular_sleep',
      'study_buddy'
    ],
    equippedStrategies: ['mistake_book', 'regular_sleep'],
    methodologies: [],
    values: [],
    achIncentives: [],
    pendingAchChoices: null,
    pendingWorldviewPick: false,
    limitBreakStat: null,
    explorePerks: [],
    highSchoolStrategies: [],
    meditationCount: 0,
    attrMilestonesClaimed: { logic: 0, eq: 0, health: 0 },
    achRankClaimed: 0,
    ownedGear: [],
    classmates,
    flags: {},
    triggeredEvents: [],
    pendingEventId: null,
    pendingExamTurn: null,
    pendingSubjectSelect: false,
    pendingConfessionId: null,
    pendingNegotiationId: null,
    pendingEnding: false,
    endingResult: null,
    examHistory: [],
    socialPosts: [
      {
        id: 'post_init_1',
        turn: 1,
        stage: 'elementary',
        authorId: 'lin_zhixia',
        authorName: '林知夏',
        channel: 'watch',
        tag: '开学第一天',
        content: `新学期开始啦！@${config.playerName.trim() || '同学'} 一会儿放学门口集合，咱俩比比谁先走满五千步！`,
        likes: 3,
        likedByPlayer: false,
        commentedByPlayer: false,
        comments: []
      }
    ],
    messages: startMsgs,
    turnLog: [
      `${firstTurn.year}年9月，你背上新书包开启了小学生涯。未来 78 个回合，从电话手表到 2030 高考，故事正式出发！`
    ],
    turnBrief: [
      `第 1 回合开启：请通过城市地图前往不同城区，均衡锤炼三维并经营校园羁绊。`
    ],
    unlockedAchievements: [],
    aiMinigamesWon: 0,
    totalStudies: 0,
    turnHotSubjects: ['math'],
    lastStudiedSubject: null,
    sameSubjectStreak: 0,
    pendingStudyQuiz: null,
    readSpeed: 10 + talents.read_speed * 3,
    bookProgress: {},
    bookPagesProgress: {},
    activeBookId: null,
    keepsakes: [],
    parentBond: config.familyPerk === 'warm' ? 55 : 46,
    parentTalkedThisTurn: false,
    restedThisTurn: false,
    dateThisTurn: false,
    negotiationLevels: {
      allowance: 0,
      sleep: 0,
      praise: 0,
      gearSubsidy: false
    },
    negotiationLoseStreak: 0,
    clubProject: null
  }

  syncSubjectMasteryFromProgress(state)
  return state
}
