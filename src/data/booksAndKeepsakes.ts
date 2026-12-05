import type { BookDef, KeepsakeDef } from '../types/game'

export const BOOKS: BookDef[] = [
  // 小学
  {
    id: 'book_why',
    title: '《十万个为什么（彩色少儿版）》',
    author: '少年儿童出版社',
    minStage: 'elementary',
    price: 32,
    totalChapters: 2,
    desc: '从小天为什么蓝到蚂蚁怎么认路，激发最早的好奇心。',
    perReadHint: '每节：智力 +2，科学综合 +1.4，压力 -2',
    finishHint: '读完：智力 +3，抗压 +2，心情 +5',
    perReadEffects: {
      logic: 2,
      stress: -2,
      subject: { id: 'general', amount: 1.4 }
    },
    finishEffects: {
      logic: 3,
      grit: 2,
      mood: 5
    }
  },
  {
    id: 'book_fairy',
    title: '《安徒生与东方神话精选》',
    author: '经典绘本馆',
    minStage: 'elementary',
    price: 28,
    totalChapters: 2,
    desc: '睡前读半章故事，文字想象力和共情力悄悄发芽。',
    perReadHint: '每节：情商 +2，语文 +1.4，心情 +4',
    finishHint: '读完：情商 +3，语文 +2',
    perReadEffects: {
      eq: 2,
      mood: 4,
      subject: { id: 'chinese', amount: 1.4 }
    },
    finishEffects: {
      eq: 3,
      subject: { id: 'chinese', amount: 2 }
    }
  },
  {
    id: 'book_olympiad_elem',
    title: '《生活中的趣味数学》',
    author: '科普数学社',
    minStage: 'elementary',
    price: 36,
    totalChapters: 2,
    desc: '用切蛋糕与棋盘游戏讲透盈亏、鸡兔同笼与推理入门。',
    perReadHint: '每节：智力 +2，数学 +1.4',
    finishHint: '读完：智力 +4，自律 +2',
    perReadEffects: {
      logic: 2,
      subject: { id: 'math', amount: 1.4 }
    },
    finishEffects: {
      logic: 4,
      discipline: 2
    }
  },

  // 初中
  {
    id: 'book_threebody',
    title: '《三体（全集典藏）》',
    author: '刘慈欣',
    minStage: 'middle',
    price: 68,
    totalChapters: 3,
    desc: '从红岸基地到黑暗森林，无数中国理科生青春里的星辰震撼。',
    perReadHint: '每节：智力 +2，抗压 +2，物理 +1.4，心情 +3',
    finishHint: '读完：智力 +4，物理 +2.4，解锁珍视物「水滴金属书签」',
    perReadEffects: {
      logic: 2,
      grit: 2,
      mood: 3,
      subject: { id: 'physics', amount: 1.4 }
    },
    finishEffects: {
      logic: 4,
      subject: { id: 'physics', amount: 2.4 },
      grantKeepsake: 'ks_threebody_mark'
    }
  },
  {
    id: 'book_sapiens',
    title: '《人类简史（青少年版）》',
    author: '尤瓦尔·赫拉利',
    minStage: 'middle',
    price: 52,
    totalChapters: 3,
    desc: '站在宏观视角回望农业革命、货币、文字与科技演变。',
    perReadHint: '每节：智力 +2，情商 +1，历史 +1.5',
    finishHint: '读完：情商 +3，历史 +2.5，信息素养 +2',
    perReadEffects: {
      logic: 2,
      eq: 1,
      subject: { id: 'history', amount: 1.5 }
    },
    finishEffects: {
      eq: 3,
      tech: 2,
      subject: { id: 'history', amount: 2.5 }
    }
  },
  {
    id: 'book_feynman',
    title: '《别闹了，费曼先生》',
    author: '理查德·费曼',
    minStage: 'middle',
    price: 46,
    totalChapters: 2,
    desc: '看物理学顽童怎么把学习拆成好玩的“费曼讲解法”。',
    perReadHint: '每节：智力 +3，压力 -3，物理 +1.5',
    finishHint: '读完：智力 +4，心情 +6',
    perReadEffects: {
      logic: 3,
      stress: -3,
      subject: { id: 'physics', amount: 1.5 }
    },
    finishEffects: {
      logic: 4,
      mood: 6
    }
  },
  {
    id: 'book_running',
    title: '《当我谈跑步时我谈些什么》',
    author: '村上春树',
    minStage: 'middle',
    price: 44,
    totalChapters: 2,
    desc: '长跑和考试其实一样：与其跟别人较劲，不如稳住自己的配速。',
    perReadHint: '每节：体魄 +3，抗压 +2，体育 +1.8，压力 -4',
    finishHint: '读完：体魄 +5，自律 +4，抗压 +3',
    perReadEffects: {
      health: 3,
      grit: 2,
      stress: -4,
      subject: { id: 'pe', amount: 1.8 }
    },
    finishEffects: {
      health: 5,
      discipline: 4,
      grit: 3
    }
  },

  // 高中
  {
    id: 'book_fast_slow',
    title: '《思考，快与慢》',
    author: '丹尼尔·卡尼曼',
    minStage: 'high',
    price: 64,
    totalChapters: 3,
    desc: '拆解直觉陷阱（系统1）与审慎推理（系统2），考场防粗心神书。',
    perReadHint: '每节：智力 +3，自律 +2，数学 +1.4',
    finishHint: '读完：智力 +5，数学 +2.5，抗压 +3',
    perReadEffects: {
      logic: 3,
      discipline: 2,
      subject: { id: 'math', amount: 1.4 }
    },
    finishEffects: {
      logic: 5,
      grit: 3,
      subject: { id: 'math', amount: 2.5 }
    }
  },
  {
    id: 'book_ai_era',
    title: '《智能时代简史与算法伦理》',
    author: '2026 青年科技丛书',
    minStage: 'high',
    price: 58,
    totalChapters: 2,
    desc: '写给第一批与生成式大模型共同长大的 2030 届高中生。',
    perReadHint: '每节：信息素养 +4，智力 +2，英语 +1.4',
    finishHint: '读完：信息素养 +6，智力 +3，政治 +2.2',
    perReadEffects: {
      tech: 4,
      logic: 2,
      subject: { id: 'english', amount: 1.4 }
    },
    finishEffects: {
      tech: 6,
      logic: 3,
      subject: { id: 'politics', amount: 2.2 }
    }
  },
  {
    id: 'book_ordinary_world',
    title: '《平凡的世界》',
    author: '路遥',
    minStage: 'high',
    price: 62,
    totalChapters: 3,
    desc: '越是在高三喘不过气的黄昏，越能从中读出咬牙走下去的力量。',
    perReadHint: '每节：情商 +3，抗压 +3，语文 +1.5，压力 -3',
    finishHint: '读完：情商 +4，抗压 +5，语文 +2.4',
    perReadEffects: {
      eq: 3,
      grit: 3,
      stress: -3,
      subject: { id: 'chinese', amount: 1.5 }
    },
    finishEffects: {
      eq: 4,
      grit: 5,
      subject: { id: 'chinese', amount: 2.4 }
    }
  }
]

