import type {
  CharacterTendencies,
  CoreAttrId,
  DifficultyId,
  MoodModeId,
  PersonalityMechanismId,
  RelationTierId,
  StageId,
  TalentId,
  WorldviewId
} from '../types/game'

/** 三维属性 1..11 级阈值（1:1 对齐 StudentAge AchIncreaseCfg） */
export const ATTR_THRESHOLDS = [
  25, 45, 80, 130, 200, 300, 450, 670, 950, 1300, 1600
] as const

export const ATTR_RANK_LABELS = [
  'Lv.0 启蒙',
  'Lv.1 入门',
  'Lv.2 初成',
  'Lv.3 熟练',
  'Lv.4 进阶',
  'Lv.5 骨干',
  'Lv.6 卓越',
  'Lv.7 拔尖',
  'Lv.8 S级',
  'Lv.9 SS级',
  'Lv.10 SSS级',
  'Lv.11 L·突破极限'
] as const

/** 阅历 1..10 级阈值（1:1 对齐 PersonalityLevelCfg） */
export const EXP_THRESHOLDS = [
  15, 40, 80, 140, 230, 350, 500, 700, 950, 1300
] as const

/** 成就称号 1..10 阶（1:1 对齐 AchRankCfg） */
export const ACH_TITLES: Array<{ threshold: number; title: string }> = [
  { threshold: 15, title: '进步学生' },
  { threshold: 40, title: '三好学生' },
  { threshold: 80, title: '优秀学生' },
  { threshold: 140, title: '先进个人' },
  { threshold: 230, title: '三好标兵' },
  { threshold: 350, title: '优秀班干' },
  { threshold: 500, title: '校园十佳' },
  { threshold: 700, title: '德育之星' },
  { threshold: 950, title: '校园之星' },
  { threshold: 1300, title: '2030传奇' }
]

/** 6 阶社交关系与容量占用（1:1 对齐 RelationCfg） */
export interface RelationTierDef {
  id: RelationTierId
  label: string
  minFavor: number
  capacityCost: number
  passivePerk: string
}

export const RELATION_TIERS: RelationTierDef[] = [
  { id: 'stranger', label: '熟人', minFavor: 0, capacityCost: 0, passivePerk: '无额外占用' },
  { id: 'friend', label: '朋友', minFavor: 30, capacityCost: 0, passivePerk: '每回合少量阅历' },
  { id: 'buddy', label: '好友', minFavor: 80, capacityCost: 1, passivePerk: '每回合 +0.5 信任，解锁专属共学' },
  { id: 'close', label: '密友', minFavor: 150, capacityCost: 3, passivePerk: '每回合 +0.5 心情/成就，中学可表白' },
  { id: 'bestie', label: '挚友', minFavor: 250, capacityCost: 6, passivePerk: '挚友特性 100% 全力生效' },
  { id: 'soulmate', label: '至交', minFavor: 400, capacityCost: 10, passivePerk: '特性强化 + 终极纪念' }
]

export const LOVER_CAPACITY_COST = 5

/** 同回合重复找同一位同学互动时的热情消耗阶梯（SocialCostCfg） */
export const SOCIAL_COST_TABLE = [
  1.0, 1.2, 1.4, 1.6, 1.8, 2.1, 2.5, 3.0, 4.0, 5.0, 6.0
] as const

/** 主动学习按学段与本回合学习次数的递增动力消耗（对标 StudyMethodIncresseCfg） */
export const STUDY_MOTIVATION_COST: Record<StageId, number[]> = {
  elementary: [2, 3, 4, 6, 8, 10, 12, 15, 18, 22],
  middle: [4, 6, 8, 11, 14, 17, 21, 26, 31, 36],
  high: [6, 9, 12, 15, 18, 21, 25, 30, 36, 42]
}

/** 平时分双分支对数曲线参数（1:1 对齐 ScoreFormulaCfg） */
export const SCORE_FORMULA_PARAMS: Record<
  StageId,
  { pos: [number, number, number, number, number, number]; neg: [number, number, number, number, number, number] }
