import { SUBJECT_META, buildCalendar, getActiveSubjectsForTurn } from '../data/phases'
import type {
  ExamBoardState,
  ExamBoardTile,
  ExamStrategyId,
  GameState,
  SubjectId,
  TurnInfo
} from '../types/game'
import { getAttrLevel } from './studentAgeEngine'

export function isMajorBoardExam(turnInfo: TurnInfo): boolean {
  return Boolean(
    turnInfo.triggersSubjectSelect ||
      turnInfo.examType === 'placement' ||
      turnInfo.examType === 'bioGeo' ||
      turnInfo.examType === 'zhongkao' ||
      turnInfo.examType === 'gaokao'
  )
}

export function getAdjacentIndices(index: number): number[] {
  const row = Math.floor(index / 5)
  const col = index % 5
  const out: number[] = []
  if (row > 0) out.push((row - 1) * 5 + col)
  if (row < 4) out.push((row + 1) * 5 + col)
  if (col > 0) out.push(row * 5 + (col - 1))
  if (col < 4) out.push(row * 5 + (col + 1))
  return out
}

function getSurrounding3x3Indices(index: number): number[] {
  const r0 = Math.floor(index / 5)
  const c0 = index % 5
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r0 + dr
      const nc = c0 + dc
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
        out.push(nr * 5 + nc)
      }
    }
  }
  return out
}

export function updateAdjacentClues(board: ExamBoardState, state: GameState): void {
  const logicLv = getAttrLevel(state.stats.logic)
  const showDetail = logicLv >= 3 || state.stats.discipline >= 50 || (state.highSchoolStrategies ?? []).includes('hs_fast_read')

  for (const t of board.tiles) {
    if (t.revealed) {
      t.adjacentHint = undefined
      t.adjacentHintColor = undefined
      continue
    }
    const reachable = getAdjacentIndices(t.index).some((n) => board.tiles[n]?.revealed)
    if (!reachable) {
      t.adjacentHint = undefined
      t.adjacentHintColor = undefined
      continue
    }
    if (t.kind === 'subject' && t.subjectId) {
      t.adjacentHint = showDetail ? SUBJECT_META[t.subjectId].shortName : '科'
      t.adjacentHintColor = SUBJECT_META[t.subjectId].color
    } else if (t.kind === 'insight') {
      t.adjacentHint = '✦'
      t.adjacentHintColor = '#d97706'
    } else if (t.kind === 'crown') {
      t.adjacentHint = '★'
      t.adjacentHintColor = '#9333ea'
    } else if (t.kind === 'eq_intuition' || t.kind === 'body_focus' || t.kind === 'review') {
      t.adjacentHint = '+'
      t.adjacentHintColor = '#16a34a'
    } else if (t.kind === 'trap') {
      t.adjacentHint = t.markedTrap || logicLv >= 5 ? '!' : '·'
      t.adjacentHintColor = t.markedTrap || logicLv >= 5 ? '#dc2626' : '#8c735b'
    } else if (t.kind === 'bell') {
      t.adjacentHint = '终'
      t.adjacentHintColor = '#ea580c'
    }
  }
}

