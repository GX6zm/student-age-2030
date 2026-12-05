export type StageId = 'elementary' | 'middle' | 'high'

export type Gender = 'boy' | 'girl'

export type FamilyPerkId = 'scholar' | 'warm' | 'tech'

export type SubjectId =
  | 'chinese'
  | 'math'
  | 'english'
  | 'general'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'politics'
  | 'history'
  | 'geography'
  | 'pe'

export type PrimaryChoice = 'physics' | 'history'
export type ElectiveChoice = 'chemistry' | 'biology' | 'politics' | 'geography'

export type SchoolTier = 'top' | 'key' | 'normal' | 'underdog'

export type ExamStrategyId = 'steady' | 'ambitious' | 'careful'

export type ExamType =
  | 'regular'
  | 'placement'
  | 'bioGeo'
  | 'zhongkao'
  | 'mock'
  | 'gaokao'

export interface SubjectMeta {
  id: SubjectId
  name: string
  shortName: string
  color: string
  fullScoreElementary: number
  fullScoreMiddle: number
  fullScoreHigh: number
  isScaledElective: boolean
  competitionDifficulty: number // 1.0 = normal, >1.0 = steeper scaling curve
}

export interface SubjectState {
  mastery: number // 0..100 real mastery
  peakMastery: number
  inflated: number // 0..45 false mastery from AI copy-paste traps
  staleTurns: number
}

export interface PersonalityStats {
  discipline: number // 自律
  logic: number // 思维
  eq: number // 情商
  grit: number // 抗压/韧性
  tech: number // 信息素养
}

export interface Vitals {
  energy: number // 精力 0..100
  mood: number // 心情 0..100
  stress: number // 压力 0..100
  health: number // 体魄 0..100
}

export interface StatusEffect {
  id: string
  name: string
  type: 'buff' | 'debuff' | 'warn'
  desc: string
  effMod: number // multiplier delta e.g. +0.15 or -0.2
  examMod: number // multiplier delta e.g. +0.03 or -0.06
}

export interface TurnInfo {
  turn: number // 1..78
  stage: StageId
  year: number
  gradeLabel: string
  periodLabel: string
  isHoliday: boolean
  maxAp: number
  examId?: string
  examTitle?: string
  examType?: ExamType
  triggersSubjectSelect?: boolean
}

export type StrategyArchetype = 'solid' | 'digital' | 'ai' | 'sprint' | 'social'

export interface StrategyCard {
  id: string
  name: string
  archetype: StrategyArchetype
  minStage: StageId
  tagline: string
  effectSummary: string
  conflictsWith?: string[]
  requiresFlag?: string
  requiresAnyAffinity?: number
  highlight?: 'warning' | 'ai' | 'core'
}

export type ActionCategory = 'study' | 'relax' | 'social'

export interface ActionDef {
  id: string
  name: string
  category: ActionCategory
  minStage?: StageId
  maxStage?: StageId
  energyCost: number
  apCost?: number
  moneyCost?: number
  needsSubject?: boolean
  needsClassmate?: boolean
  launchesMinigame?: 'ai_debug'
  desc: string
  effectHint: string
}

export interface AvatarAppearance {
  hairColor: string
  accentColor: string
  hairStyle: 'short' | 'bob' | 'ponytail' | 'layered'
  glasses?: boolean
  headband?: boolean
}

export interface ClassmateDef {
  id: string
  name: string
  roleTag: string
  firstStage: StageId
  specialtySubjects: SubjectId[]
  bioByStage: Record<StageId, string>
  partnerPerkDesc: string
  favoriteGiftIds: string[]
  appearance: AvatarAppearance
}

export type RelationMode = 'normal' | 'bestie' | 'romance'

export interface ClassmateState {
  id: string
  met: boolean
  affinity: number // 0..100
  studyTogetherCount: number
  routeStage?: number // 0..5 personal route progress
  relationMode?: RelationMode
  intimacy?: number // 恋爱线亲密度 0..100（仅心动同行时有效）
  lastDateTurn?: number
}

