import { NEGOTIATION_TARGETS, type NegotiationTargetDef } from '../data/studentAgeRules'
import type { GameState } from '../types/game'
import { getAttrLevel, getRealAddValue, clamp } from './studentAgeEngine'

export type CardSuit = 'logic' | 'emotion' | 'grit'

export interface NegotiationCard {
  id: string
  suit: CardSuit
  label: string
  power: number
}

export interface NegotiationState {
  targetId: NegotiationTargetDef['id']
  trustCost: number
  round: number // 1..3
  playerScore: number
  parentScore: number
  playerHand: NegotiationCard[]
  parentPreview: NegotiationCard
  shieldActive: boolean
  doubleWinActive: boolean
  finished: boolean
  won: boolean
  log: string[]
}

export const SUIT_META: Record<
  CardSuit,
  { name: string; beats: CardSuit; hint: string; color: string }
> = {
  logic: {
    name: '讲逻辑 (智力)',
    beats: 'emotion',
    hint: '克制「动之以情」，摆事实列清单',
    color: '#3a6fa8'
  },
  emotion: {
    name: '动之以情 (情商)',
    beats: 'grit',
    hint: '克制「硬核坚持」，温柔撒娇破防',
    color: '#d45b7a'
  },
  grit: {
    name: '展自律 (体魄/毅力)',
    beats: 'logic',
    hint: '克制「讲道理」，用实绩打消顾虑',
    color: '#d97236'
  }
}

export function getNegotiationTargetCost(
  state: Pick<GameState, 'negotiationLoseStreak'>,
  targetId: NegotiationTargetDef['id']
): number {
  const def = NEGOTIATION_TARGETS.find((t) => t.id === targetId)
  if (!def) return 999
  const half = (state.negotiationLoseStreak ?? 0) > 0 ? 0.5 : 1.0
  return Math.max(3, Math.round(def.baseDifficulty * half))
}

export function createNegotiationBattle(
  state: GameState,
  targetId: NegotiationTargetDef['id']
): NegotiationState {
  const logicLv = getAttrLevel(state.stats.logic)
  const eqLv = getAttrLevel(state.stats.eq)
  const healthLv = getAttrLevel(state.vitals.health)
  const difficultyLv = Math.min(8, 1 + Math.floor(state.turn / 12))

  const playerHand: NegotiationCard[] = [
    { id: 'c_logic', suit: 'logic', label: '理据清单', power: 4 + logicLv },
    { id: 'c_emotion', suit: 'emotion', label: '坦诚心意', power: 4 + eqLv },
    { id: 'c_grit', suit: 'grit', label: '行动承诺', power: 4 + healthLv }
  ]
  const suits: CardSuit[] = ['logic', 'emotion', 'grit']
  const pSuit = suits[state.turn % 3]

  return {
    targetId,
    trustCost: getNegotiationTargetCost(state, targetId),
    round: 1,
    playerScore: 0,
    parentScore: 0,
    playerHand,
    parentPreview: {
      id: 'p_1',
      suit: pSuit,
      label: pSuit === 'logic' ? '算成绩账' : pSuit === 'emotion' ? '温柔关切' : '严格要求',
      power: 4 + difficultyLv
    },
    shieldActive: false,
    doubleWinActive: false,
    finished: false,
    won: false,
    log: [
      `议事开场！观察对方本回合倾向「${SUIT_META[pSuit].name}」，选出克制牌或巧用策略点！`
    ]
  }
}

export function playNegotiationSkill(
  battle: NegotiationState,
  state: GameState,
  skill: 'double' | 'shield' | 'boost'
): { ok: boolean; message: string } {
  const cost = skill === 'double' ? 12 : skill === 'shield' ? 10 : 14
  if (state.strategyPoints < cost) {
    return { ok: false, message: `策略点不足（需 ${cost}，当前 ${Math.floor(state.strategyPoints)}）` }
  }
  state.strategyPoints -= cost
  if (skill === 'double') {
    battle.doubleWinActive = true
    battle.log.unshift('启用「以退为进」：本回合胜场积分翻倍！')
  } else if (skill === 'shield') {
    battle.shieldActive = true
    battle.log.unshift('启用「倾听缓冲」：即使本回合被克制也不计对方胜场！')
  } else {
    battle.playerHand = battle.playerHand.map((c) => ({ ...c, power: c.power + 2 }))
    battle.log.unshift('启用「气势如虹」：全手牌说服力 +2！')
  }
  return { ok: true, message: '战术生效' }
}

