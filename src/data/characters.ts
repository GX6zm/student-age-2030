import type { ClassmateDef } from '../types/game'

export const CLASSMATES: ClassmateDef[] = [
  {
    id: 'lin_zhixia',
    name: '林知夏',
    gender: 'female',
    canRomance: true,
    roleTag: '青梅竹马发小',
    firstStage: 'elementary',
    specialtySubjects: ['chinese', 'english'],
    homeLocations: ['street', 'classroom'],
    vindicateAttr: 'eq',
    vindicateA0: 0.20,
    vindicateF0: 0.22,
    bioByStage: {
      elementary: '住在同一个小区，电话手表第一批好友，总是把好看的贴纸分你一半。',
      middle: '升初中后分到隔壁班，每天在班群里分享离谱网梗，写作文特别有灵气。',
      high: '面对高三模拟考的起伏，始终是你最稳的情绪避风港，立志学传媒或汉语言。'
    },
    partnerPerkDesc: '挚友(250+)：每回合自然降压 +3、心情 +1.5，语/英学习效率微幅提升',
    favoriteGiftIds: ['gift_milk_tea', 'gift_novel', 'gift_keychain'],
    appearance: {
      hairColor: '#5a3a2e',
      accentColor: '#fb7185',
      hairStyle: 'ponytail',
      glasses: false
    },
    cgSlots: [
      { id: 'cg_lin_1', title: '梧桐树下碰手表', stage: 'elementary', unlockHint: '预留 CG · 完成林知夏第 1 幕解锁' },
      { id: 'cg_lin_2', title: '夕阳下的银杏道表白', stage: 'high', unlockHint: '预留 CG · 与林知夏表白成功解锁' },
      { id: 'cg_lin_3', title: '2030 盛夏并肩约定', stage: 'high', unlockHint: '预留 CG · 林知夏第 5 幕与毕业纪念解锁' }
    ]
  },
  {
    id: 'su_wanqing',
    name: '苏晚晴',
    gender: 'female',
    canRomance: true,
    roleTag: '理性转校学霸',
    firstStage: 'high',
    specialtySubjects: ['english', 'politics', 'history'],
    homeLocations: ['library', 'club'],
    vindicateAttr: 'logic',
    vindicateA0: 0.28,
    vindicateF0: 0.18,
    bioByStage: {
      elementary: '在一线城市国际部上小学，尚未与你相遇。',
      middle: '传闻中某强校的跨学科竞赛选手。',
      high: '高一新分班后从外地转来，擅长辩论、英文阅读与用 AI 搭工作流，目标清晰得让人佩服。'
    },
    partnerPerkDesc: '挚友(250+)：全科考场稳定性 +2.5%（恋人 +3.5%），思维与信息判定放宽',
    favoriteGiftIds: ['gift_coffee', 'gift_mech_pencil', 'gift_novel'],
    appearance: {
      hairColor: '#23243b',
      accentColor: '#8b5cf6',
      hairStyle: 'layered',
      glasses: false
    },
    cgSlots: [
      { id: 'cg_su_1', title: '图书馆落地窗的对坐', stage: 'high', unlockHint: '预留 CG · 完成苏晚晴第 1 幕解锁' },
      { id: 'cg_su_2', title: '星光与逻辑题解', stage: 'high', unlockHint: '预留 CG · 与苏晚晴表白成功解锁' },
      { id: 'cg_su_3', title: '写给 2030 的蓝信笺', stage: 'high', unlockHint: '预留 CG · 苏晚晴第 5 幕解锁' }
    ]
  },
  {
    id: 'heroine_3',
    name: '待定女角色 ③（预留）',
    gender: 'female',
    canRomance: true,
    isPlaceholder: true,
    roleTag: '预留位 · 元气社团',
    firstStage: 'middle',
    specialtySubjects: ['biology', 'pe'],
    homeLocations: ['playground', 'club'],
    vindicateAttr: 'health',
    vindicateA0: 0.24,
    vindicateF0: 0.20,
    bioByStage: {
      elementary: '暂未登场（预留女角色槽位）。',
      middle: '【待补充设定】初中登场的可攻略女角色预留位（建议定位：操场/社团活力少女）。',
      high: '【待补充设定】高中线拓展与个人 CG 预留位。'
    },
    partnerPerkDesc: '挚友(250+)：体魄与社团活动效率提升（待细化）',
    favoriteGiftIds: ['gift_milk_tea', 'gift_wristband'],
    appearance: {
      hairColor: '#9a5b3c',
      accentColor: '#f97316',
      hairStyle: 'ponytail'
    },
    cgSlots: [
      { id: 'cg_h3_1', title: '初遇 CG（预留空位）', stage: 'middle', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h3_2', title: '心动表白 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h3_3', title: '2030 结局 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' }
    ]
  },
  {
    id: 'heroine_4',
    name: '待定女角色 ④（预留）',
    gender: 'female',
    canRomance: true,
    isPlaceholder: true,
    roleTag: '预留位 · 书香同桌',
    firstStage: 'middle',
    specialtySubjects: ['chinese', 'history'],
    homeLocations: ['library', 'classroom'],
    vindicateAttr: 'eq',
    vindicateA0: 0.22,
    vindicateF0: 0.20,
    bioByStage: {
      elementary: '暂未登场（预留女角色槽位）。',
      middle: '【待补充设定】初中登场的可攻略女角色预留位（建议定位：图书馆/安静温柔文艺系同桌）。',
      high: '【待补充设定】高中线拓展与个人 CG 预留位。'
    },
    partnerPerkDesc: '挚友(250+)：阅读速度提升与文科复习增效（待细化）',
    favoriteGiftIds: ['gift_novel', 'gift_keychain'],
    appearance: {
      hairColor: '#4338ca',
      accentColor: '#6366f1',
      hairStyle: 'bob'
    },
    cgSlots: [
      { id: 'cg_h4_1', title: '初遇 CG（预留空位）', stage: 'middle', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h4_2', title: '心动表白 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h4_3', title: '2030 结局 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' }
    ]
  },
  {
    id: 'heroine_5',
    name: '待定女角色 ⑤（预留）',
    gender: 'female',
    canRomance: true,
    isPlaceholder: true,
    roleTag: '预留位 · 街角才艺',
    firstStage: 'high',
    specialtySubjects: ['geography', 'english'],
    homeLocations: ['street', 'club'],
    vindicateAttr: 'eq',
    vindicateA0: 0.22,
    vindicateF0: 0.22,
    bioByStage: {
      elementary: '暂未登场（预留女角色槽位）。',
      middle: '暂未登场（预留女角色槽位）。',
      high: '【待补充设定】高中登场的可攻略女角色预留位（建议定位：商业街书店/音乐广播才艺少女）。'
    },
    partnerPerkDesc: '挚友(250+)：热情回复与放松心情加成（待细化）',
    favoriteGiftIds: ['gift_milk_tea', 'gift_keychain'],
    appearance: {
      hairColor: '#9f1239',
      accentColor: '#ec4899',
      hairStyle: 'layered'
    },
    cgSlots: [
      { id: 'cg_h5_1', title: '初遇 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h5_2', title: '心动表白 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h5_3', title: '2030 结局 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' }
    ]
  },
  {
    id: 'heroine_6',
    name: '待定女角色 ⑥（预留）',
    gender: 'female',
    canRomance: true,
    isPlaceholder: true,
    roleTag: '预留位 · 创客搭档',
    firstStage: 'high',
    specialtySubjects: ['physics', 'chemistry'],
    homeLocations: ['club', 'library'],
    vindicateAttr: 'logic',
    vindicateA0: 0.26,
    vindicateF0: 0.18,
    bioByStage: {
      elementary: '暂未登场（预留女角色槽位）。',
      middle: '暂未登场（预留女角色槽位）。',
      high: '【待补充设定】高中登场的可攻略女角色预留位（建议定位：科技创客社理科才女/跨界学姐）。'
    },
    partnerPerkDesc: '挚友(250+)：科技与理科突破效率提升（待细化）',
    favoriteGiftIds: ['gift_mech_pencil', 'gift_coffee'],
    appearance: {
      hairColor: '#0f766e',
      accentColor: '#14b8a6',
      hairStyle: 'ponytail'
    },
    cgSlots: [
      { id: 'cg_h6_1', title: '初遇 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h6_2', title: '心动表白 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' },
      { id: 'cg_h6_3', title: '2030 结局 CG（预留空位）', stage: 'high', unlockHint: '待配置剧情与 CG 素材' }
    ]
  },
  {
    id: 'lu_chenzhou',
    name: '陆沉舟',
    gender: 'male',
    canRomance: false,
    roleTag: '竞赛铁哥们',
    firstStage: 'middle',
    specialtySubjects: ['math', 'physics'],
    homeLocations: ['classroom', 'library'],
    vindicateAttr: 'logic',
    vindicateA0: 0,
    vindicateF0: 0,
    bioByStage: {
      elementary: '小学奥数市赛传说级人物，不过当时你们还没同校。',
      middle: '初一分班考前五的狠人，你的同桌兄弟。嘴上说着“这题很简单”，笔记却永远借你抄。',
      high: '信息学与物理双线冲刺强基，是你考场最强劲的对手，也是最铁的刷题搭子。'
    },
    partnerPerkDesc: '挚友(250+)：数学/物理/化学学习效率额外 +10%（兄弟路线不可表白）',
    favoriteGiftIds: ['gift_mech_pencil', 'gift_coffee', 'gift_novel'],
    appearance: {
      hairColor: '#1e293b',
      accentColor: '#38bdf8',
      hairStyle: 'short',
      glasses: true
    }
  },
  {
    id: 'chen_ran',
    name: '陈燃',
    gender: 'male',
    canRomance: false,
    roleTag: '操场与社团死党',
    firstStage: 'middle',
    specialtySubjects: ['pe', 'biology', 'geography'],
    homeLocations: ['playground', 'club'],
    vindicateAttr: 'health',
    vindicateA0: 0,
    vindicateF0: 0,
    bioByStage: {
      elementary: '区少儿运动会接力赛常见身影。',
      middle: '篮球场常驻选手、校园墙头号段子手，体育中考全靠他带节奏跑完 1000 米。',
      high: '高二牵头办了校园科技与动漫社团，总能在全班气压最低时拉兄弟们去操场松口气。'
    },
    partnerPerkDesc: '挚友(250+)：所有放松与社团减压、心情收益 +35%（兄弟路线不可表白）',
    favoriteGiftIds: ['gift_milk_tea', 'gift_keychain', 'gift_wristband'],
    appearance: {
      hairColor: '#5c3a21',
      accentColor: '#f59e0b',
      hairStyle: 'short',
      headband: true
    }
  }
]

export const CLASSMATE_MAP: Record<string, ClassmateDef> = Object.fromEntries(
  CLASSMATES.map((c) => [c.id, c])
)
