import type { ShopItem } from '../types/game'

export const SHOP_ITEMS: ShopItem[] = [
  // 永久学习装备
  {
    id: 'gear_lamp',
    name: '长臂护眼台灯',
    category: 'gear',
    price: 85,
    minStage: 'elementary',
    once: true,
    desc: '夹在小卖部二楼书桌边沿的暖白光台灯，晚上抄错题没那么刺眼。',
    effectHint: '永久生效：每次学习精力消耗 -2，抗压 +2'
  },
  {
    id: 'gear_bluebook',
    name: '《五年真题分类蓝皮书》',
    category: 'gear',
    price: 98,
    minStage: 'middle',
    once: true,
    desc: '厚得能垫桌脚，历年常考题型和易错陷阱按章节拆得清清楚楚。',
    effectHint: '永久生效：全科学习真实收益 +6%，自律 +3'
  },
  {
    id: 'gear_tablet_pen',
    name: '防滑电容手写笔',
    category: 'gear',
    price: 160,
    minStage: 'middle',
    once: true,
    unlocksStrategyId: 'tablet_notes',
    desc: '笔尖缠了一圈防打滑胶带，随手裁卷子截图写批注比抄题快一倍。',
    effectHint: '解锁学习策略卡【平板无纸化笔记】并立即提升信息素养 +4'
  },
  {
    id: 'gear_anc_earphone',
    name: '包耳式降噪耳机',
    category: 'gear',
    price: 190,
    minStage: 'high',
    once: true,
    desc: '戴上就能把楼下小卖部的扫码播报声和走廊追打声挡在外面。',
    effectHint: '永久生效：学习压力增长 -20%，抗压 +3'
  },

  // 即时消耗品
  {
    id: 'item_ice_tea',
    name: '大桶冰柠檬水 + 淀粉烤肠',
    category: 'consumable',
    price: 18,
    minStage: 'elementary',
    desc: '校门后街摊位标配，一口冰水一口焦脆烤肠，考砸的闷气能消一半。',
    effectHint: '精力 +12，心情 +16，压力 -10'
  },
  {
    id: 'item_coffee',
    name: '袋装黑咖啡液（十条装）',
    category: 'consumable',
    price: 38,
    minStage: 'middle',
    desc: '撕开兑进冰牛奶就能喝，晚自习困得点头时顶一节课，空腹别猛灌。',
    effectHint: '精力 +24，心情 +4，压力 +4'
  },
  {
    id: 'item_massage',
    name: '蒸汽热敷颈贴（一盒）',
    category: 'consumable',
    price: 45,
    minStage: 'middle',
    desc: '低头刷完两套理综卷往后脖颈贴一片，酸胀的肩膀能松快不少。',
    effectHint: '体魄 +10，压力 -18，精力 +10'
  },

  // 同学礼物
  {
    id: 'gift_milk_tea',
    name: '三分糖芋泥波波奶茶',
    category: 'gift',
    price: 22,
    minStage: 'elementary',
    desc: '老街奶茶店排长队的招牌款，冬天捧在手里能当暖手宝。',
    effectHint: '赠送给任意同学：好感 +8（林知夏/陈燃喜爱 +12）'
  },
  {
    id: 'gift_keychain',
    name: '新番联名亚克力挂件',
    category: 'gift',
    price: 35,
    minStage: 'elementary',
    desc: '文具店盲袋拆出来的双闪挂件，别在帆布书包拉链上走路叮当响。',
    effectHint: '赠送给任意同学：好感 +10（林知夏/陈燃喜爱 +15）'
  },
  {
    id: 'gift_mech_pencil',
    name: '黄铜低重心自动铅笔',
    category: 'gift',
    price: 42,
    minStage: 'middle',
    desc: '握笔处带滚花防滑纹，画几何辅助线和涂答题卡不断芯。',
    effectHint: '赠送给任意同学：好感 +11（陆沉舟/苏晚晴喜爱 +16）'
  },
  {
    id: 'gift_novel',
    name: '布面精装短篇小说集',
    category: 'gift',
    price: 48,
    minStage: 'elementary',
    desc: '老街书店新到的译文选集，里头夹着一张印有插画的藏书票。',
    effectHint: '赠送给任意同学：好感 +12（林知夏/陆沉舟/苏晚晴喜爱 +16）'
  },
  {
    id: 'gift_wristband',
    name: '加厚毛巾棉运动护腕',
    category: 'gift',
    price: 30,
    minStage: 'middle',
    desc: '夏天打半场球或跑完一千米抬手就能擦汗，洗多少回也不松垮。',
    effectHint: '赠送给任意同学：好感 +9（陈燃喜爱 +16）'
  }
]
