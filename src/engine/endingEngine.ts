import { CLASSMATE_ROUTE_SUMMARIES } from '../data/characterRoutes'
import { CLASSMATES } from '../data/characters'
import { BOND_EPILOGUE, getRomanceTier } from '../data/romance'
import {
  ACHIEVEMENT_DEFINITIONS,
  CAREER_ENDINGS,
  MAJOR_GROUPS,
  UNIVERSITY_TIERS
} from '../data/endings'
import type {
  ClassmateEndingUpdate,
  EndingResult,
  GameState,
  RelationMode,
  VolunteerOption
} from '../types/game'
import { getTotalInflated } from './academicEngine'

export function getEffectiveGaokaoScore(state: GameState): number {
  const gaokao = [...state.examHistory]
    .reverse()
    .find((e) => e.examType === 'gaokao')
  const raw = gaokao ? gaokao.totalScore : 480
  // 竞赛积分可为强基/名校换算最高 +18 分综合竞争力加分
  const compBonus = Math.min(18, Math.floor(state.competitionPoints * 0.5))
  return Math.min(750, raw + compBonus)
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

  // 找出玩家分数附近能冲击/稳妥/保底的院校档位
  const options: VolunteerOption[] = []

  for (const tier of UNIVERSITY_TIERS) {
    const gap = score - tier.minScore
    if (gap < -18) continue // 分差超过 18 分无法冲进该档
    if (options.length >= 10) break

    const admissionTag: VolunteerOption['admissionTag'] =
      gap >= 22 ? '保底' : gap >= 0 ? '稳妥' : '冲刺'

    // 每个可选档位挑 2 个最贴合的专业组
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
  if (state.vitals.health >= 80) earned.push(ACHIEVEMENT_DEFINITIONS[5].name)

  const affinities = Object.values(state.classmates).map((c) => c.affinity)
  if (affinities.some((a) => a >= 85)) earned.push(ACHIEVEMENT_DEFINITIONS[6].name)
  if (affinities.every((a) => a >= 55)) earned.push(ACHIEVEMENT_DEFINITIONS[7].name)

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
  intimacy = 0
): string {
  const sum = CLASSMATE_ROUTE_SUMMARIES[id]
  if (!sum) return ''
  if (relationMode === 'romance') {
    return `${sum.romanceEpilogue}${BOND_EPILOGUE[getRomanceTier(intimacy)]}`
  }
  if (relationMode === 'bestie') return sum.bestieEpilogue
  if (affinity >= 50) return sum.warmNormalEpilogue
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

  const classmateUpdates: ClassmateEndingUpdate[] = CLASSMATES.map((def) => {
    const cs = state.classmates[def.id]
    const met = cs?.met ?? false
    const affinity = cs?.affinity ?? 0
    const routeStage = cs?.routeStage ?? 0
    const relationMode: RelationMode = cs?.relationMode ?? 'normal'
    return {
      id: def.id,
      name: def.name,
      roleTag: def.roleTag,
      met,
      affinity,
      routeStage,
      relationMode,
      intimacy: relationMode === 'romance' ? (cs?.intimacy ?? 0) : undefined,
      summary: met
        ? getMateSummary(def.id, affinity, relationMode, cs?.intimacy ?? 0)
        : '高中阶段你们处于不同生活轨迹，或许会在未来更广阔的世界各自闪光。'
    }
  })

  const scoredMates = classmateUpdates
    .filter((m) => m.met)
    .sort((a, b) => {
      const weight = (m: ClassmateEndingUpdate) =>
        (m.relationMode === 'romance'
          ? 1000
          : m.relationMode === 'bestie'
            ? 500
            : 0) +
        m.routeStage * 30 +
        m.affinity
      return weight(b) - weight(a)
    })

  const bestMate = scoredMates[0]
  let classmateEpilogue =
    '毕业那天大家在教学楼前抛起校服合影，约定无论以后在哪个城市，过年回乡一定要约一顿烧烤。'
  let bestClassmateName: string | null = null
  let bestClassmateId: string | null = null
  let bestRelationMode: RelationMode = 'normal'

  if (
    bestMate &&
    (bestMate.affinity >= 50 ||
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
    classmateEpilogue,
    bestClassmateName,
    bestClassmateId,
    bestRelationMode,
    classmateUpdates,
    finalScore,
    peakRank,
    achievements
  }

  state.endingResult = result
  state.pendingEnding = false
  return result
}