> = {
  elementary: {
    pos: [56.7, 40, 1.4, 11, 3, 0],
    neg: [113, -80, -1.8, 30, 5, 0]
  },
  middle: {
    pos: [63, 42, 1.5, 8, 3, 0],
    neg: [122, -80, -1.71, 30, 5, 0]
  },
  high: {
    pos: [53, 70, 2.2, 10, 3, 0],
    neg: [129.45, -80, -3.0, 20, 5, 0]
  }
}

/** 12 档学习段位（ScoreRankCfg） */
export interface StudyRankTierDef {
  level: number
  label: string
  minRatio: number // normalized score ratio (total / fullTotal)
  turnMoney: number
  turnAch: number
}

export const STUDY_RANK_TIERS: StudyRankTierDef[] = [
  { level: 1, label: '垫底', minRatio: 0, turnMoney: -2, turnAch: 0 },
  { level: 2, label: '学渣', minRatio: 0.42, turnMoney: 0, turnAch: 0 },
  { level: 3, label: '末游', minRatio: 0.50, turnMoney: 1, turnAch: 0 },
  { level: 4, label: '下游', minRatio: 0.58, turnMoney: 2, turnAch: 1 },
  { level: 5, label: '中游', minRatio: 0.65, turnMoney: 3, turnAch: 1.5 },
  { level: 6, label: '上游', minRatio: 0.72, turnMoney: 5, turnAch: 2.5 },
  { level: 7, label: '尖子', minRatio: 0.78, turnMoney: 7, turnAch: 4 },
  { level: 8, label: '顶尖', minRatio: 0.83, turnMoney: 9, turnAch: 5.5 },
  { level: 9, label: '卓越', minRatio: 0.87, turnMoney: 11, turnAch: 7 },
  { level: 10, label: '学霸', minRatio: 0.91, turnMoney: 13, turnAch: 8.5 },
  { level: 11, label: '学神', minRatio: 0.945, turnMoney: 15, turnAch: 10 },
  { level: 12, label: '传奇', minRatio: 0.975, turnMoney: 18, turnAch: 12 }
]

/** 难度模式（GameDiffCfg） */
export const DIFFICULTIES: Array<{
  id: DifficultyId
  name: string
  desc: string
  gainRateBonus: number
  honorMultiplier: number
}> = [
  {
    id: 'story',
    name: '剧情模式',
    desc: '三维/成就/阅历/动力获取率 +50%，适合轻松体验全员剧情与多结局',
    gainRateBonus: 0.5,
    honorMultiplier: 1.0
  },
  {
    id: 'normal',
    name: '普通模式',
    desc: '经典《学生时代》硬核平衡曲线，结算荣誉点 +50%',
    gainRateBonus: 0,
    honorMultiplier: 1.5
  },
  {
    id: 'hardcore',
    name: '冲刺模式',
    desc: '标准获取 + 高中压力强化，考验极致规划，结算荣誉点 +80%',
    gainRateBonus: 0,
    honorMultiplier: 1.8
  }
]

/** 开局 10 项天赋（TalentCfg） */
export const TALENTS: Array<{
  id: TalentId
  name: string
  baseValue: number
  perLevel: number
  maxLevel: number
  desc: string
}> = [
  { id: 'init_logic', name: '聪慧过人', baseValue: 6, perLevel: 4, maxLevel: 5, desc: '初始智力 +4/级' },
  { id: 'init_eq', name: '善解人意', baseValue: 6, perLevel: 4, maxLevel: 5, desc: '初始情商 +4/级' },
  { id: 'init_health', name: '茁壮成长', baseValue: 6, perLevel: 4, maxLevel: 5, desc: '初始体魄 +4/级' },
  { id: 'read_speed', name: '一目十行', baseValue: 10, perLevel: 3, maxLevel: 5, desc: '阅读速度 +3 页/级' },
  { id: 'energy_rec', name: '精力充沛', baseValue: 14, perLevel: 2, maxLevel: 5, desc: '回合精力恢复 +2/级' },
  { id: 'turn_motivation', name: '野心勃勃', baseValue: 4, perLevel: 0.6, maxLevel: 5, desc: '每回合动力 +0.6/级' },
  { id: 'turn_money', name: '小有积蓄', baseValue: 8, perLevel: 2, maxLevel: 5, desc: '每回合零花钱 +¥2/级' },
  { id: 'turn_exp', name: '见微知著', baseValue: 2, perLevel: 0.6, maxLevel: 5, desc: '每回合阅历 +0.6/级' },
  { id: 'turn_trust', name: '乖巧懂事', baseValue: 2, perLevel: 0.5, maxLevel: 5, desc: '每回合信任 +0.5/级' },
  { id: 'turn_mood', name: '无忧无虑', baseValue: 2, perLevel: 0.8, maxLevel: 5, desc: '每回合心情 +0.8/级' }
]