export function createExamBoard(
  state: GameState,
  strategy: ExamStrategyId
): ExamBoardState {
  const calendar = buildCalendar(state.birthYear)
  const turnInfo = calendar[state.turn - 1] ?? calendar[0]
  const stage = turnInfo.stage

  let subjects = getActiveSubjectsForTurn(state.turn, state.subjectSelection)
  if (turnInfo.examType === 'bioGeo') {
    subjects = ['biology', 'geography']
  }

  const avgMastery =
    subjects.reduce((acc, sid) => acc + (state.subjects[sid]?.mastery ?? 45), 0) /
    Math.max(1, subjects.length)

  const hasFlow = state.vitals.mood >= 90 && state.vitals.stress <= 38
  const ks = state.keepsakes ?? []
  const ksSteps =
    (ks.includes('ks_threebody_mark') ? 1 : 0) +
    (ks.includes('ks_lighthouse_mark') ? 1 : 0) +
    ((state.explorePerks ?? []).includes('exp_exam_aura') ? 2 : 0)
  const maxSteps = Math.max(
    11,
    Math.min(
      22,
      10 +
        Math.floor(avgMastery / 16) +
        (strategy === 'careful' ? 1 : 0) +
        (hasFlow ? 1 : 0) +
        ksSteps
    )
  )

  const tiles: ExamBoardTile[] = Array.from({ length: 25 }, (_, i) => ({
    index: i,
    row: Math.floor(i / 5),
    col: i % 5,
    kind: 'subject',
    label: '',
    points: 12,
    revealed: i === 0
  }))

  tiles[0] = {
    index: 0,
    row: 0,
    col: 0,
    kind: 'start',
    label: '开考',
    points: 0,
    revealed: true
  }

  tiles[24] = {
    index: 24,
    row: 4,
    col: 4,
    kind: 'bell',
    label: '交卷铃',
    points: 36,
    revealed: false
  }

  const eqLv = getAttrLevel(state.stats.eq)
  const healthLv = getAttrLevel(state.vitals.health)

  const pool: Array<Omit<ExamBoardTile, 'index' | 'row' | 'col' | 'revealed'>> = [
    { kind: 'crown', label: '压轴真题', points: 55 },
    { kind: 'crown', label: '压轴真题', points: 55 },
    { kind: 'insight', label: '触类旁通', points: 16 },
    { kind: 'insight', label: '触类旁通', points: 16 },
    { kind: 'eq_intuition', label: '揣摩题意', points: Math.max(14, 10 + eqLv * 5) },
    { kind: 'body_focus', label: '集中精神', points: Math.max(14, 10 + healthLv * 5) },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    stage === 'elementary'
      ? { kind: 'insight', label: '触类旁通', points: 16 }
      : { kind: 'review', label: '冷静复查', points: 22 }
  ]

  let subCursor = 0
  while (pool.length < 23) {
    const sid: SubjectId = subjects[subCursor % subjects.length]
    const m = state.subjects[sid]?.mastery ?? 45
    pool.push({
      kind: 'subject',
      subjectId: sid,
      label: SUBJECT_META[sid].shortName,
      points: Math.round(13 + m * 0.22)
    })
    subCursor++
  }

  let seed =
    state.turn * 97 +
    Math.round(avgMastery * 13) +
    strategy.charCodeAt(0) * 19 +
    state.totalStudies * 7
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const j = seed % (i + 1)
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }

  for (let idx = 1; idx <= 23; idx++) {
    const item = pool[idx - 1]
    tiles[idx] = {
      index: idx,
      row: Math.floor(idx / 5),
      col: idx % 5,
      kind: item.kind,
      subjectId: item.subjectId,
      label: item.label,
      points: item.points,
      revealed: false
    }
  }

  if (strategy === 'careful' || state.stats.discipline >= 52) {
    let marked = 0
    for (const t of tiles) {
      if (t.kind === 'trap' && marked < 2) {
        t.markedTrap = true
        marked++
      }
    }
  }

  const metMates = Object.values(state.classmates).filter((c) => c.met)
  const peekCharges = metMates.some((c) => c.relationMode === 'romance')
    ? 2
    : metMates.some((c) => c.affinity >= 150 || c.relationMode === 'bestie')
      ? 1
      : (state.highSchoolStrategies ?? []).includes('hs_fast_read')
        ? 1
        : 0

  const board: ExamBoardState = {
    rows: 5,
    cols: 5,
    tiles,
    stepsLeft: maxSteps,
    maxSteps,
    score: 0,
    targetScore: 185,
    combo: 0,
    lastSubjectId: null,
    nextDouble: false,
    peekCharges,
    finished: false,
    activeCrownTileIndex: null,
    log: [
      `考场开卷！共 ${maxSteps} 步思路，已开启邻格线索提示：串联同科格触发连击，直达右下角「交卷铃」结算高分加成。`
    ]
  }
  updateAdjacentClues(board, state)
  return board
}

export function canFlipTile(board: ExamBoardState, index: number): boolean {
  if (board.finished || board.activeCrownTileIndex !== null || board.stepsLeft <= 0) {
    return false
  }
  const tile = board.tiles[index]
  if (!tile || tile.revealed) return false
  return getAdjacentIndices(index).some((n) => board.tiles[n]?.revealed)
}

