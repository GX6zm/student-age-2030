import type { GroupMessage, StageId } from '../types/game'

export interface FeedTemplate {
  id: string
  stage: StageId
  channel: 'watch' | 'moments' | 'wall'
  authorId: string
  authorName: string
  tag: string
  content: string
  comments: Array<{ author: string; text: string }>
}

export const SOCIAL_FEED_TEMPLATES: FeedTemplate[] = [
  // 小学 - 电话手表
  {
    id: 'feed_elem_1',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '碰一碰步数榜',
    content: '今天小区楼下跑了 9800 步差点破万！谁给我点个赞冲第一名？',
    comments: [{ author: '妈妈', text: '别光跑，口算打卡写完了没？' }]
  },
  {
    id: 'feed_elem_2',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '语音动态',
    content: '课后服务终于不用只写作业了，今天老师放了航模拼装视频！',
    comments: [{ author: '同班同学', text: '我们班还教了编程猫小游戏。' }]
  },
  {
    id: 'feed_elem_3',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'system_news',
    authorName: '校园播报',
    tag: '班级通知',
    content: '本周五前记得带科学课小豆芽观察日记，别像上次那样半夜现画。',
    comments: []
  },
  {
    id: 'feed_elem_4',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '小学日常',
    content: '小卖部新出的盲盒橡皮好好看，我抽到一只透明小鸭子！',
    comments: []
  },
  {
    id: 'feed_elem_5',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'system_news',
    authorName: '家庭群转发',
    tag: '学习小贴士',
    content: '小学生每天睡眠最好保证 10 小时，早睡才能长高高、记性好。',
    comments: []
  },

  // 初中 - 朋友圈 & 校园墙
  {
    id: 'feed_mid_1',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '刷题碎片',
    content: '晚自习最后半小时终于把几何压轴辅助线做出来了，原来只要截长补短。',
    comments: [{ author: '陈燃', text: '学霸说得轻巧，我连题干都没读完。' }]
  },
  {
    id: 'feed_mid_2',
    stage: 'middle',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '操场实拍',
    content: '体测 1000 米跑完肺都要炸了，校门口 6 块钱柠檬水救我狗命！',
    comments: [{ author: '林知夏', text: '你们男生跑完怎么还能笑得出来。' }]
  },
  {
    id: 'feed_mid_3',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '实验校园墙',
    tag: '匿名投稿',
    content: '求助！用某搜题软件抄物理大题，它推导过程写得头头是道结果单位全错，我被老师点名了……',
    comments: [{ author: '热心学长', text: 'AI 幻觉懂不懂啊，自己不算一遍真敢抄？' }]
  },
  {
    id: 'feed_mid_4',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '深夜碎碎念',
    content: '刚背完《岳阳楼记》和《醉翁亭记》，感觉大脑已经变成了北宋古文生成器。',
    comments: [{ author: '陆沉舟', text: '默写注意“朝晖夕阴”别写错字。' }]
  },
  {
    id: 'feed_mid_5',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '校园万能墙',
    tag: '吃瓜',
    content: '听说这届地生小中考难度不大但细节点贼多，背地图的同学这两周千万别掉链子！',
    comments: []
  },
  {
    id: 'feed_mid_6',
    stage: 'middle',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '续火花',
    content: '今天谁还没跟我续小火苗？考完试周六必须打一场球！',
    comments: []
  },
  {
    id: 'feed_mid_7',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '校园墙',
    tag: '食堂测评',
    content: '二楼窗口新出的番茄滑蛋盖饭居然还不错，就是晚去五分钟就卖空。',
    comments: []
  },
  {
    id: 'feed_mid_8',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '随手记',
    content: 'B站找了个老师讲浮力压强专题，20 分钟讲透我之前卡了一周的题型。',
    comments: [{ author: '陈燃', text: '求链接！我这就去一键三连。' }]
  },

  // 高中 - 学习平板/手机朋友圈 & 校园墙
  {
    id: 'feed_high_1',
    stage: 'high',
    channel: 'moments',
    authorId: 'su_wanqing',
    authorName: '苏晚晴',
    tag: '平板手记',
    content: '用平板把函数导数和电磁感应错题按“隐零点/动量守恒”分完文件夹，终于看到一点秩序感了。',
    comments: [{ author: '陆沉舟', text: '你这排版像要出教辅书。' }]
  },
  {
    id: 'feed_high_2',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '高年级匿名墙',
    tag: '选科讨论',
    content: '2028+ 届选物化真的是卷出天际，但看了一圈专业目录，不选物化好多工科和医学直接报不了，太难选了。',
    comments: [{ author: '高三学姐', text: '物理稳得住就冲物化，稳不住赶紧靠政史地赋分保总分。' }]
  },
  {
    id: 'feed_high_3',
    stage: 'high',
    channel: 'moments',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '晚自习间隙',
    content: '抬头看见教学楼顶的晚霞是粉紫色的，突然觉得再熬几套卷子好像也没那么苦。',
    comments: [{ author: '陈燃', text: '刚才操场好多人都在拍！' }]
  },
  {
    id: 'feed_high_4',
    stage: 'high',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '高二社团',
    content: '科技节我们社团做了个能识别课堂打瞌睡的小模型，结果演示当天把我自己识别出来了（悲）。',
    comments: [{ author: '苏晚晴', text: '真实数据集测试，准确率 100%。' }]
  },
  {
    id: 'feed_high_5',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '高三树洞',
    tag: '赋分玄学',
    content: '本次联考化学原始分 76 赋到了 88，政治原始分 82 只赋到 84……这就是竞争群体的威力吗。',
    comments: []
  },
  {
    id: 'feed_high_6',
    stage: 'high',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '模考复盘',
    content: '选填最后两题贪快跳步，白丢 10 分。越到大考越不能迷信直觉。',
    comments: [{ author: '苏晚晴', text: '稳健拿满会做的分，比硬刚压轴更难做到。' }]
  },
  {
    id: 'feed_high_7',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '冲刺墙',
    tag: '2030届加油',
    content: '距高考倒计时越来越近，走廊灯每晚十点半还亮着，愿我们合上笔盖时都觉得值。',
    comments: []
  }
]

