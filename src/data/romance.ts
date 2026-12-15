import type { GameState } from '../types/game'
import { CLASSMATE_MAP } from './characters'

/**
 * 恋爱线规则（对齐 StudentAge 亲密度 0..520 体系）：
 * - 表白成功开启恋爱关系，初始亲密度 40
 * - 0/40/100/180/280/400 依次解锁情侣日常里程碑
 * - 超过 4 回合未约会触发冷淡衰减，降至 <= 10 时退回挚友
 */
export const ROMANCE_RULES = {
  startIntimacy: 40,
  maxIntimacy: 520,
  dateGain: 16,
  neglectAfterTurns: 4,
  neglectPenalty: 8,
  breakupAt: 10,
  warmAt: 120,
  deepAt: 280
} as const

export type RomanceTier = '暧昧期' | '热恋期' | '相守期'

export function getRomanceTier(intimacy: number): RomanceTier {
  if (intimacy >= ROMANCE_RULES.deepAt) return '相守期'
  if (intimacy >= ROMANCE_RULES.warmAt) return '热恋期'
  return '暧昧期'
}

export const LOVE_MILESTONES: Array<{
  minIntimacy: number
  title: string
  desc: string
}> = [
  { minIntimacy: 0, title: '操场散步', desc: '放学后沿着塑胶跑道慢慢走' },
  { minIntimacy: 40, title: '周六看电影', desc: '买好两杯果茶挑后排中间座位' },
  { minIntimacy: 100, title: '共享歌单', desc: '一人一只耳机，保存共同收藏夹' },
  { minIntimacy: 180, title: '换上情侣头像', desc: '班群和朋友圈悄悄换上暗糖头像' },
  { minIntimacy: 280, title: '书店寄语卡', desc: '互相给对方挑一本书夹进手写便签' },
  { minIntimacy: 400, title: '约定 2030 坐标', desc: '把志愿城市并排写在同一页草稿纸上' }
]

export function getRomancePartnerId(
  state: Pick<GameState, 'classmates'>
): string | null {
  for (const [id, cs] of Object.entries(state.classmates)) {
    const def = CLASSMATE_MAP[id]
    if (cs.relationMode === 'romance' && def?.canRomance && !def.isPlaceholder) return id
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
    { title: '步数比赛', text: '这次谁也没赢，走到路灯亮起才发现已经绕着梧桐街走了三圈。' }
  ],
  su_wanqing: [
    { title: '图书馆角落', text: '晚晴把半本书推过来，你们安静地并肩读到闭馆铃响。' },
    { title: '星空课', text: '她指着夜空一颗颗报出名字，最后小声说：“你是我唯一没算过变量的那个。”' },
    { title: '雨伞下', text: '一把伞刚好够两个人，她理性地测算过风向，然后不动声色往你这边倾斜了半寸。' }
  ],
  heroine_3: [
    { title: '操场夕阳散步', text: '微风拂过红色跑道，你们在并肩聊天里记住了彼此的脚步声。' }
  ],
  heroine_4: [
    { title: '安静书桌', text: '在图书馆长桌的两端偷偷递过去一张写着玩笑话的便利贴。' }
  ],
  heroine_5: [
    { title: '商业街书店', text: '顺着梧桐商业街一路逛到路灯亮起，顺便挑了一枚同款徽章。' }
  ],
  heroine_6: [
    { title: '创客露台', text: '调试完方案后趴在露台栏杆上看整座滨河小城的夜景。' }
  ]
}

export const BOND_EPILOGUE: Record<RomanceTier, string> = {
  暧昧期: '这段心动还停留在含蓄的试探里，你们约好毕业后继续认真地了解彼此。',
  热恋期: '你们把约会写进了每个月的日程，异地也没有让这段感情冷下来。',
  相守期: '十二年的陪伴在这一年落成了笃定：无论去往哪座城市，你们都已经是彼此最坚定的港湾。'
}
