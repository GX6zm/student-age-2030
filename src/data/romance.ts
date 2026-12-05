import type { GameState } from '../types/game'

/** 恋爱线规则：确认关系后进入「亲密度」经营，冷落会渐行渐远 */
export const ROMANCE_RULES = {
  startIntimacy: 40,
  /** 每次约会基础亲密度增益 */
  dateGain: 7,
  /** 超过多少回合未约会开始冷淡 */
  neglectAfterTurns: 4,
  neglectPenalty: 3,
  /** 亲密度降到该值及以下，关系降级为挚友 */
  breakupAt: 10,
  warmAt: 60,
  deepAt: 80
} as const

export type RomanceTier = '暧昧期' | '热恋期' | '相守期'

export function getRomanceTier(intimacy: number): RomanceTier {
  if (intimacy >= ROMANCE_RULES.deepAt) return '相守期'
  if (intimacy >= ROMANCE_RULES.warmAt) return '热恋期'
  return '暧昧期'
}

export function getRomancePartnerId(
  state: Pick<GameState, 'classmates'>
): string | null {
  for (const [id, cs] of Object.entries(state.classmates)) {
    if (cs.relationMode === 'romance') return id
  }
  return null
}

export interface DateScene {
  title: string
  text: string
}

export const DATE_SCENES: Record<string, DateScene[]> = {
  lin_zhixia: [
    { title: '银杏道', text: '你们沿着银杏道慢慢走，知夏把一片金黄的叶子夹进你的笔记本。' },
    { title: '分一副耳机', text: '一人一只耳机，歌单是她从小学一直留到现在的那份。' },
    { title: '步数比赛', text: '这次谁也没赢，走到路灯亮起才发现已经绕了操场十圈。' }
  ],
  lu_chenzhou: [
    { title: '解一道题', text: '他把最难的那道题推到你面前：“这次，我想听你的解法。”' },
    { title: '天台风', text: '沉舟难得合上了习题册，说起了没对任何人讲过的志愿。' },
    { title: '夜宵摊', text: '他嘴上说着“只是顺路”，却把热汤里的香菜一根根挑了出去。' }
  ],
  chen_ran: [
    { title: '海边骑行', text: '陈燃骑在前面，回头喊你跟上，风把两个人的笑声都吹散了。' },
    { title: '社团展台', text: '她把你的名字写进了新海报的角落，说这是“合伙人”的待遇。' },
    { title: '操场夜跑', text: '最后一圈她慢下来，和你并肩，把终点线走成了很长的一段路。' }
  ],
  su_wanqing: [
    { title: '图书馆角落', text: '晚晴把半本书推过来，你们安静地读到闭馆铃响。' },
    { title: '星空课', text: '她指着夜空一颗颗报出名字，最后说：“你是我唯一没数错的那颗。”' },
    { title: '雨伞下', text: '一把伞刚好够两个人，她理性地计算过，然后装作没算过。' }
  ]
}

export const BOND_EPILOGUE: Record<RomanceTier, string> = {
  暧昧期: '这段心动还停留在含蓄的试探里，你们约好毕业后继续认真地了解彼此。',
  热恋期: '你们把约会写进了每个月的日程，异地也没有让这段感情冷下来。',
  相守期: '十二年的陪伴在这一年落成了笃定：无论去往哪座城市，你们都已经是彼此的家。'
}
