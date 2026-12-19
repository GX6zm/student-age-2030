import type { BookDef, KeepsakeDef } from '../types/game'

export const BOOKS: BookDef[] = [
  // 小学
  {
    id: 'book_why',
    title: '《十万个为什么（彩色插图本）》',
    author: '少年儿童出版社',
    theme: 'science',
    minStage: 'elementary',
    price: 32,
    totalChapters: 2,
    totalPages: 40,
    desc: '书角被翻得起了毛边，从水壶为什么冒白气一直讲到蚂蚁搬家怎么认路。',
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
    title: '《安徒生与山海故事绘本》',
    author: '经典绘本馆',
    theme: 'literature',
    minStage: 'elementary',
    price: 28,
    totalChapters: 2,
    totalPages: 40,
    desc: '小卖部打烊后趴在床头看半章，连看图写话都能多憋出两行词。',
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
    title: '《切蛋糕与棋盘里的趣味数学》',
    author: '科普数学社',
    theme: 'science',
    minStage: 'elementary',
    price: 36,
    totalChapters: 2,
    totalPages: 45,
    desc: '拿火柴棍和分糖果讲明白鸡兔同笼和植树间隔，不用硬背公式。',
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
    title: '《三体（全三册合订）》',
    author: '刘慈欣',
    theme: 'science',
    minStage: 'middle',
    price: 68,
    totalChapters: 3,
    totalPages: 90,
    desc: '班里男生轮着传阅的大厚本，晚自习偷看水滴撞舰队那章差点忘了下课铃。',
    perReadHint: '每节：智力 +6，抗压 +2，物理 +2，心情 +5',
    finishHint: '读完：智力 +14，物理 +4，解锁珍视物「水滴镜面金属书签」',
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
    title: '《人类简史（插图普及本）》',
    author: '尤瓦尔·赫拉利',
    theme: 'humanities',
    minStage: 'middle',
    price: 52,
    totalChapters: 3,
    totalPages: 75,
    desc: '从小麦驯化人类一直讲到银票和机器，背历史材料题时顺手就能借两句视角。',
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
    desc: '一个爱撬保险柜的物理学家自传，看完才明白讲不出人话的题就是没真懂。',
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
    desc: '薄薄一册随笔，跑一千米掉速想偷懒的时候翻两页，呼吸倒能慢下来。',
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
    desc: '专治考场选填题“一眼觉得选 C”的毛病，把直觉偷懒的坑拆得明明白白。',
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
    title: '《大模型原理与算法边界读本》',
    author: '青年科普文库',
    theme: 'tech',
    minStage: 'high',
    price: 58,
    totalChapters: 2,
    totalPages: 72,
    desc: '把概率续写、幻觉成因和提示词拆解讲成了大白话，看完再也不迷信搜题生成的野路子。',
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
    desc: '从区图书馆借来的旧平装本，纸页泛黄，高三模考砸锅的夜里读完孙少平在揽工汉堆里看书那段，鼻子发酸。',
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
    name: '半板金色五角星贴纸',
    source: '林知夏个人线 · 第 1 幕',
    desc: '小学在老街文具店台阶上，林知夏拿小剪刀从贴纸板上分你的一半金星，边角还留着铅笔印。',
    perkHint: '常驻：每回合开始心情额外 +2',
    icon: 'sparkle'
  },
  {
    id: 'ks_old_watch',
    name: '表带磨毛的旧电话手表',
    source: '林知夏个人线 · 第 5 幕',
    desc: '早就充不进电的儿童手表，表壳背面还留着半颗褪了色的金星贴纸印。',
    perkHint: '常驻：精力上限 +10，语文/英语学习效率 +5%',
    icon: 'clock'
  },
  {
    id: 'ks_red_notebook',
    name: '红黑双色错题本',
    source: '陆沉舟个人线 · 第 1 幕',
    desc: '初一同桌推过课桌三八线五厘米的硬壳本，红黑蓝三色水笔把绝对值零点坑标得清清楚楚。',
    perkHint: '常驻：数学/物理学习效率 +5%',
    icon: 'book'
  },
  {
    id: 'ks_final_notes',
    name: '长尾夹手订压轴题册',
    source: '陆沉舟个人线 · 第 5 幕',
    desc: '考前停课晚自习陆沉舟拍在你桌上的装订册，扉页黑笔写着一行小字：计算别跳步，考完老街吃面。',
    perkHint: '常驻：所有考试临场发挥 +1.5%，策略点 +2/回合',
    icon: 'award'
  },
  {
    id: 'ks_wristband_ran',
    name: '洗旧的橙色运动护腕',
    source: '陈燃个人线 · 第 1 幕',
    desc: '初一体测一千米冲过线后陈燃撸下来塞给你擦汗的棉护腕，洗过一回还带着皂角味。',
    perkHint: '常驻：精力上限 +8，每回合精力回复 +5',
    icon: 'flame'
  },
  {
    id: 'ks_radio_tape',
    name: '贴芯片贴纸的旧磁带卡',
    source: '陈燃个人线 · 第 5 幕',
    desc: '手机贴上去就能弹出陈燃偷录了三年的三十段校园杂音——跑操哨声、下课铃和架空层的大雨。',
    perkHint: '常驻：所有放松与社团减压收益额外 +12%',
    icon: 'heart'
  },
  {
    id: 'ks_lighthouse_mark',
    name: '银色镂空金属书签',
    source: '苏晚晴个人线 · 第 4 幕',
    desc: '区图书馆四楼闭馆铃响前，苏晚晴顺手夹进你那本翻烂的牛津词典里的薄金属片。',
    perkHint: '常驻：考试发挥 +1.5%，大考翻格步数 +1',
    icon: 'shield'
  },
  {
    id: 'ks_letter_2030',
    name: '三折淡蓝手写信笺',
    source: '苏晚晴个人线 · 第 5 幕',
    desc: '考前广玉兰树下她没用平板、一笔一画手写的两页信纸，右边空了两行等你出分后填学校。',
    perkHint: '常驻：全科学习效率 +6%，智力获取率 +5%',
    icon: 'chat'
  },
  {
    id: 'ks_family_photo',
    name: '周记门前全家福',
    source: '亲子默契 ≥ 65 解锁',
    desc: '在周记小卖部绿色卷帘门前拍的一家三口合照，周建国老花镜还没摘，梁慧芳围裙角露了一截。',
    perkHint: '常驻：每回合压力 -3，每回合精力回复 +5，信任获取 +10%',
    icon: 'home'
  },
  {
    id: 'ks_threebody_mark',
    name: '水滴镜面金属书签',
    source: '读完《三体》合订本解锁',
    desc: '买书附赠的一枚银亮水滴形铁书签，夹在物理练习册里摸起来凉丝丝的。',
    perkHint: '常驻：全科学习效率 +4%，大考翻格步数 +1',
    icon: 'trophy'
  }
]

export const KEEPSAKE_MAP: Record<string, KeepsakeDef> = Object.fromEntries(
  KEEPSAKES.map((k) => [k.id, k])
)
