import type { EventDef } from '../types/game'

export const EVENTS: EventDef[] = [
  // ================= 小学时代 (Turns 1..12) =================
  {
    id: 'evt_elem_watch_bump',
    title: '电话手表碰一碰',
    stage: 'elementary',
    sceneTag: '校门口梧桐树下',
    once: true,
    priority: 10,
    condition: { exactTurn: 2 },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '快看快看！我新换的粉橘色表带！赶紧把你手表凑过来碰一碰，我要抢你的好友榜第一名！'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '“滴”的一声脆响，两个电话手表完成了好友绑定。从这天起，放学后的步数比拼和听写打卡都有了第一个搭档。'
      }
    ],
    choices: [
      {
        id: 'bump_compete',
        label: '“以后谁步数和听写拿第一，谁当老大！”',
        hint: '语文/体育起步，发小好感 +10',
        resultText: '林知夏笑着伸出小拇指跟你拉钩，你们约定一路比到小学毕业。',
        effects: {
          affinity: { lin_zhixia: 10 },
          stats: { grit: 3, eq: 6 },
          mastery: { chinese: 3 },
          vitals: { mood: 8 }
        }
      },
      {
        id: 'bump_share',
        label: '“顺便建个群，以后忘带作业能语音问一下。”',
        hint: '信息素养 +3，自律 +3',
        resultText: '你们很快摸索出用语音条互相提醒作业的默契，少挨了好几次老师批评。',
        effects: {
          affinity: { lin_zhixia: 8 },
          stats: { discipline: 3, tech: 3 },
          mastery: { math: 2, english: 2 }
        }
      }
    ]
  },
  {
    id: 'evt_elem_online_2020',
    title: '2020 居家网课切屏诱惑',
    stage: 'elementary',
    sceneTag: '家里书桌 · 腾讯会议直播中',
    once: true,
    priority: 10,
    condition: { exactTurn: 5 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '春天迟迟没有开学。平板屏幕上方老师正在讲应用题，右上角却弹出林知夏发来的小游戏组队邀请。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏（消息）',
        mood: 'normal',
        text: '{player}！老师共享屏幕时根本看不见你界面，这节先挂着，偷偷来一局五分钟？'
      }
    ],
    choices: [
      {
        id: 'online_focus',
        label: '拒绝切屏，拿笔记本把老师板书全记下来',
        hint: '自律 +6，数学/英语提升，压力 +5',
        resultText: '你克制住了切屏的冲动。返校摸底测试时，网课期间落下的差距一下子拉开了。',
        effects: {
          stats: { discipline: 6, tech: 2 },
          mastery: { math: 5, english: 4 },
          vitals: { stress: 5 },
          setFlag: 'online_class_disciplined'
        }
      },
      {
        id: 'online_peek',
        label: '偷偷切屏玩十分钟，听见点名再切回来',
        hint: '心情 +14，压力 -8，但自律 -2',
        resultText: '险些被点名连麦，心跳快得像打鼓，不过居家闷着的心情倒是爽快了不少。',
        effects: {
          vitals: { mood: 14, stress: -8 },
          stats: { discipline: -2, eq: 6 },
          affinity: { lin_zhixia: 5 }
        }
      }
    ]
  },
  {
    id: 'evt_elem_double_reduction',
    title: '“双减”后的课后服务时光',
    stage: 'elementary',
    sceneTag: '学校创客教室',
    once: true,
    priority: 8,
    condition: { exactTurn: 8 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '四年级起学校有了多彩的课后服务社团，放学不用急着赶往校外补习班，你终于拥有了整块自由挑兴趣班的时间。'
      }
    ],
    choices: [
      {
        id: 'after_coding',
        label: '报名少儿图形化编程与航模社团',
        hint: '信息素养 +7，思维 +4，科学综合 +6',
        resultText: '你亲手写出了第一个能躲避障碍的小球程序，对逻辑与科技产生了浓厚兴趣。',
        effects: {
          stats: { tech: 7, logic: 12 },
          mastery: { general: 6, math: 3 },
          setFlag: 'elem_maker'
        }
      },
      {
        id: 'after_reading',
        label: '泡在校园图书角读科幻与历史故事',
        hint: '语文 +7，情商 +4，心情 +6',
        resultText: '整个下午都沉浸在《三体》青少年版和《上下五千年》里，写作语感悄然成型。',
        effects: {
          mastery: { chinese: 7 },
          stats: { eq: 12, discipline: 2 },
          vitals: { mood: 6 }
        }
      },
      {
        id: 'after_sports',
        label: '跟校队去田径场练短跑和跳绳',
        hint: '体魄 +10，抗压 +4，零花钱消耗 ¥0',
        resultText: '操场晒黑了半圈，却换来一身吃嘛嘛香的好体格。',
        effects: {
          vitals: { health: 10, mood: 6, stress: -6 },
          stats: { grit: 4 }
        }
      }
    ]
  },
  {
    id: 'evt_elem_graduation',
    title: '六年级毕业同学录',
    stage: 'elementary',
    sceneTag: '毕业前的下午茶课桌',
    once: true,
    priority: 9,
    condition: { exactTurn: 11 },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '下个月就要小升初啦！你看，大家都传了一圈毕业册，我特意把第一页留给你！'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'determined',
        text: '不管以后分到哪所初中、哪个班，咱们都要一直当互相撑腰的{buddy}，不许忘了我！'
      }
    ],
    choices: [
      {
        id: 'grad_study',
        label: '“一起冲好一点的初中班，写满最后一套小升初卷！”',
        hint: '语数英各 +3，抗压 +3',
        resultText: '你们头碰头把最后几道行程问题和阅读理解啃了下来。',
        effects: {
          mastery: { chinese: 3, math: 3, english: 3 },
          stats: { grit: 3 },
          affinity: { lin_zhixia: 8 }
        }
      },
      {
        id: 'grad_promise',
        label: '认真在纪念册写下祝福并合影留念',
        hint: '情商 +4，心情 +10，好感 +10',
        resultText: '多年后翻出这张笑得露出一排牙的合照，依然会想起那个蝉鸣刺耳的六月。',
        effects: {
          affinity: { lin_zhixia: 10 },
          stats: { eq: 12 },
          vitals: { mood: 10 }
        }
      }
    ]
  },

  // ================= 初中时代 (Turns 13..36) =================
  {
    id: 'evt_mid_desk_mate',
    title: '初一新同桌：传说中的奥数大佬',
    stage: 'middle',
    sceneTag: '初一教室 · 第三排靠窗',
    once: true,
    priority: 10,
    condition: { exactTurn: 13 },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '开学第一周，班主任按摸底成绩排座位。坐你旁边的男生一放下书包就开始拆一套初联几何题。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '陆沉舟，以后坐旁边。笔记漏记了直接拿我的看，不过别想找我抄作业——我字写得太快，你自己也抄不懂。'
      }
    ],
    choices: [
      {
        id: 'desk_challenge',
        label: '“巧了，我也最烦抄作业。下次月考咱俩比比数学？”',
        hint: '思维 +3，数学 +4，陆沉舟好感 +8',
        resultText: '陆沉舟推了推眼镜，嘴角微扬：“行啊，我奉陪。”',
        effects: {
          affinity: { lu_chenzhou: 8 },
          stats: { logic: 9, grit: 2 },
          mastery: { math: 4 }
        }
      },
      {
        id: 'desk_humble',
        label: '“那以后物理和几何压轴多指教！我语文笔记也可以借你。”',
        hint: '情商 +3，陆沉舟好感 +10',
        resultText: '陆沉舟明显愣了一下，点点头：“其实我语文现代文阅读确实老扣分，成交。”',
        effects: {
          affinity: { lu_chenzhou: 10 },
          stats: { eq: 9 },
          mastery: { chinese: 2, math: 2 }
        }
      }
    ]
  },
  {
    id: 'evt_mid_chenran_ball',
    title: '暴雨天躲雨与篮球场约战',
    stage: 'middle',
    sceneTag: '中学风雨操场长廊',
    once: true,
    priority: 9,
    condition: { exactTurn: 16 },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '{bro}，躲雨呢？我是隔壁班陈燃！刚听说你们班有人数学小测完直接趴桌上怀疑人生——别郁闷了，等雨停咱去操场打半场？'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '初中的学科一下子从四门暴涨到七门，不少同学一时适应不过来。陈燃却永远有使不完的精力。'
      }
    ],
    choices: [
      {
        id: 'ran_play',
        label: '接过他递来的水，加入雨后球局彻底出汗',
        hint: '体魄 +8，压力 -12，陈燃好感 +12',
        resultText: '一场球打完浑身透亮，背不下来的道法与历史好像也没那么可怕了。',
        effects: {
          affinity: { chen_ran: 12 },
          vitals: { health: 8, stress: -12, mood: 10 },
          stats: { grit: 2 }
        }
      },
      {
        id: 'ran_talk',
        label: '坐在看台上边喝水边聊各科怎么抓重点',
        hint: '情商 +3，史地生政各 +2，陈燃好感 +8',
        resultText: '陈燃给你分享了他的“睡前十分钟快背法”，意外地实用。',
        effects: {
          affinity: { chen_ran: 8 },
          stats: { eq: 9 },
          mastery: { history: 2, geography: 2, biology: 2, politics: 2 }
        }
      }
    ]
  },
  {
    id: 'evt_mid_ai_temptation',
    title: 'AI 搜题器的甜头与陷阱',
    stage: 'middle',
    sceneTag: '周末书桌 · 手机屏幕微光',
    once: true,
    priority: 10,
    condition: { exactTurn: 19 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '初二起班里流行用大模型和拍照搜题 App 对付堆积如山的周末卷子。只要对着题目一拍，三秒钟就能生成工整解析。'
      },
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '陆沉舟在消息里提醒你：“别直接抄步骤，这些工具经常一本正经地算错系数。”'
      }
    ],
    choices: [
      {
        id: 'ai_use_smart',
        label: '只用来核对思路和反问“为什么这里不能这么做”',
        hint: '信息素养 +5，自律 +4，解锁策略卡【AI 深度拆题】',
        resultText: '你摸索出用 AI 当免费助教的正确打开方式，思维速度明显提升。',
        effects: {
          stats: { tech: 5, discipline: 4, logic: 6 },
          mastery: { math: 3, physics: 3 },
          unlockStrategyId: 'ai_deep_dive',
          setFlag: 'unlocked_ai_cards'
        }
      },
      {
        id: 'ai_copy_fast',
        label: '作业实在太多了，先拍下来抄完赶紧去打游戏',
        hint: '压力 -12，心情 +10，解锁【拍照搜题快捷键】但累积 10 点水分！',
        resultText: '十分钟搞定两张卷子确实爽，但合上作业本时总觉得心里空落落的……',
        effects: {
          vitals: { stress: -12, mood: 10 },
          inflated: 10,
          unlockStrategyId: 'photo_search',
          setFlag: 'unlocked_ai_cards'
        }
      }
    ]
  },
  {
    id: 'evt_mid_phone_confiscate',
    title: '自习课手机震动风波',
    stage: 'middle',
    sceneTag: '初二教学楼走廊',
    once: true,
    priority: 7,
    condition: { stage: 'middle', minTurn: 21, maxTurn: 26 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '晚自习正安静刷物理浮力题，你抽屉里的手机忘了关静音，在班主任巡堂的瞬间“嗡嗡”响了两声。'
      }
    ],
    choices: [
      {
        id: 'phone_honest',
        label: '主动上交保管直到周末，写份诚恳说明',
        hint: '自律 +5，抗压 +3，压力 +6',
        resultText: '班主任看你态度干脆，只收管了两天就发还了，还表扬你最近作业字迹工整。',
        effects: {
          stats: { discipline: 5, grit: 3 },
          vitals: { stress: 6 },
          mastery: { physics: 3 }
        }
      },
      {
        id: 'phone_explain',
        label: '“老师这是我妈在家庭群问我晚饭吃没吃，以后一定关机！”',
        hint: '情商 +4，免于惩罚',
        resultText: '全班憋着笑，班主任哭笑不得地让你把手机塞进书包最底层。',
        effects: {
          stats: { eq: 12 },
          vitals: { mood: 4 }
        }
      }
    ]
  },
  {
    id: 'evt_mid_biogeo_sprint',
    title: '初二地生小中考倒计时',
    stage: 'middle',
    sceneTag: '初二教室黑板旁',
    once: true,
    priority: 10,
    condition: { exactTurn: 26 },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'tired',
        text: '下个回合就是地理和生物小中考了！我昨晚梦见世界气候分布图和细胞有丝分裂混在一起追着我跑……'
      }
    ],
    choices: [
      {
        id: 'biogeo_group',
        label: '拉上陈燃和陆沉舟一起过一遍高频错题图谱',
        hint: '地理 +7，生物 +7，全员关系拉近',
        resultText: '三个人在黑板上互相出题抽考，经纬线和遗传规律居然一口气全记牢了。',
        effects: {
          mastery: { geography: 7, biology: 7 },
          affinity: { chen_ran: 6, lu_chenzhou: 5 },
          vitals: { stress: 4 }
        }
      },
      {
        id: 'biogeo_solo',
        label: '自己做一套冲刺思维导图并早点睡觉保状态',
        hint: '地理 +5，生物 +5，精力 +10',
        resultText: '思路清楚比熬夜硬背管用得多，你踏实地迎向第一场中考科目。',
        effects: {
          mastery: { geography: 5, biology: 5 },
          vitals: { energy: 10, stress: -5 },
          stats: { discipline: 3 }
        }
      }
    ]
  },
  {
    id: 'evt_mid_zhongkao_rain',
    title: '初三百日誓师与雨天耐力跑',
    stage: 'middle',
    sceneTag: '初三操场红白跑道',
    once: true,
    priority: 9,
    condition: { exactTurn: 32 },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'determined',
        text: '最后冲刺啦！体育中考 60 分也是实打实的中考分数，可不能在最后一圈掉链子。跟紧我的步频！'
      }
    ],
    choices: [
      {
        id: 'pe_push',
        label: '咬牙咬住最后一圈冲刺线',
        hint: '体育 +10，体魄 +8，抗压 +5',
        resultText: '冲过终点扶着膝盖大口喘气时，你第一次真切感受到自己能扛住高压。',
        effects: {
          mastery: { pe: 10 },
          vitals: { health: 8, energy: -10 },
          stats: { grit: 5 },
          affinity: { chen_ran: 8 }
        }
      },
      {
        id: 'pe_steady',
        label: '保持呼吸节奏稳健完赛，把精力留给晚上刷题',
        hint: '体育 +6，全主科 +2，体魄 +4',
        resultText: '配速稳稳压在满分线附近，晚上回到书桌依然保持清醒。',
        effects: {
          mastery: { pe: 6, chinese: 2, math: 2, english: 2 },
          vitals: { health: 4 }
        }
      }
    ]
  },
  {
    id: 'evt_mid_high_wall_night',
    title: '中考前最后一节晚自习',
    stage: 'middle',
    sceneTag: '初三九班灯火通明的教室',
    once: true,
    priority: 10,
    condition: { exactTurn: 35 },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '刚下完雨的操场有股青草味。不管下个月中考分数线怎么划，咱小学初中的九年义务教育都要完美收官啦！'
      }
    ],
    choices: [
      {
        id: 'zk_confidence',
        label: '“放心，我稳得住，咱们高中部见！”',
        hint: '压力 -12，心情 +10，全科小幅提升',
        resultText: '卸下过度焦虑，你的临场手感调整到了最佳区间。',
        effects: {
          vitals: { stress: -12, mood: 10, energy: 8 },
          allActiveMastery: 2,
          affinity: { lin_zhixia: 6, lu_chenzhou: 4 }
        }
      }
    ]
  },

  // ================= 高中时代 (Turns 37..78) =================
  {
    id: 'evt_high_orientation',
    title: '新高中军训与神秘转校生',
    stage: 'high',
    sceneTag: '高中部报告厅门前',
    once: true,
    priority: 10,
    condition: { exactTurn: 37 },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '步入高中，你的学习主力工具多了一台学习平板。军训休息时，一位拿着英文原版杂志的女生走过来借充电宝。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'normal',
        text: '谢啦，我叫苏晚晴，刚转来咱们班。听说这届新高考 3+1+2 赋分竞争挺卷的，趁高一上学期，咱们一起把九科底子摸稳点？'
      }
    ],
    choices: [
      {
        id: 'su_exchange',
        label: '递上充电宝，顺便请教她的平板高效记笔记方法',
        hint: '信息素养 +5，英语 +4，苏晚晴好感 +10',
        resultText: '苏晚晴顺手给你发了一份她整理的思维导图模板，干货密度惊人。',
        effects: {
          affinity: { su_wanqing: 10 },
          stats: { tech: 5, discipline: 2 },
          mastery: { english: 4 }
        }
      },
      {
        id: 'su_welcome',
        label: '热情带她认一认食堂、操场和图书馆好座位',
        hint: '情商 +5，心情 +8，苏晚晴好感 +12',
        resultText: '高冷的外表下，苏晚晴笑起来其实很有亲和力：“谢啦，以后有好玩的地方记得叫我。”',
        effects: {
          affinity: { su_wanqing: 12 },
          stats: { eq: 15 },
          vitals: { mood: 8 }
        }
      }
    ]
  },
  {
    id: 'evt_high_subject_chat',
    title: '高一选科前的夜谈',
    stage: 'high',
    sceneTag: '晚自习后的便利店门口',
    once: true,
    priority: 9,
    condition: { exactTurn: 42 },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'normal',
        text: '下回合期末考完就要定 3+1+2 选科了。新政策下人工智能、芯片和医学基本都要求“物化必选”，可纯理组的赋分也是地狱级难度。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '别光看别人选什么，要看你是靠专业广度冲上限，还是靠优势学科在赋分制里抢身位。'
      }
    ],
    choices: [
      {
        id: 'chat_science',
        label: '认真向陆沉舟请教物理化学高分思维',
        hint: '物理 +4，化学 +4，思维 +3',
        resultText: '他把高一重难点清单划给了你，为选科和期末考打了一针强心剂。',
        effects: {
          mastery: { physics: 4, chemistry: 4 },
          stats: { logic: 9 },
          affinity: { lu_chenzhou: 7 }
        }
      },
      {
        id: 'chat_humanities',
        label: '和苏晚晴分析政史地赋分与文科综合能力',
        hint: '历史 +4，政治 +4，地理 +3',
        resultText: '你们梳理了材料大题的逻辑结构，发现文科同样需要极强的严谨推导。',
        effects: {
          mastery: { history: 4, politics: 4, geography: 3 },
          stats: { eq: 6, logic: 6 },
          affinity: { su_wanqing: 7 }
        }
      }
    ]
  },
  {
    id: 'evt_high_ai_essay',
    title: 'AI 润色作文被老师一眼看穿',
    stage: 'high',
    sceneTag: '高二语文教研办公室',
    once: true,
    priority: 8,
    condition: { stage: 'high', minTurn: 46, maxTurn: 56 },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '语文老师把一叠周记拍在桌上，叹了口气：“全班有七个人都在写‘在时代的浪潮中锚定精神坐标’，一看就是同一个模型生成的空话。”'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'normal',
        text: '幸好咱们写的都是真事！不过话说回来，你最近有用 AI 帮忙改结构吗？'
      }
    ],
    choices: [
      {
        id: 'essay_authentic',
        label: '坚持自己动笔，只让 AI 挑病句不代写观点',
        hint: '语文 +6，自律 +4，清除部分虚假掌握度',
        resultText: '老师在你的作文本上用红笔划出一行波浪线：“只有真实的观察才有打动阅卷人的力量。”',
        effects: {
          mastery: { chinese: 6 },
          stats: { discipline: 4, tech: 2 },
          inflated: -4,
          affinity: { lin_zhixia: 7 }
        }
      },
      {
        id: 'essay_critique',
        label: '和同学一起给 AI 作文做“假大空词汇大扫除”',
        hint: '信息素养 +4，语文 +4，情商 +3',
        resultText: '你们把 AI 常见的排比套话总结成避坑清单贴在黑板报，全班笑翻。',
        effects: {
          mastery: { chinese: 4 },
          stats: { tech: 4, eq: 9 },
          vitals: { mood: 6 }
        }
      }
    ]
  },
  {
    id: 'evt_high_slump',
    title: '联考滑铁卢与心态重建',
    stage: 'high',
    sceneTag: '教学楼天台微风处',
    once: true,
    priority: 9,
    condition: { stage: 'high', minTurn: 52, maxTurn: 66 },
    speakerId: 'su_wanqing',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '高二到高三交替期，卷子难度陡增，身边的同学都在偷偷加练。一次小测失手后，你看着屏幕上的排名有些发呆。'
      },
      {
        speakerId: 'su_wanqing',
        speakerName: '苏晚晴',
        mood: 'determined',
        text: '真正决定高考排名的不是一次没考砸，而是考砸之后你能不能立刻把错题归因拆出来，而不是陷入内耗。'
      }
    ],
    choices: [
      {
        id: 'slump_analyze',
        label: '深呼吸，当晚就把近三次考卷失分类型统计成表格',
        hint: '抗压 +6，自律 +4，挤出水分，全选科 +2',
        resultText: '当你把恐惧拆解成“计算失误 12 分、概念模糊 9 分”时，焦虑瞬间变成可执行的清单。',
        effects: {
          stats: { grit: 6, discipline: 4 },
          inflated: -5,
          allActiveMastery: 2,
          vitals: { stress: -10 },
          affinity: { su_wanqing: 8 }
        }
      },
      {
        id: 'slump_relax',
        label: '先去操场跑两圈、喝杯热奶茶睡个好觉再战',
        hint: '压力 -20，心情 +14，体魄 +5',
        resultText: '情绪稳住之后，第二天早读的精神头又回来了。',
        effects: {
          vitals: { stress: -20, mood: 14, health: 5, energy: 10 },
          stats: { grit: 3 }
        }
      }
    ]
  },
  {
    id: 'evt_high_tech_fest',
    title: '高中科技节与社团高光时刻',
    stage: 'high',
    sceneTag: '体育馆创客展位',
    once: true,
    priority: 8,
    condition: { stage: 'high', minTurn: 50, maxTurn: 62 },
    speakerId: 'chen_ran',
    lines: [
      {
        speakerId: 'chen_ran',
        speakerName: '陈燃',
        mood: 'happy',
        text: '今年学校科技节居然把“校园 AI 助手创意赛”放进主舞台了！陆沉舟负责算法，晚晴改展示英文稿，就差你来压阵！'
      }
    ],
    choices: [
      {
        id: 'fest_join',
        label: '熬两晚打磨演示项目，登台路演拿一等奖',
        hint: '竞赛积分 +10，信息素养 +6，思维 +4，全员好感 +6',
        resultText: '台下掌声炸开的时候，高中生活不再只有试卷的油墨味，还有并肩创造的炽热。',
        effects: {
          competitionPoints: 10,
          stats: { tech: 6, logic: 12, eq: 9 },
          affinity: { chen_ran: 6, lu_chenzhou: 6, su_wanqing: 6, lin_zhixia: 5 },
          vitals: { mood: 14, energy: -10 }
        }
      },
      {
        id: 'fest_support',
        label: '当好后勤和现场摄影师，留出精力主攻期末考',
        hint: '情商 +4，全科 +2，心情 +8',
        resultText: '你拍下了大家最灿烂的合照，同时在紧接着的周考中稳住了阵脚。',
        effects: {
          allActiveMastery: 2,
          stats: { eq: 12 },
          vitals: { mood: 8 },
          affinity: { chen_ran: 5, lin_zhixia: 5 }
        }
      }
    ]
  },
  {
    id: 'evt_high_100_days',
    title: '高三百日誓师大会',
    stage: 'high',
    sceneTag: '礼堂 · 红色横幅之下',
    once: true,
    priority: 10,
    condition: { exactTurn: 73 },
    speakerId: 'lu_chenzhou',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '大屏幕上的倒计时正式翻进两位数。从 2018 年背上书包走进小学大门，到即将迎来 2030 年的夏天，十余年的光阴只剩最后六回合冲刺。'
      },
      {
        speakerId: 'lu_chenzhou',
        speakerName: '陆沉舟',
        mood: 'determined',
        text: '别怕最后这段路，有我们在旁边一起跑呢。理想大学见！'
      }
    ],
    choices: [
      {
        id: 'sprint_all_out',
        label: '“拼尽全力，不留遗憾！”',
        hint: '全科 +3，抗压 +5，心情 +10',
        resultText: '掌声震耳欲聋，你的笔袋里塞满了十二年的蓄力。',
        effects: {
          allActiveMastery: 3,
          stats: { grit: 5, discipline: 3 },
          vitals: { mood: 10 },
          affinity: { lin_zhixia: 4, lu_chenzhou: 4, chen_ran: 4, su_wanqing: 4 }
        }
      }
    ]
  },
  {
    id: 'evt_high_gaokao_eve',
    title: '高考前夜的最后一条消息',
    stage: 'high',
    sceneTag: '六月夏夜的书桌旁',
    once: true,
    priority: 10,
    condition: { exactTurn: 77 },
    speakerId: 'lin_zhixia',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '准考证、2B 铅笔、透明文件袋都已经摆在桌角。手机屏幕亮起，同学群和发小发来最后一声晚安。'
      },
      {
        speakerId: 'lin_zhixia',
        speakerName: '林知夏',
        mood: 'happy',
        text: '十二年啦！从电话手表碰到现在，明天进考场前深呼吸三下，平时会的一定全对，不会的也能蒙对！'
      }
    ],
    choices: [
      {
        id: 'eve_sleep_early',
        label: '回一句“明天见”，把手机调成静音十点准时睡觉',
        hint: '精力回满倾向，压力 -15，状态拉满迎接高考',
        resultText: '一夜无梦，醒来时阳光刚好落在书桌准考证上。',
        effects: {
          vitals: { energy: 25, stress: -15, mood: 12 },
          affinity: { lin_zhixia: 6 }
        }
      }
    ]
  },
  // 压力警示随机事件（可触发一次）
  {
    id: 'evt_high_burnout_care',
    title: '班主任与家长的深夜谈心',
    stage: 'high',
    sceneTag: '家里客厅灯光下',
    once: true,
    priority: 8,
    condition: { stage: 'high', minStress: 78 },
    speakerId: 'narrator',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '旁白',
        text: '连续的高压让你黑眼圈明显，父母端来一碗热汤，轻声说：“分数固然重要，但你健康快乐地走完高中才是最重要的。”'
      }
    ],
    choices: [
      {
        id: 'burnout_rest',
        label: '听劝减压，喝完热汤休息半晚调整节奏',
        hint: '压力 -24，体魄 +8，心情 +12',
        resultText: '绷到极限的弦松下来一点，思维反而重新清晰起来。',
        effects: {
          vitals: { stress: -24, health: 8, mood: 12, energy: 14 },
          stats: { grit: 3 }
        }
      }
    ]
  }
]