export function getStageMessagesForTurn(
  turn: number,
  stage: StageId
): Omit<GroupMessage, 'id' | 'read'>[] {
  const res: Omit<GroupMessage, 'id' | 'read'>[] = []
  if (turn === 1) {
    res.push({
      turn,
      sender: '相亲相爱一家人',
      channel: 'family',
      content: '宝贝今天第一天戴上新电话手表去上学啦！爸爸妈妈给你发了个开学小红包，注意安全哦。',
      redPacketAmount: 40,
      redPacketClaimed: false
    })
  } else if (turn === 6) {
    res.push({
      turn,
      sender: '三年级家长群',
      channel: 'class',
      content: '各位家长好，本学期末将进行三年级学业质量抽测，请督促孩子整理错题、保持规律作息。'
    })
  } else if (turn === 13) {
    res.push({
      turn,
      sender: '初一新生班群',
      channel: 'class',
      content: '欢迎来到中学部！查分 App 已开通绑定，请同学们做好九门学科衔接准备。'
    })
    res.push({
      turn,
      sender: '老妈',
      channel: 'family',
      content: '上初中啦，手机主要用来查资料和看通知，可别沉迷刷视频！开学红包收好。',
      redPacketAmount: 80,
      redPacketClaimed: false
    })
  } else if (turn === 27) {
    res.push({
      turn,
      sender: '初二班主任',
      channel: 'class',
      content: '提醒：本回合将进行地理、生物小中考，成绩直接计入中考总分档位，请务必重视！'
    })
  } else if (turn === 33) {
    res.push({
      turn,
      sender: '老爸',
      channel: 'family',
      content: '初三冲刺期别太紧绷，周末想买复习资料或去放松尽管说，给你转了点补给费。',
      redPacketAmount: 100,
      redPacketClaimed: false
    })
  } else if (turn === 37) {
    res.push({
      turn,
      sender: '高一（1）班群',
      channel: 'class',
      content: '新高中报道！本学期末统考后将正式开启【新高考 3+1+2 选科】，请提前思考自身优势学科。'
    })
    res.push({
      turn,
      sender: '老妈',
      channel: 'family',
      content: '高中阶段给你配了学习平板，用来记笔记和网课，开学鼓励红包拿去买文具吧。',
      redPacketAmount: 120,
      redPacketClaimed: false
    })
  } else if (turn === 65) {
    res.push({
      turn,
      sender: '相亲相爱一家人',
      channel: 'family',
      content: '进入高三决战年了！不管模考排第几，家里永远是你后盾。营养加餐费查收~',
      redPacketAmount: 150,
      redPacketClaimed: false
    })
  } else if (turn % 7 === 0 && stage !== 'elementary') {
    res.push({
      turn,
      sender: stage === 'middle' ? '年级教务通知' : '高三备考助手',
      channel: 'class',
      content:
        stage === 'middle'
          ? '近期校内出现不少同学直接照抄 AI 搜题步骤导致大考失分的情况，提醒大家务必要吃透解题逻辑。'
          : '距高考冲刺节奏加快，建议善用学习策略卡组合，注意压力值与睡眠状态平衡。'
    })
  }
  return res
}
