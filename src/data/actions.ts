import type { ActionDef } from '../types/game'

export const ACTIONS: ActionDef[] = [
  // ① 教学楼 (classroom)
  {
    id: 'study_focus',
    name: '主动学习',
    category: 'study',
    location: 'classroom',
    energyCost: 12,
    needsSubject: true,
    desc: '点选一门学科精研推进知识点进度，切换学科触发「举一反三」+8%。同回合连点耗动力递增。',
    effectHint: '-12精 + 递增动力 · 推进学科进度'
  },
  {
    id: 'do_homework',
    name: '完成作业',
    category: 'study',
    location: 'classroom',
    energyCost: 14,
    desc: '稳稳巩固本回合全部在修学科（每回合限 1 次，小学额外少许耗心情）。防遗忘与平时分掉队。',
    effectHint: '每回合限1次 · 全科稳步加进度'
  },
  {
    id: 'review_study',
    name: '阶段复习',
    category: 'study',
    location: 'classroom',
    energyCost: 14,
    motivationCost: 6,
    desc: '消耗复习次数提炼考点并清理部分虚浮，直接转化考试得分加成与思维提升。',
    effectHint: '消耗复习次 · 高效补强 + 清理水分'
  },
  {
    id: 'elem_drill',
    name: '基础巩固',
    category: 'study',
    location: 'classroom',
    minStage: 'elementary',
    maxStage: 'elementary',
    energyCost: 14,
    desc: '默写字词、重算易错应用题，把小学底子打牢。',
    effectHint: '弱科打底 · 正直 +3 · 智力↑'
  },
  {
    id: 'squeeze_water',
    name: '错题挤水分',
    category: 'study',
    location: 'classroom',
    minStage: 'middle',
    energyCost: 16,
    desc: '合上搜题工具自己重推，清除虚假掌握度并巩固最弱科。',
    effectHint: '清虚高水分 · 冷静 +4 · 弱科补强'
  },
  {
    id: 'ai_debug',
    name: 'AI 找茬',
    category: 'study',
    location: 'classroom',
    minStage: 'middle',
    energyCost: 16,
    launchesMinigame: 'ai_debug',
    desc: '限时揪出大模型解题步骤里的逻辑漏洞。',
    effectHint: '识破两科猛涨 + 大幅清水分'
  },
  {
    id: 'olympiad_grind',
    name: '竞赛培优',
    category: 'study',
    location: 'classroom',
    minStage: 'middle',
    energyCost: 22,
    motivationCost: 8,
    desc: '死磕压轴难题与强基拓展，大幅锻炼智力并获取竞赛积分。',
    effectHint: '数理突破 · 智力↑ · 竞赛 +5'
  },

  // ② 图书馆 (library)
  {
    id: 'read_book',
    name: '静心阅读',
    category: 'relax',
    location: 'library',
    energyCost: 14,
    desc: '阅读书架在读书籍（每次推进 1.5 倍阅读速度页数），累计解锁主题被动与珍视物。',
    effectHint: '推进在读书页 · 阅历/三维↑'
  },
  {
    id: 'study_balanced',
    name: '均衡自习',
    category: 'study',
    location: 'library',
    energyCost: 16,
    motivationCost: 5,
    desc: '梳理当前最薄弱的 3 门学科，防止偏科与跨回合遗忘。',
    effectHint: '最低 3 科推进 · 防偏科'
  },
  {
    id: 'study_together',
    name: '结伴自习',
    category: 'social',
    location: 'library',
    energyCost: 14,
    needsClassmate: true,
    desc: '约在场或指定同学一起自习对方擅长学科（消耗递增热情）。',
    effectHint: '对方强项科提升 · 好感 +5~8'
  },
  {
    id: 'exchange_notes',
    name: '互讲错题',
    category: 'social',
    location: 'library',
    minStage: 'middle',
    energyCost: 14,
    needsClassmate: true,
    desc: '用费曼法互讲错题并清理盲区，消耗热情提升好感与智力。',
    effectHint: '弱科补强 · 清水分 · 好感↑'
  },

  // ③ 阳光操场 (playground)
  {
    id: 'sport_play',
    name: '操场锻炼',
    category: 'relax',
    location: 'playground',
    energyCost: 14,
    desc: '打球或慢跑出汗，大幅提升「体魄」并解锁更高的体力恢复上限。',
    effectHint: '体魄↑（扩体力上限）· 勇敢 +4 · 心情↑'
  },
  {
    id: 'pe_drill',
    name: '体测特训',
    category: 'study',
    location: 'playground',
    minStage: 'middle',
    maxStage: 'middle',
    energyCost: 18,
    desc: '长跑、跳绳与实心球达标特训，备战体育中考同时锤炼体魄。',
    effectHint: '体育进度猛涨 · 体魄大幅↑'
  },

  // ④ 社团创客中心 (club)
  {
    id: 'club_activity',
    name: '社团日常',
    category: 'relax',
    location: 'club',
    minStage: 'middle',
    energyCost: 14,
    desc: '参与社团日常排练与交流，提升情商、阅历与同伴好感。',
    effectHint: '情商↑ · 阅历↑ · 在场同学好感↑'
  },
  {
    id: 'club_project',
    name: '创客项目筹备',
    category: 'study',
    location: 'club',
    minStage: 'middle',
    energyCost: 18,
    desc: '分 3 个阶段推进校园创客/科研作品（策划→联调→展演），完工爆出大量三维、策略点与奖金！',
    effectHint: '三阶段完工奖：三维/策略点/零花钱'
  },

  // ⑤ 梧桐商业街 (street)
  {
    id: 'citywalk_anime',
    name: '听歌散步',
    category: 'relax',
    location: 'street',
    energyCost: 10,
    desc: '买杯甜饮逛逛书店街或看会儿番，快速拉高心情并回充动力（有 ¥15 会自动买杯饮品）。',
    effectHint: '心情大幅↑（含全三维倍率加成）· 压力↓'
  },
  {
    id: 'hangout_tea',
    name: '课后约茶',
    category: 'social',
    location: 'street',
    energyCost: 10,
    moneyCost: 20,
    needsClassmate: true,
    desc: '请同学喝一杯果茶聊聊近况（消耗热情与 ¥20）。',
    effectHint: '好感 +6~10 · 心情 +8 · 情商↑'
  },
  {
    id: 'date_partner',
    name: '恋人约会',
    category: 'social',
    location: 'street',
    minStage: 'middle',
    energyCost: 14,
    moneyCost: 25,
    desc: '和表白成功的恋人单独约会（每回合限 1 次），大幅提升亲密度与心情。',
    effectHint: '亲密度 +16 · 心情 +14 · 减压'
  },
  {
    id: 'chores_errand',
    name: '兼职攒钱',
    category: 'relax',
    location: 'street',
    energyCost: 16,
    desc: '书店理书、帮工跑腿攒零花钱。注意：同回合多次兼职会递增 +60% 心情消耗！',
    effectHint: '零花钱 +¥35~85 · 同回合重复耗心情↑'
  },

  // ⑥ 温馨之家 (home)
  {
    id: 'sleep_recover',
    name: '深度补觉',
    category: 'relax',
    location: 'home',
    energyCost: 0,
    desc: '每回合限 1 次在房间深睡回血，恢复大量精力并缓解压力。',
    effectHint: '限1次 · 精力 +26（受交涉加持）· 体魄↑'
  },
  {
    id: 'talk_parents',
    name: '客厅聊聊',
    category: 'social',
    location: 'home',
    energyCost: 10,
    desc: '和爸妈谈心、汇报成绩或陪家人散步，积累「信任」与亲子默契（每回合限 1 次）。',
    effectHint: '信任↑ · 减压 / 拿零花钱'
  },
  {
    id: 'family_negotiate',
    name: '家庭议事',
    category: 'social',
    location: 'home',
    energyCost: 8,
    launchesMinigame: 'negotiate',
    desc: '消耗「信任」与妈妈进行 3 回合议事卡牌交涉，永久提升生活费、作息恢复或数码半价补贴（败北下次成本减半）。',
    effectHint: '耗信任赢永久家庭加成 · 败北半价保护'
  },
  {
    id: 'personal_desk',
    name: '人格机制',
    category: 'relax',
    location: 'home',
    energyCost: 0,
    desc: '使用你的专属 MBTI 人格机制（写日记 / 班级小圈 / 转变心态 / 个人座右铭），每回合限 1 次。',
    effectHint: '激活专属流派收益 · 限1次'
  }
]

export const ACTION_MAP: Record<string, ActionDef> = Object.fromEntries(
  ACTIONS.map((a) => [a.id, a])
)
