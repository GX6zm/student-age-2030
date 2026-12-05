import type { ClassmateDef } from '../types/game'

export const CLASSMATES: ClassmateDef[] = [
  {
    id: 'lin_zhixia',
    name: '林知夏',
    roleTag: '从小碰手表的发小',
    firstStage: 'elementary',
    specialtySubjects: ['chinese', 'english'],
    bioByStage: {
      elementary: '住在同一个小区，电话手表第一批好友，总是把好看的贴纸分你一半。',
      middle: '升初中后分到隔壁班，每天在班群里分享离谱网梗，写作文特别有灵气。',
      high: '面对高三模拟考的起伏，始终是你最稳的情绪避风港，立志学传媒或汉语言。'
    },
    partnerPerkDesc: '好感 ≥ 40：回合自然降压 +3，语文/英语学习更不易疲劳',
    favoriteGiftIds: ['gift_milk_tea', 'gift_novel', 'gift_keychain'],
    appearance: {
      hairColor: '#3b2f2f',
      accentColor: '#fb7185',
      hairStyle: 'ponytail',
      glasses: false
    }
  },
  {
    id: 'lu_chenzhou',
    name: '陆沉舟',
    roleTag: '竞赛学霸同桌',
    firstStage: 'middle',
    specialtySubjects: ['math', 'physics'],
    bioByStage: {
      elementary: '小学奥数市赛传说级人物，不过当时你们还没同校。',
      middle: '初一分班考前五的狠人，你的同桌。嘴上说着“这题很简单”，笔记却永远借你抄。',
      high: '信息学与物理双线冲刺强基，是你考场最强劲的对手，也是最好的刷题搭子。'
    },
    partnerPerkDesc: '好感 ≥ 45：数学/物理/化学学习效率额外 +10%',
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
    roleTag: '操场与社团活力派',
    firstStage: 'middle',
    specialtySubjects: ['pe', 'biology', 'geography'],
    bioByStage: {
      elementary: '区少儿运动会接力赛常见身影。',
      middle: '篮球场常驻选手、校园墙头号段子手，体育中考全靠他带节奏跑完 1000 米。',
      high: '高二牵头办了校园科技与动漫社团，总能在全班气压最低时组织大家放松。'
    },
    partnerPerkDesc: '好感 ≥ 40：所有放松类行动减压与心情收益 +25%',
    favoriteGiftIds: ['gift_milk_tea', 'gift_keychain', 'gift_wristband'],
    appearance: {
      hairColor: '#5c3a21',
      accentColor: '#f59e0b',
      hairStyle: 'short',
      headband: true
    }
  },
  {
    id: 'su_wanqing',
    name: '苏晚晴',
    roleTag: '理性理想主义转校生',
    firstStage: 'high',
    specialtySubjects: ['english', 'politics', 'history'],
    bioByStage: {
      elementary: '在一线城市国际部上小学，尚未与你相遇。',
      middle: '传闻中某强校的跨学科竞赛选手。',
      high: '高一新分班后从外地转来，擅长辩论、英文阅读与用 AI 搭工作流，目标清晰得让人佩服。'
    },
    partnerPerkDesc: '好感 ≥ 45：思维与信息素养判定更易达标，考试“稳健/精进”发挥更稳',
    favoriteGiftIds: ['gift_coffee', 'gift_mech_pencil', 'gift_novel'],
    appearance: {
      hairColor: '#1f2937',
      accentColor: '#8b5cf6',
      hairStyle: 'layered',
      glasses: false
    }
  }
]

export const CLASSMATE_MAP: Record<string, ClassmateDef> = Object.fromEntries(
  CLASSMATES.map((c) => [c.id, c])
)
