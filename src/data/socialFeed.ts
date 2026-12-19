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
  // 小学 - 电话手表主页
  {
    id: 'feed_elem_1',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '步数排行榜',
    content: '今天放学绕河堤走了 9840 步！谁都不许把手表绑电风扇上作弊，说的就是陈燃！',
    comments: [{ author: '陈燃', text: '我那是绑狗腿上遛了一圈，不算作弊！' }]
  },
  {
    id: 'feed_elem_2',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '四点半动态',
    content: '今天课后服务不用抄生字，科学老师带大家去操场放水火箭，溅了前排一身水。',
    comments: [{ author: '同班同学', text: '许桃折的那架双翼纸飞机也飞到花坛里了！' }]
  },
  {
    id: 'feed_elem_3',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'system_news',
    authorName: '一（2）班通知',
    tag: '科学课提醒',
    content: '周五交绿豆发芽观察本。泡烂了没发芽的如实画，不许拿家里买的豆芽菜充数。',
    comments: []
  },
  {
    id: 'feed_elem_4',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '文具店情报',
    content: '老街文具店新到的盲盒中性笔我拔开看了，居然抽到隐藏款金色小猫笔帽！',
    comments: []
  },
  {
    id: 'feed_elem_5',
    stage: 'elementary',
    channel: 'watch',
    authorId: 'system_news',
    authorName: '梁慧芳转发',
    tag: '长辈必看',
    content: '转：《紧急提醒！孩子晚上十点后还不睡，身高和记性竟会悄悄发生这种变化……》',
    comments: []
  },

  // 初中 - 朋友圈 & 万能校园墙
  {
    id: 'feed_mid_1',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '草稿纸一角',
    content: '晚自习最后二十分钟把那道动点几何压轴截长补短证出来了。题出得挺绕，答案就一行。',
    comments: [{ author: '陈燃', text: '说人话行不行，我辅助线画得像蜘蛛网也没证出来' }]
  },
  {
    id: 'feed_mid_2',
    stage: 'middle',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '西操场实况',
    content: '体测一千米跑完嗓子眼全是铁锈味，后门六块钱大桶冰柠檬水救我一命！',
    comments: [{ author: '林知夏', text: '刚路过看见你蹲垃圾桶旁边干呕，形象全没了' }]
  },
  {
    id: 'feed_mid_3',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '滨河一中万能墙',
    tag: '墙墙捞捞',
    content: '墙墙捞捞，匿了！千万别照抄拍照搜题的步骤！今天物理大题抄了个初二根本没教过的洛必达，被老赵叫上黑板罚站了半节课，脚趾抠出三室一厅……',
    comments: [{ author: '高一学长', text: '典，当年我也抄出过外积，当场社死' }]
  },
  {
    id: 'feed_mid_4',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '背书崩溃中',
    content: '连背两篇《岳阳楼记》和《醉翁亭记》，现在闭上眼满脑子都是太守喝醉了。',
    comments: [{ author: '陆沉舟', text: '明天早读默写，“朝晖夕阴”的晖是日字旁，别写错。' }]
  },
  {
    id: 'feed_mid_5',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '滨河一中万能墙',
    tag: '小中考吐槽',
    content: '地生小中考倒计时两周，把洋流图和心房心室流向背串了怎么办，在线等挺急的。',
    comments: []
  },
  {
    id: 'feed_mid_6',
    stage: 'middle',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '十万火急',
    content: '列表里谁还没回我消息？九十八天的金色小火苗今晚十二点前断了我要闹了啊！',
    comments: []
  },
  {
    id: 'feed_mid_7',
    stage: 'middle',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '滨河一中万能墙',
    tag: '食堂避雷与安利',
    content: '实名安利二楼左边窗口新出的番茄滑蛋盖饭，八块五管饱，就是下课跑慢三十秒连汤都不剩。',
    comments: []
  },
  {
    id: 'feed_mid_8',
    stage: 'middle',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '网课笔记',
    content: '翻到一个讲浮力压强的二十分钟野生切片，开 1.5 倍速听完，比教辅书绕三页纸清楚多了。',
    comments: [{ author: '陈燃', text: '好兄弟快把链接甩群里，考前去弹幕还愿！' }]
  },

  // 高中 - 朋友圈 & 高中部树洞墙
  {
    id: 'feed_high_1',
    stage: 'high',
    channel: 'moments',
    authorId: 'su_wanqing',
    authorName: '苏晚晴',
    tag: '错题归档',
    content: '把这学期的导数隐零点和电磁感应单双杆错题在平板上拆完标签了，笔尖磨平了一只。',
    comments: [{ author: '陆沉舟', text: '你这文件夹套得跟系统注册表似的。' }]
  },
  {
    id: 'feed_high_2',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '一中高中部树洞',
    tag: '走班与选科',
    content: '匿了，选了物化生之后走班换教室像搬家，下课十分钟抱着一摞卷子从二楼狂奔到五楼，腿都跑细了。',
    comments: [{ author: '高三老油条', text: '知足吧，不选物化到时候翻招生目录更想哭' }]
  },
  {
    id: 'feed_high_3',
    stage: 'high',
    channel: 'moments',
    authorId: 'lin_zhixia',
    authorName: '林知夏',
    tag: '晚自习前',
    content: '去水房接水抬头看见西边天全是橘粉色的烧卖云，偷拍一张夹进周记本，赶紧回去刷完形。',
    comments: [{ author: '陈燃', text: '烧卖云是什么吃货比喻哈哈哈哈饿了' }]
  },
  {
    id: 'feed_high_4',
    stage: 'high',
    channel: 'moments',
    authorId: 'chen_ran',
    authorName: '陈燃',
    tag: '社团翻车实录',
    content: '科技节我们组搓了个识别上课低头打瞌睡的摄像头小模型，上台演示第一秒就框住我自己报警了，绷不住了。',
    comments: [{ author: '苏晚晴', text: '样本真值无误，召回率 100%。' }]
  },
  {
    id: 'feed_high_5',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '一中高中部树洞',
    tag: '赋分悲喜',
    content: '这次六校联考真是活久见：我化学原始分 76 硬生生赋到 88，隔壁桌政治考了 82 只赋到 84，俩人对视一眼谁也没敢吭声。',
    comments: []
  },
  {
    id: 'feed_high_6',
    stage: 'high',
    channel: 'moments',
    authorId: 'lu_chenzhou',
    authorName: '陆沉舟',
    tag: '错题备忘',
    content: '选填倒数第二题心算跳了一步正负号，白扔五分。下次草稿纸不分行写工整算我输。',
    comments: [{ author: '苏晚晴', text: '前十题慢两分钟，总分反而高十分。' }]
  },
  {
    id: 'feed_high_7',
    stage: 'high',
    channel: 'wall',
    authorId: 'campus_wall',
    authorName: '高三夜归墙',
    tag: '十点半走廊',
    content: '十点二十五下晚自习，整栋高三楼的灯唰一下全亮着，校门口老街小卖部的关东煮还在冒白气，各位明早见。',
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
      sender: '周记一家三口',
      channel: 'family',
      content: '周建国：儿子第一天背书包上学，爸发个彩头红包，买文具别抠搜！\n梁慧芳：少惯着他，铅笔丢一支回来找你算账。',
      redPacketAmount: 40,
      redPacketClaimed: false
    })
  } else if (turn === 6) {
    res.push({
      turn,
      sender: '赵敏（班主任）',
      channel: 'class',
      content: '期末全区三年级质量抽测，今晚把数学错题本带回家签字。收到请按学号接龙，不用发表情包。'
    })
  } else if (turn === 13) {
    res.push({
      turn,
      sender: '滨河一中·初一班群',
      channel: 'class',
      content: '通知：学籍号已绑定校内查分小程序，下周起新增晚间自主作业时段，请备齐各科改错本。'
    })
    res.push({
      turn,
      sender: '梁慧芳',
      channel: 'family',
      content: '上初中把旧手机给你装上卡了，放学到校发条消息，敢躲被窝里刷短视频刷到半夜我就把网线拔了。买书钱收着。',
      redPacketAmount: 80,
      redPacketClaimed: false
    })
  } else if (turn === 27) {
    res.push({
      turn,
      sender: '赵敏（班主任）',
      channel: 'class',
      content: '地理、生物会考倒计时，成绩直接折算计入中考总档。地图册与实验题还没过关的同学抓紧到讲台领空白卷。'
    })
  } else if (turn === 33) {
    res.push({
      turn,
      sender: '周建国',
      channel: 'family',
      content: '臭小子初三跑操费鞋，给你转点私房补给，放学饿了去买两个肉夹馍垫垫，别让你妈知道我多给的。',
      redPacketAmount: 100,
      redPacketClaimed: false
    })
  } else if (turn === 37) {
    res.push({
      turn,
      sender: '滨河一中·高一班群',
      channel: 'class',
      content: '高一新生报到完毕。本学期期末统考后将填报【3+1+2 选科意向表】，请结合各科平时卷面与志愿方向提前斟酌。'
    })
    res.push({
      turn,
      sender: '梁慧芳',
      channel: 'family',
      content: '平板电脑给你买回来了，膜也找街口贴好了。用来存错题和听课的啊，电容笔替芯钱顺手转你了。',
      redPacketAmount: 120,
      redPacketClaimed: false
    })
  } else if (turn === 65) {
    res.push({
      turn,
      sender: '周记一家三口',
      channel: 'family',
      content: '梁慧芳：高三这一年家里小卖部晚上提早半小时关门，宵夜钱转你卡上了，晚自习下课买杯热牛奶喝。\n周建国：+1，加油儿子！',
      redPacketAmount: 150,
      redPacketClaimed: false
    })
  } else if (turn % 7 === 0 && stage !== 'elementary') {
    res.push({
      turn,
      sender: stage === 'middle' ? '菜鸟驿站·老街45号' : '一中年级教务组',
      channel: 'class',
      content:
        stage === 'middle'
          ? '【老街驿站】您购买的《五年真题分类卷》已到老街45号门市，请凭取件码 3-2-1084 放学顺路取走。'
          : '近期周测发现部分同学照搬模型生成的套话与跳步推导导致大题扣分，阅卷组提醒：过程分只看手写有效步骤。'
    })
  }
  return res
}
