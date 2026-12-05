import type { ShopItem } from '../types/game'

export const SHOP_ITEMS: ShopItem[] = [
  // 永久学习装备
  {
    id: 'gear_lamp',
    name: '全光谱护眼台灯',
    category: 'gear',
    price: 85,
    minStage: 'elementary',
    once: true,
    desc: '柔和不刺眼的书桌伴侣，晚上写作业没那么容易眼干。',
    effectHint: '永久生效：每次学习精力消耗 -2，抗压 +2'
  },
  {
    id: 'gear_bluebook',
    name: '《五年中考/高考真题蓝皮书》',
    category: 'gear',
    price: 98,
    minStage: 'middle',
    once: true,
    desc: '厚实得能当哑铃，但每道母题都标得明明白白。',
    effectHint: '永久生效：全科学习真实收益 +8%，自律 +3'
  },
  {
    id: 'gear_tablet_pen',
    name: '平板电容手写笔',
    category: 'gear',
    price: 160,
    minStage: 'middle',
    once: true,
    unlocksStrategyId: 'tablet_notes',
    desc: '低延迟压感笔，把老师板书与错题截图直接整理进电子错题本。',
    effectHint: '解锁学习策略卡【平板无纸化笔记】并立即提升信息素养 +4'
  },
  {
    id: 'gear_anc_earphone',
    name: '主动降噪头戴耳机',
    category: 'gear',
    price: 190,
    minStage: 'high',
    once: true,
    desc: '一键隔绝课间喧闹和家里装修声，瞬间进入心流。',
    effectHint: '永久生效：学习压力增长 -20%，抗压 +3'
  },

  // 即时消耗品
  {
    id: 'item_ice_tea',
    name: '冰镇柠檬茶 + 烤肠',
    category: 'consumable',
    price: 18,
    minStage: 'elementary',
    desc: '校门口小卖部顶配下午茶，快乐立竿见影。',
    effectHint: '精力 +12，心情 +16，压力 -10'
  },
  {
    id: 'item_coffee',
    name: '冷萃美式咖啡包（一盒）',
    category: 'consumable',
    price: 38,
    minStage: 'middle',
    desc: '冲刺期提神醒脑，注意别空腹喝太多。',
    effectHint: '精力 +24，心情 +4，压力 +4'
  },
  {
    id: 'item_massage',
    name: '肩颈热敷贴礼盒',
    category: 'consumable',
    price: 45,
    minStage: 'middle',
    desc: '拯救长期低头刷题的颈椎与紧绷神经。',
    effectHint: '体魄 +10，压力 -18，精力 +10'
  },

  // 同学礼物
  {
    id: 'gift_milk_tea',
    name: '爆款芋泥波波奶茶',
    category: 'gift',
    price: 22,
    minStage: 'elementary',
    desc: '全校没有几个同学能拒绝的社交硬通货。',
    effectHint: '赠送给任意同学：好感 +8（林知夏/陈燃喜爱 +12）'
  },
  {
    id: 'gift_keychain',
    name: '二次元亚克力挂件 / 谷子',
    category: 'gift',
    price: 35,
    minStage: 'elementary',
    desc: '热门动画联名小挂件，挂在书包拉链上格外显眼。',
    effectHint: '赠送给任意同学：好感 +10（林知夏/陈燃喜爱 +15）'
  },
  {
    id: 'gift_mech_pencil',
    name: '限定款低重心自动铅笔',
    category: 'gift',
    price: 42,
    minStage: 'middle',
    desc: '黄铜配重，画辅助线和草稿纸演算手感一流。',
    effectHint: '赠送给任意同学：好感 +11（陆沉舟/苏晚晴喜爱 +16）'
  },
  {
    id: 'gift_novel',
    name: '精装科幻/散文选集',
    category: 'gift',
    price: 48,
    minStage: 'elementary',
    desc: '附带作者导读与书签，适合在课余换换脑子。',
    effectHint: '赠送给任意同学：好感 +12（林知夏/陆沉舟/苏晚晴喜爱 +16）'
  },
  {
    id: 'gift_wristband',
    name: '专业吸汗运动护腕',
    category: 'gift',
    price: 30,
    minStage: 'middle',
    desc: '打篮球、跑 1000 米擦汗最顺手。',
    effectHint: '赠送给任意同学：好感 +9（陈燃喜爱 +16）'
  }
]
