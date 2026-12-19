export interface UniversityTierSpec {
  id: string
  name: string
  minScore: number
  desc: string
}

export interface MajorGroupSpec {
  id: string
  name: string
  requiresPhysicsAndChem: boolean
  requiresPhysicsOrHistory?: 'physics' | 'history'
  preferredSubject?: string
  requirementsDesc: string
  careerEndingId: string
}

export interface CareerSpec {
  id: string
  title: string
  summary: string
  weights: { logic: number; eq: number; health: number }
  scoreRate: number
  star3MinPotential: number
  star3MinStudyRankLv: number // 1..12
}

export const UNIVERSITY_TIERS: UniversityTierSpec[] = [
  {
    id: 'c9_top',
    name: '顶尖 C9 / 强基拔尖高校',
    minScore: 660,
    desc: '录取通知书寄到老街那天，周建国特意买了一挂鞭炮摆在小卖部门口，整条街的街坊都出来看热闹。'
  },
  {
    id: 'tier_985',
    name: '高水平 985 研究型大学',
    minScore: 615,
    desc: '大一报到拖着行李箱走进树影很深的老校区，图书馆自习室的灯跟高三一样亮到十一点。'
  },
  {
    id: 'tier_211',
    name: '重点 211 / 双一流名校',
    minScore: 565,
    desc: '王牌专业课排得满满当当，校门口地铁直通实习园区，四年下来攒了一厚本实打实的项目经历。'
  },
  {
    id: 'tier_key_uni',
    name: '省属重点一本高校',
    minScore: 515,
    desc: '离家坐城北高铁只要两个半钟头，导师管得严、学风实在，逢年过节还能拎两袋家里腌的菜回宿舍。'
  },
  {
    id: 'tier_regular_uni',
    name: '普通公办本科院校',
    minScore: 455,
    desc: '江风吹过新建的大学城校区，没有高中那么紧的铃声，倒让你腾出手把真正喜欢的手艺磨了出来。'
  },
  {
    id: 'tier_college',
    name: '高等职业学院 / 特色专升本',
    minScore: 0,
    desc: '实训车间的机油味和焊锡味比课本直接得多，你一边跟着师傅练手艺考证，一边备考专升本。'
  }
]

export const MAJOR_GROUPS: MajorGroupSpec[] = [
  {
    id: 'ai_cs',
    name: '人工智能与计算机科学专业组',
    requiresPhysicsAndChem: true,
    requirementsDesc: '选科要求：物理 + 化学必选',
    careerEndingId: 'ai_architect'
  },
  {
    id: 'chip_robotics',
    name: '集成电路与具身智能工程组',
    requiresPhysicsAndChem: true,
    requirementsDesc: '选科要求：物理 + 化学必选',
    careerEndingId: 'robotics_engineer'
  },
  {
    id: 'clinical_med',
    name: '临床医学（本博贯通/八年制）',
    requiresPhysicsAndChem: true,
    requirementsDesc: '选科要求：物理 + 化学必选（生物推荐）',
    careerEndingId: 'clinical_doctor'
  },
  {
    id: 'basic_science',
    name: '数学与物理基础科学（强基向）',
    requiresPhysicsAndChem: true,
    requirementsDesc: '选科要求：物理 + 化学必选',
    careerEndingId: 'research_fellow'
  },
  {
    id: 'fin_data',
    name: '金融科技与大数据管理组',
    requiresPhysicsAndChem: false,
    requirementsDesc: '选科要求：不限（物理或数学优势加分）',
    careerEndingId: 'quant_analyst'
  },
  {
    id: 'law_gov',
    name: '法学与数字治理公共管理组',
    requiresPhysicsAndChem: false,
    requirementsDesc: '选科要求：不限（思想政治关联度高）',
    careerEndingId: 'digital_counsel'
  },
  {
    id: 'digital_media',
    name: '数字媒体技术与交互设计组',
    requiresPhysicsAndChem: false,
    requirementsDesc: '选科要求：不限，欢迎创意与编程跨界',
    careerEndingId: 'indie_creator'
  },
  {
    id: 'humanities',
    name: '汉语言文学与历史文化传播组',
    requiresPhysicsAndChem: false,
    requiresPhysicsOrHistory: 'history',
    requirementsDesc: '选科倾向：历史类优先（或全能跨考）',
    careerEndingId: 'cultural_editor'
  }
]

