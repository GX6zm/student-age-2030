import type { BookDef, KeepsakeDef } from '../types/game'

export const BOOKS: BookDef[] = [
  // 小学
  {
    id: 'book_why',
    title: '《十万个为什么（彩色少儿版）》',
    author: '少年儿童出版社',
    theme: 'science',
    minStage: 'elementary',
    price: 32,
    totalChapters: 2,
    totalPages: 40,
    desc: '从天空为什么蓝到蚂蚁怎么认路，激发最早的好奇心。',
    perReadHint: '每节：智力 +4，科学综合 +2，压力 -2',
    finishHint: '读完：智力 +8，阅历 +6，心情 +8',
    perReadEffects: {
      logic: 4,
      stress: -2,
      subject: { id: 'general', amount: 2 }
    },
    finishEffects: {
      logic: 8,
      grit: 3,
      mood: 8
    }
  },
  {
    id: 'book_fairy',
    title: '《安徒生与东方神话精选》',
    author: '经典绘本馆',
    theme: 'literature',
    minStage: 'elementary',
    price: 28,
    totalChapters: 2,
    totalPages: 40,
    desc: '睡前读半章故事，文字想象力和共情力悄悄发芽。',
    perReadHint: '每节：情商 +4，语文 +2，心情 +6',
    finishHint: '读完：情商 +8，语文 +3',
    perReadEffects: {
      eq: 4,
      mood: 6,
      subject: { id: 'chinese', amount: 2 }
    },
    finishEffects: {
      eq: 8,
      subject: { id: 'chinese', amount: 3 }
    }
  },
  {
    id: 'book_olympiad_elem',
    title: '《生活中的趣味数学》',
    author: '科普数学社',
    theme: 'science',
    minStage: 'elementary',
    price: 36,
    totalChapters: 2,
    totalPages: 45,
    desc: '用切蛋糕与棋盘游戏讲透盈亏、鸡兔同笼与推理入门。',
    perReadHint: '每节：智力 +5，数学 +2',
    finishHint: '读完：智力 +10，自律 +3',
    perReadEffects: {
      logic: 5,
      subject: { id: 'math', amount: 2 }
    },
    finishEffects: {
      logic: 10,
      discipline: 3
    }
  },

  // 初中
  {
    id: 'book_threebody',
    title: '《三体（全集典藏）》',
    author: '刘慈欣',
    theme: 'science',
    minStage: 'middle',
    price: 68,
    totalChapters: 3,
    totalPages: 90,
    desc: '从红岸基地到黑暗森林，无数中国理科生青春里的星辰震撼。',
    perReadHint: '每节：智力 +6，抗压 +2，物理 +2，心情 +5',
    finishHint: '读完：智力 +14，物理 +4，解锁珍视物「水滴金属书签」',
    perReadEffects: {
      logic: 6,
      grit: 2,
      mood: 5,
      subject: { id: 'physics', amount: 2 }
    },
    finishEffects: {
      logic: 14,
      subject: { id: 'physics', amount: 4 },
      grantKeepsake: 'ks_threebody_mark'
    }
  },
  {
    id: 'book_sapiens',
    title: '《人类简史（青少年版）》',
    author: '尤瓦尔·赫拉利',
    theme: 'humanities',
    minStage: 'middle',
    price: 52,
    totalChapters: 3,
    totalPages: 75,
    desc: '站在宏观视角回望农业革命、货币、文字与科技演变。',
    perReadHint: '每节：智力 +5，情商 +4，历史 +2',
    finishHint: '读完：情商 +10，历史 +4，信息素养 +3',
    perReadEffects: {
      logic: 5,
      eq: 4,
      subject: { id: 'history', amount: 2 }
    },
    finishEffects: {
      eq: 10,
      tech: 3,
      subject: { id: 'history', amount: 4 }
    }
  },
  {
    id: 'book_feynman',
    title: '《别闹了，费曼先生》',
    author: '理查德·费曼',
    theme: 'science',
    minStage: 'middle',
    price: 46,
    totalChapters: 2,
    totalPages: 60,
    desc: '看物理学顽童怎么把学习拆成好玩的“费曼讲解法”。',
    perReadHint: '每节：智力 +7，压力 -4，物理 +2.5',
    finishHint: '读完：智力 +12，心情 +10',
    perReadEffects: {
      logic: 7,
      stress: -4,
      subject: { id: 'physics', amount: 2.5 }
    },
    finishEffects: {
      logic: 12,
      mood: 10
    }
  },
  {
    id: 'book_running',
    title: '《当我谈跑步时我谈些什么》',
    author: '村上春树',
    theme: 'sport',
    minStage: 'middle',
    price: 44,
    totalChapters: 2,
    totalPages: 56,
    desc: '长跑和考试其实一样：与其跟别人较劲，不如稳住自己的配速。',
    perReadHint: '每节：体魄 +8，抗压 +2，体育 +2.5，压力 -5',
    finishHint: '读完：体魄 +14，自律 +4，抗压 +3',
    perReadEffects: {
      health: 8,
      grit: 2,
      stress: -5,
      subject: { id: 'pe', amount: 2.5 }
    },
    finishEffects: {
      health: 14,
      discipline: 4,
      grit: 3
    }
  },

  // 高中
  {
    id: 'book_fast_slow',
    title: '《思考，快与慢》',
    author: '丹尼尔·卡尼曼',
    theme: 'science',
    minStage: 'high',
    price: 64,
    totalChapters: 3,
    totalPages: 105,
    desc: '拆解直觉陷阱（系统1）与审慎推理（系统2），考场防粗心神书。',
    perReadHint: '每节：智力 +9，自律 +2，数学 +2.5',
    finishHint: '读完：智力 +18，数学 +4，抗压 +4',
    perReadEffects: {
      logic: 9,
      discipline: 2,
      subject: { id: 'math', amount: 2.5 }
    },
    finishEffects: {
      logic: 18,
      grit: 4,
      subject: { id: 'math', amount: 4 }
    }
  },
  {
    id: 'book_ai_era',
    title: '《智能时代简史与算法伦理》',
    author: '2026 青年科技丛书',
    theme: 'tech',
    minStage: 'high',
    price: 58,
    totalChapters: 2,
    totalPages: 72,
    desc: '写给第一批与生成式大模型共同长大的 2030 届高中生。',
    perReadHint: '每节：信息素养 +4，智力 +7，英语 +2',
    finishHint: '读完：信息素养 +6，智力 +14，政治 +3',
    perReadEffects: {
      tech: 4,
      logic: 7,
      subject: { id: 'english', amount: 2 }
    },
    finishEffects: {
      tech: 6,
      logic: 14,
      subject: { id: 'politics', amount: 3 }
    }
  },
  {
    id: 'book_ordinary_world',
    title: '《平凡的世界》',
    author: '路遥',
    theme: 'literature',
    minStage: 'high',
    price: 62,
    totalChapters: 3,
    totalPages: 120,
    desc: '越是在高三喘不过气的黄昏，越能从中读出咬牙走下去的力量。',
    perReadHint: '每节：情商 +8，抗压 +3，语文 +2.5，压力 -4',
    finishHint: '读完：情商 +16，抗压 +5，语文 +4',
    perReadEffects: {
      eq: 8,
      grit: 3,
      stress: -4,
      subject: { id: 'chinese', amount: 2.5 }
    },
    finishEffects: {
      eq: 16,
      grit: 5,
      subject: { id: 'chinese', amount: 4 }
    }
  }
]

