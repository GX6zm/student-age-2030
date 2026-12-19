import { CLASSMATE_ROUTE_SUMMARIES } from '../data/characterRoutes'
import { CLASSMATES } from '../data/characters'
import { BOND_EPILOGUE, getRomanceTier } from '../data/romance'
import {
  ACHIEVEMENT_DEFINITIONS,
  CAREER_ENDINGS,
  MAJOR_GROUPS,
  UNIVERSITY_TIERS
} from '../data/endings'
import { DIFFICULTIES, HONOR_RANKS } from '../data/studentAgeRules'
import type {
  ClassmateEndingUpdate,
  EndingResult,
  GameState,
  RelationMode,
  VolunteerOption
} from '../types/game'
import { getStudyRankTier, getTotalInflated } from './academicEngine'
import { addMetaHonor } from './saveManager'
import { getAttrLevel, getRelationTier } from './studentAgeEngine'

export function getEffectiveGaokaoScore(state: GameState): number {
  const gaokao = [...state.examHistory]
    .reverse()
    .find((e) => e.examType === 'gaokao')
  const raw = gaokao ? gaokao.totalScore : 480
  const compBonus = Math.min(18, Math.floor(state.competitionPoints * 0.5))
  return Math.min(750, raw + compBonus)
}

export function getCareerPotentialAndStars(
  state: GameState,
  careerId: string,
  gaokaoScore: number
): { stars: 1 | 2 | 3; potential: number } {
  const spec = CAREER_ENDINGS[careerId] ?? CAREER_ENDINGS.indie_creator
  const baseAttr =
    Math.floor(state.stats.logic * spec.weights.logic) +
    Math.floor(state.stats.eq * spec.weights.eq) +
    Math.floor(state.vitals.health * spec.weights.health)
  const scorePart = Math.max(0, Math.floor((gaokaoScore - 520) * spec.scoreRate))
  const pot = Math.max(0, baseAttr + scorePart + state.competitionPoints * 6)
  const studyRankLv = getStudyRankTier(state).level

  if (pot >= spec.star3MinPotential && studyRankLv >= spec.star3MinStudyRankLv) {
    return { stars: 3, potential: pot }
  }
  if (pot >= Math.round(spec.star3MinPotential * 0.52)) {
    return { stars: 2, potential: pot }
  }
  return { stars: 1, potential: pot }
}

export function computeRunScoreAndHonor(state: GameState): {
  runTotalScore: number
  honorRankTitle: string
  honorEarned: number
} {
  const compBonus = state.competitionPoints >= 25 ? 150 : Math.floor(state.competitionPoints * 4)
  const runTotalScore =
    Math.floor(state.stats.logic) +
    Math.floor(state.stats.eq) +
    Math.floor(state.vitals.health) +
    Math.floor(state.achievement) +
    compBonus

  let rank = HONOR_RANKS[0]
  for (const r of HONOR_RANKS) {
    if (runTotalScore >= r.minScore) rank = r
  }
  const diff = DIFFICULTIES.find((d) => d.id === state.difficulty) ?? DIFFICULTIES[1]
  const honorEarned = Math.round(rank.baseHonor * diff.honorMultiplier)
  return {
    runTotalScore,
    honorRankTitle: rank.title,
    honorEarned
  }
}