/** 4 项人格机制（对标写日记 / 社交圈 / 转变心态 / 座右铭） */
export const PERSONALITY_MECHANISMS: Array<{
  id: PersonalityMechanismId
  name: string
  tagline: string
  costHint: string
  desc: string
}> = [
  {
    id: 'diary',
    name: '写日记',
    tagline: '每日复盘心情与细碎微光',
    costHint: '8 精力',
    desc: '将近期情绪与感悟落于纸面：心情 +6、阅历 +4、成就 +3'
  },
  {
    id: 'social_circle',
    name: '班级小圈',
    tagline: '消息灵通的人缘枢纽',
    costHint: '10 精力',
    desc: '分享校园趣闻：热情 +6、当前在场同学好感 +4'
  },
  {
    id: 'mood_shift',
    name: '转变心态',
    tagline: '高兴 / 沉淀 / 燃志 / 专注 自由切换',
    costHint: '5 心情',
    desc: '切换心境：高兴(+2心情/回合)、沉淀(+2阅历/回合)、燃志(+15%体魄获取)、专注(+15%智力获取)'
  },
  {
    id: 'motto',
    name: '个人座右铭',
    tagline: '自我鞭策的成长信条',
    costHint: '随等级消耗心情',
    desc: '立下座右铭升级自我要求：每次强化永久提供动力/学习加成'
  }
]

export const MOOD_MODES: Record<MoodModeId, { label: string; desc: string }> = {
  happy: { label: '高兴', desc: '每回合心情额外 +2' },
  sad: { label: '沉淀', desc: '每回合阅历额外 +2' },
  angry: { label: '燃志', desc: '体魄获取率 +15%' },
  focus: { label: '专注', desc: '智力获取率 +15%' }
}

/** 六维性格倾向 100 档被动说明 */
export const TENDENCY_META: Array<{
  key: keyof CharacterTendencies
  name: string
  perk100: string
  career200: string
}> = [
  { key: 'upright', name: '正直', perk100: '信任获取率 +10%', career200: '数字合规律师/法制方向' },
  { key: 'rebel', name: '叛逆', perk100: '阅历获取率 +10%', career200: '独立游戏制作人方向' },
  { key: 'greed', name: '进取', perk100: '零花钱被动收入 +10%', career200: '产业投研/创业方向' },
  { key: 'tact', name: '圆滑', perk100: '情商获取率 +10%', career200: '公共管理/外交方向' },
  { key: 'calm', name: '冷静', perk100: '智力获取率 +10%', career200: '大模型架构/基础科研方向' },
  { key: 'brave', name: '勇敢', perk100: '体魄获取率 +10%', career200: '具身智能/航天工程方向' }
]

/** 方法论（智力 Lv1~5 & 探索解锁，每个额外 +2 学习效率） */
export const METHODOLOGIES: Array<{ id: string; name: string; desc: string }> = [
  { id: 'meth_feynman', name: '费曼讲题法', desc: '主动学习效率 +2，互讲错题与复习收益 +12%' },
  { id: 'meth_mistake', name: '三色错题归因', desc: '学习效率 +2，AI 水分产生 -20%' },
  { id: 'meth_pomodoro', name: '番茄双时段', desc: '学习效率 +2，学习额外恢复 +1 心情' },
  { id: 'meth_mindmap', name: '知识树导图', desc: '学习效率 +2，跨科切换额外智力 +1' },
  { id: 'meth_review', name: '艾宾浩斯回顾', desc: '学习效率 +2，遗忘速率 -25%' },
  { id: 'meth_sport_gear', name: '工欲善其事', desc: '学习效率 +2，阅读速度 +3' }
]

