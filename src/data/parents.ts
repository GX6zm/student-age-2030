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
    name: '饭后唠两句学校的事',
    energyCost: 12,
    desc: '趁楼下小卖部不忙，坐餐桌边跟爸妈扯扯班里最近的新鲜事。',
    effectHint: '压力 -12 · 心情 +8 · 情商 +2 · 亲子 +6'
  },
  {
    id: 'report',
    name: '拿最近的卷子给家里看',
    energyCost: 12,
    desc: '把测验卷摊在饭桌上，考好了能讨点零花，考砸了也有人帮着顺口气。',
    effectHint: '考得好拿奖励金，考差也能松口气 · 亲子 +7'
  },
  {
    id: 'allowance',
    name: '报销买书和文具的账',
    energyCost: 10,
    desc: '列张单子找梁慧芳或周建国批一笔买教辅、替芯和资料的钱。',
    effectHint: '零花钱 +¥25~¥55 · 情商 +1 · 亲子 +4'
  },
  {
    id: 'family_day',
    name: '帮忙看店 · 河堤溜弯',
    energyCost: 16,
    desc: '帮着把新到的饮料码进冰柜，晚饭后一家三口沿着河堤走半小时。',
    effectHint: '体魄 +4 · 心情 +10 · 压力 -10 · 亲子 +9'
  }
]

export const PARENT_CHAT_QUOTES_BY_SPEAKER: Record<
  'mom' | 'dad',
  Record<StageId, string[]>
> = {
  mom: {
    elementary: [
      '梁慧芳切了半盘冰西瓜推过来：“手洗干净再拿，汁儿别滴在生字本上。写完赶紧去刷牙。”',
      '梁慧芳颠了颠腰上的零钱袋：“铅笔盒里橡皮还剩多大一块？又切碎了玩是不是，下回自己拿零花钱买。”'
    ],
    middle: [
      '梁慧芳把温牛奶搁在你桌角：“七八门课一下堆上来谁都犯迷糊，写不完也别熬过十一点，杯子喝完顺手冲了。”',
      '梁慧芳一边对进货单一边头也不抬：“校服袖口又蹭黑了，脱下来放盆里，明早我顺手给你搓出来。”'
    ],
    high: [
      '梁慧芳剥开一个砂糖橘塞你手里：“楼下收款音箱我九点半就关，谁来拍卷帘门都不开，你安生看你的题。”',
      '梁慧芳看了一眼墙上的挂钟：“题刷不完明天再刷，锅里留了两个荷包蛋，饿了自己去盛。”'
    ]
  },
  dad: {
    elementary: [
      '周建国把老花镜推到额头上，冲你挤挤眼：“货架顶上铁皮茶叶罐里压了两块钱，拿去买绿豆冰棍，别让你妈查出来。”',
      '周建国拍拍你脑门：“今天在班里没闯祸吧？赵老师那本绿点名册，你小子可别天天往上头挂号。”'
    ],
    middle: [
      '周建国对着电视新闻乐了一声：“考砸一回垮不了天。你爸当年背历史朝代背串了行，挨顿竹笋炒肉不也照样过来了。”',
      '周建国往你书包侧袋塞了瓶矿泉水：“下午看你在柜台后头叹气——题卡住了就下楼搬两箱水换换脑子。”'
    ],
    high: [
      '周建国压低嗓门递过来一罐热八宝粥：“高三这阵子累是真累。别闷在心里死扛，天塌下来还有老周顶着呢。”',
      '周建国合上磨白封皮的进货账本：“分高分低都是咱家儿子。把字写清楚、觉睡踏实，比什么都强。”'
    ]
  }
}

export const PARENT_CHAT_QUOTES: Record<StageId, string[]> = {
  elementary: [
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.mom.elementary,
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.dad.elementary
  ],
  middle: [
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.mom.middle,
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.dad.middle
  ],
  high: [
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.mom.high,
    ...PARENT_CHAT_QUOTES_BY_SPEAKER.dad.high
  ]
}