export interface ConditionSpec {
  stage?: StageId
  stages?: StageId[]
  minTurn?: number
  maxTurn?: number
  exactTurn?: number
  minStat?: Partial<PersonalityStats>
  minAffinity?: Record<string, number>
  hasFlag?: string
  notFlag?: string
  minStress?: number
  minInflated?: number
  minMoney?: number
  schoolTier?: SchoolTier
}

export interface DialogueLine {
  speakerId: string | 'player' | 'narrator'
  speakerName: string
  mood?: 'normal' | 'happy' | 'tired' | 'shock' | 'determined'
  text: string
}

export interface EventEffects {
  mastery?: Partial<Record<SubjectId, number>>
  allActiveMastery?: number
  inflated?: number
  vitals?: Partial<Vitals>
  stats?: Partial<PersonalityStats>
  money?: number
  affinity?: Record<string, number>
  competitionPoints?: number
  setFlag?: string
  clearFlag?: string
  unlockStrategyId?: string
  grantKeepsake?: string
  parentBond?: number
  setRouteStage?: {
    classmateId: string
    stage: number
  }
  setRelationMode?: {
    classmateId: string
    mode: RelationMode
  }
  groupMessage?: {
    sender: string
    channel: 'family' | 'class' | 'dm'
    content: string
    redPacketAmount?: number
  }
  socialPost?: {
    authorId: string
    authorName: string
    channel: 'watch' | 'moments' | 'wall'
    content: string
    tag?: string
  }
}

export interface EventChoice {
  id: string
  label: string
  hint?: string
  condition?: ConditionSpec
  resultText: string
  effects: EventEffects
}

export interface EventDef {
  id: string
  title: string
  stage: StageId
  sceneTag: string
  once: boolean
  priority?: number
  condition?: ConditionSpec
  routeCharacterId?: string
  routeChapter?: number
  unlockHint?: string
  speakerId: string
  lines: DialogueLine[]
  choices: EventChoice[]
}

export interface SocialPost {
  id: string
  turn: number
  stage: StageId
  authorId: string
  authorName: string
  channel: 'watch' | 'moments' | 'wall'
  tag: string
  content: string
  likes: number
  likedByPlayer: boolean
  commentedByPlayer: boolean
  comments: Array<{ author: string; text: string }>
}

export interface GroupMessage {
  id: string
  turn: number
  sender: string
  channel: 'family' | 'class' | 'dm'
  content: string
  read: boolean
  redPacketAmount?: number
  redPacketClaimed?: boolean
}

export interface ShopItem {
  id: string
  name: string
  category: 'gear' | 'consumable' | 'gift'
  price: number
  minStage: StageId
  desc: string
  effectHint: string
  once?: boolean
  unlocksStrategyId?: string
}

export interface ExamSubjectScore {
  subjectId: SubjectId
  name: string
  rawScore: number
  scaledScore: number
  fullScore: number
  masteryAtExam: number
  inflatedPenalty: number
}

export interface ExamRecord {
  examId: string
  examTitle: string
  examType: ExamType
  turn: number
  year: number
  stage: StageId
  strategyUsed: ExamStrategyId
  minigameBonusPct: number
  subjectScores: ExamSubjectScore[]
  totalScore: number
  fullTotalScore: number
  gradeRank: number // 1..600
  rankDelta: number | null // negative = improved (e.g. -15 means up 15 places)
  percentile: number
  weakestSubject: SubjectId
  comment: string
  rewardMoney: number
  newSchoolTier?: SchoolTier
}

export interface AiSpotErrorItem {
  id: string
  subject: SubjectId
  subjectName: string
  stage: 'middle' | 'high'
  question: string
  steps: string[]
  flawedIndex: number
  explanation: string
}

export interface ExamQuizItem {
  id: string
  stage: StageId
  subject: SubjectId
  subjectName: string
  question: string
  options: string[]
  answerIndex: number
  hint: string
}

export interface VolunteerOption {
  id: string
  universityTierId: string
  universityName: string
  majorGroupId: string
  majorName: string
  minScore: number
  admissionTag: '冲刺' | '稳妥' | '保底'
  requirementsDesc: string
  careerEndingId: string
}

export interface ClassmateEndingUpdate {
  id: string
  name: string
  roleTag: string
  met: boolean
  affinity: number
  routeStage: number
  relationMode: RelationMode
  intimacy?: number
  summary: string
}

