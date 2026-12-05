import { SUBJECT_META, buildCalendar, getActiveSubjectsForTurn } from '../data/phases'
import type {
  ExamBoardState,
  ExamBoardTile,
  ExamStrategyId,
  GameState,
  SubjectId,
  TurnInfo
} from '../types/game'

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

  const hasFlow = state.vitals.mood >= 72 && state.vitals.stress <= 38
  const ks = state.keepsakes ?? []
  const ksSteps =
    (ks.includes('ks_threebody_mark') ? 1 : 0) +
    (ks.includes('ks_lighthouse_mark') ? 1 : 0)
  const maxSteps = Math.max(
    12,
    Math.min(
      20,
      11 +
        Math.floor(avgMastery / 18) +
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
    points: 35,
    revealed: false
  }

  // 生成中间 23 格（1..23）的内容并做确定性洗牌
  const pool: Array<Omit<ExamBoardTile, 'index' | 'row' | 'col' | 'revealed'>> = [
    { kind: 'crown', label: '压轴真题', points: 55 },
    { kind: 'crown', label: '压轴真题', points: 55 },
    { kind: 'insight', label: '灵光一闪', points: 12 },
    { kind: 'insight', label: '灵光一闪', points: 12 },
    { kind: 'insight', label: '灵光一闪', points: 12 },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    { kind: 'trap', label: '思路卡壳', points: 0 },
    stage === 'elementary'
      ? { kind: 'insight', label: '灵光一闪', points: 12 }
      : { kind: 'review', label: '冷静复查', points: 20 }
  ]

  let subCursor = 0
  while (pool.length < 23) {
    const sid: SubjectId = subjects[subCursor % subjects.length]
    const m = state.subjects[sid]?.mastery ?? 45
    pool.push({
      kind: 'subject',
      subjectId: sid,
      label: SUBJECT_META[sid].shortName,
      points: Math.round(12 + m * 0.22)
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

  // 稳查策略或高自律自动标记 2 个陷阱提示
  if (strategy === 'careful' || state.stats.discipline >= 55) {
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
    : metMates.some((c) => c.affinity >= 45 || c.relationMode === 'bestie')
      ? 1
      : 0

  return {
    rows: 5,
    cols: 5,
    tiles,
    stepsLeft: maxSteps,
    maxSteps,
    score: 0,
    targetScore: 180,
    combo: 0,
    lastSubjectId: null,
    nextDouble: false,
    peekCharges,
    finished: false,
    activeCrownTileIndex: null,
    log: [
      `考场开卷！共 ${maxSteps} 步思路，串联相同学科触发连击，直达右下角「交卷铃」结算高分奖励。`
    ]
  }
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
      return { triggeredCrownQuiz: false, message: msg }
    }
    if (tile.kind === 'bell') {
      const bonus = tile.points + board.stepsLeft * 12
      board.score += bonus
      board.finished = true
      const msg = `直达交卷铃！提前交卷复查奖励 +${bonus} 分`
      board.log.unshift(msg)
      return { triggeredCrownQuiz: false, message: msg }
    }
    if (tile.kind === 'crown') {
      board.activeCrownTileIndex = index
      const msg = '透视翻开「压轴真题」！答对可赢爆发得分！'
      board.log.unshift(msg)
      return { triggeredCrownQuiz: true, message: msg }
    }
    const bonus = tile.points
    board.score += bonus
    const msg = `同伴透视零耗翻开【${tile.label}】+${bonus} 分`
    board.log.unshift(msg)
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
    const comboMult = 1 + Math.min(3, board.combo) * 0.35
    const doubleMult = board.nextDouble ? 2 : 1
    board.nextDouble = false
    const pts = Math.round(tile.points * comboMult * doubleMult)
    board.score += pts
    board.lastSubjectId = tile.subjectId ?? null
    const tagParts: string[] = []
    if (board.combo > 0) tagParts.push(`${board.combo}连击`)
    if (doubleMult > 1) tagParts.push('灵光×2')
    const tag = tagParts.length > 0 ? `（${tagParts.join(' · ')}）` : ''
    msg = `攻克【${tile.label}】题块 +${pts} 分${tag}`
  } else if (tile.kind === 'insight') {
    board.stepsLeft += 1
    board.nextDouble = true
    board.score += tile.points
    msg = `触发灵光一闪！思路步数 +1，下一学科格得分 ×2（+${tile.points}）`
  } else if (tile.kind === 'trap') {
    board.combo = 0
    board.lastSubjectId = null
    if (state.stats.grit < 60) {
      board.stepsLeft = Math.max(0, board.stepsLeft - 1)
      msg = '踩中思路卡壳！连击中断且额外消耗 1 步（抗压 ≥ 60 可免疫）'
    } else {
      msg = '虽遇卡壳但心态够稳（抗压 ≥ 60），仅中断连击未扣步！'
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
  const raw = ratio <= 1 ? -0.01 + ratio * 0.08 : 0.07 + (ratio - 1) * 0.1
  return Math.round(Math.max(-0.01, Math.min(0.11, raw)) * 1000) / 1000
}