export function getEligibleVolunteerOptions(state: GameState): VolunteerOption[] {
  const score = getEffectiveGaokaoScore(state)
  const primary = state.subjectSelection.primary ?? 'physics'
  const electives = state.subjectSelection.electives
  const hasPhysAndChem =
    primary === 'physics' && electives.includes('chemistry')

  const eligibleMajors = MAJOR_GROUPS.filter((m) => {
    if (m.requiresPhysicsAndChem && !hasPhysAndChem) return false
    return true
  })

  const options: VolunteerOption[] = []

  for (const tier of UNIVERSITY_TIERS) {
    const gap = score - tier.minScore
    if (gap < -18) continue
    if (options.length >= 10) break

    const admissionTag: VolunteerOption['admissionTag'] =
      gap >= 22 ? '保底' : gap >= 0 ? '稳妥' : '冲刺'

    const rankedMajors = [...eligibleMajors].sort((a, b) => {
      const aScore =
        (a.requiresPhysicsOrHistory === primary ? 20 : 0) +
        (a.id === 'ai_cs' && state.stats.tech >= 50 ? 15 : 0)
      const bScore =
        (b.requiresPhysicsOrHistory === primary ? 20 : 0) +
        (b.id === 'ai_cs' && state.stats.tech >= 50 ? 15 : 0)
      return bScore - aScore
    })

    for (const major of rankedMajors.slice(0, 3)) {
      options.push({
        id: `${tier.id}__${major.id}`,
        universityTierId: tier.id,
        universityName: tier.name,
        majorGroupId: major.id,
        majorName: major.name,
        minScore: tier.minScore,
        admissionTag,
        requirementsDesc: major.requirementsDesc,
        careerEndingId: major.careerEndingId
      })
    }
  }

  return options
}

export function computeEarnedAchievements(state: GameState): string[] {
  const earned: string[] = []
  const gaokao = [...state.examHistory]
    .reverse()
    .find((e) => e.examType === 'gaokao')
  const gaokaoScore = gaokao?.totalScore ?? 0

  if (state.aiMinigamesWon >= 3) earned.push(ACHIEVEMENT_DEFINITIONS[0].name)
  if (getTotalInflated(state) <= 0.5) earned.push(ACHIEVEMENT_DEFINITIONS[1].name)
  if (state.schoolTier === 'top') earned.push(ACHIEVEMENT_DEFINITIONS[2].name)
  if (gaokaoScore >= 650) earned.push(ACHIEVEMENT_DEFINITIONS[3].name)
  if (state.competitionPoints >= 25) earned.push(ACHIEVEMENT_DEFINITIONS[4].name)
  if (getAttrLevel(state.vitals.health) >= 7) earned.push(ACHIEVEMENT_DEFINITIONS[5].name)

  const mates = Object.values(state.classmates)
  if (mates.some((c) => c.affinity >= 250)) earned.push(ACHIEVEMENT_DEFINITIONS[6].name)
  if (mates.some((c) => c.affinity >= 400 || c.relationMode === 'romance')) {
    earned.push(ACHIEVEMENT_DEFINITIONS[7].name)
  }

  if (state.flags.route_lin_true_end || (state.classmates.lin_zhixia?.routeStage ?? 0) >= 5) {
    earned.push(ACHIEVEMENT_DEFINITIONS[8].name)
  }
  if (state.flags.route_lu_true_end || (state.classmates.lu_chenzhou?.routeStage ?? 0) >= 5) {
    earned.push(ACHIEVEMENT_DEFINITIONS[9].name)
  }
  if (state.flags.route_chen_true_end || (state.classmates.chen_ran?.routeStage ?? 0) >= 5) {
    earned.push(ACHIEVEMENT_DEFINITIONS[10].name)
  }
  if (state.flags.route_su_true_end || (state.classmates.su_wanqing?.routeStage ?? 0) >= 5) {
    earned.push(ACHIEVEMENT_DEFINITIONS[11].name)
  }

  return earned
}

function getMateSummary(
  id: string,
  affinity: number,
  relationMode: RelationMode,
  canRomance: boolean,
  intimacy = 0
): string {
  const sum = CLASSMATE_ROUTE_SUMMARIES[id]
  if (!sum) return ''
  if (canRomance && relationMode === 'romance') {
    return `${sum.romanceEpilogue}${BOND_EPILOGUE[getRomanceTier(intimacy)]}`
  }
  if (relationMode === 'bestie' || affinity >= 250) return sum.bestieEpilogue
  if (affinity >= 80) return sum.warmNormalEpilogue
  return sum.distantNormalEpilogue
}

