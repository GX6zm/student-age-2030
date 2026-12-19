import type { GameState, StageId, TurnInfo } from '../types/game'

export function formatText(
  template: string,
  state: Pick<GameState, 'playerName'> & { gender?: string }
): string {
  return template
    .replaceAll('{player}', state.playerName)
    .replaceAll('{buddy}', '铁哥们')
    .replaceAll('{bro}', '兄弟')
    .replaceAll('{kid}', '臭小子')
}

export function getActionSpokenBubble(
  actionId: string,
  stage: StageId,
  subjectName: string,
  mateName?: string,
  hasWater?: boolean
): string {
  if (actionId === 'study_focus') {
    if (hasWater) {
      return stage === 'middle'
        ? `${subjectName} 照着搜题抄得倒是快……回头遮住答案还得自己重算一遍。`
        : `${subjectName} 这步是模型帮我凑出来的，真换个条件多半得卡壳。`
    }
    if (stage === 'elementary') {
      return `这页 ${subjectName} 算完啦！铅笔头都写秃了一截。`
    }
    if (stage === 'middle') {
      return `${subjectName} 这道题的坑总算摸清了，红笔圈出来贴桌角。`
    }
    return `刚把 ${subjectName} 最后一问算通，草稿纸正反面全写满了。`
  }

  if (actionId === 'study_balanced') {
    if (stage === 'elementary') return '生字本和口算卡都过了一遍，明天赵老师抽查肯定不慌。'
    if (stage === 'middle') return '七八门课轮着翻了一圈，至少下回周测不会哪科突然塌方。'
    return '先把拉分的弱科补齐，走班换教室的时候心里踏实多了。'
  }

  if (actionId === 'squeeze_water') {
    if (stage === 'elementary') return '把看错进位的题重算了一遍，橡皮屑擦了半桌子。'
    if (stage === 'middle') return '关掉手机搜题从头手推一遍，果然第三步符号刚才抄反了。'
    return '把半懂不懂的错题全部重算到出数，这回真弄明白了。'
  }

  if (actionId === 'olympiad_grind') {
    if (stage === 'middle') return '这条辅助线添上去的瞬间，憋了一晚上的气一下顺了！'
    return '强基题真啃脑子，不过推通最后一步的时候差点在教室拍桌子。'
  }

  if (actionId === 'pe_drill') {
    return '按陈燃教的三步一呼跑完一千米，嗓子眼发甜，总算进满分线了。'
  }

  if (actionId === 'sport_play') {
    if (stage === 'elementary') return '在西操场追着球疯跑了两圈，后背汗湿透了，真痛快！'
    if (stage === 'middle') return '抢了半小时篮板出一身透汗，卡了一下午的几何题都不烦了。'
    return '晚风里绕操场跑完四圈，耳朵里只剩风声，脑子清爽多了。'
  }

  if (actionId === 'sleep_recover') {
    if (stage === 'elementary') return '一觉睡到楼下卷帘门响，我妈喊两遍才爬起来。'
    if (stage === 'middle') return '趴枕头上秒睡，醒来脸上还压着一道袖子印。'
    return '关掉闹钟睡了个整觉，比硬灌两袋黑咖啡管用多了。'
  }

  if (actionId === 'citywalk_anime') {
    if (stage === 'elementary') return '揣着零钱去老街买了根绿豆冰棍，顺便蹲电视前看完了半集动画！'
    if (stage === 'middle') return '戴耳机在老商业街晃了一圈，开二倍速追完新番更新。'
    return '去书店街买了杯少冰柠檬水边走边喝，总算不用盯卷子了。'
  }

  if (actionId === 'club_activity') {
    if (stage === 'middle') return '活动室里一帮人凑一块瞎折腾，差点把插线板接满了！'
    return '在社团活动室忙活一下午，比闷头坐教室里刷卷子透气多了。'
  }

  if (actionId === 'chores_errand') {
    if (stage === 'elementary') return '帮我爸把两箱矿泉水码齐了，老妈从零钱袋里摸了几个硬币给我！'
    if (stage === 'middle') return '帮店里盘完货顺手卖掉一摞旧教辅，兜里又厚实了一点。'
    return '去书店帮忙理了半天新书，买电容笔替芯和资料不用跟家里开口了。'
  }

  if (actionId === 'study_together') {
    const m = mateName || '同桌'
    if (stage === 'elementary') return `跟${m}趴在一张桌上比谁先做完口算，我赢了两道题！`
    if (stage === 'middle') return `和${m}掐着手机秒表刷完一套卷子，比自己闷头写快多了。`
    return `跟${m}坐一块自习，谁也没玩手机，听着翻页声不知不觉写完两套题。`
  }

  if (actionId === 'hangout_tea') {
    const m = mateName || '朋友'
    return `请${m}在老街喝了杯冰果茶，把班里这周的离谱事全吐槽了一遍。`
  }

  if (actionId === 'date_partner') {
    const m = mateName || '她'
    return `放学和${m}绕着河堤慢慢走了一大圈，到巷口还不太想说再见。`
  }

  if (actionId === 'exchange_notes') {
    const m = mateName || '同桌'
    return `拿红笔跟${m}换着批了一遍错题，给对方讲明白的时候自己也顺通了。`
  }

  return '手头的事又往前推了一截。'
}

export function getIdleSpokenBubble(
  state: GameState,
  stage: StageId,
  turnInfo: TurnInfo
): string {
  if (state.vitals.energy < 20) {
    return stage === 'elementary'
      ? '困得铅笔都要拿不住了，回家睡一觉或者翻到下个阶段吧。'
      : '眼皮直打架，再耗着也是白坐，回楼上补个觉或者进下一阶段吧。'
  }
  if (state.vitals.energy < 28) {
    return stage === 'elementary'
      ? '打了个大哈欠……早点回小卖部楼上钻被窝算了。'
      : '困得题干都看串行了，不如先回家睡一觉。'
  }
  if (state.vitals.stress >= 72) {
    return stage === 'elementary'
      ? '听写本和口算卡堆成小山了，好想去西操场跑两圈！'
      : '太阳穴突突跳，赶紧去球场出点汗或者去老街买杯冰的缓口气。'
  }
  if (turnInfo.examTitle) {
    return stage === 'elementary'
      ? `马上要考【${turnInfo.examTitle}】了，先检查一遍铅笔削好没。`
      : `这阶段有【${turnInfo.examTitle}】，趁进考场前再翻两眼错题本。`
  }
  if (stage === 'elementary') {
    return '今天太阳真好！先写哪门作业，还是去后楼喊林知夏出来玩？'
  }
  if (stage === 'middle') {
    return '桌肚里七八门卷子塞得满满当当，今天先从哪科下手？'
  }
  return '后黑板的倒计时又撕了一页，先把眼前这套题踏踏实实算完。'
}

export function getStagePostReplies(stage: StageId): string[] {
  if (stage === 'elementary') {
    return ['我也刚写完！', '放学老街石墩见！', '给我留一张贴纸！', '我手表今天一万步了！']
  }
  if (stage === 'middle') {
    return ['演我精神状态，笑死', '别断火花！回我一下', '考完去后门买柠檬水！', '求借笔记救命']
  }
  return ['这题我也卡了半天', '赋分求放过', '晚自习下课小卖部见', '稳住，下周联考看谁请奶茶']
}
