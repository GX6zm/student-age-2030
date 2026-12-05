import type { ActionDef } from '../types/game'

export const ACTIONS: ActionDef[] = [
  // 学业攻坚
  {
    id: 'study_focus',
    name: '单科精研',
    category: 'study',
    energyCost: 26,
    needsSubject: true,
    desc: '点选一门当前学科深入钻研，切换不同学科可触发「举一反三」效率加成。',
    effectHint: '目标科提升 · 偶发随堂提问'
  },
  {
    id: 'study_balanced',
    name: '均衡复习',
    category: 'study',
    energyCost: 28,
    desc: '稳住最薄弱的 3 门学科，防止偏科与遗忘。',
    effectHint: '最低 3 科 +1~1.8 · 防偏科'
  },
  {
    id: 'elem_drill',
    name: '基础巩固',
    category: 'study',
    minStage: 'elementary',
    maxStage: 'elementary',
    energyCost: 20,
    desc: '默写字词、重算易错应用题，把小学底子打牢。',
    effectHint: '弱科 +2.4 · 自律 +2 · 智力 +1'
  },
  {
    id: 'squeeze_water',
    name: '错题挤水分',
    category: 'study',
    minStage: 'middle',
    energyCost: 22,
    desc: '合上搜题工具自己重推，清理虚假掌握度并巩固最弱科。',
    effectHint: '清虚高水分 · 弱科 +1.8 · 自律 +2'
  },
  {
    id: 'ai_debug',
    name: 'AI 找茬',
    category: 'study',
    minStage: 'middle',
    energyCost: 22,
    launchesMinigame: 'ai_debug',
    desc: '限时揪出大模型解题步骤里的逻辑漏洞。',
    effectHint: '识破即两科猛涨 + 清全科水分'
  },
  {
    id: 'olympiad_grind',
    name: '竞赛培优',
    category: 'study',
    minStage: 'middle',
    energyCost: 32,
    desc: '死磕压轴难题与强基拓展，耗神但收获极高。',
    effectHint: '数理提升 · 智力 +3 · 竞赛 +6'
  },
  {
    id: 'pe_drill',
    name: '体测特训',
    category: 'study',
    minStage: 'middle',
    maxStage: 'middle',
    energyCost: 24,
    desc: '长跑、实心球与跳绳达标特训，备战体育中考并大幅提升体魄与体力上限。',
    effectHint: '体育 +5.5 · 体魄 +5 · 体力上限↑'
  },

  // 放松与成长
  {
    id: 'read_book',
    name: '阅读书本',
    category: 'relax',
    energyCost: 20,
    desc: '读完 1 节书架藏书，稳步涨智力、情商、体魄与学科领悟。',
    effectHint: '涨三维属性与对应学科 · 攒珍视物'
  },
  {
    id: 'sport_play',
    name: '操场运动',
    category: 'relax',
    energyCost: 18,
    desc: '去球场或跑道出出汗，增强体魄并提升体力上限与回体速度。',
    effectHint: '体魄 +4（加体力上限）· 压力 -14'
  },
  {
    id: 'sleep_recover',
    name: '补觉恢复',
    category: 'relax',
    energyCost: 0,
    desc: '每回合限 1 次深睡回血，回复体力、减压并滋养体魄。',
    effectHint: '体力 +26 · 体魄 +2 · 压力 -10'
  },
  {
    id: 'citywalk_anime',
    name: '听歌散步',
    category: 'relax',
    energyCost: 12,
    desc: '戴耳机听歌追番或街角散步（余额够 ¥15 会买杯喝的）。',
    effectHint: '心情 +18 · 压力 -15 · 情商 +1'
  },
  {
    id: 'club_activity',
    name: '社团活动',
    category: 'relax',
    minStage: 'middle',
    energyCost: 18,
    desc: '参与摄影、推理、科技社或校园播客筹备。',
    effectHint: '心情 +10 · 情商 +3 · 同伴好感 +4'
  },
  {
    id: 'chores_errand',
    name: '帮工攒钱',
    category: 'relax',
    energyCost: 22,
    desc: '整理旧书、家务跑腿或给低年级讲题赚零花钱。',
    effectHint: '零花钱 +¥30~¥70 · 自律 +2'
  },

  // 日常社交
  {
    id: 'talk_parents',
    name: '和爸妈聊聊',
    category: 'social',
    energyCost: 12,
    desc: '主动找父母谈心、汇报成绩、商量买书经费或一起散步（每回合限 1 次）。',
    effectHint: '增进亲子默契 · 减压 / 拿补给'
  },
  {
    id: 'study_together',
    name: '结伴自习',
    category: 'social',
    energyCost: 22,
    needsClassmate: true,
    desc: '约上同学去图书馆或书店一起刷题（高情商收益更高）。',
    effectHint: '对方强项科提升 · 好感↑'
  },
  {
    id: 'hangout_tea',
    name: '课后约茶',
    category: 'social',
    energyCost: 14,
    moneyCost: 20,
    needsClassmate: true,
    desc: '花 ¥20 请对方喝杯果茶，聊聊近况与心事。',
    effectHint: '好感 +11 · 心情 +13 · 压力 -11'
  },
  {
    id: 'date_partner',
    name: '约会',
    category: 'social',
    minStage: 'high',
    energyCost: 20,
    moneyCost: 25,
    desc: '和心动同行的 TA 单独待一会儿（每回合限 1 次，确认关系后解锁）。',
    effectHint: '亲密度 +7 · 心情 +12 · 压力 -9'
  },
  {
    id: 'exchange_notes',
    name: '互讲错题',
    category: 'social',
    minStage: 'middle',
    energyCost: 20,
    needsClassmate: true,
    desc: '用费曼法互讲错题并对照笔记，清理薄弱盲区。',
    effectHint: '弱科 +3 · 清水分 · 好感↑'
  }
]

export const ACTION_MAP: Record<string, ActionDef> = Object.fromEntries(
  ACTIONS.map((a) => [a.id, a])
)