export const BOOK_MAP: Record<string, BookDef> = Object.fromEntries(
  BOOKS.map((b) => [b.id, b])
)

export const BOOK_THEME_BONUSES: Record<
  BookDef['theme'],
  { name: string; needCount: number; perkHint: string }
> = {
  science: { name: '科学思维主题', needCount: 2, perkHint: '读完2本：智力获取率 +10%' },
  literature: { name: '文学共情主题', needCount: 2, perkHint: '读完2本：情商获取率 +10%，心情+2/回合' },
  humanities: { name: '人文历史视野', needCount: 1, perkHint: '读完1本：阅历获取率 +10%' },
  sport: { name: '耐力体能专栏', needCount: 1, perkHint: '读完1本：体魄获取率 +10%' },
  tech: { name: '智能算法专题', needCount: 1, perkHint: '读完1本：策略点 +4/回合' }
}

export const KEEPSAKES: KeepsakeDef[] = [
  {
    id: 'ks_sticker',
    name: '半张星空水豚贴纸',
    source: '林知夏个人线 · 第 1 幕',
    desc: '小学时林知夏用美工刀小心裁开的金边闪卡贴纸，背面画着考满分的小星星。',
    perkHint: '常驻：每回合开始心情额外 +2',
    icon: 'sparkle'
  },
  {
    id: 'ks_old_watch',
    name: '粉橘表带旧手表',
    source: '林知夏个人线 · 第 5 幕',
    desc: '电池早已停走，却见证了十二年前校门口梧桐树下的第一次碰手表。',
    perkHint: '常驻：精力上限 +10，语文/英语学习效率 +5%',
    icon: 'clock'
  },
  {
    id: 'ks_red_notebook',
    name: '红黑双色错题笔记',
    source: '陆沉舟个人线 · 第 1 幕',
    desc: '初一同桌递过三八线半毫米的笔记本，用三种颜色标好了边界陷阱。',
    perkHint: '常驻：数学/物理学习效率 +5%',
    icon: 'book'
  },
  {
    id: 'ks_final_notes',
    name: '《2030 高考思想集》',
    source: '陆沉舟个人线 · 第 5 幕',
    desc: '精装封皮扉页写着：祝所有努力都在六月精确收敛。',
    perkHint: '常驻：所有考试临场发挥 +1.5%，策略点 +2/回合',
    icon: 'award'
  },
  {
    id: 'ks_wristband_ran',
    name: '操场橘色护腕',
    source: '陈燃个人线 · 第 1 幕',
    desc: '体育摸底最后四百米后他塞给你的运动护腕，带着阳光晒过的味道。',
    perkHint: '常驻：精力上限 +8，每回合精力回复 +5',
    icon: 'flame'
  },
  {
    id: 'ks_radio_tape',
    name: 'NFC 毕业声景卡带',
    source: '陈燃个人线 · 第 5 幕',
    desc: '收录三十段校园声景与只属于你们的兄弟大笑录音。',
    perkHint: '常驻：所有放松与社团减压收益额外 +12%',
    icon: 'heart'
  },
  {
    id: 'ks_lighthouse_mark',
    name: '银色灯塔书签',
    source: '苏晚晴个人线 · 第 4 幕',
    desc: '百日誓师前夜区图书馆四楼，她夹进你词典里的金属灯塔剪影。',
    perkHint: '常驻：考试发挥 +1.5%，大考翻格步数 +1',
    icon: 'shield'
  },
  {
    id: 'ks_letter_2030',
    name: '写给 2030 的长信',
    source: '苏晚晴个人线 · 第 5 幕',
    desc: '淡蓝色信笺左边写着她的科研蓝图，右边留着给你的合作接口。',
    perkHint: '常驻：全科学习效率 +6%，智力获取率 +5%',
    icon: 'chat'
  },
  {
    id: 'ks_family_photo',
    name: '暖光全家福相框',
    source: '亲子默契 ≥ 65 解锁',
    desc: '周末散步时一家人在路口冲印店拍下的合影，提醒你身后永远有灯。',
    perkHint: '常驻：每回合压力 -3，每回合精力回复 +5，信任获取 +10%',
    icon: 'home'
  },
  {
    id: 'ks_threebody_mark',
    name: '水滴金属纪念书签',
    source: '读完《三体》全集解锁',
    desc: '镜面金属泛着冷冽星光——“给岁月以文明，而不是给文明以岁月。”',
    perkHint: '常驻：全科学习效率 +4%，大考翻格步数 +1',
    icon: 'trophy'
  }
]

export const KEEPSAKE_MAP: Record<string, KeepsakeDef> = Object.fromEntries(
  KEEPSAKES.map((k) => [k.id, k])
)
