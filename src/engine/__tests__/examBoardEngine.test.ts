import { describe, expect, it } from 'vitest'
import { buildCalendar } from '../../data/phases'
import {
  canFlipTile,
  computeBoardBonusPct,
  createExamBoard,
  flipExamTile,
  isMajorBoardExam,
  resolveCrownQuiz
} from '../examBoardEngine'
import { createInitialState } from '../stateFactory'

describe('examBoardEngine (5x5 major exam board)', () => {
  it('detects major exams accurately and replaces review tile in elementary', () => {
    const cal = buildCalendar(2012)
    expect(isMajorBoardExam(cal[5])).toBe(false) // 小学三年级抽测
    expect(isMajorBoardExam(cal[11])).toBe(true) // 小升初分班考 (Turn 12)
    expect(isMajorBoardExam(cal[26])).toBe(true) // Turn 27 初二小中考
    expect(isMajorBoardExam(cal[35])).toBe(true) // Turn 36 中考
    expect(isMajorBoardExam(cal[77])).toBe(true) // Turn 78 高考

    const elemState = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    elemState.turn = 12
    const elemBoard = createExamBoard(elemState, 'careful')
    expect(elemBoard.tiles).toHaveLength(25)
    expect(elemBoard.tiles[0].kind).toBe('start')
    expect(elemBoard.tiles[0].revealed).toBe(true)
    expect(elemBoard.tiles[24].kind).toBe('bell')
    expect(elemBoard.tiles.some((t) => t.kind === 'review')).toBe(false)
    expect(elemBoard.tiles.filter((t) => t.markedTrap).length).toBe(2)

    const highState = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    highState.turn = 78
    highState.classmates.lin_zhixia.relationMode = 'romance'
    const highBoard = createExamBoard(highState, 'steady')
    expect(highBoard.tiles.some((t) => t.kind === 'review')).toBe(true)
    expect(highBoard.peekCharges).toBe(2)
  })

  it('enforces orthogonal adjacency, handles crown quiz, peek, bell, and clamps bonus', () => {
    const state = createInitialState({
      playerName: '林致远',
      gender: 'boy',
      birthYear: 2012,
      familyPerk: 'scholar'
    })
    state.turn = 36 // 中考
    state.classmates.lin_zhixia.affinity = 160 // 密友 150+ 解锁同伴透视

    const board = createExamBoard(state, 'steady')
    expect(board.peekCharges).toBe(1)

    // 只能翻开与 (0,0) 相邻的格子（index 1 或 5）
    expect(canFlipTile(board, 1)).toBe(true)
    expect(canFlipTile(board, 5)).toBe(true)
    expect(canFlipTile(board, 12)).toBe(false)

    // 使用同伴透视零消耗翻开 1 号格
    const startSteps = board.stepsLeft
    flipExamTile(board, state, 1, true)
    expect(board.tiles[1].revealed).toBe(true)
    expect(board.peekCharges).toBe(0)
    expect(board.stepsLeft).toBe(startSteps)
    if (board.activeCrownTileIndex !== null) {
      resolveCrownQuiz(board, true)
    }

    // 验证压轴题回答后可继续且奖金有严谨上下限 [-0.01, +0.11]
    board.score = 190
    board.stepsLeft = 4
    board.tiles[24].revealed = false
    board.tiles[23].revealed = true
    board.activeCrownTileIndex = null
    board.finished = false
    const bellRes = flipExamTile(board, state, 24, false)
    expect(bellRes.triggeredCrownQuiz).toBe(false)
    expect(board.finished).toBe(true)
    expect(board.score).toBeGreaterThan(220)

    const bonus = computeBoardBonusPct(board)
    expect(bonus).toBeGreaterThanOrEqual(-0.01)
    expect(bonus).toBeLessThanOrEqual(0.11)
  })
})
