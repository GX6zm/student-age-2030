import type { AiSpotErrorItem, ExamQuizItem } from '../types/game'

export const AI_SPOT_ERROR_BANK: AiSpotErrorItem[] = [
  {
    id: 'ai_err_1',
    subject: 'math',
    subjectName: '数学',
    stage: 'middle',
    question: '解方程：(x - 2)² = 9，求 x 的值。',
    steps: [
      '步骤①：观察方程左边是一个完全平方式 (x - 2)²，右边是 9。',
      '步骤②：对等式两边直接开平方，得到 x - 2 = 3。',
      '步骤③：移项计算，得 x = 3 + 2 = 5。',
      '步骤④：因此原方程的唯一解为 x = 5。'
    ],
    flawedIndex: 1,
    explanation: '步骤②漏掉了负平方根！9 的平方根是 ±3，所以 x - 2 = 3 或 x - 2 = -3，正解为 x = 5 或 x = -1。'
  },
  {
    id: 'ai_err_2',
    subject: 'physics',
    subjectName: '物理',
    stage: 'middle',
    question: '一个质量为 2kg 的物体静止在水平地面上（g=10N/kg），用 5N 的水平力推它但没推动，求物体受到的摩擦力。',
    steps: [
      '步骤①：先计算物体的重力 G = mg = 2 × 10 = 20N，因此地面支持力为 20N。',
      '步骤②：物体在水平方向受到 5N 推力和地面给它的摩擦力。',
      '步骤③：因为没有推动，物体处于静止状态，摩擦力应大于推力才能阻止它动起来。',
      '步骤④：结合重力计算，实际摩擦力大约在 15N 左右。'
    ],
    flawedIndex: 2,
    explanation: '步骤③违背二力平衡！物体静止时水平方向合力为 0，静摩擦力大小严格等于推力 5N，不可能大于推力。'
  },
  {
    id: 'ai_err_3',
    subject: 'math',
    subjectName: '数学',
    stage: 'middle',
    question: '已知三角形两边长分别为 3 和 7，第三边长为整数 x，求 x 最小可能是多少？',
    steps: [
      '步骤①：根据三角形三边关系，任意两边之和大于第三边，两边之差小于第三边。',
      '步骤②：所以 7 - 3 ≤ x ≤ 7 + 3，即 4 ≤ x ≤ 10。',
      '步骤③：因为 x 要求是整数，在这个区间内查找最小的整数值。',
      '步骤④：最终得出 x 的最小整数值为 4。'
    ],
    flawedIndex: 1,
    explanation: '步骤②把严格不等号写成“≤”了！两边之差必须严格小于第三边，即 4 < x < 10，最小整数解为 5（3+4=7 无法构成三角形）。'
  },
  {
    id: 'ai_err_4',
    subject: 'chemistry',
    subjectName: '化学',
    stage: 'middle',
    question: '判断反应：2H₂O₂ ==MnO₂== 2H₂O + O₂↑ 中，二氧化锰（MnO₂）的作用是什么？',
    steps: [
      '步骤①：该反应是实验室制取氧气的常用绿色反应之一。',
      '步骤②：反应前加入了二氧化锰粉末，气泡产生速率明显加快。',
      '步骤③：二氧化锰作为反应物参与分解，因此加入越多，最终生成的氧气总质量越多。',
      '步骤④：反应结束后过滤烘干，仍能称出黑色固体粉末。'
    ],
    flawedIndex: 2,
    explanation: '步骤③是典型 AI 瞎编！二氧化锰是催化剂，只改变化学反应速率，自身质量与化学性质不变，绝不会增加氧气总产量。'
  },
  {
    id: 'ai_err_5',
    subject: 'english',
    subjectName: '英语',
    stage: 'middle',
    question: '单项选择：— How long have you ____ this bike? — For two years.',
    steps: [
      '步骤①：句中有 "How long" 与 "For two years"，说明动作从过去持续到现在。',
      '步骤②：因此句中时态确定为现在完成时（have + 过去分词）。',
      '步骤③：表示“买”可以直接使用短暂性动词的过去分词 bought，即 have bought。',
      '步骤④：整句读起来顺畅，选择 bought。'
    ],
    flawedIndex: 2,
    explanation: '步骤③错误！How long + for two years 需要延续性动词，buy 是瞬间动词，应改为延续性动词 had/kept。'
  },
  {
    id: 'ai_err_6',
    subject: 'history',
    subjectName: '历史',
    stage: 'middle',
    question: '简述《马关条约》对中国半殖民地半封建社会的影响。',
    steps: [
      '步骤①：1895 年甲午中日战争清政府战败后签订《马关条约》。',
      '步骤②：条约割让辽东半岛、台湾全岛及所有附属各岛屿、澎湖列岛给日本。',
      '步骤③：它标志着中国完全沦为半殖民地半封建社会，清政府彻底沦为“洋人的朝廷”。',
      '步骤④：允许日本在通商口岸开设工厂，列强侵略转向以资本输出为主。'
    ],
    flawedIndex: 2,
    explanation: '步骤③张冠李戴！《马关条约》是“大大加深”半殖民地化程度；“完全沦为”和“洋人的朝廷”是 1901 年《辛丑条约》的影响。'
  },
  {
    id: 'ai_err_7',
    subject: 'math',
    subjectName: '数学',
    stage: 'high',
    question: '已知函数 f(x) = x³ - 3x，求其极大值点。',
    steps: [
      '步骤①：对函数求导，得 f\'(x) = 3x² - 3 = 3(x - 1)(x + 1)。',
      '步骤②：令 f\'(x) = 0，解得驻点为 x = -1 和 x = 1。',
      '步骤③：因为 x = 1 的数值更大，直接代入得极大值为 f(1) = -2，极大值点为 x = 1。',
      '步骤④：综上，函数在 x = 1 处取得极大值。'
    ],
    flawedIndex: 2,
    explanation: '步骤③偷换概念！极大值点看导数“左正右负”：x < -1 时 f\'(x) > 0，-1 < x < 1 时 f\'(x) < 0，因此 x = -1 才是极大值点（极大值为 2），x = 1 是极小值点！'
  },
  {
    id: 'ai_err_8',
    subject: 'math',
    subjectName: '数学',
    stage: 'high',
    question: '若集合 A = {x | ax = 1}，B = {1, 2}，且 A ⊆ B，求实数 a 的所有可能取值。',
    steps: [
      '步骤①：因为 A 是 B 的子集，所以集合 A 中的元素必须都在 B 中。',
      '步骤②：由 ax = 1 得 x = 1/a。若 x = 1 则 a = 1；若 x = 2 则 a = 1/2。',
      '步骤③：由于没有其他元素在 B 中，因此 a 只能取 1 或 1/2，共 2 个解。',
      '步骤④：检验代入 x=1 与 x=2 均满足包含关系。'
    ],
    flawedIndex: 2,
    explanation: '步骤③忘了空集！当 a = 0 时方程 0·x = 1 无解，A = ∅，而空集是任何集合的子集，故 a 还可以为 0！'
  },
  {
    id: 'ai_err_9',
    subject: 'physics',
    subjectName: '物理',
    stage: 'high',
    question: '汽车以额定功率 P 从静止启动，在阻力 f 恒定的平直公路上行驶，判断加速阶段加速度变化。',
    steps: [
      '步骤①：汽车功率公式为 P = Fv，其中 F 是牵引力，v 是瞬时速度。',
      '步骤②：因为功率 P 恒定，随着汽车速度 v 逐渐增大，牵引力 F = P/v 会逐渐减小。',
      '步骤③：根据牛顿第二定律 F - f = ma，牵引力减小，故加速度 a 随速度增大而增大。',
      '步骤④：最终当 F = f 时速度达到最大值 v_max = P/f。'
    ],
    flawedIndex: 2,
    explanation: '步骤③自相矛盾！F 减小而 f 不变，合外力 (F - f) 变小，加速度 a 应该是逐渐减小，做加速度减小的加速运动。'
  },
  {
    id: 'ai_err_10',
    subject: 'chemistry',
    subjectName: '化学',
    stage: 'high',
    question: '标准状况下，22.4 L 水（H₂O）中所含有的分子数约为多少？（阿伏伽德罗常数为 N_A）',
    steps: [
      '步骤①：题干明确给出条件为“标准状况”（0℃，101 kPa）。',
      '步骤②：标准状况下气体摩尔体积 V_m = 22.4 L/mol。',
      '步骤③：代入公式 n = V / V_m = 22.4 / 22.4 = 1 mol，故含有 N_A 个水分子。',
      '步骤④：水分子由氢原子和氧原子构成，故含原子总数为 3N_A。'
    ],
    flawedIndex: 2,
    explanation: '步骤③踩中标况陷阱！0℃ 时水是液态（或冰水混合物），不是气体，不能用 V_m = 22.4 L/mol 计算物质的量。'
  },
  {
    id: 'ai_err_11',
    subject: 'biology',
    subjectName: '生物',
    stage: 'high',
    question: '对比哺乳动物成熟红细胞与普通体细胞在细胞呼吸上的差异。',
    steps: [
      '步骤①：哺乳动物成熟红细胞在发育过程中细胞核与各种细胞器均已退化消失。',
      '步骤②：由于不含线粒体，它无法进行有氧呼吸，只能通过无氧呼吸产生 ATP。',
      '步骤③：因为需要运输大量氧气，所以它在无氧呼吸时依然会消耗少部分氧气生成酒精。',
      '步骤④：人体细胞无氧呼吸的最终产物是乳酸而非酒精。'
    ],
    flawedIndex: 2,
    explanation: '步骤③前后矛盾且常识错误！无氧呼吸根本不消耗氧气，而且动物/人体无氧呼吸产物是乳酸，不会生成酒精。'
  },
  {
    id: 'ai_err_12',
    subject: 'politics',
    subjectName: '政治',
    stage: 'high',
    question: '在社会主义市场经济体制下，市场和政府在资源配置中的关系是什么？',
    steps: [
      '步骤①：我国坚持和完善社会主义基本经济制度，充分发挥制度优势。',
      '步骤②：价格、供求和竞争机制引导商品生产者调整生产规模。',
      '步骤③：政府在资源配置中起决定性作用，同时更好发挥市场宏观调控作用。',
      '步骤④：需要推动有效市场和有为政府更好结合。'
    ],
    flawedIndex: 2,
    explanation: '步骤③把主次颠倒了！是“市场”在资源配置中起决定性作用，更好发挥“政府”作用。'
  }
]