/** 价值观（情商 Lv1~5 解锁，每个额外 +0.5 热情/回合） */
export const VALUES_LIST: Array<{ id: string; name: string; desc: string }> = [
  { id: 'val_empathy', name: '推己及人', desc: '热情 +0.5/回合，好感获取率 +8%' },
  { id: 'val_sincere', name: '坦诚相待', desc: '热情 +0.5/回合，信任获取率 +10%' },
  { id: 'val_curious', name: '保持好奇', desc: '热情 +0.5/回合，阅历获取率 +10%' },
  { id: 'val_nostalgia', name: '见物念旧', desc: '热情 +0.5/回合，珍视物品加成微幅放大' },
  { id: 'val_insight', name: '敏锐共情', desc: '热情 +0.5/回合，挚友特性提前在「密友(150)」即可生效 70%' },
  { id: 'val_balance', name: '松弛有度', desc: '热情 +0.5/回合，心情自然衰减减缓' }
]

/** 成就 3 选 1 激励（14 种，含沉思与突破极限） */
export interface AchIncentiveDef {
  id: string
  name: string
  desc: string
  repeatable?: boolean
  requiresMeditation?: number
}

export const ACH_INCENTIVES: AchIncentiveDef[] = [
  { id: 'inc_hardcore', name: '硬核学习者', desc: '智力获取率 +12%，主动学习基础进度 +10%' },
  { id: 'inc_collector', name: '手账收藏家', desc: '每次阅读书本章节额外 +1.5 成就与 +2 心情' },
  { id: 'inc_reader', name: '深度阅读者', desc: '阅读速度 +6 页/回合，阅历获取率 +12%' },
  { id: 'inc_housework', name: '生活小管家', desc: '帮工攒钱零花钱 +30%，每回合 +1 信任' },
  { id: 'inc_problem', name: '资深做题家', desc: '策略点每回合 +4，完成作业额外 +0.6 进度' },
  { id: 'inc_earlybird', name: '早睡早起派', desc: '每回合精力恢复 +8，精力保留上限 +12' },
  { id: 'inc_icebreaker', name: '社交破冰者', desc: '好感获取率 +15%，偶遇额外 +1 好感' },
  { id: 'inc_solo', name: '闭门修炼', desc: '未恋爱时，全三维获取率 +12%' },
  { id: 'inc_tech', name: 'AI 驯兽师', desc: 'AI 找茬胜利额外清除更多水分，信息素养转化 +10%' },
  { id: 'inc_iron', name: '铁人三项', desc: '体魄获取率 +15%，考场免疫首次卡壳' },
  { id: 'inc_meditation', name: '沉思', desc: '立即获得 100 情绪安定（+20 心情 +15 动力），累计 3 次可开启「突破极限」', repeatable: true },
  { id: 'inc_limit_break', name: '突破极限', desc: '解锁自选一项三维上限至 L 级(1600) 且该项获取率 +10%', requiresMeditation: 3 }
]