export interface EndingResult {
  universityName: string
  majorName: string
  careerTitle: string
  careerSummary: string
  classmateEpilogue: string
  bestClassmateName: string | null
  bestClassmateId?: string | null
  bestRelationMode?: RelationMode
  classmateUpdates?: ClassmateEndingUpdate[]
  finalScore: number
  peakRank: number
  achievements: string[]
}

export interface SaveSlotMeta {
  slotId: string
  savedAt: string
  playerName: string
  gradeLabel: string
  year: number
  turn: number
  schoolTier: SchoolTier
  latestExamSummary: string
}

export interface HallOfFameEntry {
  id: string
  finishedAt: string
  playerName: string
  birthYear: 2011 | 2012
  finalScore: number
  universityName: string
  majorName: string
  careerTitle: string
  achievementsCount: number
}

export interface SubjectSelection {
  locked: boolean
  primary: PrimaryChoice | null
  electives: ElectiveChoice[]
}

export interface BookDef {
  id: string
  title: string
  author: string
  minStage: StageId
  price: number
  totalChapters: number
  desc: string
  perReadHint: string
  finishHint: string
  perReadEffects: {
    logic?: number
    eq?: number
    health?: number
    grit?: number
    tech?: number
    discipline?: number
    stress?: number
    mood?: number
    subject?: { id: SubjectId; amount: number }
  }
  finishEffects: {
    logic?: number
    eq?: number
    health?: number
    grit?: number
    tech?: number
    discipline?: number
    mood?: number
    subject?: { id: SubjectId; amount: number }
    grantKeepsake?: string
  }
}

export interface KeepsakeDef {
  id: string
  name: string
  source: string
  desc: string
  perkHint: string
  icon: string
}

export type ParentTopicId = 'chat' | 'report' | 'allowance' | 'family_day'

export interface GameState {
  version: number
  playerName: string
  gender: Gender
  birthYear: 2011 | 2012
  familyPerk: FamilyPerkId
  turn: number // 1..78
  ap: number
  maxAp: number
  schoolTier: SchoolTier
  money: number
  competitionPoints: number
  motivation?: number // 学习动力 0..100，学习消耗，休息/娱乐/假期回复
  vitals: Vitals
  stats: PersonalityStats
  subjects: Record<SubjectId, SubjectState>
  subjectSelection: SubjectSelection
  unlockedStrategies: string[]
  equippedStrategies: string[]
  ownedGear: string[]
  classmates: Record<string, ClassmateState>
  flags: Record<string, boolean>
  triggeredEvents: string[]
  pendingEventId: string | null
  pendingExamTurn: number | null
  pendingSubjectSelect: boolean
  pendingEnding: boolean
  endingResult: EndingResult | null
  examHistory: ExamRecord[]
  socialPosts: SocialPost[]
  messages: GroupMessage[]
  turnLog: string[]
  unlockedAchievements: string[]
  aiMinigamesWon: number
  totalStudies: number
  turnHotSubjects?: SubjectId[]
  lastStudiedSubject?: SubjectId | null
  sameSubjectStreak?: number
  pendingStudyQuiz?: {
    subjectId: SubjectId
    quizId: string
    bonusGain: number
  } | null
  bookProgress?: Record<string, number>
  activeBookId?: string | null
  keepsakes?: string[]
  parentBond?: number
  parentTalkedThisTurn?: boolean
  restedThisTurn?: boolean
  dateThisTurn?: boolean
}

export type ExamTileKind =
  | 'start'
  | 'subject'
  | 'insight'
  | 'trap'
  | 'crown'
  | 'review'
  | 'bell'

export interface ExamBoardTile {
  index: number
  row: number
  col: number
  kind: ExamTileKind
  subjectId?: SubjectId
  label: string
  points: number
  revealed: boolean
  markedSafe?: boolean
  markedTrap?: boolean
  cleared?: boolean
}

export interface ExamBoardState {
  rows: number
  cols: number
  tiles: ExamBoardTile[]
  stepsLeft: number
  maxSteps: number
  score: number
  targetScore: number
  combo: number
  lastSubjectId: SubjectId | null
  nextDouble: boolean
  peekCharges: number
  finished: boolean
  activeCrownTileIndex: number | null
  log: string[]
}
