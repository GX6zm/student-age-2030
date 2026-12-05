import type { ParentTopicId, StageId } from '../types/game'

export interface ParentTopicDef {
  id: ParentTopicId
  name: string
  energyCost: number
  desc: string
  effectHint: string
}

export const PARENT_TOPICS: ParentTopicDef[] = [
  {
    id: 'chat',
    name: '聊聊近况与心事',
    energyCost: 12,
    desc: '晚饭后坐在客厅或阳台说说最近在学校的小烦恼。',
    effectHint: '压力 -12 · 心情 +8 · 情商 +2 · 亲子 +6'
  },
  {
    id: 'report',
    name: '汇报学习与成绩',
    energyCost: 12,
    desc: '给爸妈讲讲最近测验的进步或需要攻克的薄弱环节。',
    effectHint: '考得好拿鼓励金，考差也可化解焦虑 · 亲子 +7'
  },
  {
    id: 'allowance',
    name: '商量买书 / 装备经费',
    energyCost: 10,
    desc: '拿着想买的课外书单或文具清单找爸妈报预算（默契/情商越高批得越多）。',
    effectHint: '零花钱 +¥25~¥55 · 情商 +1 · 亲子 +4'
  },
  {
    id: 'family_day',
    name: '帮厨散步 · 周末时光',
    energyCost: 16,
    desc: '陪爸妈逛菜市场做顿好吃的或饭后散步半小时。',
    effectHint: '体魄 +4 · 心情 +10 · 压力 -10 · 亲子 +9'
  }
]

export const PARENT_CHAT_QUOTES: Record<StageId, string[]> = {
  elementary: [
    '老妈切好一盘西瓜递给你：“作业写完就早点洗漱睡觉，小学最要紧的是养成好习惯。”',
    '老爸摸摸你的头：“今天学校里交到新朋友没？零花钱不够记得跟家里说。”'
  ],
  middle: [
    '老妈把热牛奶放在你书桌角：“初中小科目一下子多起来正常，别自己憋着焦虑，有难处跟爸妈商量。”',
    '老爸边看新闻边笑着聊起你这个年纪的趣事：“只要尽力在认真走每一步，成绩单只是一次体检表。”'
  ],
  high: [
    '客厅台灯留着一盏暖光，老爸轻声说：“高三这一年家里不给你加无谓的压，把身体和心态稳住比什么都强。”',
    '老妈给你剥了个橘子：“2030 年还早着呢，先把手头这周过踏实，爸妈永远做你的退路。”'
  ]
}