export function resolveEnding(
  state: GameState,
  chosen: VolunteerOption
): EndingResult {
  const gaokao = [...state.examHistory]
    .reverse()
    .find((e) => e.examType === 'gaokao')
  const finalScore = gaokao ? gaokao.totalScore : getEffectiveGaokaoScore(state)
  const peakRank =
    state.examHistory.length > 0
      ? Math.min(...state.examHistory.map((e) => e.gradeRank))
      : 300

  const career = CAREER_ENDINGS[chosen.careerEndingId] ?? CAREER_ENDINGS.indie_creator
  const { stars, potential } = getCareerPotentialAndStars(state, career.id, finalScore)
  const { runTotalScore, honorRankTitle, honorEarned } = computeRunScoreAndHonor(state)

  if (state.metaHonorEarned === undefined) {
    state.metaHonorEarned = honorEarned
    addMetaHonor(honorEarned)
  }

  const classmateUpdates: ClassmateEndingUpdate[] = CLASSMATES.map((def) => {
    const cs = state.classmates[def.id]
    const met = cs?.met ?? false
    const affinity = cs?.affinity ?? 0
    const routeStage = cs?.routeStage ?? 0
    const relationMode: RelationMode =
      (!def.canRomance || def.isPlaceholder) && cs?.relationMode === 'romance'
        ? 'bestie'
        : (cs?.relationMode ?? 'normal')
    const tierLabel = getRelationTier(affinity, relationMode).label
    return {
      id: def.id,
      name: def.name,
      gender: def.gender,
      isPlaceholder: def.isPlaceholder,
      roleTag: def.roleTag,
      met,
      affinity,
      tierLabel,
      routeStage,
      relationMode,
      intimacy: relationMode === 'romance' ? (cs?.intimacy ?? 0) : undefined,
      summary: met
        ? getMateSummary(def.id, affinity, relationMode, def.canRomance, cs?.intimacy ?? 0)
        : def.isPlaceholder
          ? '【预留女角色槽位】尚未开启剧情线。'
          : '高中三年不在一个圈子里转悠，毕业合照上隔了两排，过年回滨河偶尔能在老街碰上点个头。'
    }
  })

  const scoredMates = classmateUpdates
    .filter((m) => m.met && !m.isPlaceholder)
    .sort((a, b) => {
      const weight = (m: ClassmateEndingUpdate) =>
        (m.relationMode === 'romance' ? 2000 : m.relationMode === 'bestie' ? 800 : 0) +
        m.routeStage * 60 +
        m.affinity
      return weight(b) - weight(a)
    })

  const bestMate = scoredMates[0]
  let classmateEpilogue =
    '拍完毕业照那天下午，一帮人把签满名字的蓝白校服塞进书包，蹲在老街烧烤摊塑料凳上喝完了最后一箱汽水，约好寒假谁先回滨河谁在群里喊一声。'
  let bestClassmateName: string | null = null
  let bestClassmateId: string | null = null
  let bestRelationMode: RelationMode = 'normal'

  if (
    bestMate &&
    (bestMate.affinity >= 80 ||
      bestMate.routeStage >= 2 ||
      bestMate.relationMode !== 'normal')
  ) {
    bestClassmateName = bestMate.name
    bestClassmateId = bestMate.id
    bestRelationMode = bestMate.relationMode
    classmateEpilogue = bestMate.summary
  }

  const achievements = computeEarnedAchievements(state)
  state.unlockedAchievements = achievements

  const result: EndingResult = {
    universityName: chosen.universityName,
    majorName: chosen.majorName,
    careerTitle: career.title,
    careerSummary: career.summary,
    careerStars: stars,
    careerPotential: potential,
    classmateEpilogue,
    bestClassmateName,
    bestClassmateId,
    bestRelationMode,
    classmateUpdates,
    finalScore,
    runTotalScore,
    honorRankTitle,
    honorEarned,
    peakRank,
    achievements
  }

  state.endingResult = result
  state.pendingEnding = false
  return result
}
