export type StageId = 'elementary' | 'middle' | 'high'

export type Gender = 'boy' | 'girl'

export type DifficultyId = 'story' | 'normal' | 'hardcore'

export type FamilyPerkId = 'scholar' | 'warm' | 'tech'

export type LocationId =
  | 'classroom'
  | 'library'
  | 'playground'
  | 'club'
  | 'street'
  | 'home'

export type CoreAttrId = 'logic' | 'eq' | 'health'

export type TalentId =
  | 'init_logic'
  | 'init_eq'
  | 'init_health'
  | 'read_speed'
  | 'energy_rec'
  | 'turn_motivation'
  | 'turn_money'
  | 'turn_exp'
  | 'turn_trust'
  | 'turn_mood'

export interface PersonalityAxes {
  social: 'extrovert' | 'introvert'
  mindset: 'open' | 'pragmatic'
  judgment: 'emotional' | 'rational'
  drive: 'chill' | 'driven'
}

export type PersonalityMechanismId = 'diary' | 'social_circle' | 'mood_shift' | 'motto'

export type MoodModeId = 'happy' | 'sad' | 'angry' | 'focus'

export type WorldviewId = 'progress' | 'companion' | 'responsibility' | 'free'

export type RelationTierId =
  | 'stranger'
  | 'friend'
  | 'buddy'
  | 'close'
  | 'bestie'
  | 'soulmate'
  | 'lover'

export interface CharacterTendencies {
  upright: number // 正直 0..999
  rebel: number // 叛逆 0..999
  greed: number // 贪婪 0..999
  tact: number // 圆滑 0..999
  calm: number // 冷静 0..999
  brave: number // 勇敢 0..999
}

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
  mastery: number // 0..100 estimated score percentage (synced from dual-branch log10 curve)
  peakMastery: number
  progress: number // cumulative knowledge points
  reviewBonus: number // bonus XP from reviews
  inflated: number // 0..45 false mastery from AI copy-paste traps
  staleTurns: number
}

export interface PersonalityStats {
  discipline: number // 自律
  logic: number // 智力 (0..1600 in StudentAge system)
  eq: number // 情商 (0..1600 in StudentAge system)
  grit: number // 抗压/韧性
  tech: number // 信息素养
}

export interface Vitals {
  energy: number // 精力 0..maxEnergy
  mood: number // 心情 0..999 (unlimited upper bound, decays 5%/turn + studyPressure)
  stress: number // 压力 0..100
  health: number // 体魄 (0..1600 in StudentAge system)
}

export interface StatusEffect {
  id: string
  name: string
  type: 'buff' | 'debuff' | 'warn'
  desc: string
  effMod: number
  examMod: number
}

export interface TurnInfo {
  turn: number // 1..78
  stage: StageId
  year: number
  gradeLabel: string
  periodLabel: string
  isHoliday: boolean
  isWinterHoliday?: boolean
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
  location: LocationId
  minStage?: StageId
  maxStage?: StageId
  energyCost: number
  motivationCost?: number
  trustCost?: number
  apCost?: number
  moneyCost?: number
  needsSubject?: boolean
  needsClassmate?: boolean
  launchesMinigame?: 'ai_debug' | 'negotiate'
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

export interface HeroineCgSlot {
  id: string
  title: string
  stage: StageId
  imagePath?: string
  unlockHint: string
}

export interface ClassmateDef {
  id: string
  name: string
  gender: 'female' | 'male'
  canRomance: boolean
  isPlaceholder?: boolean
  roleTag: string
  firstStage: StageId
  specialtySubjects: SubjectId[]
  homeLocations: LocationId[]
  vindicateAttr: CoreAttrId
  vindicateA0: number
  vindicateF0: number
  bioByStage: Record<StageId, string>
  partnerPerkDesc: string
  favoriteGiftIds: string[]
  appearance: AvatarAppearance
  cgSlots?: HeroineCgSlot[]
}

export type RelationMode = 'normal' | 'bestie' | 'romance'

export interface ClassmateState {
  id: string
  met: boolean
  affinity: number // 0..450 好感度 (0熟人/30朋友/80好友/150密友/250挚友/400至交)
  followed?: boolean
  studyTogetherCount: number
  routeStage?: number // 0..5 personal route progress
  relationMode?: RelationMode
  intimacy?: number // 恋爱线亲密度 0..520
  socialCountThisTurn?: number
  giftedThisTurn?: boolean
  vindicateStoryBonus?: number // 0..0.35
  compatibility?: number // 相性 0..100
  lastDateTurn?: number
  unlockedCgs?: string[]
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
  speakerId: string | 'player' | 'narrator' | 'mom' | 'dad' | 'teacher'
  speakerName: string
  mood?: 'normal' | 'happy' | 'tired' | 'shock' | 'determined'
  text: string
  /**
   * 这一幕的分场标签（可选）。一章切成 3–6 场时，在每场第一句上标注，
   * 界面上方的场景标签会随台词切换；缺省时沿用 EventDef.sceneTag。
   */
  scene?: string
}

export interface EventEffects {
  mastery?: Partial<Record<SubjectId, number>>
  allActiveMastery?: number
  inflated?: number
  vitals?: Partial<Vitals>
  stats?: Partial<PersonalityStats>
  tendencies?: Partial<CharacterTendencies>
  money?: number
  enthusiasm?: number
  motivation?: number
  trust?: number
  experience?: number
  achievement?: number
  strategyPoints?: number
  explorePoints?: number
  competitionPoints?: number
  affinity?: Record<string, number>
  vindicateStoryBonus?: Record<string, number>
  setFlag?: string
  clearFlag?: string
  unlockStrategyId?: string
  grantKeepsake?: string
  parentBond?: number
  promptConfessionId?: string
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
  location?: LocationId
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
  rankDelta: number | null
  percentile: number
  weakestSubject: SubjectId
  comment: string
  rewardMoney: number
  rewardTrust?: number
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
  gender: 'female' | 'male'
  isPlaceholder?: boolean
  roleTag: string
  met: boolean
  affinity: number
  tierLabel: string
  routeStage: number
  relationMode: RelationMode
  intimacy?: number
  summary: string
}

export interface CareerRatingResult {
  id: string
  title: string
  stars: 1 | 2 | 3
  potentialScore: number
  summary: string
}

export interface EndingResult {
  universityName: string
  majorName: string
  careerTitle: string
  careerSummary: string
  careerStars?: 1 | 2 | 3
  careerPotential?: number
  classmateEpilogue: string
  bestClassmateName: string | null
  bestClassmateId?: string | null
  bestRelationMode?: RelationMode
  classmateUpdates?: ClassmateEndingUpdate[]
  finalScore: number // Gaokao total score
  runTotalScore?: number // StudentAge playthrough total score (0..10000+)
  honorRankTitle?: string
  honorEarned?: number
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
  runTotalScore?: number
  honorRankTitle?: string
  universityName: string
  majorName: string
  careerTitle: string
  achievementsCount: number
}

export interface MetaProfile {
  honorPoints: number
  totalRuns: number
  unlockedShopIds: string[]
  talentBonusPoints: number
  unlockedCgs: string[]
  minigameCleared: {
    examBoard: boolean
    aiDebug: boolean
    negotiation: boolean
  }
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
  theme: 'science' | 'literature' | 'humanities' | 'sport' | 'tech'
  minStage: StageId
  price: number
  totalChapters: number
  totalPages: number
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
  difficulty: DifficultyId
  familyPerk: FamilyPerkId
  talents: Record<TalentId, number>
  personalityAxes: PersonalityAxes
  personalityMechanism: PersonalityMechanismId
  activeMoodMode: MoodModeId
  mottoLevel: number
  mechanismUsedThisTurn: boolean
  worldview: WorldviewId | null
  worldviewLevel: number

