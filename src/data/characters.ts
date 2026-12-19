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
      elementary: '住你家小卖部后楼三单元，左鬓总别着一枚小金星发夹，红皮笔记本上记满了你借橡皮不还的旧账。',
      middle: '升入滨河一中分在上下楼隔壁班，课间常从楼梯窗缝塞折角纸条，写周记一眼就能揪出别人抄的套话。',
      high: '高三卷子堆满桌角的时候总拉你去老街买热饮喘口气，志愿表第一栏早早圈好了新闻与中文系。'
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
      { id: 'cg_lin_1', title: '文具店台阶分金星贴', stage: 'elementary', unlockHint: '预留 CG · 完成林知夏第 1 幕解锁' },
      { id: 'cg_lin_2', title: '老街银杏道夜谈', stage: 'high', unlockHint: '预留 CG · 与林知夏表白成功解锁' },
      { id: 'cg_lin_3', title: '石桌上的旧电话手表', stage: 'high', unlockHint: '预留 CG · 林知夏第 5 幕与毕业纪念解锁' }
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
      elementary: '随父母在外地念小学，那会儿你们还不认识。',
      middle: '外校英语辩论赛名单上常出现的名字，当时还没转来滨河。',
      high: '高一转来滨河一中，怀里总抱着贴编号标签的平板，说话极短不绕弯，看错题一眼就能点出哪步跳了逻辑。'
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
      { id: 'cg_su_1', title: '晚自习分屏错题卡', stage: 'high', unlockHint: '预留 CG · 完成苏晚晴第 1 幕解锁' },
      { id: 'cg_su_2', title: '闭馆前的银色书签', stage: 'high', unlockHint: '预留 CG · 与苏晚晴表白成功解锁' },
      { id: 'cg_su_3', title: '广玉兰下的三折蓝信', stage: 'high', unlockHint: '预留 CG · 苏晚晴第 5 幕解锁' }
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
      elementary: '全市小学数学竞赛一等奖名单里的常客，小学时跟你在不同片区。',
      middle: '滨河一中初一分座位坐你旁边的黑框眼镜同桌，嘴上嫌你步骤跳得乱七八糟，手却把三色错题本推过三八线。',
      high: '眼下总挂着熬夜刷题的淡青，物理和信息学两头跑，考砸了就拉你去楼梯间一题一题拆卷子。'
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
      elementary: '住你家隔壁单元的皮小子，二年级举着红表带手表满教室碰好友，暴雨天拉你在小卖部走廊打弹珠阵地战。',
      middle: '额头绑着橙色运动发带常驻西操场，手机聊天框里的火花断一天都要急得满走廊借热点，一千米全靠他带步频。',
      high: '白耳机挂在脖子上牵头折腾社团和广播站，班里气压最低的时候总能拽着一帮人去球场出汗透气。'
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
