import { CLASSMATES } from '../data/characters'
import { ALL_SUBJECT_IDS, buildCalendar } from '../data/phases'
import { getStageMessagesForTurn } from '../data/socialFeed'
import type {
  ClassmateState,
  FamilyPerkId,
  GameState,
  Gender,
  SubjectId,
  SubjectState
} from '../types/game'
import { getMaxEnergy } from './academicEngine'

export interface NewGameConfig {
  playerName: string
  gender: Gender
  birthYear: 2011 | 2012
  familyPerk: FamilyPerkId
}

export function createInitialState(config: NewGameConfig): GameState {
  const calendar = buildCalendar(config.birthYear)
  const firstTurn = calendar[0]

  const subjects = {} as Record<SubjectId, SubjectState>
  for (const sid of ALL_SUBJECT_IDS) {
    const base =
      sid === 'chinese' || sid === 'math' || sid === 'english' || sid === 'general'
        ? 38
        : sid === 'pe'
          ? 42
          : 30
    subjects[sid] = {
      mastery: base,
      peakMastery: base,
      inflated: 0,
      staleTurns: 0
    }
  }

  const classmates: Record<string, ClassmateState> = {}
  for (const cm of CLASSMATES) {
    classmates[cm.id] = {
      id: cm.id,
      met: cm.firstStage === 'elementary',
      affinity: cm.id === 'lin_zhixia' ? 25 : 5,
      studyTogetherCount: 0,
      routeStage: 0,
      relationMode: 'normal'
    }
  }

  const stats = {
    discipline: 42,
    logic: 40,
    eq: 42,
    grit: 42,
    tech: 38
  }
  const vitals = {
    energy: 100,
    mood: 80,
    stress: 12,
    health: 68
  }
  vitals.energy = getMaxEnergy({ vitals, keepsakes: [] })
  let money = 60
  let schoolTier: GameState['schoolTier'] = 'normal'

  if (config.familyPerk === 'scholar') {
    stats.discipline += 8
    stats.logic += 6
    subjects.chinese.mastery += 3
    subjects.math.mastery += 3
    schoolTier = 'key'
  } else if (config.familyPerk === 'warm') {
    vitals.mood = 92
    vitals.stress = 6
    stats.eq += 8
    stats.grit += 6
    money += 50
  } else if (config.familyPerk === 'tech') {
    stats.tech += 12
    stats.logic += 4
    subjects.general.mastery += 6
    money += 40
  }

  const startMsgs = getStageMessagesForTurn(1, 'elementary').map((m, idx) => ({
    ...m,
    id: `msg_1_${idx}`,
    read: false
  }))

  return {
    version: 1,
    playerName: config.playerName.trim() || '周明轩',
    gender: config.gender,
    birthYear: config.birthYear,
    familyPerk: config.familyPerk,
    turn: 1,
    ap: firstTurn.maxAp,
    maxAp: firstTurn.maxAp,
    schoolTier,
    money,
    competitionPoints: 0,
    motivation: 60,
    vitals,
    stats,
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
    ownedGear: [],
    classmates,
    flags: {},
    triggeredEvents: [],
    pendingEventId: null,
    pendingExamTurn: null,
    pendingSubjectSelect: false,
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
    unlockedAchievements: [],
    aiMinigamesWon: 0,
    totalStudies: 0,
    turnHotSubjects: ['math'],
    lastStudiedSubject: null,
    sameSubjectStreak: 0,
    pendingStudyQuiz: null,
    bookProgress: {},
    activeBookId: null,
    keepsakes: [],
    parentBond: config.familyPerk === 'warm' ? 55 : 46,
    parentTalkedThisTurn: false,
    restedThisTurn: false
  }
}