export const CAREER_ENDINGS: Record<string, CareerSpec> = {
  ai_architect: {
    id: 'ai_architect',
    title: '多模态大模型系统架构师',
    summary:
      '当年在晚自习挑搜题软件漏洞的习惯带进了职场。你每天在机房风扇声和成排监控屏之间调推理底座，过年回滨河小卖部，还得顺手帮梁慧芳把进货语音记账小程序修一修。',
    weights: { logic: 2.2, eq: 1.0, health: 0.6 },
    scoreRate: 10,
    star3MinPotential: 2600,
    star3MinStudyRankLv: 9
  },
  robotics_engineer: {
    id: 'robotics_engineer',
    title: '具身智能与芯片研发工程师',
    summary:
      '办公桌抽屉里还留着中学时用惯的黄铜自动铅笔和万用表。从流片实验室熬完通宵出来买早点，看见街口送货的无人小车稳稳刹在斑马线前，里面跑着你们组写的控制模块。',
    weights: { logic: 2.0, eq: 0.8, health: 1.0 },
    scoreRate: 10,
    star3MinPotential: 2500,
    star3MinStudyRankLv: 9
  },
  clinical_doctor: {
    id: 'clinical_doctor',
    title: '三甲医院青年主治医师 / 医学研究者',
    summary:
      '八年厚得像砖头的医学教材啃下来，白大褂口袋里常年揣着两支签字笔。每次下夜班接到梁慧芳问“吃早饭没”的电话，你总不忘反过来叮嘱老周少喝两口酒、按时查血压。',
    weights: { logic: 1.6, eq: 1.3, health: 1.1 },
    scoreRate: 12,
    star3MinPotential: 2700,
    star3MinStudyRankLv: 10
  },
  research_fellow: {
    id: 'research_fellow',
    title: '国家实验室基础学科青年研究员',
    summary:
      '研究所楼下的梧桐树跟滨河一中门口那排很像。你不怎么发朋友圈，一沓沓写满演算的黑板照片存在平板里，偶尔跟老同学吃夜宵，三句话不离最近刚跑通的一组实验数据。',
    weights: { logic: 2.4, eq: 0.6, health: 0.7 },
    scoreRate: 12,
    star3MinPotential: 2800,
    star3MinStudyRankLv: 10
  },
  quant_analyst: {
    id: 'quant_analyst',
    title: '绿色产业投研与数据策略分析师',
    summary:
      '从小在小卖部柜台后头跟着算进货毛利的底子没白费。你常年背着电脑出差跑工厂与电站看真实账本，在一堆漂亮报表里一眼就能看出哪行数字掺了水。',
    weights: { logic: 1.5, eq: 1.7, health: 0.6 },
    scoreRate: 8,
    star3MinPotential: 2300,
    star3MinStudyRankLv: 8
  },
  digital_counsel: {
    id: 'digital_counsel',
    title: '涉外科技合规律师 / 公务骨干',
    summary:
      '案头堆满了模型训练版权与数据合规的卷宗。开庭和谈判桌上你说话干脆、条理极清，老同学聚会时大家都笑你审合同的眼神跟当年赵敏拿绿点名册抓人一模一样。',
    weights: { logic: 1.2, eq: 2.0, health: 0.7 },
    scoreRate: 10,
    star3MinPotential: 2450,
    star3MinStudyRankLv: 9
  },
  indie_creator: {
    id: 'indie_creator',
    title: '独立游戏制作人 / 互动内容主理人',
    summary:
      '租来的工作室白板上贴满了老商业街、青石板河堤和绿色卷帘门的手绘草图。你把那十二年攒下的零碎笑话和遗憾做成了游戏，评论区总有人问“作者是不是真在老街小卖部长大的”。',
    weights: { logic: 1.3, eq: 1.5, health: 1.0 },
    scoreRate: 6,
    star3MinPotential: 2100,
    star3MinStudyRankLv: 7
  },
  cultural_editor: {
    id: 'cultural_editor',
    title: '深度非虚构作家 / 青年文化出版人',
    summary:
      '你在大城市和县城之间来回跑采访，录音笔里存了几百个小时的普通人闲聊。第一本非虚构集子印出来那天，你先寄了两本回老街四十七号，周建国逢人进店买烟都要翻开显摆两页。',
    weights: { logic: 1.2, eq: 1.9, health: 0.7 },
    scoreRate: 10,
    star3MinPotential: 2400,
    star3MinStudyRankLv: 8
  }
}

export const ACHIEVEMENT_DEFINITIONS: Array<{
  id: string
  name: string
  desc: string
}> = [
  { id: 'ach_ai_hunter', name: 'AI 鉴伪大师', desc: '累计赢得 3 次以上“AI 找茬”挑战' },
  { id: 'ach_zero_water', name: '真材实料', desc: '高中毕业时全科虚假掌握度均为 0' },
  { id: 'ach_top_school', name: '一中传说', desc: '以最高学校档位参加高考' },
  { id: 'ach_650', name: '六五零俱乐部', desc: '高考总分达到 650 分及以上' },
  { id: 'ach_olympiad', name: '竞赛摘星者', desc: '学科竞赛积分达到 25 分以上' },
  { id: 'ach_iron_body', name: '体魄过人', desc: '毕业时体魄达到 Lv.7（450）以上' },
  { id: 'ach_best_friend', name: '高山流水', desc: '至少一位同学好感度达到挚友（250+）' },
  { id: 'ach_soulmate', name: '此生至交', desc: '至少一位同学达到至交（400+）或表白相守' },
  { id: 'ach_route_lin', name: '十二年之约', desc: '走完林知夏五幕专属个人线' },
  { id: 'ach_route_lu', name: '双星并肩', desc: '走完陆沉舟五幕兄弟线' },
  { id: 'ach_route_chen', name: '热血不散场', desc: '走完陈燃五幕兄弟线' },
  { id: 'ach_route_su', name: '理性与微光', desc: '走完苏晚晴五幕专属个人线' }
]
