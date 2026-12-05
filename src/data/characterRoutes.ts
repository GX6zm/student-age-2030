import type { EventDef } from '../types/game'

export interface ClassmateRouteSummary {
  id: string
  routeTitle: string
  chapterTitles: [string, string, string, string, string]
  romanceEpilogue: string
  bestieEpilogue: string
  warmNormalEpilogue: string
  distantNormalEpilogue: string
}

export const CLASSMATE_ROUTE_SUMMARIES: Record<string, ClassmateRouteSummary> = {
  lin_zhixia: {
    id: 'lin_zhixia',
    routeTitle: '十二年青梅竹马线',
    chapterTitles: [
      '半张贴纸',
      '跨班暗号',
      '天台夜话',
      '烟火夜',
      '旧手表'
    ],
    romanceEpilogue:
      '你们把小学那块粉橘表带的旧手表放进了大学宿舍书桌的玻璃盒里。从校门口梧桐树到同一个城市的大学城，林知夏在新闻与新媒体学院做着自己的校园纪录片，镜头里总少不了下晚自习后陪她买热奶茶的你。',
    bestieEpilogue:
      '哪怕大学隔着两座高铁站，林知夏依然把所有离谱日常和采访草稿第一个发给你。每年春节回乡你们都会在小学门口那家旧文具店打卡，是十二年都拆不散的头号发小与头号读者。',
    warmNormalEpilogue:
      '林知夏如愿考入理想高校的汉语言文学与传播实验班，在学生记者团忙得风生水起，偶尔还会发来从前你们分享过的冷门贴纸表情包。',
    distantNormalEpilogue:
      '林知夏去了南方的文科名校，朋友圈里常常出现温柔细腻的文字和城市晚霞，你们仍会在过年同学聚会时笑着聊起小学抢手表步数的日子。'
  },
  lu_chenzhou: {
    id: 'lu_chenzhou',
    routeTitle: '双星并肩竞赛线',
    chapterTitles: [
      '错题本',
      '停电实验室',
      '算法夜',
      '坐标原点',
      '终版笔记'
    ],
    romanceEpilogue:
      '向来把万物拆解成公式的陆沉舟，在志愿确认那晚把所有概率算进了同一座大学城。他进了一流理工院校的基础科学实验班，周末常抱着笔记本跨校区来找你吃夜宵，笑称“你在的地方才是收敛解”。',
    bestieEpilogue:
      '陆沉舟拿到了顶尖院校计算机与物理双学位资格，依然保留着给你划重点的“高冷同桌习惯”。每次行业赛和黑客松，你们总是最默契的远程双核队友。',
    warmNormalEpilogue:
      '陆沉舟稳稳迈入理想理工名校的拔尖班，在实验室通宵调参时，仍会给你发来几行精准到标点的解题思路和推荐书单。',
    distantNormalEpilogue:
      '陆沉舟去了全国顶尖理工学府深造，依然习惯深夜刷完文献才睡觉，偶尔在同学群里甩出一句一针见血的吐槽。'
  },
  chen_ran: {
    id: 'chen_ran',
    routeTitle: '操场与热爱同行线',
    chapterTitles: [
      '最后400米',
      '社团海报',
      '招新暴雨',
      '橘子汽水',
      '毕业电台'
    ],
    romanceEpilogue:
      '毕业后的第一个夏天，陈燃带着你把高中没敢去的海岸线骑行了一整圈。他在大学继续折腾校园运动传媒和数字创意工坊，而每次他站在活动舞台控场时，第一排永远留着给你带的冰橘子汽水。',
    bestieEpilogue:
      '陈燃成了大学里最能攒局的社团领袖，只要你一句话压力大了，他随时就能拖着你去夜跑、撸串或者在语音里把烦恼拆成段子，永远是你最可靠的“防emo安全阀”。',
    warmNormalEpilogue:
      '陈燃去了活力满满的综合性大学，一边拿体育和传媒奖学金一边继续更新校园播客，过节时总会寄来他亲手剪的纪念音频。',
    distantNormalEpilogue:
      '陈燃在大学里混得风生水起，操场和动漫社团照样两不误，班群冷场时依然是他第一个发沙雕视频救场。'
  },
  su_wanqing: {
    id: 'su_wanqing',
    routeTitle: '理性与微光同行线',
    chapterTitles: [
      '笔记模板',
      '辩论后台',
      '雨夜咖啡',
      '灯塔之约',
      '致2030'
    ],
    romanceEpilogue:
      '苏晚晴放弃了按部就班的保守路径，凭着过硬的双语能力与科研履历走进交叉学科前沿。她在给你的 2030 年纪念书签背面写道：“理性负责看清世界，而你让我有勇气去热爱它。”',
    bestieEpilogue:
      '苏晚晴成为青年科技政策与 AI 治理论坛的常客，你们保持着每周交换一次长信或深度播客推荐的习惯，像两座互相校准航向的灯塔。',
    warmNormalEpilogue:
      '苏晚晴在重点高校的双语实验班如鱼得水，她当年分享给你的那套 AI 复盘框架，至今还被学弟学妹当成传家宝。',
    distantNormalEpilogue:
      '苏晚晴去往一线名校攻读跨学科方向，偶尔在国际辩论赛视频里还能看到她从容拆解论点的熟悉身影。'
  }
}