/** 高中四大人生观（WorldviewCfg，于高一或阅历 Lv5 解锁） */
export const WORLDVIEWS: Array<{
  id: WorldviewId
  name: string
  subtitle: string
  basePerk: string
  lvUpPerk: string
}> = [
  {
    id: 'progress',
    name: '进步人生观',
    subtitle: '不断超越昨天的自己',
    basePerk: '全科学习效率 +12%；掌握新知识点/完成复习时额外产出动力',
    lvUpPerk: '每次升级：学习压力略增但成就与动力转化率飙升（单身再 +25%）'
  },
  {
    id: 'companion',
    name: '陪伴人生观',
    subtitle: '并肩走过比独自抵达更重要',
    basePerk: '关注上限升至 5 人，社交容量 +5，热情恢复 +2/回合',
    lvUpPerk: '每次升级：好感获取率 +4%、恋人亲密度加成提升与共学效率上升'
  },
  {
    id: 'responsibility',
    name: '责任人生观',
    subtitle: '以行动回应信任与期待',
    basePerk: '每获得信任时同步附赠 30% 随机三维属性，抗压提升更快',
    lvUpPerk: '每次升级：家庭议事/社团/兼职收益全面提高'
  },
  {
    id: 'free',
    name: '洒脱人生观',
    subtitle: '心无挂碍，万物皆可为我所用',
    basePerk: '心情每回合恢复 +4；心情 ≥ 120 时体魄与全三维额外 +10%',
    lvUpPerk: '每次升级：降低学习压力扣减并提升复习与阅读悟性'
  }
]

/** 探索点树（3 阶 9 项） */
export const EXPLORE_PERKS: Array<{
  id: string
  tier: 1 | 2 | 3
  cost: number
  name: string
  desc: string
}> = [
  { id: 'exp_habit', tier: 1, cost: 1, name: '高效早自习习惯', desc: '完成作业不再消耗心情，基础学习效率 +8%' },
  { id: 'exp_notes', tier: 1, cost: 1, name: '借阅学霸笔记', desc: '单科学习效率保底不低于 75%' },
  { id: 'exp_warm', tier: 1, cost: 1, name: '细水长流', desc: '全同学好感获取率 +10%' },
  { id: 'exp_tendency_amp', tier: 2, cost: 2, name: '知行合一', desc: '性格倾向达 100 后的获取率加成翻倍（+10% → +20%）' },
  { id: 'exp_bookworm', tier: 2, cost: 2, name: '博览群书', desc: '每回合自动阅读速度 +10，买书享 8 折' },
  { id: 'exp_focus_mind', tier: 2, cost: 2, name: '心流守恒', desc: '学习压力对心情的扣减减少 25%' },
  { id: 'exp_social_master', tier: 3, cost: 3, name: '高情商统筹', desc: '社交容量永久 +8，每回合热情回复 +2' },
  { id: 'exp_exam_aura', tier: 3, cost: 3, name: '考场大心脏', desc: '大考棋盘初始步数 +2，所有考试发挥 +2.5%' },
  { id: 'exp_vow_single', tier: 3, cost: 3, name: '专注誓约', desc: '未确认恋爱时，智力/体魄获取率 +20%（表白后自动失效）' }
]

/** 高中策略点解锁项（消耗 strategyPoints） */
export const HIGH_SCHOOL_STRATEGY_COSTS = [15, 22, 30, 40, 52, 65] as const

export const HIGH_SCHOOL_STRATEGIES: Array<{
  id: string
  name: string
  desc: string
}> = [
  { id: 'hs_deep_drill', name: '专题压轴突破', desc: '主动学习基础进度 +15%，高分段不再卡顿' },
  { id: 'hs_fast_read', name: '快速阅读审题', desc: '阅读速度 +8，大考棋盘多获 1 个透视 clues' },
  { id: 'hs_error_analyze', name: '精密错因归类', desc: '复习与错题挤水分效果 +35%' },
  { id: 'hs_mock_sprint', name: '模考节奏分配', desc: '高三模拟考与高考发挥稳定提升 +2%' },
  { id: 'hs_mind_shield', name: '考前心理脱敏', desc: '每回合学习压力影响再减 15%' },
  { id: 'hs_all_round', name: '全能冲刺模式', desc: '全三维获取率 +10%，强基/竞赛转换效率 +20%' }
]