export function playNegotiationCard(
  battle: NegotiationState,
  state: GameState,
  cardId: string
): void {
  if (battle.finished) return
  const card = battle.playerHand.find((c) => c.id === cardId)
  if (!card) return

  const p = battle.parentPreview
  let playerEff = card.power
  let parentEff = p.power
  let note = ''

  if (SUIT_META[card.suit].beats === p.suit) {
    playerEff += 4
    note = '克制对方思路（+4）'
  } else if (SUIT_META[p.suit].beats === card.suit) {
    parentEff += 4
    note = '被对方抓住话柄（对手+4）'
  } else {
    note = '正面交锋'
  }

  if (playerEff >= parentEff) {
    const pts = battle.doubleWinActive ? 2 : 1
    battle.playerScore += pts
    battle.log.unshift(`第 ${battle.round} 轮胜出（${note}：${playerEff} vs ${parentEff}），+${pts} 分`)
  } else if (battle.shieldActive) {
    battle.log.unshift(`第 ${battle.round} 轮虽落下风（${playerEff} vs ${parentEff}），但已用倾听化解！`)
  } else {
    battle.parentScore += 1
    battle.log.unshift(`第 ${battle.round} 轮惜败（${note}：${playerEff} vs ${parentEff}），对方 +1 分`)
  }

  battle.doubleWinActive = false
  battle.shieldActive = false

  if (battle.round >= 3 || battle.playerScore >= 2 || battle.parentScore >= 2) {
    battle.finished = true
    battle.won = battle.playerScore >= battle.parentScore
    return
  }

  battle.round += 1
  const suits: CardSuit[] = ['logic', 'emotion', 'grit']
  const nextSuit = suits[(state.turn + battle.round) % 3]
  const difficultyLv = Math.min(8, 1 + Math.floor(state.turn / 12))
  battle.parentPreview = {
    id: `p_${battle.round}`,
    suit: nextSuit,
    label: nextSuit === 'logic' ? '算成绩账' : nextSuit === 'emotion' ? '温柔关切' : '严格要求',
    power: 4 + difficultyLv + (battle.round === 3 ? 1 : 0)
  }
}

export function applyNegotiationOutcome(
  state: GameState,
  targetId: NegotiationTargetDef['id'],
  won: boolean,
  trustCost: number
): string {
  state.trust = Math.max(0, state.trust - trustCost)
  const target = NEGOTIATION_TARGETS.find((t) => t.id === targetId)
  if (!won) {
    state.negotiationLoseStreak = (state.negotiationLoseStreak ?? 0) + 1
    state.vitals.mood = clamp(state.vitals.mood - 4, 0, 999)
    const msg = `【家庭议事】${target?.name ?? '本次交涉'}未能说服爸妈（信任 -${trustCost}），但积累了经验——下次重谈信任消耗直接减半！`
    state.turnLog.unshift(msg)
    return msg
  }

  state.negotiationLoseStreak = 0
  if (!state.negotiationLevels) {
    state.negotiationLevels = { allowance: 0, sleep: 0, praise: 0, gearSubsidy: false }
  }
  if (targetId === 'allowance') {
    state.negotiationLevels.allowance = Math.min(4, state.negotiationLevels.allowance + 1)
  } else if (targetId === 'sleep') {
    state.negotiationLevels.sleep = Math.min(4, state.negotiationLevels.sleep + 1)
  } else if (targetId === 'praise') {
    state.negotiationLevels.praise = Math.min(4, state.negotiationLevels.praise + 1)
  } else if (targetId === 'gear_subsidy') {
    state.negotiationLevels.gearSubsidy = true
    state.money += 80
  }

  const moodGain = getRealAddValue(state, 'motivation', 6)
  state.vitals.mood = clamp(state.vitals.mood + moodGain, 0, 999)
  state.parentBond = clamp((state.parentBond ?? 46) + 4, 0, 100)
  const msg = `【议事成功】达成「${target?.name}」！${target?.rewardHint ?? ''}`
  state.turnLog.unshift(msg)
  return msg
}