export const BOOK_MAP: Record<string, BookDef> = Object.fromEntries(
  BOOKS.map((b) => [b.id, b])
)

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
    perkHint: '常驻：体力上限 +8，语文/英语学习效率 +4%',
    icon: 'clock'
  },
  {
    id: 'ks_red_notebook',
    name: '红黑双色错题笔记',
    source: '陆沉舟个人线 · 第 1 幕',
    desc: '初一同桌递过三八线半毫米的笔记本，用三种颜色标好了边界陷阱。',
    perkHint: '常驻：数学/物理学习效率 +4%',
    icon: 'book'
  },
  {
    id: 'ks_final_notes',
    name: '《2030 高考思想集》',
    source: '陆沉舟个人线 · 第 5 幕',
    desc: '精装封皮扉页写着：祝所有努力都在六月精确收敛。',
    perkHint: '常驻：所有考试临场发挥 +1.5%',
    icon: 'award'
  },
  {
    id: 'ks_wristband_ran',
    name: '操场橘色护腕',
    source: '陈燃个人线 · 第 1 幕',
    desc: '体育摸底最后四百米后他塞给你的运动护腕，带着阳光晒过的味道。',
    perkHint: '常驻：体力上限 +6，每回合体力回复 +4',
    icon: 'flame'
  },
  {
    id: 'ks_radio_tape',
    name: 'NFC 毕业声景卡带',
    source: '陈燃个人线 · 第 5 幕',
    desc: '收录三十段校园声景与只属于你们的第 31 段隐藏笑声。',
    perkHint: '常驻：所有放松与社团减压收益额外 +10%',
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
    perkHint: '常驻：全科学习效率 +5%',
    icon: 'chat'
  },
  {
    id: 'ks_family_photo',
    name: '暖光全家福相框',
    source: '亲子默契 ≥ 65 解锁',
    desc: '周末散步时一家人在路口冲印店拍下的合影，提醒你身后永远有灯。',
    perkHint: '常驻：每回合压力 -3，每回合体力回复 +5',
    icon: 'home'
  },
  {
    id: 'ks_threebody_mark',
    name: '水滴金属纪念书签',
    source: '读完《三体》全集解锁',
    desc: '镜面金属泛着冷冽星光——“给岁月以文明，而不是给文明以岁月。”',
    perkHint: '常驻：全科学习效率 +3%，大考翻格步数 +1',
    icon: 'trophy'
  }
]

export const KEEPSAKE_MAP: Record<string, KeepsakeDef> = Object.fromEntries(
  KEEPSAKES.map((k) => [k.id, k])
)
