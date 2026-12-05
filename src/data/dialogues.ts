import type { GameState, Gender, StageId, TurnInfo } from '../types/game'

export function formatText(
  template: string,
  state: Pick<GameState, 'playerName' | 'gender'>
): string {
  const isBoy = state.gender === 'boy'
  return template
    .replaceAll('{player}', state.playerName)
    .replaceAll('{buddy}', isBoy ? '铁哥们' : '好姐妹')
    .replaceAll('{bro}', isBoy ? '兄弟' : '姐妹')
    .replaceAll('{kid}', isBoy ? '臭小子' : '小丫头')
}

export function getActionSpokenBubble(
  actionId: string,
  stage: StageId,
  gender: Gender,
  subjectName: string,
  mateName?: string,
  hasWater?: boolean
): string {
  if (actionId === 'study_focus') {
    if (hasWater) {
      return stage === 'middle'
        ? `先靠搜题把 ${subjectName} 作业糊弄过去了……等周末还是得自己重算几遍。`
        : `${subjectName} 这些步骤看着全对，可考场换个问法心里还是有点虚。`
    }
    if (stage === 'elementary') {
      return `今天把 ${subjectName} 练得顺手多了！写完这页再去玩会儿！`
    }
    if (stage === 'middle') {
      return `${subjectName} 这几道典型题算是拆明白了，记进错题本免得下次再踩坑。`
    }
    return `刚把 ${subjectName} 的一个专题压轴啃下来，手腕都写酸了但心里很踏实。`
  }

  if (actionId === 'study_balanced') {
    if (stage === 'elementary') return '语数英每门都翻了一遍，明天听写应该稳啦！'
    if (stage === 'middle') return '初中科目一下子这么多，得雨露均沾才行，不能偏科！'
    return '先把几门短板兜住底线，总分才能一层层往上推。'
  }

  if (actionId === 'squeeze_water') {
    if (stage === 'elementary') return '把错题重抄重算了一遍，原来之前都是粗心看错数！'
    if (stage === 'middle') return '合上答案自己从头推到尾，感觉虚浮的水分被挤干了不少。'
    return '清完这批半懂不懂的假掌握题，上考场终于不用赌运气了。'
  }

  if (actionId === 'olympiad_grind') {
    if (stage === 'middle') return '竞赛班的压轴题虽然绕，不过推出来那一刻是真爽！'
    return '强基和压轴拆解真费脑子，但每拿下一题都能顶好几分底气。'
  }

  if (actionId === 'pe_drill') {
    return '1000 米/跳绳按配速跑下来了，体育中考这 60 分咱不能丢！'
  }

  if (actionId === 'sport_play') {
    if (stage === 'elementary') return '操场吹着风疯跑两圈太开心了，脑子都清醒啦！'
    if (stage === 'middle') return '出完一身汗真痛快，写不出来的几何题好像也没那么烦了。'
    return '在操场跑完几圈，积攒的焦虑散掉一大半，晚上继续加油！'
  }

  if (actionId === 'sleep_recover') {
    if (stage === 'elementary') return '睡得香喷喷的，老师说睡足觉才能长高个儿！'
    if (stage === 'middle') return '补完觉终于活过来了，刚才眼睛都快睁不开了。'
    return '睡个整觉比硬熬两个小时管用多了，状态满血回归。'
  }

  if (actionId === 'citywalk_anime') {
    if (stage === 'elementary') return '买到想喝的甜饮料还看了一集喜欢的动画，超满足！'
    if (stage === 'middle') return '戴上耳机听歌溜达一圈，回学校又有心情写作业了。'
    return '难得偷得半日闲看会儿新番逛逛街，青春也不全是试卷嘛。'
  }

  if (actionId === 'club_activity') {
    if (stage === 'middle') return '社团大家伙儿鬼点子真多，笑得肚子疼！'
    return '社团活动总能遇到志同道合的朋友，感觉眼里又有光了。'
  }

  if (actionId === 'chores_errand') {
    if (stage === 'elementary') return '帮家里收拾完桌子拿到了奖励零花钱，存进小存钱罐！'
    if (stage === 'middle') return '把旧教辅清理了一下顺带赚了点零花钱，美滋滋！'
    return '自力更生攒了一笔小经费，买笔和资料都不用再伸手啦。'
  }

  if (actionId === 'study_together') {
    const m = mateName || '同桌'
    if (stage === 'elementary') return `和${m}一起做口算比谁快，不知不觉就写完了！`
    if (stage === 'middle') return `和${m}互相卡表刷了一套卷子，效率比一个人高好多。`
    return `和${m}对坐自习的时候，连草稿纸沙沙响都让人觉得安心。`
  }

  if (actionId === 'hangout_tea') {
    const m = mateName || '朋友'
    return gender === 'boy'
      ? `跟${m}边喝冰饮边吐槽最近班里的搞笑事，压力一下清零！`
      : `和${m}捧着热奶茶聊了好多悄悄话，心情瞬间变好了~`
  }

  if (actionId === 'date_partner') {
    const m = mateName || 'TA'
    return `和${m}并肩走了一段路，什么都没说，却什么都懂了。`
  }

  if (actionId === 'exchange_notes') {
    const m = mateName || '朋友'
    return `借了${m}的笔记顺便给对方讲了一道卡壳题，自己反而更透彻了！`
  }

  return '稳稳当当推进了一步！'
}

export function getIdleSpokenBubble(
  state: GameState,
  stage: StageId,
  turnInfo: TurnInfo
): string {
  if (state.vitals.energy < 28) {
    return stage === 'elementary'
      ? '好困呀，眼皮都在打架了……想早点钻被窝睡觉。'
      : '精力快见底了，再硬撑效率只会打折，不如先补个觉。'
  }
  if (state.vitals.stress >= 72) {
    return stage === 'elementary'
      ? '最近作业和测验好多呀，好想去操场跑两圈透透气！'
      : '脑子弦绷得太紧了，赶紧去打球或者听会儿歌松口气吧。'
  }
  if (turnInfo.examTitle) {
    return stage === 'elementary'
      ? `快要【${turnInfo.examTitle}】啦，认真检查一下错题吧！`
      : `本回合有【${turnInfo.examTitle}】，把状态调整好再去考场！`
  }
  if (state.vitals.energy < 20) {
    return stage === 'elementary'
      ? '今天体力耗得差不多啦，去补个觉或者点右下角进入下个阶段吧！'
      : '本回合体力所剩不多，可以补觉回复或进入下一回合~'
  }
  if (stage === 'elementary') {
    return '阳光暖洋洋的！今天先写哪科作业，还是找林知夏玩呀？'
  }
  if (stage === 'middle') {
    return '初中的科目和活动一下子热闹起来了，得兼顾成绩和状态才行！'
  }
  return '每一次认真复盘，都在替 2030 年的自己攒一份从容。'
}

export function getStagePostReplies(stage: StageId): string[] {
  if (stage === 'elementary') {
    return ['哈哈我也刚写完！', '明天放学操场见呀！', '这也太厉害了吧！', '借我看看你那个贴纸~']
  }
  if (stage === 'middle') {
    return ['太真实了兄弟，我也是！', '学霸带带我！', '考完必须去校门口买冰饮！', '笑死，已经开始期待假期了']
  }
  return ['稳住节奏，咱们考场见！', '这份笔记思路太清晰了', '晚自习加油，顶峰相见！', '一起冲过这一轮模考！']
}
