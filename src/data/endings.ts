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
    desc: '站在全国前 0.5% 的金字塔尖，拥有最前沿的实验室与交叉培养资源。'
  },
  {
    id: 'tier_985',
    name: '高水平 985 研究型大学',
    minScore: 615,
    desc: '浓厚的学术氛围与广阔的保研、校企联合培养通道。'
  },
  {
    id: 'tier_211',
    name: '重点 211 / 双一流名校',
    minScore: 565,
    desc: '特色学科实力强劲，行业认可度极高，城市资源优越。'
  },
  {
    id: 'tier_key_uni',
    name: '省属重点一本高校',
    minScore: 515,
    desc: '专业基础扎实，在区域产业与深造赛道上拥有良好口碑。'
  },
  {
    id: 'tier_regular_uni',
    name: '普通公办本科院校',
    minScore: 455,
    desc: '平稳迈入大学校园，在自己擅长的实践领域仍有广阔发挥空间。'
  },
  {
    id: 'tier_college',
    name: '高等职业学院 / 特色专升本',
    minScore: 0,
    desc: '以一技之长立足社会，或选择蓄力再战开启另一条成才路径。'
  }
]

export const MAJOR_GROUPS: MajorGroupSpec[] = [
  {
    id: 'ai_cs',
    name: '人工智能与计算机科学专业组',
    requiresPhysicsAndChem: true,
    requirementsDesc: '选科要求：物理 + 化学必选（2030热门）',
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
      '你没有被 AI 工具替代，反而成为驯服算力与模型的人。大学期间深耕算法与系统工程，2034 年加入前沿实验室，负责下一代教育与科学推理智能体研发。',
    weights: { logic: 2.2, eq: 1.0, health: 0.6 },
    scoreRate: 10,
    star3MinPotential: 2600,
    star3MinStudyRankLv: 9
  },
  robotics_engineer: {
    id: 'robotics_engineer',
    title: '具身智能与芯片研发工程师',
    summary:
      '从中学实验室焊电路板到大学参与机器人竞赛，你把数理功底化作了看得见、摸得着的精密机械与国产算力芯片。',
    weights: { logic: 2.0, eq: 0.8, health: 1.0 },
    scoreRate: 10,
    star3MinPotential: 2500,
    star3MinStudyRankLv: 9
  },
  clinical_doctor: {
    id: 'clinical_doctor',
    title: '三甲医院青年主治医师 / 医学研究者',
    summary:
      '熬过了医学院漫长而严谨的记忆与临床考验，如今站在无影灯与 AI 辅助诊断屏幕前，你始终记得当初选科时写下的那句“医者仁心”。',
    weights: { logic: 1.6, eq: 1.3, health: 1.1 },
    scoreRate: 12,
    star3MinPotential: 2700,
    star3MinStudyRankLv: 10
  },
  research_fellow: {
    id: 'research_fellow',
    title: '国家实验室基础学科青年研究员',
    summary:
      '拒绝短平快的浮躁，用十几年练就的专注与数理定力，你在基础数学与量子物理交叉前沿静静推进人类知识的边界。',
    weights: { logic: 2.4, eq: 0.6, health: 0.7 },
    scoreRate: 12,
    star3MinPotential: 2800,
    star3MinStudyRankLv: 10
  },
  quant_analyst: {
    id: 'quant_analyst',
    title: '绿色产业投研与数据策略分析师',
    summary:
      '敏锐的逻辑直觉加上极佳的情商与沟通能力，让你在复杂的数据模型与真实产业决策之间游刃有余。',
    weights: { logic: 1.5, eq: 1.7, health: 0.6 },
    scoreRate: 8,
    star3MinPotential: 2300,
    star3MinStudyRankLv: 8
  },
  digital_counsel: {
    id: 'digital_counsel',
    title: '涉外科技合规律师 / 公务骨干',
    summary:
      '在 AI 版权、算法伦理与数字经济立法蓬勃发展的 2030 年代，你以扎实的法律条文功底与人文关怀守护规则与公平。',
    weights: { logic: 1.2, eq: 2.0, health: 0.7 },
    scoreRate: 10,
    star3MinPotential: 2450,
    star3MinStudyRankLv: 9
  },
  indie_creator: {
    id: 'indie_creator',
    title: '独立游戏制作人 / 互动内容主理人',
    summary:
      '中学时在校园墙和社团里积攒的吐槽与脑洞最终开花结果——你亲手做出了让无数同龄人共鸣的数字作品。',
    weights: { logic: 1.3, eq: 1.5, health: 1.0 },
    scoreRate: 6,
    star3MinPotential: 2100,
    star3MinStudyRankLv: 7
  },
  cultural_editor: {
    id: 'cultural_editor',
    title: '深度非虚构作家 / 青年文化出版人',
    summary:
      '在信息爆炸的时代，你依然相信文字的温度与历史的纵深，用纪录片与长篇文字记录下 2010 后这一代人独特的青春。',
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