export const EXAM_QUIZ_BANK: ExamQuizItem[] = [
  // 小学（8题：逻辑应用、间隔植树、诗词意象、成语、小学语法与科学实验）
  {
    id: 'q_elem_1',
    stage: 'elementary',
    subject: 'math',
    subjectName: '数学',
    question: '两个自然数之和是 95，较大数除以较小数商 3 余 7，较小的数是多少？',
    options: ['21', '22', '23', '24'],
    answerIndex: 1,
    hint: '设小数为 x，则 x + (3x + 7) = 95，得 4x = 88'
  },
  {
    id: 'q_elem_2',
    stage: 'elementary',
    subject: 'math',
    subjectName: '数学',
    question: '乐乐从 1 楼走到 4 楼用了 36 秒，照同样速度从 1 楼走到 9 楼一共需要多少秒？',
    options: ['72 秒', '81 秒', '96 秒', '108 秒'],
    answerIndex: 2,
    hint: '1楼到4楼走3段楼梯，每段12秒；1楼到9楼要走8段'
  },
  {
    id: 'q_elem_3',
    stage: 'elementary',
    subject: 'chinese',
    subjectName: '语文',
    question: '诗句“忽如一夜春风来，千树万树梨花开”描写的其实是哪个季节的景色？',
    options: ['春季', '夏季', '秋季', '冬季'],
    answerIndex: 3,
    hint: '出自岑参《白雪歌送武判官归京》，以梨花喻边塞大雪'
  },
  {
    id: 'q_elem_4',
    stage: 'elementary',
    subject: 'chinese',
    subjectName: '语文',
    question: '下列成语本意指“不能改动或不可磨灭的正确言论”（褒义）的是？',
    options: ['不刊之论', '首当其冲', '处心积虑', '炙手可热'],
    answerIndex: 0,
    hint: '古代在竹简上用刀刮去错字叫“刊”，“不刊”即不可删改'
  },
  {
    id: 'q_elem_5',
    stage: 'elementary',
    subject: 'english',
    subjectName: '英语',
    question: 'There ____ some bread and two apples on the plate.',
    options: ['is', 'are', 'have', 'has'],
    answerIndex: 0,
    hint: 'There be 遵循就近原则，靠近它的 some bread 为不可数名词'
  },
  {
    id: 'q_elem_6',
    stage: 'elementary',
    subject: 'english',
    subjectName: '英语',
    question: 'We will have a science fair ____ the morning of next Friday.',
    options: ['in', 'at', 'on', 'for'],
    answerIndex: 2,
    hint: '具体到某一天的上午/下午/晚上要用介词 on'
  },
  {
    id: 'q_elem_7',
    stage: 'elementary',
    subject: 'general',
    subjectName: '科学综合',
    question: '把装满水的玻璃杯盖上硬纸片后倒扣过来，水不会洒出来，主要依靠的是？',
    options: [
      '水的表面张力远大于重力',
      '纸片与杯口玻璃的黏附力',
      '外部大气压强托住了水柱',
      '水在倒扣瞬间暂失重力'
    ],
    answerIndex: 2,
    hint: '杯外大气压向上作用在硬纸片上，托住了杯中水柱'
  },
  {
    id: 'q_elem_8',
    stage: 'elementary',
    subject: 'math',
    subjectName: '数学',
    question: '一个长方形长增加 4 cm 面积增 24 cm²，宽增加 3 cm 面积也增 24 cm²，原面积是？',
    options: ['36 cm²', '48 cm²', '54 cm²', '64 cm²'],
    answerIndex: 1,
    hint: '宽 = 24÷4 = 6 cm，长 = 24÷3 = 8 cm，原面积 = 48 cm²'
  },

  // 初中（8题：增根分式、闭区间最值、浮力沉底、电路分压、置换滤渣、古今异义与时态）
  {
    id: 'q_mid_1',
    stage: 'middle',
    subject: 'math',
    subjectName: '数学',
    question: '若关于 x 的分式方程 (x - a)/(x - 2) + 1 = 3/(2 - x) 有增根，则实数 a 的值为？',
    options: ['-1', '1', '3', '5'],
    answerIndex: 3,
    hint: '去分母得 (x - a) + (x - 2) = -3，将增根 x = 2 代入得 2 - a = -3'
  },
  {
    id: 'q_mid_2',
    stage: 'middle',
    subject: 'math',
    subjectName: '数学',
    question: '二次函数 y = x² - 4x + 5 在闭区间 0 ≤ x ≤ 3 上的最大值与最小值之和为？',
    options: ['3', '5', '6', '7'],
    answerIndex: 2,
    hint: '对称轴 x = 2 在区间内，最小值 f(2)=1，最大值 f(0)=5，和为 6'
  },
  {
    id: 'q_mid_3',
    stage: 'middle',
    subject: 'physics',
    subjectName: '物理',
    question: '重 6 N 的实心物体浸没水中时排开的水重 5 N，松手静止后，物体所受浮力及状态为？',
    options: ['6 N，漂浮', '6 N，悬浮', '5 N，沉底', '1 N，沉底'],
    answerIndex: 2,
    hint: '浸没时 F浮 = 5 N < G = 6 N，故物体沉底，浮力仍等于排开水重 5 N'
  },
  {
    id: 'q_mid_4',
    stage: 'middle',
    subject: 'physics',
    subjectName: '物理',
    question: '电源电压不变，定值电阻与滑动变阻器串联。若滑片移动使变阻器阻值变大，则？',
    options: [
      '定值电阻电压变大，总功率变大',
      '定值电阻电压变小，总功率变小',
      '定值电阻电压变大，总功率变小',
      '定值电阻电压不变，总功率变大'
    ],
    answerIndex: 1,
    hint: '总电阻变大导致电流 I 减小，U定 = IR 变小且 P总 = UI 变小'
  },
  {
    id: 'q_mid_5',
    stage: 'middle',
    subject: 'chemistry',
    subjectName: '化学',
    question: '向 AgNO₃ 和 Cu(NO₃)₂ 混合溶液中加入过量锌粉，充分反应后过滤，滤渣中有几种金属？',
    options: ['1 种', '2 种', '3 种', '4 种'],
    answerIndex: 2,
    hint: '活动性 Zn > Cu > Ag，过量锌置换出全部 Ag 和 Cu，滤渣含 Ag、Cu、Zn'
  },
  {
    id: 'q_mid_6',
    stage: 'middle',
    subject: 'chinese',
    subjectName: '语文',
    question: '《桃花源记》“率妻子邑人来此绝境”中的“妻子”与“绝境”古义分别指？',
    options: [
      '配偶；没有出路的境地',
      '妻子和儿女；与人世隔绝的地方',
      '配偶；环境恶劣的地方',
      '妻子和儿女；必死之地'
    ],
    answerIndex: 1,
    hint: '经典古今异义词：“妻子”指妻子儿女，“绝境”指与世隔绝之地'
  },
  {
    id: 'q_mid_7',
    stage: 'middle',
    subject: 'history',
    subjectName: '历史',
    question: '“师夷长技以制夷”这一近代中国睁眼看世界的重要主张，由谁在《海国图志》中提出？',
    options: ['林则徐', '魏源', '张之洞', '康有为'],
    answerIndex: 1,
    hint: '魏源在林则徐《四洲志》基础上编成《海国图志》'
  },
  {
    id: 'q_mid_8',
    stage: 'middle',
    subject: 'english',
    subjectName: '英语',
    question: 'The physics teacher told us yesterday that light ____ faster than sound.',
    options: ['travel', 'traveled', 'travels', 'will travel'],
    answerIndex: 2,
    hint: '宾语从句阐述客观自然真理时，无论主句什么时态都用一般现在时'
  },

  // 高中（8题：函数奇偶周期性、条件概率、变轨物理、电磁感应、弱酸稀释、光补偿点、虚拟倒装）
  {
    id: 'q_high_1',
    stage: 'high',
    subject: 'math',
    subjectName: '数学',
    question: '奇函数 f(x) 满足 f(x+2) = -f(x)，且 x∈[0,1] 时 f(x) = 2ˣ - 1，则 f(7.5) 等于？',
    options: ['√2 - 1', '1 - √2', '√2 + 1', '-1 - √2'],
    answerIndex: 1,
    hint: '周期 T=4，故 f(7.5) = f(-0.5) = -f(0.5) = -(√2 - 1) = 1 - √2'
  },
  {
    id: 'q_high_2',
    stage: 'high',
    subject: 'math',
    subjectName: '数学',
    question: '袋中有 3 红 2 白共 5 球，不放回连摸 2 球。已知第 1 次摸红，第 2 次仍摸红的概率是？',
    options: ['3/10', '2/5', '1/2', '3/5'],
    answerIndex: 2,
    hint: '条件概率：第1次摸红后袋内剩2红2白，第2次摸红概率为 2/4 = 1/2'
  },
  {
    id: 'q_high_3',
    stage: 'high',
    subject: 'physics',
    subjectName: '物理',
    question: '卫星从低圆轨道点火加速变轨至更高圆轨道稳定运行后，相对低轨道其线速度和机械能如何变化？',
    options: [
      '线速度变大，机械能变大',
      '线速度变小，机械能变小',
      '线速度变小，机械能变大',
      '线速度变大，机械能变小'
    ],
    answerIndex: 2,
    hint: '高轨由 v=√(GM/r) 知线速度更小，但喷气推进使轨道机械能增大'
  },
  {
    id: 'q_high_4',
    stage: 'high',
    subject: 'physics',
    subjectName: '物理',
    question: '闭合铜环竖直下落并穿过高度大于环径的水平有界匀强磁场，关于铜环的加速度说法正确的是？',
    options: [
      '全程始终小于 g',
      '进出磁场时小于 g，完全在磁场中等于 g',
      '进入时大于 g，穿出时小于 g',
      '全程始终等于 g'
    ],
    answerIndex: 1,
    hint: '进出磁场磁通量变化产生向上的安培力；完全在匀强磁场中无感应电流'
  },
  {
    id: 'q_high_5',
    stage: 'high',
    subject: 'chemistry',
    subjectName: '化学',
    question: '25℃ 时将 pH = 3 的醋酸溶液加水稀释 10 倍，稀释后溶液的 pH 范围是？',
    options: ['pH = 4', '3 < pH < 4', 'pH > 4', 'pH < 3'],
    answerIndex: 1,
    hint: '弱酸越稀电离程度越大，H⁺ 浓度降幅小于 10 倍，故 3 < pH < 4'
  },
  {
    id: 'q_high_6',
    stage: 'high',
    subject: 'biology',
    subjectName: '生物',
    question: '密闭玻璃罩内一株植物处于“光补偿点”（整株净光合=0）时，单个叶肉细胞光合速率相比自身呼吸速率？',
    options: [
      '大于自身呼吸速率',
      '等于自身呼吸速率',
      '小于自身呼吸速率',
      '一定为 0'
    ],
    answerIndex: 0,
    hint: '根茎等非光合器官只进行呼吸消耗，故叶肉细胞光合必须大于自身呼吸'
  },
  {
    id: 'q_high_7',
    stage: 'high',
    subject: 'english',
    subjectName: '英语',
    question: '____ the subtle flaw earlier, we would have avoided rewriting the report.',
    options: ['If we notice', 'Have we noticed', 'Had we noticed', 'Should we notice'],
    answerIndex: 2,
    hint: '与过去事实相反的虚拟条件句省略 if 并倒装，用 Had + 主语 + 过去分词'
  },
  {
    id: 'q_high_8',
    stage: 'high',
    subject: 'history',
    subjectName: '历史',
    question: '战国时期商鞅变法中，从根本上废除井田制、确立封建土地私有制的措施是？',
    options: ['奖励军功', '普遍推行县制', '废井田，开阡陌', '统一度量衡'],
    answerIndex: 2,
    hint: '“开阡陌封疆”以法律形式确认土地私有、允许自由买卖'
  }
]