export function flipExamTile(
  board: ExamBoardState,
  state: GameState,
  index: number,
  usePeek = false
): { triggeredCrownQuiz: boolean; message: string } {
  if (!canFlipTile(board, index)) {
    return { triggeredCrownQuiz: false, message: '' }
  }

  const tile = board.tiles[index]
  if (usePeek) {
    if (board.peekCharges <= 0) {
      return { triggeredCrownQuiz: false, message: '' }
    }
    board.peekCharges -= 1
    tile.revealed = true
    if (tile.kind === 'trap') {
      tile.cleared = true
      const msg = '同伴灵光透视避开「思路卡壳」，不扣步数！'
      board.log.unshift(msg)
      updateAdjacentClues(board, state)
      return { triggeredCrownQuiz: false, message: msg }
    }
    if (tile.kind === 'bell') {
      const bonus = tile.points + board.stepsLeft * 12
      board.score += bonus
      board.finished = true
      const msg = `直达交卷铃！提前交卷复查奖励 +${bonus} 分`
      board.log.unshift(msg)
      updateAdjacentClues(board, state)
      return { triggeredCrownQuiz: false, message: msg }
    }
    if (tile.kind === 'crown') {
      board.activeCrownTileIndex = index
      const msg = '透视翻开「压轴真题」！答对可赢爆发得分！'
      board.log.unshift(msg)
      updateAdjacentClues(board, state)
      return { triggeredCrownQuiz: true, message: msg }
    }
    const bonus = tile.points
    board.score += bonus
    const msg = `同伴透视零耗翻开【${tile.label}】+${bonus} 分`
    board.log.unshift(msg)
    updateAdjacentClues(board, state)
    return { triggeredCrownQuiz: false, message: msg }
  }

  board.stepsLeft -= 1
  tile.revealed = true
  let msg = ''
  let triggeredCrownQuiz = false

  if (tile.kind === 'subject') {
    const matchedAdjacent = getAdjacentIndices(index).some((n) => {
      const nb = board.tiles[n]
      return nb?.revealed && nb.kind === 'subject' && nb.subjectId === tile.subjectId
    })
    if (board.lastSubjectId === tile.subjectId || matchedAdjacent) {
      board.combo += 1
    } else {
      board.combo = 0
    }
    const comboMult = 1 + Math.min(4, board.combo) * 0.35
    const doubleMult = board.nextDouble ? 2 : 1
    board.nextDouble = false
    const pts = Math.round(tile.points * comboMult * doubleMult)
    board.score += pts
    board.lastSubjectId = tile.subjectId ?? null
    const tagParts: string[] = []
    if (board.combo > 0) tagParts.push(`${board.combo}连击`)
    if (doubleMult > 1) tagParts.push('灵感×2')
    const tag = tagParts.length > 0 ? `（${tagParts.join(' · ')}）` : ''
    msg = `攻克【${tile.label}】题块 +${pts} 分${tag}`
  } else if (tile.kind === 'insight') {
    // 触类旁通：步数+1、下一格×2、照亮周围3×3格线索
    board.stepsLeft += 1
    board.nextDouble = true
    board.score += tile.points
    for (const ni of getSurrounding3x3Indices(index)) {
      const nb = board.tiles[ni]
      if (nb && !nb.revealed && nb.kind === 'trap') {
        nb.markedTrap = true
      }
    }
    msg = `触发触类旁通！步数 +1，下格 ×2，并排查周围 3×3 陷阱！（+${tile.points}）`
  } else if (tile.kind === 'eq_intuition') {
    board.score += tile.points
    msg = `揣摩题意（情商加成）：精准踩中命题思路 +${tile.points} 分`
  } else if (tile.kind === 'body_focus') {
    board.score += tile.points
    msg = `集中精神（体魄加成）：稳定发挥拿下 +${tile.points} 分`
  } else if (tile.kind === 'trap') {
    board.combo = 0
    board.lastSubjectId = null
    const immune =
      state.stats.grit >= 60 || (state.achIncentives ?? []).includes('inc_iron')
    if (!immune) {
      board.stepsLeft = Math.max(0, board.stepsLeft - 1)
      msg = '踩中思路卡壳！连击中断且额外消耗 1 步（抗压≥60或铁人三项可免疫）'
    } else {
      msg = '心态稳健免疫卡壳扣步，仅中断当前连击！'
    }
  } else if (tile.kind === 'review') {
    board.score += tile.points
    msg = `细致复查步骤，稳稳补回 +${tile.points} 分`
  } else if (tile.kind === 'crown') {
    board.activeCrownTileIndex = index
    triggeredCrownQuiz = true
    msg = '翻出压轴真题！答对可赢高分并额外 +1 步！'
  } else if (tile.kind === 'bell') {
    const bonus = tile.points + board.stepsLeft * 12
    board.score += bonus
    board.finished = true
    msg = `顺利敲响交卷铃！剩余步数折算 +${bonus} 分`
  }

  board.log.unshift(msg)
  updateAdjacentClues(board, state)
  if (board.stepsLeft <= 0 && !triggeredCrownQuiz) {
    board.finished = true
  }
  return { triggeredCrownQuiz, message: msg }
}

export function resolveCrownQuiz(board: ExamBoardState, correct: boolean): string {
  board.activeCrownTileIndex = null
  let msg = ''
  if (correct) {
    const mult = board.nextDouble ? 2 : 1
    board.nextDouble = false
    const gain = 55 * mult
    board.score += gain
    board.combo += 1
    board.stepsLeft += 1
    msg = `压轴题完美拿下！+${gain} 分，连击延续且步数 +1`
  } else {
    board.score += 15
    board.combo = 0
    msg = '压轴题差了一步，拿到步骤分 +15'
  }
  board.log.unshift(msg)
  if (board.stepsLeft <= 0) {
    board.finished = true
  }
  return msg
}

export function computeBoardBonusPct(board: ExamBoardState): number {
  const ratio = board.score / Math.max(1, board.targetScore)
  const raw = ratio <= 1 ? -0.01 + ratio * 0.085 : 0.075 + (ratio - 1) * 0.09
  return Math.round(Math.max(-0.01, Math.min(0.11, raw)) * 1000) / 1000
}
