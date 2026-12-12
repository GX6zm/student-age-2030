import type { EventDef } from '../types/game'

/**
 * 主线故事：按「一章＝一个事件、一章切成 3–6 场」的格式落地。
 * 每一场的第一句带上 scene 标签，AVG 界面上方的场景标签会随剧情切换。
 * 目前的样板：卷一 第一章（原型见 docs 里的样章，正式稿以小说正文为准再回填）。
 */

/** 新开局立刻播放的序章事件（回合 1 开学第一天，不进自动事件池）。 */
export const OPENING_EVENT_ID = 'story_e1_ch01_coin'

export const STORY_EVENTS: EventDef[] = [
  {
    id: 'story_e1_ch01_coin',
    title: '第一章　掉在地上的五毛硬币',
    stage: 'elementary',
    sceneTag: '老街 · 小卖部门口',
    once: true,
    priority: 99,
    condition: { exactTurn: 1 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '老街 · 小卖部门口',
        text: '八月末的太阳还毒，「周记小卖部」的绿色卷帘门刚拉到一半，楼梯口堆着七八个印红字的纸箱。早上七点四十。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '周叙！别光顾着抠纸箱上的胶带，新书包背好，里头水壶盖子拧紧了没有？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '拧紧了。（我手里捏着一枚刚从沙发缝里摸出来的五毛硬币，黄澄澄的，边沿一圈小锯齿）'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '记住了，过马路跟着人行横道走，上课不许乱说话，铅笔丢了回来找你爸算账。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '妈妈转身去收银台的工夫，爸爸从货架最顶层的空铁皮茶叶罐里摸出一张叠成小方块的五块钱，飞快塞进我书包侧袋。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '男子汉出门在外兜里得有粮。可别让你妈查出来——她查账连老鼠洞都要拿手电筒照三遍。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '河堤 · 路口石墩',
        text: '七点五十。我背着几乎占满半个后背的书包，踩着一块块青石板数到一百二十步，在路口那根红白石墩旁停下。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '石墩边站着个穿浅粉格子裙的女孩，中长红棕色头发，左鬓角别着一枚金色小星星发夹，太阳一照就闪一下。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '你贴歪了。像一只瘸腿的螃蟹。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '我故意贴歪的，这样它飞得快。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '我叫林知夏，就住你家小卖部后面那栋楼三单元。我妈说咱们分在一个班。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '我叫周叙。前面拐弯就是学校，我走过两次。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '一（2）班教室',
        text: '八点整。一柄木头教鞭轻轻敲在黑板槽沿上，原本嗡嗡响的教室瞬间安静下来。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '我是你们的班主任，姓赵，赵敏。现在找空座位坐好，书包放进桌肚，双手平放在桌面上。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我手忙脚乱拉开第三排靠窗的椅子坐下，书包往里一推——哗啦一声，侧袋拉链没拉严，那枚五毛硬币滚出来，一路滚到讲台前的过道中央。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '全班几十双眼睛齐刷刷盯住那枚硬币。我耳朵根瞬间烧起来，手脚僵在椅子上。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '刚才掉东西的同学，起来捡回去。顺便报一下名字。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '报告老师！我叫周叙，我家就在老街口开小卖部，这五毛钱是我从沙发缝里捡的！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '教室安静了两秒，后排不知道谁噗嗤笑了一声。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '坐直。名字叫到谁，谁站起来说「到」，不用把全家户口本背一遍。回去坐好。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '一（2）班 · 课间',
        text: '下课铃终于响了。我长长吐出一口气，把那枚汗津津的五毛硬币摊在桌面上，用袖口擦了擦。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '你刚才说话声音好大。你带钱来学校干嘛？学校里没有小卖部。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '我妈说不能丢。你看，一毛的上面没有这个稻穗。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '林知夏凑近看了看，从铅笔盒里抽出一张印着十几颗金色五角星的贴纸，撕下一颗，贴在我那个掉漆的塑料铅笔盒右上角，又一笔一画写下「周叙」两个字。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '我妈说贴了星星就不会丢东西。你那张奥特曼太歪了，下回我帮你重新贴。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        mood: 'happy',
        text: '等放学，我请你吃冰棍，绿豆味的。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '我妈不让我吃路边摊。不过你家小卖部冰柜里的可以，我妈认识你妈。'
      }
    ],
    choices: [
      {
        id: 'ch01_treat_icebar',
        label: '放学真请她吃两根绿豆冰棍，把爸爸塞的五块钱花掉',
        hint: '零花钱 −5，林知夏好感 +8，心情 +6',
        resultText: '傍晚冰柜前，林知夏举着绿豆冰棍小口小口地咬。她说这叫「各付各的」，然后把自己那根的棍子塞进我兜里当书签。',
        effects: {
          money: -5,
          affinity: { lin_zhixia: 8 },
          vitals: { mood: 6 },
          stats: { eq: 2 }
        }
      },
      {
        id: 'ch01_keep_money',
        label: '攥着五块钱不动，等自己攒够了零花再说',
        hint: '存下备用金，林知夏好感 +3，自律 +2',
        resultText: '我把那张五块钱塞回书包最里层，回家路上一直在心里算：五毛一枚，攒到十枚也够请一回的。',
        effects: {
          affinity: { lin_zhixia: 3 },
          stats: { grit: 2 },
          vitals: { mood: 2 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch02_watch',
    title: '第二章　碰一碰的红表带',
    stage: 'elementary',
    sceneTag: '老街 · 小卖部柜台',
    once: true,
    priority: 90,
    condition: { exactTurn: 3 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '老街 · 小卖部柜台',
        text: '二年级的秋天，班里开始流行一种儿童手表：能打电话，还能两块表贴在一起「碰一碰」加好友。下课铃一响，后排就叮叮响成一片。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '数什么呢？零钱罐都翻出来了，硬币滚一地。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '妈，最便宜的儿童手表要一百二十八。我攒了四十三块六毛。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '差得远。你要它干什么？打电话回家？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '能碰一碰。碰一下，就是好朋友了。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '（把零钱袋在柜台上磕了两下）五毛也是钱，一百个五毛就是一袋面粉。掉地上你不捡？'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室 · 课间十分钟',
        text: '第二天课间，后排又响成一片。陈燃撸起袖子，把红表带的手表伸到我面前，屏幕上一只小企鹅一跳一跳。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '周叙，来！碰一下，加个好友！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我伸手，被他按回来。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'normal',
        text: '先声明啊，我这是限量款。一年级的表不能碰，碰了不响。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我把手缩回桌肚，摸了摸手腕上一道被表带压出来的印子——那是陈燃昨天借我戴十分钟时压的。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '操场边 · 单杠底下',
        text: '放学前的自习课，林知夏在操场边的石阶上写作业，铅笔削得尖尖的，橡皮用刀切成小块。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '你们一块表碰一碰就成好友了，那没有表的人，算不算同学？'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'normal',
        text: '算啊。就是加不上而已。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '哦。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '她把本子合上，往单杠另一头挪了一个位置。那天下午她没再跟我说话。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '小卖部 · 柜台后',
        text: '晚上我趴在柜台上算账：一百二十八，减去四十三块六，还差八十四块四。就算从今天起不买辣条，也要攒到五年级。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '（头也不抬地叠着烟盒）账算完了？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '算完了。不买了。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '嗯。（从零钱袋里挑出三张一块的，压在作业本下面）铅笔钱。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我把三块钱塞进铁盒。那张写着「四十三块六」的纸翻过来，背面重新写：八十四块四。'
      }
    ],
    choices: [
      {
        id: 'ch02_buy_watch',
        label: '跟妈妈商量：她先垫上，我每天放学帮着搬货抵账',
        hint: '零花钱 −20，陈燃好感 +6，信息素养 +2',
        resultText: '三天后妈妈从进货的三轮车上扔下来一个盒子，蓝表带。第二天课间我把它伸到陈燃面前，两块表背碰在一起，「叮」一声，像针掉进铁盒。',
        effects: {
          money: -20,
          affinity: { chen_ran: 6 },
          stats: { tech: 2 },
          vitals: { mood: 4 },
          setFlag: 'vol1_has_watch'
        }
      },
      {
        id: 'ch02_no_watch',
        label: '不买表了，把胳膊伸过去贴在陈燃的表背上，让他多碰两下',
        hint: '陈燃好感 +4，林知夏好感 +4，情商 +2',
        resultText: '陈燃被我逗笑，按着我的手腕碰了七八下，屏幕一直弹「未检测到设备」。林知夏在单杠那头抬头看了一眼，也笑了，把本子往我这边挪了半尺。',
        effects: {
          affinity: { chen_ran: 4, lin_zhixia: 4 },
          stats: { eq: 2 },
          vitals: { mood: 4 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch03_online_class',
    title: '第三章　屏幕那头的算术声',
    stage: 'elementary',
    sceneTag: '家 · 客厅电视柜前',
    once: true,
    priority: 90,
    condition: { exactTurn: 4 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '家 · 客厅电视柜前',
        text: '那年春天，开学被按了暂停。茶几搬到墙边，平板架在米袋上，屏幕里是班主任赵敏的连麦框，背景音里能听见别人家的鸡叫。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '（画面抖了一下）同学们，能听见的扣 1。周叙，你先来，把口算第三题念一遍。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '第三题……一百二十三加四十九，等于……（低头抠桌角）'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '妈妈从厨房探出头，用口型比了三个数，又指了指柜台上的计算器。'
      },
      {
        speakerId: 'mom',
        speakerName: '梁慧芳',
        text: '（压着嗓子）一百七十二！一百七十二！'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '（停顿两秒）周叙，你旁边是不是有人在说话？'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '楼道 · 隔壁门口',
        text: '下午的课刚结束，隔壁就响起枪声。铁皮门关不严，声音从门缝底下钻过来，一下一下敲在我耳根上。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        text: '（隔着门喊）周叙！这关的 boss 打不死，你过来帮我按一下！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我站在门口，一只耳朵是平板里还没退出的作业上传页，另一只耳朵是枪声。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '家门口 · 楼道拐角',
        text: '第二天傍晚，楼下多了个戴口罩的人——是林知夏。她把一个牛皮纸本子塞进门缝，自己往后退了两步，站在一米开外。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '这是我们班手抄的错题本。你那份我也抄了，你先自己看一遍，别看答案。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '你抄了两份？'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '嗯。我妈说尽量少接触，我就放这儿。你后天再还我。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '复课后的教室',
        text: '四月复课，座位拉开了一掌宽。赵敏在黑板写了一道应用题，粉笔敲了敲黑板槽，点了我。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '周叙，说说你错在哪儿。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（站起来）我把「至少」看成了「最多」。（停了一下）抄在错题本第二页。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '坐直。（在绿色点名册上划了一下）坐下吧。'
      }
    ],
    choices: [
      {
        id: 'ch03_play_next_door',
        label: '每天交完作业就去隔壁打游戏，错题本先放着',
        hint: '心情 +5，陈燃好感 +5，自律 −2',
        resultText: '那一周我把「boss」的打法背得比口算还熟。复课摸底，我的数学掉到七十八分，林知夏把错题本要了回去，页角折得很整齐。',
        effects: {
          vitals: { mood: 5 },
          affinity: { chen_ran: 5 },
          stats: { discipline: -2 }
        }
      },
      {
        id: 'ch03_study_notebook',
        label: '关上门，把错题本一页一页抄进自己的本子',
        hint: '智力 +3，抗压 +2，林知夏好感 +5',
        resultText: '我把错题本摊在台灯下抄到十点，抄到第三页才发现她把我错的那道题换了个数字，又出给我一遍。',
        effects: {
          stats: { logic: 3, grit: 2 },
          affinity: { lin_zhixia: 5 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch04_marbles',
    title: '第四章　玻璃罐里的彩色弹珠',
    stage: 'elementary',
    sceneTag: '老街 · 小卖部屋檐下',
    once: true,
    priority: 80,
    condition: { stage: 'elementary', minTurn: 4, maxTurn: 8, minAffinity: { chen_ran: 25 } },
    unlockHint: '陈燃好感 ≥ 25（熟人）后，小学阶段的一场大雨',
    routeCharacterId: 'chen_ran',
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '老街 · 小卖部屋檐下',
        text: '四年级开学后的第三场雨，把午休困在老街。雨从瓦檐连成线，货箱堆到了走廊，最上头那箱可乐的纸壳已经泡软。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '（把书包顶在头上冲进来，橙色发带全湿了）下暴雨怎么了？雨停了操场积水刚好拿来练滑步！'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（递毛巾）你要滑到小卖部门口来？'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        text: '不。我们来打阵地战。（把书包倒过来，一把玻璃弹珠哗啦铺在纸箱上）'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '弹珠在昏暗里泛着彩色的光，一颗颗被雨水洗过。他掏出两块硬纸板，用美工刀削出盾牌的边。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '小卖部走廊 · 货箱阵地',
        text: '规则三局两胜：谁把弹珠打过中线算赢。我蹲在纸箱后头当守方，他把盾牌斜着一支，专挡我打过去的珠子。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '守住！等你爸回来看到少了一箱可乐，你就完了！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '他的珠子又准又狠，一颗弹在我手背上，凉。第三局结束时我输得只剩三颗。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '屋檐下 · 雨停',
        text: '雨小下去，屋檐不再连成线。陈燃把罐子倒过来，最亮的那颗滚到我脚边——玻璃里嵌着一小片金色的箔。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        text: '这个给你。输了的人拿最亮的，下回才好翻本。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（捏着那颗弹珠）你不怕我再输？'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '怕什么。输赢是弹珠的事，朋友是朋友的事。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '小卖部 · 柜台后',
        text: '傍晚爸爸盘货，拎起那箱泡软的纸箱看了很久，然后蹲下来数瓶盖。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '（把老花镜往上推到额头）这一箱少了两瓶。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '……打阵地战打掉的两瓶。爸，陈燃说弹珠可以抵。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '弹珠抵不了账，但能抵一顿骂。下次叫他别在货箱上打。（把两瓶可乐摆回货架）'
      }
    ],
    choices: [
      {
        id: 'ch04_return_brightest',
        label: '把那颗最亮的弹珠收好，第二天还给他，说「朋友是朋友的事」',
        hint: '陈燃好感 +8，情商 +2',
        resultText: '陈燃愣了愣，把弹珠又塞回来一半：「一人一半。下回我带盾牌，你带可乐。」从那以后他的弹珠罐一直放在我家柜台底下。',
        effects: {
          affinity: { chen_ran: 8 },
          stats: { eq: 2 },
          vitals: { mood: 3 }
        }
      },
      {
        id: 'ch04_buy_soda',
        label: '收下弹珠，第二天请他喝两瓶汽水当赔礼',
        hint: '零花钱 −2，陈燃好感 +5，心情 +4',
        resultText: '他把汽水吸得咕噜响，说这是「赔罪汽水」，喝一瓶算一瓶。喝完把空瓶往我柜台上一放：「记账上，以后还你。」',
        effects: {
          money: -2,
          affinity: { chen_ran: 5 },
          vitals: { mood: 4 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch05_afterschool',
    title: '第五章　空了一半的四点半教室',
    stage: 'elementary',
    sceneTag: '四点半的教室',
    once: true,
    priority: 90,
    condition: { exactTurn: 7 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '四点半的教室',
        text: '四年级秋天的四点半，教室空了一半。以前这个点，一半人要赶去校外的补习班；这个秋天补习班关了，椅子整整齐齐地空着。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '赵敏在讲台上批作业，剩下的人趴在桌上写。窗外的天已经发灰，走廊的灯提前亮了。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室后排 · 许桃的桌面',
        text: '后排忽然响了一声纸响。我回头，看见一个扎双丸子头的女生把草稿纸折成尖头，正往抽屉里塞，袖口别着三四个社团徽章。'
      },
      {
        speakerId: 'heroine_3',
        speakerName: '许桃',
        mood: 'happy',
        text: '（压低了声音）快看快看！我刚折的这架双翼机能直接飞过三楼走廊！'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（小声）老师说走廊不许跑。'
      },
      {
        speakerId: 'heroine_3',
        speakerName: '许桃',
        text: '我又不跑。我让它飞。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '走廊 · 三楼',
        text: '放学铃响，许桃抱着十几架用废草稿纸折的飞机站在走廊尽头。留校的孩子围成一圈，谁也不敢第一个扔。'
      },
      {
        speakerId: 'heroine_3',
        speakerName: '许桃',
        mood: 'happy',
        text: '（把一架塞到我手里）你扔。你算得准，肯定飞得远。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '飞机纸边还留着没擦干净的铅笔算式。我把胳膊抡圆了往前一送，它擦着栏杆飞出去，拐了个弯，落在走廊另一头。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '孩子们「哇」了一声，挤到栏杆边去看。许桃在原地蹦了两下，丸子头上的黄色小夹子跟着一跳一跳。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '校门口 · 放学',
        text: '校门口的梧桐落了一地叶子。我背着书包往外走，许桃从后面追上来，帆布包上的徽章叮当作响。'
      },
      {
        speakerId: 'heroine_3',
        speakerName: '许桃',
        mood: 'normal',
        text: '看见没！这就是我们「留校小队」的第一架试飞机。你入不入队？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '入队要干嘛？'
      },
      {
        speakerId: 'heroine_3',
        speakerName: '许桃',
        mood: 'happy',
        text: '负责算。这架为什么能飞那么远，你得给我算出来。算不出来就再折十架。'
      }
    ],
    choices: [
      {
        id: 'ch05_join_squad',
        label: '入队。第二天带了一把直尺和一本草稿本',
        hint: '心情 +6，许桃好感 +6，情商 +2',
        resultText: '我把飞机的翼展、折角、出手高度都量了一遍，算出它比别人的多飞了四米二。许桃把那张草稿纸压在社团徽章盒里，说这是「留校小队」的第一份图纸。',
        effects: {
          vitals: { mood: 6 },
          affinity: { heroine_3: 6 },
          stats: { eq: 2 }
        }
      },
      {
        id: 'ch05_go_home',
        label: '不入队，四点半回家帮妈妈看店',
        hint: '亲子关系 +4，抗压 +2',
        resultText: '我回家把柜台擦了，把辣条按价钱一根根码好。妈妈从围裙口袋里摸出一颗水果糖放在我手边，什么也没说。',
        effects: {
          parentBond: 4,
          stats: { grit: 2 },
          vitals: { mood: 1 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch06_piano',
    title: '第六章　阁楼上的旧电子琴',
    stage: 'elementary',
    sceneTag: '老街 · 琴行门口',
    once: true,
    priority: 80,
    condition: { stage: 'elementary', minTurn: 6, maxTurn: 10, minAffinity: { heroine_5: 20 } },
    unlockHint: '温宁好感 ≥ 20（熟人）后，小学阶段蝉声刚起的时候',
    routeCharacterId: 'heroine_5',
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '老街 · 琴行门口',
        text: '蝉声刚起的时候，爸爸让我往老商业街的琴行送两箱矿泉水。琴行夹在裁缝铺和五金店中间，招牌掉了漆，玻璃门上贴着「钢琴·电子琴·调音」。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '水放柜台旁边，别乱摸人家的琴。摸坏了，咱们小卖部赔不起。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '琴行 · 一楼柜台',
        text: '柜台后面的老板娘正在算账，头也没抬，指了指阁楼的方向。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '「放楼梯底下就行。上面在调音，别上去。」'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '阁楼 · 楼梯口',
        text: '阁楼有窄窄的木楼梯，踩上去会响。我抱着最后一箱水往上走，听见一段很轻的琴声——不是调音，是有人在弹一首曲子，弹到一半停了，又从头来。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '楼梯口堆着旧琴谱。一个侧着麻花辫的女生坐在旧电子琴前，右手腕上套着一根黑发圈，指尖停在琴键上。'
      },
      {
        speakerId: 'heroine_5',
        speakerName: '温宁',
        mood: 'shock',
        text: '（猛地合上琴盖）谁？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '送水的。（把箱子放下）你弹得挺好的。'
      },
      {
        speakerId: 'heroine_5',
        speakerName: '温宁',
        mood: 'normal',
        text: '（声音压得很低）别大声说话。楼下王阿姨听见我偷练新曲子，又要催我背谱。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '她从琴凳底下摸出一根绿豆冰棍递给我，自己也剥了一根。她说这架琴是琴行的旧样机，她妈同意她弹，可只有没人的时候她才敢弹。'
      },
      {
        speakerId: 'heroine_5',
        speakerName: '温宁',
        mood: 'normal',
        text: '这首叫《夏夜》。我练了两个月，最后一段总弹错。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '那你弹给我听。我下次还来送水。'
      },
      {
        speakerId: 'heroine_5',
        speakerName: '温宁',
        mood: 'happy',
        text: '（笑了一下）两根冰棍，换一首没弹完的曲子。你别说出去。'
      }
    ],
    choices: [
      {
        id: 'ch06_keep_secret',
        label: '答应保密，还跟她约好每天送完水在楼梯口听一遍',
        hint: '温宁好感 +7，心情 +5',
        resultText: '那之后的每个傍晚，我把水搬上阁楼，她弹一段，停下来问我「这里快了吗」。我听不出快慢，只会说「再弹一遍」。她就真的再弹一遍。',
        effects: {
          affinity: { heroine_5: 7 },
          vitals: { mood: 5 }
        }
      },
      {
        id: 'ch06_tell_her_mom',
        label: '劝她跟妈妈说清楚，喜欢弹琴就正大光明地练',
        hint: '温宁好感 +3，情商 +2，抗压 +2',
        resultText: '她想了很久，把琴盖轻轻打开。后来她妈在楼下喊她吃饭，她没合盖，就那么弹到楼下喊第三遍。',
        effects: {
          affinity: { heroine_5: 3 },
          stats: { eq: 2, grit: 2 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch07_ledger',
    title: '第七章　少了一箱货的账本',
    stage: 'elementary',
    sceneTag: '小卖部 · 后门',
    once: true,
    priority: 90,
    condition: { exactTurn: 10 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '小卖部 · 后门',
        text: '五年级下学期的四月，爸爸进的一批饮料到了。纸箱从三轮车上搬下来，最底下那箱一掀开，纸壳软得像泡过水，瓶身上一层白雾。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '（蹲下去摸箱底）受潮了。这箱不能卖。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '送货的人在门口抽烟，说路上淋了雨，不关他的事。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '小卖部 · 收银台',
        text: '爸爸把手里的账本合上，又翻开，指着一行数字，声音低下去，最后在柜台上拍了一巴掌。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '少一箱货，就少一份钱。这钱不是天上掉下来的，是一包辣条一包辣条挣的。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '妈妈把零钱袋放在他手边，没说话，转身去把卷帘门往下拉了半截。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室 · 英语课',
        text: '第二天英语课，阅读题突然多出整页生词。我一行一行查，查到一半，听见前排两个女生压着声音说话。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '「……林知夏要转学去市里了，她爸在市里找了工作。」'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（笔尖停在「move」这个词上，很久没动）'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '河堤 · 傍晚',
        text: '放学我绕到河堤。爸爸坐在石墩上，手里一瓶绿豆水，脚边放着那本账本，封皮磨白了。'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '（把水递过来）账本上少一箱货，比少一百块钱还难受。钱能再挣，账错了，就再也不敢信自己。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（接过水）爸，林知夏要转学的事，你知道吗？'
      },
      {
        speakerId: 'dad',
        speakerName: '周建国',
        text: '（沉默了一会儿）知道。她妈昨天来买盐，说了。'
      }
    ],
    choices: [
      {
        id: 'ch07_help_ledger',
        label: '帮爸爸把受潮的货一瓶瓶擦干，再一箱一箱盘账',
        hint: '亲子关系 +5，抗压 +2，智力 +1',
        resultText: '我们爷俩蹲在后门擦到天黑，把账本上每一笔都对了一遍。最后爸爸在「损耗」那栏写下两瓶，笔尖压得很重。',
        effects: {
          parentBond: 5,
          stats: { grit: 2, logic: 1 }
        }
      },
      {
        id: 'ch07_ask_zhixia',
        label: '第二天一早就去问林知夏，是不是真的要走',
        hint: '林知夏好感 +6，情商 +2',
        resultText: '她正在擦黑板，粉笔灰落在袖口上。听完只说了两个字：「还没定。」然后把黑板擦在槽沿上磕了三下，比平时重。',
        effects: {
          affinity: { lin_zhixia: 6 },
          stats: { eq: 2 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch08_sticker',
    title: '第八章　退色的星星贴纸',
    stage: 'elementary',
    sceneTag: '教室 · 靠窗第三排',
    once: true,
    priority: 80,
    condition: { stage: 'elementary', minTurn: 8, maxTurn: 12, minAffinity: { lin_zhixia: 45 } },
    unlockHint: '林知夏好感 ≥ 45（知己）后，六年级毕业考前',
    routeCharacterId: 'lin_zhixia',
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室 · 靠窗第三排',
        text: '六年级那年秋天，教室后墙的爬山虎红了一半。我从书包里掏出林知夏借我的那本旧漫画，翻到中间——书页被雨水洇过，边角卷成了卷。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'tired',
        text: '（翻开看了两页，停住）周叙，这书是我爸从旧书摊淘的。他说过不许折角。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '我那天在河堤看，风把书页吹翻了，我用手按，越按越卷……'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        text: '（从桌肚里抽出红皮笔记本，翻开，笔尖悬着）第几次了？'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '她的本子上记着密密麻麻的小字：某月某日，周叙借橡皮半天未还；某月某日，说好一起走到路口，他先跑了。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（小声）这不是记仇，这是记性好吧。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '就是记仇。（写下）「违约：周叙弄卷漫画一本」。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '街角 · 文具店',
        text: '周末我去了街角的文具店，把攒了三周的零花钱摊在玻璃柜台上。同款的包书皮只剩最后一张，八块。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '老板娘说这是最后一版了，厂子不印了。她把书皮卷成筒，用牛皮纸信封装好递给我。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室后墙 · 爬山虎下',
        text: '我把漫画重新包好书皮，压平，才放回她的桌上。书皮角上贴着一颗星星——和她当年贴在我铅笔盒上的是同一版。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '（看了很久）你贴歪了。'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '这次是故意的。这样它飞得快。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '她低下头，笔尖在红皮笔记本上顿了顿，在那行「违约」后面添了三个字。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '（合上本子）已结清。'
      }
    ],
    choices: [
      {
        id: 'ch08_say_sorry',
        label: '老老实实道歉，把跑三个街角买书皮的事说清楚',
        hint: '零花钱 −8，林知夏好感 +8，情商 +2',
        resultText: '她听完只「嗯」了一声，把漫画抱在怀里。第二天我发现铅笔盒里多了一张对折的纸，画着一颗歪歪的星星，底下写着「赔你的」。',
        effects: {
          money: -8,
          affinity: { lin_zhixia: 8 },
          stats: { eq: 2 }
        }
      },
      {
        id: 'ch08_silent_gift',
        label: '只说「下次注意」，把包书皮悄悄塞进她抽屉',
        hint: '零花钱 −8，林知夏好感 +3，抗压 +1',
        resultText: '她第二天照常把本子摊在桌角，那行「违约」后面空着，没写「已结清」。',
        effects: {
          money: -8,
          affinity: { lin_zhixia: 3 },
          stats: { grit: 1 }
        }
      }
    ]
  },
  {
    id: 'story_e1_ch09_yearbook',
    title: '第九章　同学录与没递出的合影',
    stage: 'elementary',
    sceneTag: '毕业典礼 · 阶梯教室',
    once: true,
    priority: 95,
    condition: { exactTurn: 12 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '毕业典礼 · 阶梯教室',
        text: '六年级下的六月，阶梯教室里挂着「毕业典礼」的红布横幅。风扇转得很慢，前排的家长一直看表。'
      },
      {
        speakerId: 'teacher',
        speakerName: '赵敏',
        mood: 'normal',
        text: '（最后一次站在讲台上，绿色点名册合在手里）同学们，最后说一句：坐直。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '全班笑了一下，又安静下来。她把点名册放回讲台，退到一边，没有再说话。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '教室 · 传写的同学录',
        text: '散场回教室，一本贴满卡通贴纸的同学录在桌间传。有人写「前程似锦」，有人画小人，陈燃写了半页他的弹珠战绩。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '本子传到我手里时，只剩最后一页空白。林知夏站在旁边等我。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '你写什么？'
      },
      {
        speakerId: 'player',
        speakerName: '我',
        text: '（捏着笔）写「周叙，老街四十七号，周记小卖部」。（写完，把笔递给她）'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '她接过笔，没写。先把本子翻回去，把我前面写的从头看了一遍。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '校门口 · 梧桐树下',
        text: '校门口的梧桐树下，陈燃举着一台借来的数码相机喊我们四个。我、林知夏、陈燃、许桃挤在树影里，光斑落在肩上。'
      },
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '都看这边！别眨眼，我这相机胶卷只剩一张了！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '快门响了一下。照片要一周才洗出来，可林知夏的爸妈说，下个星期就搬去市里。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        scene: '校门口 · 岔路',
        text: '她把同学录塞进书包，说了声「走了」，就往公交站走。梧桐叶的影子一格一格退过去。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '我手里攥着刚洗出来的那张合影——照片上她的头发被风吹起来一半，星星发夹歪着。'
      }
    ],
    choices: [
      {
        id: 'ch09_chase_her',
        label: '追上去，把合影塞给她',
        hint: '需要：林知夏好感 ≥ 60（心动）',
        condition: { minAffinity: { lin_zhixia: 60 } },
        resultText: '我跑过三棵梧桐，把照片塞进她书包侧袋。她低头看了很久，笑了一下说「贴歪了」，然后从口袋里摸出那颗星星贴纸，贴在我校服第二颗扣子上。',
        effects: {
          affinity: { lin_zhixia: 10 },
          vitals: { mood: 8 },
          stats: { eq: 2 },
          setFlag: 'vol1_photo_given'
        }
      },
      {
        id: 'ch09_keep_photo',
        label: '把照片夹进同学录最后一页，放回书包',
        hint: '心情 +2，抗压 +2',
        resultText: '我把照片夹进自己那本同学录的最后一页。公交来了，她上车，隔着车窗抬手比了个「下周见」的口型。车门合上，玻璃上全是晃眼的光。',
        effects: {
          vitals: { mood: 2 },
          stats: { grit: 2 },
          setFlag: 'vol1_photo_kept'
        }
      }
    ]
  }
]