/** 时光档案馆（多周目荣誉商店，1:1 对标 HonorShopCfg） */
export const HONOR_SHOP_ITEMS: Array<{
  id: string
  name: string
  cost: number
  category: 'talent' | 'convenience' | 'companion' | 'challenge'
  desc: string
}> = [
  { id: 'shop_talent_1', name: '天赋点扩容 I（+2点）', cost: 150, category: 'talent', desc: '新周目开局额外获得 2 点天赋分配' },
  { id: 'shop_talent_2', name: '天赋点扩容 II（+2点）', cost: 300, category: 'talent', desc: '新周目开局再额外获得 2 点天赋分配' },
  { id: 'shop_talent_3', name: '天赋点扩容 III（+3点）', cost: 500, category: 'talent', desc: '新周目开局再额外获得 3 点天赋分配' },
  { id: 'shop_talent_4', name: '天赋点扩容 IV（+3点）', cost: 800, category: 'talent', desc: '新周目开局再额外获得 3 点天赋分配（累计最高 +10）' },
  { id: 'shop_skip_minigame', name: '一键结算通行证', cost: 200, category: 'convenience', desc: '曾通关过的小游戏可直接拿平均高分收益跳过' },
  { id: 'shop_carry_energy', name: '午休蓄能体质', cost: 350, category: 'convenience', desc: '跨回合精力保留上限永久 +10' },
  { id: 'shop_pocket_money', name: '压岁钱投资账户', cost: 250, category: 'convenience', desc: '新周目初始零花钱 +¥120' },
  { id: 'shop_lin_trait', name: '同伴深层特性：林知夏', cost: 300, category: 'companion', desc: '林知夏在好友阶段即提供额外每回合心情与减压加成' },
  { id: 'shop_su_trait', name: '同伴深层特性：苏晚晴', cost: 300, category: 'companion', desc: '苏晚晴好感提升时额外提升全科学习效率 +5%' },
  { id: 'shop_triathlon', name: '全能青春认证', cost: 450, category: 'challenge', desc: '允许单周目成就奖励池提前刷新高阶特质' }
]

/** 周目结算 8 档荣誉评级（HonorRankCfg） */
export const HONOR_RANKS: Array<{
  minScore: number
  title: string
  baseHonor: number
}> = [
  { minScore: 0, title: '平淡走过', baseHonor: 80 },
  { minScore: 900, title: '青涩足迹', baseHonor: 140 },
  { minScore: 1500, title: '小有所成', baseHonor: 220 },
  { minScore: 2200, title: '校园风采', baseHonor: 320 },
  { minScore: 3000, title: '远近闻名', baseHonor: 450 },
  { minScore: 3800, title: '时代答卷人', baseHonor: 620 },
  { minScore: 4600, title: '名动校园', baseHonor: 820 },
  { minScore: 5400, title: '2030 传奇', baseHonor: 1050 }
]

/** 家庭议事交涉项目 */
export interface NegotiationTargetDef {
  id: 'allowance' | 'sleep' | 'praise' | 'gear_subsidy'
  name: string
  baseDifficulty: number // trust cost before half-price retry
  maxLevel: number
  desc: string
  rewardHint: string
}

export const NEGOTIATION_TARGETS: NegotiationTargetDef[] = [
  {
    id: 'allowance',
    name: '申请提高每周零花钱',
    baseDifficulty: 10,
    maxLevel: 4,
    desc: '拿出理性记账清单与学习规划，和妈妈商量增加固定零花钱。',
    rewardHint: '每级永久提升每回合被动零花钱 +¥10'
  },
  {
    id: 'sleep',
    name: '协商放宽晚睡与作息',
    baseDifficulty: 16,
    maxLevel: 4,
    desc: '证明自己效率够高且作息稳定，争取更充沛的休息恢复额度。',
    rewardHint: '每级永久提升回合精力恢复 +6'
  },
  {
    id: 'praise',
    name: '争取肯定与自主激励',
    baseDifficulty: 14,
    maxLevel: 4,
    desc: '希望家里多给正向鼓励而非催促，让心态与动力更持久。',
    rewardHint: '每级每回合额外 +1.5 动力与 +1 心情'
  },
  {
    id: 'gear_subsidy',
    name: '申请学习数码装备半价补贴',
    baseDifficulty: 24,
    maxLevel: 1,
    desc: '论证无纸化笔记本与降噪耳机对专注度的帮助，争取家里报销一半！',
    rewardHint: '小店「手写笔」与「降噪耳机」永久 5 折，且立刻 +¥80 购置基金'
  }
]
