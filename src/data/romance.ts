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
  { minIntimacy: 0, title: '放学绕路', desc: '下晚自习故意不走近道，沿着西操场外墙多绕半圈' },
  { minIntimacy: 40, title: '周末早场电影', desc: '揣着两杯少冰果茶，专挑学生票半价的周六上午场' },
  { minIntimacy: 100, title: '分一只有线耳机', desc: '公交最后一排一人塞一只耳机，听同一张歌单' },
  { minIntimacy: 180, title: '只有俩人懂的头像', desc: '换上一左一右两只猫头像，陈燃在班群问了半天也没招' },
  { minIntimacy: 280, title: '旧书店夹纸条', desc: '在老街书店各自挑一本书，结账前偷偷往扉页塞张折角便签' },
  { minIntimacy: 400, title: '同城志愿草稿', desc: '拿铅笔把同一座城市的几所学校圈在同一页招生目录上' }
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
    { title: '老街银杏叶', text: '走过老商业街那排银杏树时，林知夏捡了片没虫眼的黄叶子，顺手压进你英语书第三十页。' },
    { title: '分一只耳机', text: '坐在河堤石墩上一人塞一只耳机，放到一半跳出她初中录的口算备忘语音，她脸红着抢过去按掉。' },
    { title: '小卖部冰柜', text: '绕着河堤走了三圈，最后还是晃回你家小卖部冰柜前，一人剥了一根一块五的绿豆冰棍。' }
  ],
  su_wanqing: [
    { title: '闭馆前三分钟', text: '区图书馆闭馆铃响起前，苏晚晴把写满批注的半页草稿纸推过来，在背面画了个很小的勾。' },
    { title: '便利店热豆浆', text: '晚自习下课起了风，她在街口便利店买了两杯热豆浆，把没插吸管的那杯塞进你外套口袋暖手。' },
    { title: '一把黑折伞', text: '阵雨来得急，伞面不大，走到公交站台时你才发现她右肩校服湿了一小块。' }
  ],
  heroine_3: [
    { title: '西操场看台', text: '跑道边的路灯刚亮起来，并排坐在看台最高一阶吹风喝汽水。' }
  ],
  heroine_4: [
    { title: '阅览室靠窗桌', text: '隔着一摞参考书递过去一张写了冷笑话的黄色便利贴。' }
  ],
  heroine_5: [
    { title: '老街旧书摊', text: '沿着青石板街慢慢逛到打烊，在琴行隔壁挑了一枚铁皮小徽章。' }
  ],
  heroine_6: [
    { title: '活动室天台', text: '收拾完桌上的零件盒，趴在走廊栏杆上看远处老街的灯一盏盏亮起来。' }
  ]
}

export const BOND_EPILOGUE: Record<RomanceTier, string> = {
  暧昧期: '毕业前那点没挑破的心思留到了暑假，上了大学两人还每天在聊天框里续着那团没断过的火花。',
  热恋期: '大学报到后每个月底总要凑一张周五傍晚的高铁票，站台出站口永远有人拎着热奶茶等。',
  相守期: '从滨河老街一路走到大学毕业租第一间小屋，搬家纸箱最上头还收着高中写满字的那叠草稿纸。'
}