  turn: number // 1..78
  ap: number
  maxAp: number
  schoolTier: SchoolTier
  currentLocation: LocationId
  classmateLocations: Record<string, LocationId>
  encounteredThisTurn: string[]

  money: number
  competitionPoints: number
  motivation: number // 动力 0..100+
  enthusiasm: number // 热情 0..200
  trust: number // 信任 0..200
  experience: number // 阅历 0..1300
  achievement: number // 成就 0..1300
  strategyPoints: number // 策略点 0..999
  explorePoints: number // 探索点 0..50
  studyPressure: number // 学习压力 (扣心情)

  studyCountThisTurn: number
  jobCountThisTurn: number
  homeworkDoneThisTurn: boolean
  undoHomeworkStreak: number
  reviewCharges: number

  vitals: Vitals
  stats: PersonalityStats
  tendencies: CharacterTendencies
  subjects: Record<SubjectId, SubjectState>
  subjectSelection: SubjectSelection

  unlockedStrategies: string[]
  equippedStrategies: string[]
  methodologies: string[]
  values: string[]
  achIncentives: string[]
  pendingAchChoices: string[] | null
  pendingWorldviewPick: boolean
  limitBreakStat: CoreAttrId | null
  explorePerks: string[]
  highSchoolStrategies: string[]
  meditationCount: number
  attrMilestonesClaimed: Record<CoreAttrId, number>
  achRankClaimed: number

  ownedGear: string[]
  classmates: Record<string, ClassmateState>
  flags: Record<string, boolean>
  triggeredEvents: string[]
  pendingEventId: string | null
  pendingExamTurn: number | null
  pendingSubjectSelect: boolean
  pendingConfessionId: string | null
  pendingNegotiationId: string | null
  pendingEnding: boolean
  endingResult: EndingResult | null
  examHistory: ExamRecord[]
  socialPosts: SocialPost[]
  messages: GroupMessage[]
  turnLog: string[]
  turnBrief: string[]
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
  readSpeed: number
  bookProgress?: Record<string, number>
  bookPagesProgress?: Record<string, number>
  activeBookId?: string | null
  keepsakes?: string[]
  parentBond?: number
  parentTalkedThisTurn?: boolean
  restedThisTurn?: boolean
  dateThisTurn?: boolean

  negotiationLevels: {
    allowance: number // 0..4
    sleep: number // 0..4
    praise: number // 0..4
    gearSubsidy: boolean
  }
  negotiationLoseStreak: number
  clubProject: {
    title: string
    progress: number
    stage: number
    maxStage: number
  } | null
  metaHonorEarned?: number
}

export type ExamTileKind =
  | 'start'
  | 'subject'
  | 'insight'
  | 'trap'
  | 'crown'
  | 'review'
  | 'eq_intuition'
  | 'body_focus'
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
  adjacentHint?: string
  adjacentHintColor?: string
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