export const CHARACTER_ROUTE_EVENTS: EventDef[] = [
  // =========================================================================
  // 林知夏 · 5 幕个人线 (小学 -> 初中 -> 高中)
  // =========================================================================
  {
    id: 'route_lin_1',
    title: '林知夏 · 半张贴纸',
    stage: 'elementary',
    sceneTag: '文具店台阶',
    once: true,
    priority: 30,
    routeCharacterId: 'lin_zhixia',
    routeChapter: 1,
    unlockHint: '小学第 3 回合起 · 好感 ≥ 25',
    condition: {
      stage: 'elementary',
      minTurn: 3,
      minAffinity: { lin_zhixia: 25 }
    },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '下午四点半，小学门卫室旁的槐树影拉得老长。林知夏背着粉色双肩包蹲在文具店台阶上，怀里抱着一个掉漆的小饼干铁盒。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '{player}，快过来！我找了三天，终于凑齐这套星空水豚贴纸了——不过老板只剩最后一张金边闪卡。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '那你最喜欢哪一只？我可以先挑普通款，闪卡留给你贴在听写本封面上。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'determined',
        text: '才不要呢！我拿美工刀小心地从中间裁开啦——一半贴你新买的错题本，一半放我铁盒最底下一层。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '以后不管升上几年级，咱们每次月考拿了满分，就在这半张贴纸背面画一颗小星星，看谁先凑满十颗！'
      }
    ],
    choices: [
      {
        id: 'lin_1_swear',
        label: '“拉钩盖章！谁半途偷懒就请对方喝一周橘子汽水。”',
        hint: '好感 +10 · 语文 +3 · 心情 +8',
        resultText: '林知夏笑得眼睛弯成月牙，把那半张金边贴纸郑重地按在了你的笔记本扉页上。',
        effects: {
          affinity: { lin_zhixia: 10 },
          mastery: { chinese: 3 },
          stats: { eq: 3, grit: 2 },
          vitals: { mood: 8 },
          grantKeepsake: 'ks_sticker',
          setRouteStage: { classmateId: 'lin_zhixia', stage: 1 }
        }
      },
      {
        id: 'lin_1_diary',
        label: '“顺便教我写一段日记吧，我总觉得自己作文干巴巴的。”',
        hint: '好感 +8 · 语文 +4 · 英语 +2',
        resultText: '林知夏立刻化身小老师，趴在水泥台阶上用彩笔帮你把流水账改成了有画面感的短文。',
        effects: {
          affinity: { lin_zhixia: 8 },
          mastery: { chinese: 4, english: 2 },
          stats: { discipline: 2, eq: 2 },
          grantKeepsake: 'ks_sticker',
          setRouteStage: { classmateId: 'lin_zhixia', stage: 1 }
        }
      }
    ]
  },
  {
    id: 'route_lin_2',
    title: '林知夏 · 跨班暗号',
    stage: 'middle',
    sceneTag: '二楼走廊',
    once: true,
    priority: 30,
    routeCharacterId: 'lin_zhixia',
    routeChapter: 2,
    unlockHint: '初中第 15 回合起 · 好感 ≥ 38',
    condition: {
      stage: 'middle',
      minTurn: 15,
      minAffinity: { lin_zhixia: 38 }
    },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '升上初中后你们分进了相邻却不同楼层的两个班。课间十分钟的走廊总是人声鼎沸，你刚从楼梯口走过，窗缝里就伸出一只攥着折成三角形便签的手。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'tired',
        text: '{player} 救命……我们班新来的语文老师要求每周写两千字读后感，但我刚背完三页历史时间轴，脑子已经糊成一锅粥了。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '你先把纸条塞回来——这回我带了上次整理的历史对比表，顺便也听你讲讲你想写的那本散文集。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '我就知道关键时刻还是自家 {buddy} 靠谱！话说我最近发现一个超好用又容易翻车的办法，用班级群里流行的 AI 总结助手帮你顺一遍提纲？'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '不过昨天看同桌直接复制粘贴交上去，当场被老师挑出五处编造的引文……幸好我先自己写了三百字真实感受再让它查语病。'
      }
    ],
    choices: [
      {
        id: 'lin_2_notes',
        label: '“来对练！我给你讲历史脉络，你帮我打磨议论文开头。”',
        hint: '好感 +10 · 语文/历史 +3 · 压力 -5',
        resultText: '午休二十分钟变成了效率最高的小型沙龙，你们互相在笔记角画下了各自独有的暗号涂鸦。',
        effects: {
          affinity: { lin_zhixia: 10 },
          mastery: { chinese: 3, history: 3 },
          stats: { logic: 2, eq: 3 },
          vitals: { stress: -5, mood: 6 },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 2 }
        }
      },
      {
        id: 'lin_2_milktea',
        label: '“周末放学去巷口老店买杯豆乳茶，顺便把草稿当面读一遍。”',
        hint: '好感 +12 · 心情 +10 · 压力 -8',
        resultText: '热腾腾的豆乳泡沫消散了初中的慌乱感，林知夏在街灯下念完作文最后一段时笑得格外灿烂。',
        effects: {
          affinity: { lin_zhixia: 12 },
          mastery: { chinese: 2 },
          stats: { eq: 4 },
          vitals: { stress: -8, mood: 10 },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 2 }
        }
      }
    ]
  },
  {
    id: 'route_lin_3',
    title: '林知夏 · 天台夜话',
    stage: 'middle',
    sceneTag: '教学楼天台',
    once: true,
    priority: 30,
    routeCharacterId: 'lin_zhixia',
    routeChapter: 3,
    unlockHint: '初中第 28 回合起 · 好感 ≥ 52',
    condition: {
      stage: 'middle',
      minTurn: 28,
      minAffinity: { lin_zhixia: 52 }
    },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '初三一模成绩贴出来那天，傍晚六点的天空染成了紫红色。林知夏独自坐在天台楼梯间最上层的台阶上，手里捏着被风吹得沙沙响的试卷一角。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'tired',
        text: '数学压轴第三问差了一步没算完……刚才看重点高中预测线，突然好怕今年九月我们俩考不到同一所学校。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'determined',
        text: '别光盯着那一道压轴题算账。你语文英语本来就稳在前列，剩下一百天我陪你把中档几何题型一块一块啃穿。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '你总是比我先稳住阵脚……来，把耳机分你一只。我昨晚偷录了电台里一首挺鼓舞人的歌，就当作咱们的百日冲刺 BGM 吧。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '不管中考最后去哪一所高中，我们都要记得小学铁盒里的约定——绝不能在关键时刻掉队！'
      }
    ],
    choices: [
      {
        id: 'lin_3_pact',
        label: '“约好了，接下来每周五晚自习后互抽十道数学基础错题。”',
        hint: '好感 +12 · 数学 +4 · 毅力 +4',
        resultText: '耳机里流淌着温柔的吉他旋律，林知夏用力点头，把眼角的疲惫擦干净重新打开了亮着微光的单词本。',
        effects: {
          affinity: { lin_zhixia: 12 },
          mastery: { math: 4, english: 2 },
          stats: { grit: 4, discipline: 3 },
          vitals: { stress: -6, mood: 8 },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 3 }
        }
      },
      {
        id: 'lin_3_comfort',
        label: '“就算万一没在同一校，公交四站地我周末也照样来找你。”',
        hint: '好感 +14 · 压力 -10 · 情商 +4',
        resultText: '林知夏噗嗤一笑，小声嘀咕了一句“这可是你说的”，天台的风忽然也没那么冷了。',
        effects: {
          affinity: { lin_zhixia: 14 },
          stats: { eq: 4, grit: 2 },
          vitals: { stress: -10, mood: 12 },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 3 }
        }
      }
    ]
  },
  {
    id: 'route_lin_4',
    title: '林知夏 · 烟火夜',
    stage: 'high',
    sceneTag: '银杏小道',
    once: true,
    priority: 30,
    routeCharacterId: 'lin_zhixia',
    routeChapter: 4,
    unlockHint: '高中第 46 回合起 · 好感 ≥ 68',
    condition: {
      stage: 'high',
      minTurn: 46,
      minAffinity: { lin_zhixia: 68 }
    },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高二跨年晚会刚散场，操场外围响起附近居民区零星升空的礼花声。人群顺着校门涌出去，你和林知夏默契地拐进平时少有人走的银杏小道。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '刚才在礼堂后台主持完节目，好多人找我拍照，可我下台第一个就在找你穿的那件外套在哪排座位。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '我一直坐在第三排靠窗，还帮你录了全段开场白——你今晚比高一开学时自信了好多。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '{player}，我们从碰电话手表开始已经认识十多年了……有时候站在台上看向下面，我总会想一个问题。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'determined',
        text: '等 2030 年高考结束、大家都变成真正的大人之后，你希望我还是单纯的“发小”，还是……能一直陪在身边的那个人？'
      }
    ],
    choices: [
      {
        id: 'lin_4_romance',
        label: '“不只做发小——我想牵你的手，去同一所大学城。”',
        hint: '心动线确认（最多 1 位心动同行者）· 好感 +14 · 心情 +15',
        condition: { notFlag: 'has_romance_partner' },
        resultText: '远处的烟火恰巧在头顶炸开暖金色碎光，林知夏指尖轻轻勾住你的衣袖，脸颊微红却笑得无比笃定。',
        effects: {
          affinity: { lin_zhixia: 14 },
          stats: { eq: 5, grit: 3 },
          vitals: { mood: 15, stress: -8 },
          setFlag: 'has_romance_partner',
          setRelationMode: { classmateId: 'lin_zhixia', mode: 'romance' },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 4 },
          groupMessage: {
            sender: '林知夏',
            channel: 'dm',
            content: '刚到家！今晚银杏道上的话我会记在 2030 年日历第一页，明天早读见～'
          }
        }
      },
      {
        id: 'lin_4_bestie',
        label: '“你永远是写在我青春扉页第一行的一生挚友，谁也替代不了。”',
        hint: '挚友线确认 · 好感 +10 · 情商 +5 · 压力 -10',
        resultText: '林知夏长舒一口气，灿烂地伸出手和你轻轻击了个掌：“一言为定，这辈子都要当彼此最稳的后盾！”',
        effects: {
          affinity: { lin_zhixia: 10 },
          stats: { eq: 5, discipline: 2 },
          vitals: { mood: 12, stress: -10 },
          setRelationMode: { classmateId: 'lin_zhixia', mode: 'bestie' },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 4 }
        }
      },
      {
        id: 'lin_4_focus',
        label: '“先把高三这场仗打漂亮，未来写进大学录取通知书里兑现。”',
        hint: '挚友并行 · 全科 +2 · 自律 +3 · 好感 +6',
        resultText: '林知夏认真点点头，眼中闪烁着并肩作战的锐气：“好！那我们就拿高三的成绩单来续约。”',
        effects: {
          affinity: { lin_zhixia: 6 },
          allActiveMastery: 2,
          stats: { discipline: 3, grit: 3 },
          setRelationMode: { classmateId: 'lin_zhixia', mode: 'bestie' },
          setRouteStage: { classmateId: 'lin_zhixia', stage: 4 }
        }
      }
    ]
  },
  {
    id: 'route_lin_5',
    title: '林知夏 · 旧手表',
    stage: 'high',
    sceneTag: '老街口',
    once: true,
    priority: 30,
    routeCharacterId: 'lin_zhixia',
    routeChapter: 5,
    unlockHint: '高三第 66 回合起 · 好感 ≥ 80',
    condition: {
      stage: 'high',
      minTurn: 66,
      minAffinity: { lin_zhixia: 80 }
    },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '离高考只剩最后几十天，晚自习前的黄昏难得清透。林知夏把一个小帆布袋推到石桌中间，里面安静躺着一块早已停止走字、却擦得一尘不染的粉橘色电话手表。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '你看，我妈昨天收拾旧书柜帮我翻出来的——背面当年画十颗星星的半张水豚贴纸还在呢。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'happy',
        text: '我也还留着另外半张，就夹在高考一轮复习总笔记本的第一页里，每次翻开都能看见。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'determined',
        text: '我志愿第一栏打算报新闻与数字传媒实验班，还把你最想去的城市圈了一遍。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '十二年前碰一下手表只是游戏开局，今年六月走出考场，才是我们真正迎向 2030 的新篇章！'
      }
    ],
    choices: [
      {
        id: 'lin_5_finale',
        label: '“考场见真章！等出分那天一起去当年那个小卖部拆新贴纸。”',
        hint: '个人线圆满完结 · 解锁成就《十二年之约》· 语/英 +4',
        resultText: '夕阳把两张并排摊开的草稿纸照得发亮。从十岁到十八岁，你们把青涩与陪伴写成了最好的备考底气。',
        effects: {
          affinity: { lin_zhixia: 12 },
          mastery: { chinese: 4, english: 4 },
          stats: { eq: 5, grit: 5 },
          vitals: { mood: 15, stress: -12 },
          setFlag: 'route_lin_true_end',
          grantKeepsake: 'ks_old_watch',
          setRouteStage: { classmateId: 'lin_zhixia', stage: 5 },
          socialPost: {
            authorId: 'lin_zhixia',
            authorName: '林知夏',
            channel: 'moments',
            tag: '第十二年',
            content: '翻出了小学的粉橘色旧手表，上面还有半张星空水豚贴纸。考完这一程，2030 的春风里见！'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 陆沉舟 · 5 幕个人线 (初中 -> 高中)
  // =========================================================================
  {
    id: 'route_lu_1',
    title: '陆沉舟 · 错题本',
    stage: 'middle',
    sceneTag: '靠窗课桌',
    once: true,
    priority: 30,
    routeCharacterId: 'lu_chenzhou',
    routeChapter: 1,
    unlockHint: '初中第 14 回合起 · 好感 ≥ 12',
    condition: {
      stage: 'middle',
      minTurn: 14,
      minAffinity: { lu_chenzhou: 12 }
    },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '刚分完座位不到两周，你的新同桌陆沉舟几乎只在讲题和翻奥数竞赛册时才开口，桌面收拾得像军工流水线一样一丝不苟。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '你那道绝对值分类讨论又漏了零点边界。刚才老师在台上讲得太快，这题其实只要画一条数轴就很直观。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'tired',
        text: '我也想直观啊，可一进考场计时我就总想着硬代数字，结果算着算着就乱了。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '陆沉舟没再继续说教，而是从抽屉最里层抽出一本用三种颜色标好思路拐点的精装笔记本，不动声色地越过三八线推了五厘米。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '我整理了前八种最容易踩空的区间陷阱。别直接抄结论——今晚自己遮住右半页重推一遍，明天早读我抽查你第二题。'
      }
    ],
    choices: [
      {
        id: 'lu_1_challenge',
        label: '“行，明天早读见！我要让你发现其实我也能一次推对。”',
        hint: '好感 +10 · 数学 +4 · 思维 +3',
        resultText: '陆沉舟镜片后的目光微微亮了一下，嘴角似乎极轻地扬起半毫米：“有志气，那就拭目以待。”',
        effects: {
          affinity: { lu_chenzhou: 10 },
          mastery: { math: 4 },
          stats: { logic: 3, grit: 2 },
          grantKeepsake: 'ks_red_notebook',
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 1 }
        }
      },
      {
        id: 'lu_1_thanks',
        label: '“谢谢陆大神！以后语文素材和作文提纲我也可以借你。”',
        hint: '好感 +12 · 数学 +2 · 语文 +2 · 心情 +6',
        resultText: '陆沉舟耳尖微微泛红，清了清嗓子低头继续做题：“谁是大神……不过议论文范文确实可以换着看。”',
        effects: {
          affinity: { lu_chenzhou: 12 },
          mastery: { math: 2, chinese: 2 },
          stats: { eq: 3, logic: 2 },
          vitals: { mood: 6 },
          grantKeepsake: 'ks_red_notebook',
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 1 }
        }
      }
    ]
  },
  {
    id: 'route_lu_2',
    title: '陆沉舟 · 停电实验室',
    stage: 'middle',
    sceneTag: '电学实验室',
    once: true,
    priority: 30,
    routeCharacterId: 'lu_chenzhou',
    routeChapter: 2,
    unlockHint: '初中第 24 回合起 · 好感 ≥ 28',
    condition: {
      stage: 'middle',
      minTurn: 24,
      minAffinity: { lu_chenzhou: 28 }
    },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '初二秋夜突然下起暴雨，教学楼供电跳闸。实验楼二楼的走廊陷入一片漆黑，只剩物理桌面那盏手摇应急小手电还亮着微弱暖光。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'shock',
        text: '电路没过载，应该是总配电室受潮了。你先别急，我们把这套滑动变阻器的极限功率推导抄完就下楼。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '正好我帮你打着手电照明——话说你平时每天写完学校作业还要加练两小时竞赛，都不会觉得枯燥吗？'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '怎么会不枯燥。遇到卡三天都解不出的构型，我也会怀疑自己是不是只有三分钟天赋。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'happy',
        text: '但只要你坐在旁边一起咬着笔杆硬算，好像“卡壳”这件事也没那么让人孤单了。'
      }
    ],
    choices: [
      {
        id: 'lu_2_derive',
        label: '“那今晚趁断电前把这组等效电路干掉！我算左支路，你算右支路。”',
        hint: '好感 +10 · 物理 +5 · 思维 +3',
        resultText: '两个人在暴雨夜的手电光圈下接力完成了一页密密麻麻的公式，来电那一刻甚至响起了默契的击拳声。',
        effects: {
          affinity: { lu_chenzhou: 10 },
          mastery: { physics: 5, math: 2 },
          stats: { logic: 3, grit: 3 },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 2 }
        }
      },
      {
        id: 'lu_2_talk',
        label: '“就算卡壳三天我也在旁边陪着，以后考前不许一个人硬扛。”',
        hint: '好感 +12 · 压力 -8 · 情商 +3',
        resultText: '陆沉舟合上实验报告顿了两秒，轻声说了句“嗯，算你一个”，雨声似乎也柔和了不少。',
        effects: {
          affinity: { lu_chenzhou: 12 },
          mastery: { physics: 3 },
          stats: { eq: 3, logic: 2 },
          vitals: { stress: -8, mood: 8 },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 2 }
        }
      }
    ]
  },
  {
    id: 'route_lu_3',
    title: '陆沉舟 · 算法夜',
    stage: 'high',
    sceneTag: '竞赛机房外',
    once: true,
    priority: 30,
    routeCharacterId: 'lu_chenzhou',
    routeChapter: 3,
    unlockHint: '高中第 40 回合起 · 好感 ≥ 46',
    condition: {
      stage: 'high',
      minTurn: 40,
      minAffinity: { lu_chenzhou: 46 }
    },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高一省队模拟赛榜发下来，向来稳坐第一梯队的陆沉舟因为边界数据溢出少拿了四十分。深夜机房走廊只有他一个人盯着冷风里的饮料机出神。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '喏，给你带了杯热拿铁。省队选拔还有下轮，不至于站这儿跟自动贩卖机较劲吧？'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'tired',
        text: '明明核心状态转移方程十分钟就推出来了，最后却死在一个 `long long` 溢出上……太低级了。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '连学校借的 AI 代码辅助我都习惯性关了，就想靠自己打穿，结果越着急越漏低级错。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'determined',
        text: '越是神仙打架才越拼平常心。把这套出错用例写进咱们的高中避坑清单里，下回上场前一起默读一遍！'
      }
    ],
    choices: [
      {
        id: 'lu_3_debug',
        label: '“进机房，我当你的‘人工对拍测试员’，今晚陪你重写完这三道题。”',
        hint: '好感 +12 · 信息素养 +4 · 物理/数学 +3',
        resultText: '陆沉舟接过温热的纸杯喝了一大口，重新坐回屏幕前时眼神已恢复如刀般的清明。',
        effects: {
          affinity: { lu_chenzhou: 12 },
          mastery: { math: 3, physics: 3 },
          stats: { tech: 4, logic: 3, grit: 2 },
          vitals: { stress: -5 },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 3 }
        }
      },
      {
        id: 'lu_3_walk',
        label: '“今晚封机！跟我去操场走两圈吹吹风，明天效率才能翻倍。”',
        hint: '好感 +12 · 心情 +10 · 抗压 +4',
        resultText: '在跑道吹风的二十分钟里，陆沉舟第一次一口气讲了好多关于未来航空航天与智能系统的设想。',
        effects: {
          affinity: { lu_chenzhou: 12 },
          stats: { grit: 4, eq: 3 },
          vitals: { stress: -10, mood: 10 },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 3 }
        }
      }
    ]
  },
  {
    id: 'route_lu_4',
    title: '陆沉舟 · 坐标原点',
    stage: 'high',
    sceneTag: '阅览室窗边',
    once: true,
    priority: 30,
    routeCharacterId: 'lu_chenzhou',
    routeChapter: 4,
    unlockHint: '高中第 56 回合起 · 好感 ≥ 64',
    condition: {
      stage: 'high',
      minTurn: 56,
      minAffinity: { lu_chenzhou: 64 }
    },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高二下学期自习室闭馆音乐响起，大家纷纷收拾书包离开。陆沉舟却突然按住你正准备放进包里的物理模拟卷，指着背面最右下角的一块空白。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '我习惯给高三做风险预测：强基保底、裸分冲刺、专业梯度，每个变量都能算出最优选。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'determined',
        text: '但只有关于 2030 年志愿城市的那一栏，我算了三遍都舍不得只按单人收益来解——我想把你的位置设为参考系的坐标原点。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'shock',
        text: '……陆沉舟，这算你用理工科语言递过来的表白吗？'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'happy',
        text: '可以算。不过如果你只想我们保持纯正的黄金学术搭档关系，我也完全尊重——先把答案告诉我吧。'
      }
    ],
    choices: [
      {
        id: 'lu_4_romance',
        label: '“那我的参考系原点也设在你身边，我们去同一座大学城。”',
        hint: '心动线确认（最多 1 位心动同行者）· 好感 +14 · 思维 +5',
        condition: { notFlag: 'has_romance_partner' },
        resultText: '陆沉舟认真地在草稿纸那个坐标点旁画了个小小的闭合圆，耳廓通红却难掩笑意：“好，命题成立。”',
        effects: {
          affinity: { lu_chenzhou: 14 },
          stats: { logic: 5, eq: 3 },
          vitals: { mood: 15, stress: -8 },
          setFlag: 'has_romance_partner',
          setRelationMode: { classmateId: 'lu_chenzhou', mode: 'romance' },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 4 },
          groupMessage: {
            sender: '陆沉舟',
            channel: 'dm',
            content: '刚算完今晚最后一道大题，顺便确认了一遍——2030 年的参考系已经锁定好了。'
          }
        }
      },
      {
        id: 'lu_4_bestie',
        label: '“咱们是史上最强双核学术搭档，去各自最闪光的地方顶峰相见！”',
        hint: '挚友线确认 · 好感 +10 · 数学/物理 +3',
        resultText: '陆沉舟释然地笑了，把黑笔在指间转了半圈：“也是，双核并行确实是最优架构。谁都不许掉队。”',
        effects: {
          affinity: { lu_chenzhou: 10 },
          mastery: { math: 3, physics: 3 },
          stats: { logic: 4, grit: 3 },
          vitals: { mood: 10 },
          setRelationMode: { classmateId: 'lu_chenzhou', mode: 'bestie' },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 4 }
        }
      },
      {
        id: 'lu_4_pragmatic',
        label: '“先拿下高三一模前十，让分数替我们决定最好的城市坐标！”',
        hint: '挚友并行 · 数/物 +4 · 自律 +3 · 好感 +6',
        resultText: '陆沉舟点点头：“务实。那明天开始高强度互批压轴题，谁错了就请喝美式。”',
        effects: {
          affinity: { lu_chenzhou: 6 },
          mastery: { math: 4, physics: 4 },
          stats: { discipline: 3, logic: 3 },
          setRelationMode: { classmateId: 'lu_chenzhou', mode: 'bestie' },
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 4 }
        }
      }
    ]
  },
  {
    id: 'route_lu_5',
    title: '陆沉舟 · 终版笔记',
    stage: 'high',
    sceneTag: '考前自习夜',
    once: true,
    priority: 30,
    routeCharacterId: 'lu_chenzhou',
    routeChapter: 5,
    unlockHint: '高三第 70 回合起 · 好感 ≥ 78',
    condition: {
      stage: 'high',
      minTurn: 70,
      minAffinity: { lu_chenzhou: 78 }
    },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '考前停课前的最后一个晚自习，教室里只剩风扇嗡嗡转动的声音。陆沉舟将一本厚厚装订成册的《2030 高考高频思想集》放在你桌面上。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'happy',
        text: '里面每一类压轴题都只写了三条关键引理，没有废话，刚好够你考前翻一小时保持手感。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'happy',
        text: '从初一借你半本红黑笔记开始，到今天居然收到了精装终极版。第一页写着什么？'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'determined',
        text: '写了句类似代码注释的话——“致我最信赖的并肩者：祝所有努力都在六月精确收敛。”'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'happy',
        text: '考场别回头，往前冲。我们在考完后的那条大街上再碰头！'
      }
    ],
    choices: [
      {
        id: 'lu_5_finale',
        label: '“收下终极秘籍！等出分那天一起请全组吃庆功宴！”',
        hint: '个人线圆满完结 · 解锁成就《双星并肩》· 数/物 +4',
        resultText: '你把精装本收进考前必带资料袋，心底因那份清冽又坚定的陪伴而变得前所未有的沉稳。',
        effects: {
          affinity: { lu_chenzhou: 12 },
          mastery: { math: 4, physics: 4 },
          stats: { logic: 5, grit: 4 },
          vitals: { mood: 15, stress: -12 },
          setFlag: 'route_lu_true_end',
          grantKeepsake: 'ks_final_notes',
          setRouteStage: { classmateId: 'lu_chenzhou', stage: 5 },
          socialPost: {
            authorId: 'lu_chenzhou',
            authorName: '陆沉舟',
            channel: 'moments',
            tag: '解题合集',
            content: '装订完最后一版考前精简手册。所有推演已经完成，祝我们在六月考场精确收敛。'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 陈燃 · 5 幕个人线 (初中 -> 高中)
  // =========================================================================
  {
    id: 'route_chen_1',
    title: '陈燃 · 最后400米',
    stage: 'middle',
    sceneTag: '塑胶跑道',
    once: true,
    priority: 30,
    routeCharacterId: 'chen_ran',
    routeChapter: 1,
    unlockHint: '初中第 15 回合起 · 好感 ≥ 12',
    condition: {
      stage: 'middle',
      minTurn: 15,
      minAffinity: { chen_ran: 12 }
    },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '初一第一次体能摸底 1000 米/800 米测试刚跑过第二圈，你小腿开始发沉、喉咙里一股铁锈味，速度眼看着掉了下来。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'determined',
        text: '喂喂！{bro}，别低头看脚尖，会岔气的！把步频拉起来，盯着我肩膀后面跟稳！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '刚轻松交卷完的陈燃居然折返回跑道外侧，一路倒退着挥舞校服袖子给你掐秒喊节奏：“三步一呼、两步一吸，最后半圈我喊冲你再冲！”'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'tired',
        text: '呼……你这家伙平时打球不累吗，跑完自己那组还能跟着喊这么响……'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '嘿嘿，全靠平时在社团跑出来的肺活量！走，最后一百米咬牙压线，我给你算过了肯定比上次快十秒！'
      }
    ],
    choices: [
      {
        id: 'chen_1_sprint',
        label: '“拼了！最后一百米我跟你一块加速冲线！”',
        hint: '好感 +12 · 体育 +5 · 毅力 +3',
        resultText: '冲过终点线的瞬间你顺势靠在双杠上大笑，陈燃甩过来一瓶常温矿泉水，顺手把你写进了跑步搭子名单。',
        effects: {
          affinity: { chen_ran: 12 },
          mastery: { pe: 5 },
          stats: { grit: 3, eq: 2 },
          vitals: { mood: 8 },
          grantKeepsake: 'ks_wristband_ran',
          setRouteStage: { classmateId: 'chen_ran', stage: 1 }
        }
      },
      {
        id: 'chen_1_pacing',
        label: '“谢了哥们！明天也教教我怎么分配长跑体能。”',
        hint: '好感 +10 · 体育 +3 · 心情 +8 · 压力 -5',
        resultText: '陈燃拍拍胸脯一口答应下来，还热心地拉你放学后去打半小时投篮放松。',
        effects: {
          affinity: { chen_ran: 10 },
          mastery: { pe: 3 },
          stats: { eq: 3, grit: 2 },
          vitals: { mood: 8, stress: -5 },
          grantKeepsake: 'ks_wristband_ran',
          setRouteStage: { classmateId: 'chen_ran', stage: 1 }
        }
      }
    ]
  },
  {
    id: 'route_chen_2',
    title: '陈燃 · 社团海报',
    stage: 'middle',
    sceneTag: '实验楼拐角',
    once: true,
    priority: 30,
    routeCharacterId: 'chen_ran',
    routeChapter: 2,
    unlockHint: '初中第 26 回合起 · 好感 ≥ 28',
    condition: {
      stage: 'middle',
      minTurn: 26,
      minAffinity: { chen_ran: 28 }
    },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '午休时的实验楼拐角摆开了一卷大号牛皮纸，陈燃蹲在地上满手水彩颜料，眉头难得皱成一团。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'tired',
        text: '惨了……我申请办一个融合运动摄影和动漫翻唱的兴趣小站，教导处驳回两次了，说“不够体现学科价值，影响初二考风”。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '要不别只写玩乐？改成“校园物理力学摄影与声学创作实践社”，顺便把每月期中成绩达标作为入社条件！'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'shock',
        text: '哇——不愧是 {player}！把热爱包装成项目制学习，德育主任肯定挑不出刺！快来帮我改这两行海报标语！'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '以后社团第一号核心联合创始人就写你的名字，谁说初中只能低头死背题？'
      }
    ],
    choices: [
      {
        id: 'chen_2_plan',
        label: '“海报交给我排版，你去和老师谈‘学业与社团双达标’方案。”',
        hint: '好感 +12 · 信息素养 +3 · 情商 +4 · 心情 +8',
        resultText: '两天后布告栏多了一张极具创意的社团海报，德育处老师看完策划书竟然还赞了一句“很有想法”。',
        effects: {
          affinity: { chen_ran: 12 },
          mastery: { biology: 2, geography: 2 },
          stats: { tech: 3, eq: 4 },
          vitals: { mood: 8, stress: -6 },
          setRouteStage: { classmateId: 'chen_ran', stage: 2 }
        }
      },
      {
        id: 'chen_2_podcast',
        label: '“顺便开一档五分钟课间校园声景电台，大家压力大时都能听。”',
        hint: '好感 +10 · 语文 +3 · 压力 -10',
        resultText: '第一期电台播完后校园墙瞬间刷屏点赞，陈燃激动得差点把午饭鸡腿全夹给你。',
        effects: {
          affinity: { chen_ran: 10 },
          mastery: { chinese: 3 },
          stats: { eq: 3, tech: 2 },
          vitals: { mood: 10, stress: -10 },
          setRouteStage: { classmateId: 'chen_ran', stage: 2 }
        }
      }
    ]
  },
  {
    id: 'route_chen_3',
    title: '陈燃 · 招新暴雨',
    stage: 'high',
    sceneTag: '体育馆架空层',
    once: true,
    priority: 30,
    routeCharacterId: 'chen_ran',
    routeChapter: 3,
    unlockHint: '高中第 42 回合起 · 好感 ≥ 45',
    condition: {
      stage: 'high',
      minTurn: 42,
      minAffinity: { chen_ran: 45 }
    },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高一社团百团大战这天下午暴雨倾盆，操场棚架被大风掀翻了一半，几个忙了一周的新生见没人来了开始收拾器材准备弃摊。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'determined',
        text: '先把调音台和手绘展板抢进体育馆架空层！就算今天外面下台风，只要还有路过的同学想听歌看片，咱就不能空摊！'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'determined',
        text: '我帮你把插座防水罩扣好、再发条校园墙通知——架空层刚好能躲雨，说不定人比操场还多！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '浑身湿了半截的你们在雨声哗哗作响的架空层挂起一串暖黄露营灯，结果吸引来一大群躲雨的高一新生跟着打节拍。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '我就知道关键时刻只有 {player} 跟得上我的脑回路！别人看暴雨是扫兴，咱们直接拿它当天然混响！'
      }
    ],
    choices: [
      {
        id: 'chen_3_live',
        label: '“放首燃曲合唱！让躲雨的新同学把社团报名表填满。”',
        hint: '好感 +14 · 心情 +14 · 情商 +4 · 体育 +2',
        resultText: '雨夜的合唱短视频在年级群里小火了一把，那天招到了有史以来最多的新血。',
        effects: {
          affinity: { chen_ran: 14 },
          mastery: { pe: 2 },
          stats: { eq: 4, grit: 3 },
          vitals: { mood: 14, stress: -10 },
          setRouteStage: { classmateId: 'chen_ran', stage: 3 }
        }
      },
      {
        id: 'chen_3_gear',
        label: '“先擦干设备记一笔应急预算账，别真烧了音响赔钱！”',
        hint: '好感 +10 · 自律 +4 · 经费 +120',
        resultText: '你帮社团保住了最贵的一套声卡还顺手谈妥了学生会备用赞助，陈燃对你佩服得五体投地。',
        effects: {
          affinity: { chen_ran: 10 },
          stats: { discipline: 4, logic: 2 },
          money: 120,
          vitals: { mood: 8 },
          setRouteStage: { classmateId: 'chen_ran', stage: 3 }
        }
      }
    ]
  },
  {
    id: 'route_chen_4',
    title: '陈燃 · 橘子汽水',
    stage: 'high',
    sceneTag: '西操场看台',
    once: true,
    priority: 30,
    routeCharacterId: 'chen_ran',
    routeChapter: 4,
    unlockHint: '高中第 58 回合起 · 好感 ≥ 62',
    condition: {
      stage: 'high',
      minTurn: 58,
      minAffinity: { chen_ran: 62 }
    },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '十月的晚霞把整片篮球场镀成耀眼的橘红。打完半场球后陈燃没有像往常那样到处开玩笑，而是喘着气跑来台阶上把一瓶冒着冷气的冰汽水贴在你手背上。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'normal',
        text: '喂，{player}，平时整天嘻嘻哈哈习惯了，好像一认真起来连我自己都有点别扭……'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'determined',
        text: '但马上就要冲高三、奔 2030 了。我发现从初一跑道到高一暴雨夜，我所有想炫耀、想吐槽、哪怕狼狈的时候，最想喊的永远是你名字。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'shock',
        text: '陈燃，你这球风平时传得那么快，怎么今天话反而兜起圈子来了？'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '行，不兜圈子了！不管你选做我这辈子最铁的战友，还是……愿意让我在大学后继续用男朋友的身份照应你，我都听你的！'
      }
    ],
    choices: [
      {
        id: 'chen_4_romance',
        label: '“这瓶汽水我接下了，以后你的每场人生赛场我都坐第一排。”',
        hint: '心动线确认（最多 1 位心动同行者）· 好感 +14 · 心情 +16',
        condition: { notFlag: 'has_romance_partner' },
        resultText: '陈燃愣了两秒然后笑得差点跳起来，紧紧把两只汽水瓶碰出清脆一响，晚风里全是橘子甜香。',
        effects: {
          affinity: { chen_ran: 14 },
          stats: { eq: 5, grit: 3 },
          vitals: { mood: 16, stress: -10 },
          setFlag: 'has_romance_partner',
          setRelationMode: { classmateId: 'chen_ran', mode: 'romance' },
          setRouteStage: { classmateId: 'chen_ran', stage: 4 },
          groupMessage: {
            sender: '陈燃',
            channel: 'dm',
            content: '刚跑完五公里都还没喘平——今晚谢谢你让我赢下高中最重要的一场球！'
          }
        }
      },
      {
        id: 'chen_4_bestie',
        label: '“当然是一辈子铁搭档！球场和人生中场传球我都随时接得住。”',
        hint: '挚友线确认 · 好感 +10 · 情商 +4 · 压力 -12',
        resultText: '陈燃大大方方勾住你肩膀朗声大笑：“必须的！有你这个过命交情的战友在，什么大浪我都不虚！”',
        effects: {
          affinity: { chen_ran: 10 },
          stats: { eq: 4, grit: 4 },
          vitals: { mood: 12, stress: -12 },
          setRelationMode: { classmateId: 'chen_ran', mode: 'bestie' },
          setRouteStage: { classmateId: 'chen_ran', stage: 4 }
        }
      },
      {
        id: 'chen_4_trip',
        label: '“先并肩冲过六月！毕业第一站咱们约好一起去海边吹风。”',
        hint: '挚友并行 · 压力 -12 · 心情 +15 · 好感 +6',
        resultText: '陈燃比出击拳手势：“说定了，谁考前泄气就谁包那趟绿皮卧铺零食！”',
        effects: {
          affinity: { chen_ran: 6 },
          vitals: { mood: 15, stress: -12 },
          stats: { grit: 3, discipline: 2 },
          setRelationMode: { classmateId: 'chen_ran', mode: 'bestie' },
          setRouteStage: { classmateId: 'chen_ran', stage: 4 }
        }
      }
    ]
  },
  {
    id: 'route_chen_5',
    title: '陈燃 · 毕业电台',
    stage: 'high',
    sceneTag: '校园广播室',
    once: true,
    priority: 30,
    routeCharacterId: 'chen_ran',
    routeChapter: 5,
    unlockHint: '高三第 71 回合起 · 好感 ≥ 76',
    condition: {
      stage: 'high',
      minTurn: 71,
      minAffinity: { chen_ran: 76 }
    },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高考前倒数一周的最后一节晚自习铃响过，全校广播突然放起一段陌生的片头音乐，紧接着传来陈燃爽朗却难得带着一点点哽咽的声音。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '各位未来 2030 届的战友们晚上好！这期特辑收进了咱们从初一运动会加油声、到高三翻书声的三十段原声录音……'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '走出广播室时，陈燃递给你一张塞着 NFC 贴纸的小卡带纪念品，眼里映着走廊尽头的暖光。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'determined',
        text: '隐藏轨第 31 段没公开放出来——那里面留着我跟 {player} 一起从大雨架空层闯到今天的全部笑声。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '不管未来在哪个城市开启新局，按下播放键，咱们随时都在同一个频道！'
      }
    ],
    choices: [
      {
        id: 'chen_5_finale',
        label: '“太犯规了陈燃！考完第一件事就拿着这张卡带聚餐循环播放！”',
        hint: '个人线圆满完结 · 解锁成就《热血不散场》· 压力清零感',
        resultText: '全班在楼道里自发响起的掌声久久没停，那些曾让你焦头烂额的题海，此刻都变成了滚烫发光的青春记忆。',
        effects: {
          affinity: { chen_ran: 12 },
          mastery: { pe: 4, biology: 3 },
          stats: { eq: 5, grit: 5 },
          vitals: { mood: 18, stress: -15 },
          setFlag: 'route_chen_true_end',
          grantKeepsake: 'ks_radio_tape',
          setRouteStage: { classmateId: 'chen_ran', stage: 5 },
          socialPost: {
            authorId: 'chen_ran',
            authorName: '陈燃',
            channel: 'wall',
            tag: '毕业电台',
            content: '校园声景特辑上线完毕！感谢六年里从暴雨夜一路跟到今天的所有伙伴，考场稳赢，盛夏再聚！'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 苏晚晴 · 5 幕个人线 (高中专属深线)
  // =========================================================================
  {
    id: 'route_su_1',
    title: '苏晚晴 · 笔记模板',
    stage: 'high',
    sceneTag: '第二自习室',
    once: true,
    priority: 30,
    routeCharacterId: 'su_wanqing',
    routeChapter: 1,
    unlockHint: '高中第 38 回合起 · 好感 ≥ 12',
    condition: {
      stage: 'high',
      minTurn: 38,
      minAffinity: { su_wanqing: 12 }
    },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '新学期转来的苏晚晴总把长发披在肩侧，回答英语和政史问题条理清晰得像答辩汇报，平时却很少主动加入班里的大呼小叫。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'normal',
        text: '打扰一下，我看你已经连续把同一组长难句错题手抄了三遍……其实问题出在关系从句修饰对象误判，不光靠重复抄写。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '确实，每次自己觉得看懂了中文译文，合上答案再做完形填空照样丢分。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '这是我搭的“三步错误归因卡片”。先标注命题陷阱，再要求自己写一句话反例——至于 AI 提示词，只用它生成同结构对照例句，绝不直接要标准答案。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'happy',
        text: '如果你不嫌麻烦，我们可以互相交换错题卡片。对刚转学来的我来说，有这样认真对题的同学其实挺难得的。'
      }
    ],
    choices: [
      {
        id: 'su_1_template',
        label: '“求之不得！今晚我就按你这套归因模板把英语错题重洗一遍。”',
        hint: '好感 +12 · 英语 +4 · 信息素养 +4',
        resultText: '苏晚晴眼里闪过一丝不易察觉的欣喜，工整地在模板第一页附上了三套精选英文新闻摘录。',
        effects: {
          affinity: { su_wanqing: 12 },
          mastery: { english: 4 },
          stats: { tech: 4, logic: 3 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 1 }
        }
      },
      {
        id: 'su_1_welcome',
        label: '“谢谢模板！顺便带你熟悉下学校周边最好吃又安静的自习书吧。”',
        hint: '好感 +12 · 英语 +2 · 情商 +4 · 心情 +8',
        resultText: '苏晚晴礼貌却真诚地微笑起来：“好啊，那周末请你指路，我带我最喜欢的那套思考笔记本。”',
        effects: {
          affinity: { su_wanqing: 12 },
          mastery: { english: 2 },
          stats: { eq: 4, tech: 2 },
          vitals: { mood: 8 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 1 }
        }
      }
    ]
  },
  {
    id: 'route_su_2',
    title: '苏晚晴 · 辩论后台',
    stage: 'high',
    sceneTag: '辩论赛候场区',
    once: true,
    priority: 30,
    routeCharacterId: 'su_wanqing',
    routeChapter: 2,
    unlockHint: '高中第 45 回合起 · 好感 ≥ 28',
    condition: {
      stage: 'high',
      minTurn: 45,
      minAffinity: { su_wanqing: 28 }
    },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '市级英语与跨学科辩论半决赛开赛前二十分钟，原本担任攻辩的同学突发高烧送医。后台候场室瞬间凝固成一片冷空气。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'tired',
        text: '……只剩十五分钟重新拆立论框架。原本准备的数据接口全在三辩手里的提词板上，我一个人覆盖不了自由辩全部攻防。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'determined',
        text: '提纲给我看三分钟！我最近政史和英文综述背得熟，替补上去帮你把数据案例全兜住，你专心打核心立论！'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'shock',
        text: '可是这辩题是“生成式 AI 时代的公共教育公平性”，对方还是去年的冠亚军名校……你真的不紧张吗？'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '……算了，看你眼神我就稳了。来吧，我们现在只靠彼此把这轮反驳逻辑咬死！'
      }
    ],
    choices: [
      {
        id: 'su_2_debate',
        label: '“别怕！我负责抛真实乡村课堂调研反例，你负责一锤定音总结陈词。”',
        hint: '好感 +14 · 英语/政治 +4 · 思维 +4',
        resultText: '十五分钟临阵配合竟打出了全场最漂亮的一记反杀。走下台时苏晚晴难得失态地握紧了你的笔：“刚刚那句临场反问太绝了！”',
        effects: {
          affinity: { su_wanqing: 14 },
          mastery: { english: 4, politics: 4 },
          stats: { logic: 4, eq: 3 },
          vitals: { mood: 10 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 2 }
        }
      },
      {
        id: 'su_2_calm',
        label: '“深呼吸，哪怕今天输半步也不算失败，先把你想表达的立场讲出来。”',
        hint: '好感 +12 · 政治/历史 +3 · 压力 -8',
        resultText: '卸下必须完美的包袱后，苏晚晴在场上发挥得从容笃定，赛后特意向你分享了一直不敢告诉别人的真实想法。',
        effects: {
          affinity: { su_wanqing: 12 },
          mastery: { politics: 3, history: 3 },
          stats: { grit: 3, eq: 4 },
          vitals: { stress: -8, mood: 10 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 2 }
        }
      }
    ]
  },
  {
    id: 'route_su_3',
    title: '苏晚晴 · 雨夜咖啡',
    stage: 'high',
    sceneTag: '书吧窗边',
    once: true,
    priority: 30,
    routeCharacterId: 'su_wanqing',
    routeChapter: 3,
    unlockHint: '高中第 53 回合起 · 好感 ≥ 46',
    condition: {
      stage: 'high',
      minTurn: 53,
      minAffinity: { su_wanqing: 46 }
    },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高二期中过后的一场夜雨把你们留在了书吧二楼。平时连坐姿都永远端正的苏晚晴，难得双手捧着温牛奶沉默了很久。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'tired',
        text: '刚才在电话里又和家里争执了一次……我爸已经帮我托人看好了海外金融预科和最“体面稳妥”的职业表格。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'normal',
        text: '可我想留下来参加 2030 国内高考，去报公共治理和人工智能交叉专业——我不甘心永远按别人画好的无菌网格走。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'normal',
        text: '正因为你平时什么都能规划到零失误，才最清楚自己真心想要什么。外人看那条路安全，但对你来说没灵魂的网格才是冒险。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'happy',
        text: '……{player}，你是第一个不是劝我“懂事顺从”，而是真的听懂我在怕什么的人。'
      }
    ],
    choices: [
      {
        id: 'su_3_support',
        label: '“把你想做的研究路线列一份给家里看，用真实成果替理想说话。”',
        hint: '好感 +14 · 思维 +4 · 自律 +3 · 心情 +10',
        resultText: '苏晚晴眼底重新亮起熟悉而温柔的光彩，在空白笔记本上郑重写下了新的专业志愿方案。',
        effects: {
          affinity: { su_wanqing: 14 },
          mastery: { politics: 3, english: 2 },
          stats: { logic: 4, discipline: 3 },
          vitals: { mood: 10, stress: -6 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 3 }
        }
      },
      {
        id: 'su_3_companion',
        label: '“你不需要时刻保持完美，偶尔犹豫和迷茫也可以分我一半。”',
        hint: '好感 +14 · 压力 -12 · 情商 +4',
        resultText: '窗外雨声细密，苏晚晴轻声说了句“谢谢”，紧绷许久的肩膀终于慢慢放松下来。',
        effects: {
          affinity: { su_wanqing: 14 },
          stats: { eq: 4, grit: 3 },
          vitals: { stress: -12, mood: 12 },
          setRouteStage: { classmateId: 'su_wanqing', stage: 3 }
        }
      }
    ]
  },
  {
    id: 'route_su_4',
    title: '苏晚晴 · 灯塔之约',
    stage: 'high',
    sceneTag: '区图书馆',
    once: true,
    priority: 30,
    routeCharacterId: 'su_wanqing',
    routeChapter: 4,
    unlockHint: '高中第 62 回合起 · 好感 ≥ 64',
    condition: {
      stage: 'high',
      minTurn: 62,
      minAffinity: { su_wanqing: 64 }
    },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高三百日誓师前的周末，城市图书馆四楼暖灯亮到九点半。收拾完最后一叠中英文对照材料，苏晚晴将一枚刻着灯塔剪影的银色金属书签夹进了你的牛津词典里。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'normal',
        text: '我已经正式和父母达成共识了，凭高三实打实的成绩走自己选定的方向。这半年多，真的多亏你每次都能在细节里兜住我。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '我习惯做任何长期规划前先确认边界——所以今天我也想坦诚问你一次，{player}。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'happy',
        text: '走过高三这座独木桥后，2030 年的秋天，你愿意和我以恋人身份并肩探索下一段未知，还是做彼此一生最信任的理性挚友？'
      }
    ],
    choices: [
      {
        id: 'su_4_romance',
        label: '“我也想成为你计划里最温暖的那个变量——2030 年，我们一起出发。”',
        hint: '心动线确认（最多 1 位心动同行者）· 好感 +14 · 心情 +15',
        condition: { notFlag: 'has_romance_partner' },
        resultText: '向来从容的苏晚晴瞬间泛起淡淡红晕，微笑着把书签露出的那端转到朝向你的方向：“那这个变量，我就设为永久常量了。”',
        effects: {
          affinity: { su_wanqing: 14 },
          stats: { eq: 4, logic: 4 },
          vitals: { mood: 15, stress: -8 },
          setFlag: 'has_romance_partner',
          setRelationMode: { classmateId: 'su_wanqing', mode: 'romance' },
          grantKeepsake: 'ks_lighthouse_mark',
          setRouteStage: { classmateId: 'su_wanqing', stage: 4 },
          groupMessage: {
            sender: '苏晚晴',
            channel: 'dm',
            content: '那枚灯塔书签就交给你保管了。今晚早点休息，明天一起迎向百日冲刺。'
          }
        }
      },
      {
        id: 'su_4_bestie',
        label: '“我们要做不被他人定义的同行灯塔，在各自热爱的领域顶峰重逢。”',
        hint: '挚友线确认 · 好感 +10 · 信息素养 +4 · 思维 +3',
        resultText: '苏晚晴目光澄澈地含笑点头：“很契合我们的风格。互相校准航向，绝不迷航。”',
        effects: {
          affinity: { su_wanqing: 10 },
          mastery: { english: 3 },
          stats: { tech: 4, logic: 3 },
          vitals: { mood: 10 },
          setRelationMode: { classmateId: 'su_wanqing', mode: 'bestie' },
          grantKeepsake: 'ks_lighthouse_mark',
          setRouteStage: { classmateId: 'su_wanqing', stage: 4 }
        }
      },
      {
        id: 'su_4_goal',
        label: '“把所有约定先落到眼前这一套冲刺卷上，考出我们最好的位次！”',
        hint: '挚友并行 · 英语/政治 +3 · 自律 +3 · 好感 +6',
        resultText: '苏晚晴爽快地收起书签：“好，用最高效的自律兑现未来。”',
        effects: {
          affinity: { su_wanqing: 6 },
          mastery: { english: 3, politics: 3 },
          stats: { discipline: 3, logic: 3 },
          setRelationMode: { classmateId: 'su_wanqing', mode: 'bestie' },
          grantKeepsake: 'ks_lighthouse_mark',
          setRouteStage: { classmateId: 'su_wanqing', stage: 4 }
        }
      }
    ]
  },
  {
    id: 'route_su_5',
    title: '苏晚晴 · 致2030',
    stage: 'high',
    sceneTag: '广玉兰花坛',
    once: true,
    priority: 30,
    routeCharacterId: 'su_wanqing',
    routeChapter: 5,
    unlockHint: '高三第 72 回合起 · 好感 ≥ 78',
    condition: {
      stage: 'high',
      minTurn: 72,
      minAffinity: { su_wanqing: 78 }
    },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '考前最后一周，校园里的广玉兰全开了。苏晚晴走到花坛长椅旁，递给你一份折叠成三层的淡蓝色信笺，没有用任何电子文档。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'happy',
        text: '难得写一次纯手写长信，字数不多——左半边是我自己整理的 2030 大学四年愿景，右半边留给了你的交叉研究接口。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'happy',
        text: '连未来跨学科合作都要提前写好“接口文档”吗？太有你的个人风格了。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '因为高中这三年让我确定了一件事：好系统不仅需要严密逻辑，更需要一个让你始终相信明天的伙伴。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'happy',
        text: '考场别慌，你走过的每一步扎实复盘都会在答卷上发光。九月的新风里见，{player}。'
      }
    ],
    choices: [
      {
        id: 'su_5_finale',
        label: '“这份 2030 接口文档我签收了！考完见，理想之城见！”',
        hint: '个人线圆满完结 · 解锁成就《理性与微光》· 英/政 +4',
        resultText: '广玉兰清香扑鼻而来，苏晚晴向你伸出手轻轻一握，既是从容告别高中岁月，也是正式接通下一段星辰征途。',
        effects: {
          affinity: { su_wanqing: 12 },
          mastery: { english: 4, politics: 4 },
          stats: { logic: 4, tech: 4, eq: 3 },
          vitals: { mood: 15, stress: -12 },
          setFlag: 'route_su_true_end',
          grantKeepsake: 'ks_letter_2030',
          setRouteStage: { classmateId: 'su_wanqing', stage: 5 },
          socialPost: {
            authorId: 'su_wanqing',
            authorName: '苏晚晴',
            channel: 'moments',
            tag: '2030 备忘',
            content: '写完给 2030 的两页纸。感谢这一程帮我校准过航向的同行者，考场见真章。'
          }
        }
      }
    ]
  }
]
